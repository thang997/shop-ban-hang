"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { trackPixel } from "@/components/meta-pixel";

type Pkg = { id: string; label: string; price: number };

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"] as const;
const UTM_STORAGE = "shop_utm";

const formatVnd = (n: number) => `${new Intl.NumberFormat("vi-VN").format(n)}đ`;

function readCookie(name: string) {
  return document.cookie.split("; ").find((c) => c.startsWith(`${name}=`))?.split("=")[1];
}

/**
 * Lưu UTM của lần vào trang đầu tiên (khách có thể lướt sang trang khác rồi
 * mới đặt) để đơn hàng luôn biết đến từ quảng cáo nào.
 */
function rememberUtm() {
  const params = new URLSearchParams(window.location.search);
  const fromUrl: Record<string, string> = {};
  for (const key of UTM_KEYS) {
    const value = params.get(key);
    if (value) fromUrl[key] = value;
  }
  if (Object.keys(fromUrl).length > 0) {
    localStorage.setItem(UTM_STORAGE, JSON.stringify(fromUrl));
  }
}

function loadUtm(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(UTM_STORAGE) ?? "{}");
  } catch {
    return {};
  }
}

/** _fbc: tạo từ fbclid nếu Pixel chưa kịp ghi cookie */
function getFbc(utm: Record<string, string>) {
  const cookie = readCookie("_fbc");
  if (cookie) return cookie;
  return utm.fbclid ? `fb.1.${Date.now()}.${utm.fbclid}` : undefined;
}

export function OrderForm({ productName, packages }: { productName: string; packages: Pkg[] }) {
  const router = useRouter();
  const [packageId, setPackageId] = useState(packages[0]?.id ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    rememberUtm();
  }, []);

  const selected = packages.find((p) => p.id === packageId);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);

    const form = new FormData(event.currentTarget);
    const utm = loadUtm();
    const eventId = crypto.randomUUID();

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId,
          quantity: 1,
          name: form.get("name"),
          phone: form.get("phone"),
          address: form.get("address"),
          note: form.get("note"),
          website: form.get("website"),
          eventId,
          sourceUrl: window.location.href,
          ...utm,
          fbc: getFbc(utm),
          fbp: readCookie("_fbp"),
        }),
      });
      const data = (await res.json()) as { ok: boolean; code?: string; error?: string };
      if (!data.ok) {
        setError(data.error ?? "Có lỗi xảy ra, vui lòng thử lại");
        return;
      }
      trackPixel(
        "Lead",
        { content_name: productName, value: selected?.price ?? 0, currency: "VND" },
        eventId,
      );
      router.push(`/cam-on?ma=${encodeURIComponent(data.code ?? "")}`);
    } catch {
      setError("Mất kết nối, vui lòng thử lại");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      id="dat-hang"
      onSubmit={onSubmit}
      className="w-full rounded-2xl border-2 border-brand bg-white p-5 shadow-lg sm:p-6"
    >
      <h2 className="mb-1 text-center text-xl font-bold uppercase text-brand">Đặt hàng ngay</h2>
      <p className="mb-5 text-center text-sm text-zinc-600">Nhận hàng, kiểm tra rồi mới trả tiền</p>

      <fieldset className="mb-4 space-y-2">
        <legend className="mb-2 text-sm font-semibold">Chọn gói</legend>
        {packages.map((p) => (
          <label
            key={p.id}
            className={`flex cursor-pointer items-center justify-between rounded-lg border px-4 py-3 ${
              p.id === packageId ? "border-brand bg-rose-50" : "border-zinc-300"
            }`}
          >
            <span className="flex items-center gap-2">
              <input
                type="radio"
                name="package"
                value={p.id}
                checked={p.id === packageId}
                onChange={() => setPackageId(p.id)}
                className="accent-brand"
              />
              {p.label}
            </span>
            <span className="font-bold text-brand">{formatVnd(p.price)}</span>
          </label>
        ))}
      </fieldset>

      <div className="space-y-3">
        <input name="name" required placeholder="Họ và tên *" autoComplete="name" className="input" />
        <input
          name="phone"
          required
          type="tel"
          inputMode="tel"
          placeholder="Số điện thoại *"
          autoComplete="tel"
          className="input"
        />
        <textarea
          name="address"
          required
          rows={2}
          placeholder="Địa chỉ nhận hàng (số nhà, đường, phường/xã, tỉnh/thành) *"
          autoComplete="street-address"
          className="input"
        />
        <input name="note" placeholder="Ghi chú (không bắt buộc)" className="input" />
        {/* ô bẫy bot — ẩn với người dùng */}
        <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      </div>

      {error && <p className="mt-3 rounded bg-rose-50 p-2 text-sm text-rose-700">{error}</p>}

      <button
        type="submit"
        disabled={submitting || !packageId}
        className="mt-5 w-full rounded-xl bg-brand py-4 text-lg font-bold uppercase text-white shadow transition hover:brightness-110 disabled:opacity-60"
      >
        {submitting ? "Đang gửi..." : `Đặt hàng${selected ? ` – ${formatVnd(selected.price)}` : ""}`}
      </button>
      <p className="mt-3 text-center text-xs text-zinc-500">
        Miễn phí giao hàng · Nhân viên sẽ gọi xác nhận trong ngày
      </p>
    </form>
  );
}
