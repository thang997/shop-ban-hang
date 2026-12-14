"use client";

import { useState } from "react";
import { uploadProductImage } from "@/app/admin/actions";

const MAX_SIDE = 1600; // px — đủ nét cho landing, file nhỏ
const QUALITY = 0.82;

/** Thu nhỏ + chuyển sang WEBP ngay trên trình duyệt trước khi gửi lên server */
async function compress(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", QUALITY));
  return blob ?? file;
}

/**
 * Ô chọn ảnh: tải lên R2 ngay khi chọn, rồi ghi URL vào input ẩn `name`
 * để form cha (server action) lưu cùng sản phẩm.
 */
export function ImageUpload({ name, defaultValue = "" }: { name: string; defaultValue?: string }) {
  const [url, setUrl] = useState(defaultValue);
  const [status, setStatus] = useState<"idle" | "uploading" | "error">("idle");
  const [error, setError] = useState("");

  async function onChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setStatus("uploading");
    setError("");
    try {
      const blob = await compress(file);
      const form = new FormData();
      form.append("file", new File([blob], "image.webp", { type: blob.type || file.type }));
      const result = await uploadProductImage(form);
      if (!result.ok) throw new Error(result.error);
      setUrl(result.url);
      setStatus("idle");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Tải ảnh thất bại");
      setStatus("error");
    }
  }

  return (
    <div className="flex items-start gap-3">
      <input type="hidden" name={name} value={url} />
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" className="h-20 w-20 rounded-md border object-cover" />
      ) : (
        <div className="flex h-20 w-20 items-center justify-center rounded-md border border-dashed text-xs text-zinc-400">
          Chưa có ảnh
        </div>
      )}
      <div className="space-y-1">
        <label className="btn-outline cursor-pointer">
          {status === "uploading" ? "Đang tải..." : url ? "Đổi ảnh" : "Chọn ảnh"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={onChange}
            disabled={status === "uploading"}
            className="hidden"
          />
        </label>
        {url && (
          <button type="button" onClick={() => setUrl("")} className="block text-xs text-zinc-500 underline">
            Bỏ ảnh
          </button>
        )}
        {status === "error" && <p className="text-xs text-rose-600">{error}</p>}
      </div>
    </div>
  );
}
