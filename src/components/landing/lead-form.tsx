"use client";

import { useState, useSyncExternalStore } from "react";
import { loadUtm } from "@/components/order-form";

const noopSubscribe = () => () => {};

/** Khách chưa muốn đặt ngay: để lại SĐT hoặc email, shop gọi/nhắn tư vấn. */
export function LeadForm({ productId, className = "" }: { productId?: string; className?: string }) {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const ready = useSyncExternalStore(noopSubscribe, () => true, () => false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    setState("sending");
    setError(null);
    const form = new FormData(event.currentTarget);
    const utm = loadUtm();
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contact: form.get("contact"),
          message: form.get("message"),
          website: form.get("website"),
          productId,
          sourceUrl: window.location.href,
          utm_source: utm.utm_source,
          utm_campaign: utm.utm_campaign,
        }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!data.ok) {
        setError(data.error ?? "Chưa gửi được, bạn thử lại nhé");
        setState("idle");
        return;
      }
      setState("done");
    } catch {
      setError("Mạng đang chập chờn, bạn bấm gửi lại nhé");
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <div role="status" className={`rounded-card bg-sun-soft p-5 ${className}`}>
        <p className="font-display text-xl font-bold">Shop đã nhận thông tin</p>
        <p className="mt-1 text-sm text-ink-soft">Nhân viên sẽ liên hệ tư vấn size cho bé trong giờ làm việc.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} method="post" className={`rounded-card bg-sun-soft p-5 ${className}`}>
      <h2 className="font-display text-xl leading-tight font-bold">Chưa chắc size cho bé?</h2>
      <p className="mt-1 text-sm text-ink-soft">Để lại số điện thoại hoặc email, shop liên hệ tư vấn miễn phí.</p>
      <div className="mt-4 space-y-2.5">
        <input
          name="contact"
          required
          placeholder="Số điện thoại hoặc email"
          aria-label="Số điện thoại hoặc email"
          autoComplete="tel"
          className="input"
        />
        <input
          name="message"
          placeholder="Bé cao, nặng bao nhiêu? (không bắt buộc)"
          aria-label="Câu hỏi cho shop"
          className="input"
        />
        <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      </div>
      {error && (
        <p role="alert" className="alert-error mt-3">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={!ready || state === "sending"}
        className="mt-3 w-full rounded-2xl border-2 border-ink bg-white py-3 font-semibold text-ink transition-colors hover:bg-ink hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-cobalt disabled:opacity-60"
      >
        {state === "sending" ? "Đang gửi..." : "Nhờ shop tư vấn"}
      </button>
    </form>
  );
}
