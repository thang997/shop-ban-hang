"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { trackPixel } from "@/components/meta-pixel";
import { savingPercent, type SizeOption } from "@/lib/product-display";

type Pkg = { id: string; label: string; price: number; compareAtPrice?: number | null };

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

const noopSubscribe = () => () => {};

export function OrderForm({
  productName,
  packages,
  sizes = [],
}: {
  productName: string;
  packages: Pkg[];
  sizes?: SizeOption[];
}) {
  const router = useRouter();
  const [packageId, setPackageId] = useState(packages[0]?.id ?? "");
  const [size, setSize] = useState(sizes.length === 1 ? sizes[0].code : "");
  const [sizeMissing, setSizeMissing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sizeGroup = useRef<HTMLFieldSetElement>(null);
  // Chỉ cho bấm khi JS đã chạy: tránh trình duyệt tự gửi form kiểu mặc định
  // (sẽ đưa họ tên, SĐT, địa chỉ lên thanh địa chỉ)
  const ready = useSyncExternalStore(noopSubscribe, () => true, () => false);

  useEffect(() => {
    rememberUtm();
  }, []);

  const selected = packages.find((p) => p.id === packageId);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    if (sizes.length > 0 && !size) {
      setSizeMissing(true);
      sizeGroup.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      sizeGroup.current?.querySelector("input")?.focus({ preventScroll: true });
      return;
    }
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
          size: size || undefined,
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
        setError(data.error ?? "Chưa gửi được đơn, bạn thử lại hoặc gọi hotline nhé");
        return;
      }
      trackPixel(
        "Lead",
        { content_name: productName, value: selected?.price ?? 0, currency: "VND" },
        eventId,
      );
      router.push(`/cam-on?ma=${encodeURIComponent(data.code ?? "")}`);
    } catch {
      setError("Mạng đang chập chờn, đơn chưa gửi được. Bạn bấm đặt lại nhé");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      id="dat-hang"
      onSubmit={onSubmit}
      method="post"
      className="scroll-mt-20 rounded-[32px] bg-white p-5 shadow-[0_18px_40px_-24px_rgba(22,32,74,0.45)] sm:p-7"
    >
      <h2 className="font-display text-3xl leading-none font-bold">Đặt hàng</h2>
      <p className="mt-1.5 text-sm text-ink-soft">Nhận hàng, xem hàng rồi mới trả tiền</p>

      {sizes.length > 0 && (
        <fieldset ref={sizeGroup} className="mt-6" aria-describedby={sizeMissing ? "loi-size" : undefined}>
          <legend className="font-semibold">Size cho bé</legend>
          <div className="mt-2.5 grid grid-cols-2 gap-2 min-[400px]:grid-cols-4">
            {sizes.map((s) => {
              const on = s.code === size;
              return (
                <label
                  key={s.code}
                  className={`flex cursor-pointer flex-col items-center rounded-2xl border-2 px-2 py-2.5 text-center transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sun ${
                    on ? "border-cobalt bg-cobalt text-white" : "border-ink/12 text-ink hover:border-cobalt/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="size"
                    value={s.code}
                    checked={on}
                    onChange={() => {
                      setSize(s.code);
                      setSizeMissing(false);
                    }}
                    className="sr-only"
                  />
                  <span className="font-display text-xl leading-none font-bold">{s.code}</span>
                  {s.age && <span className={`mt-1 text-xs ${on ? "text-white/90" : "text-ink-soft"}`}>{s.age}</span>}
                  {s.height && <span className={`text-xs ${on ? "text-white/90" : "text-ink-soft"}`}>{s.height}</span>}
                </label>
              );
            })}
          </div>
          {sizeMissing && (
            <p id="loi-size" role="alert" className="mt-2 text-sm font-semibold text-tomato">
              Chọn size cho bé trước khi đặt nhé
            </p>
          )}
        </fieldset>
      )}

      {packages.length > 1 && (
        <fieldset className="mt-6">
          <legend className="font-semibold">Chọn gói</legend>
          <div className="mt-2.5 space-y-2">
            {packages.map((p) => {
              const on = p.id === packageId;
              const pct = savingPercent(p.price, p.compareAtPrice);
              return (
                <label
                  key={p.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3 transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sun ${
                    on ? "border-cobalt bg-paper" : "border-ink/12 hover:border-cobalt/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="package"
                    value={p.id}
                    checked={on}
                    onChange={() => setPackageId(p.id)}
                    className="size-5 shrink-0 accent-cobalt"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{p.label}</span>
                    {pct && (
                      <span className="mt-1 inline-block rounded-md bg-sun px-1.5 py-0.5 text-xs font-bold text-ink">
                        Tiết kiệm {pct}%
                      </span>
                    )}
                  </span>
                  <span className="text-right tabular-nums">
                    <span className="block font-display text-xl leading-none font-bold text-tomato">{formatVnd(p.price)}</span>
                    {p.compareAtPrice && p.compareAtPrice > p.price && (
                      <s className="text-xs text-ink-soft">{formatVnd(p.compareAtPrice)}</s>
                    )}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      <fieldset className="mt-6 space-y-3">
        <legend className="mb-2.5 font-semibold">Thông tin nhận hàng</legend>
        <input name="name" required placeholder="Họ và tên" aria-label="Họ và tên" autoComplete="name" className="input" />
        <input
          name="phone"
          required
          type="tel"
          inputMode="tel"
          placeholder="Số điện thoại"
          aria-label="Số điện thoại"
          autoComplete="tel"
          className="input"
        />
        <textarea
          name="address"
          required
          rows={2}
          placeholder="Địa chỉ: số nhà, đường, phường/xã, tỉnh/thành"
          aria-label="Địa chỉ nhận hàng"
          autoComplete="street-address"
          className="input resize-none"
        />
        <input name="note" placeholder="Ghi chú cho shop (không bắt buộc)" aria-label="Ghi chú" className="input" />
        {/* ô bẫy bot — ẩn với người dùng */}
        <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      </fieldset>

      {error && (
        <p role="alert" className="mt-4 rounded-2xl bg-tomato/10 px-4 py-3 text-sm font-semibold text-tomato">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={!ready || submitting || !packageId}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-cobalt py-4 font-display text-xl font-bold text-white shadow-[0_10px_20px_-12px_rgba(35,70,217,0.9)] transition-colors hover:bg-cobalt-deep focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sun disabled:opacity-60"
      >
        {submitting ? "Đang gửi đơn..." : <>Đặt hàng{selected && <span className="tabular-nums">· {formatVnd(selected.price)}</span>}</>}
      </button>
      <p className="mt-3 text-center text-xs text-ink-soft">
        Miễn phí giao hàng · Nhân viên gọi xác nhận trong ngày
      </p>
    </form>
  );
}
