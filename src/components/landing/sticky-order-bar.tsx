"use client";

import { useEffect, useState } from "react";

/**
 * Thanh đặt hàng dính đáy màn hình điện thoại. Tự ẩn khi form đặt hàng đang hiện
 * trên màn hình để không che ô nhập.
 */
export function StickyOrderBar({
  priceText,
  note,
}: {
  priceText: string;
  note?: string;
}) {
  const [formVisible, setFormVisible] = useState(false);

  useEffect(() => {
    // ẩn khi nút đặt hàng đầu trang, form đặt hàng hoặc chân trang đang trên màn hình
    const targets = [
      document.getElementById("nut-dat-dau"),
      document.getElementById("dat-hang"),
      document.querySelector("footer"),
    ].filter((el): el is HTMLElement => !!el);
    if (targets.length === 0) return;
    const visible = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target);
          else visible.delete(e.target);
        }
        setFormVisible(visible.size > 0);
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm transition-transform duration-300 ease-out lg:hidden ${
        formVisible ? "translate-y-full" : "translate-y-0"
      }`}
      aria-hidden={formVisible || undefined}
    >
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1 leading-tight">
          {note && <p className="text-xs text-ink-soft">{note}</p>}
          <p className="font-display text-2xl font-bold text-tomato tabular-nums">
            {priceText}
          </p>
        </div>
        <a
          href="#dat-hang"
          tabIndex={formVisible ? -1 : undefined}
          className="rounded-2xl bg-cobalt px-7 py-3.5 font-display text-lg font-bold text-white transition-colors active:bg-cobalt-deep"
        >
          Đặt hàng
        </a>
      </div>
    </div>
  );
}
