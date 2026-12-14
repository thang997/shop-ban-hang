"use client";

import { ImagePlus, Loader2 } from "lucide-react";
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
export function ImageUpload({ name, defaultValue = "", compact }: { name: string; defaultValue?: string; compact?: boolean }) {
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

  const box = compact ? "size-16" : "size-28";
  return (
    <div className="flex items-center gap-3">
      <input type="hidden" name={name} value={url} />
      <label
        className={`${box} relative flex shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-ink/15 bg-paper text-ink-soft transition-colors hover:border-cobalt hover:text-cobalt has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-cobalt/20`}
      >
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="Ảnh sản phẩm" className="absolute inset-0 size-full object-cover" />
        ) : status === "uploading" ? (
          <Loader2 aria-hidden className="size-6 animate-spin" />
        ) : (
          <ImagePlus aria-hidden className="size-6" strokeWidth={1.75} />
        )}
        <span className="sr-only">{url ? "Đổi ảnh" : "Chọn ảnh"}</span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={onChange}
          disabled={status === "uploading"}
          className="sr-only"
        />
      </label>
      {!compact && (
        <div className="space-y-1 text-sm">
          <p className="font-medium">{status === "uploading" ? "Đang tải ảnh..." : url ? "Bấm vào ảnh để đổi" : "Bấm để chọn ảnh"}</p>
          <p className="text-xs text-ink-soft">JPG, PNG hoặc WEBP. Ảnh tự thu nhỏ trước khi tải lên.</p>
          {url && (
            <button type="button" onClick={() => setUrl("")} className="text-xs font-medium text-tomato hover:underline">
              Bỏ ảnh
            </button>
          )}
        </div>
      )}
      {status === "error" && <p className="text-xs text-tomato">{error}</p>}
    </div>
  );
}
