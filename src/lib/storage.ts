import { randomUUID } from "node:crypto";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

/**
 * Lưu file theo chuẩn S3 — dùng được với Cloudflare R2 (hiện tại),
 * hoặc Garage / SeaweedFS / AWS S3 sau này, chỉ cần đổi biến môi trường.
 */

let client: S3Client | null = null;

function config() {
  const endpoint = process.env.S3_ENDPOINT;
  const accessKeyId = process.env.S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
  const bucket = process.env.S3_BUCKET;
  const publicUrl = process.env.S3_PUBLIC_URL;
  if (!endpoint || !accessKeyId || !secretAccessKey || !bucket || !publicUrl) {
    return null;
  }
  return { endpoint, accessKeyId, secretAccessKey, bucket, publicUrl: publicUrl.replace(/\/+$/, "") };
}

export function isStorageConfigured() {
  return config() !== null;
}

const ALLOWED: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
};
export const MAX_UPLOAD_BYTES = 3 * 1024 * 1024; // 3MB (ảnh đã được thu nhỏ ở trình duyệt)

export class UploadError extends Error {}

/** Tải ảnh lên, trả về URL công khai */
export async function uploadImage(file: File, folder = "products") {
  const cfg = config();
  if (!cfg) throw new UploadError("Chưa cấu hình lưu ảnh (S3_* trong biến môi trường)");

  const ext = ALLOWED[file.type];
  if (!ext) throw new UploadError("Chỉ nhận ảnh JPG, PNG hoặc WEBP");
  if (file.size > MAX_UPLOAD_BYTES) throw new UploadError("Ảnh quá lớn (tối đa 3MB)");

  client ??= new S3Client({
    region: process.env.S3_REGION || "auto",
    endpoint: cfg.endpoint,
    credentials: { accessKeyId: cfg.accessKeyId, secretAccessKey: cfg.secretAccessKey },
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true", // Garage/SeaweedFS cần true
  });

  const now = new Date();
  const key = `${folder}/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${randomUUID()}.${ext}`;

  await client.send(
    new PutObjectCommand({
      Bucket: cfg.bucket,
      Key: key,
      Body: Buffer.from(await file.arrayBuffer()),
      ContentType: file.type,
      CacheControl: "public, max-age=31536000, immutable", // tên file ngẫu nhiên, không bao giờ đổi
    }),
  );

  return `${cfg.publicUrl}/${key}`;
}
