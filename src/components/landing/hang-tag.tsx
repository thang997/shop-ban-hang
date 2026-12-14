import { formatVnd } from "@/lib/format";

/**
 * Thẻ treo giá như mác quần áo: có lỗ đục và sợi dây.
 * `swing` cho thẻ đung đưa một lần khi trang mở (chỉ dùng ở ảnh chính).
 */
export function HangTag({
  price,
  compareAt,
  prefix,
  size = "md",
  swing = false,
  className = "",
}: {
  price: number;
  compareAt?: number | null;
  prefix?: string;
  size?: "sm" | "md";
  swing?: boolean;
  className?: string;
}) {
  const sm = size === "sm";
  return (
    <div
      className={`pointer-events-none absolute origin-top ${swing ? "animate-tag-swing" : "-rotate-[5deg]"} ${className}`}
    >
      {/* sợi dây */}
      <span
        aria-hidden
        className={`absolute left-1/2 -translate-x-1/2 bg-ink/60 ${sm ? "-top-3 h-4 w-px" : "-top-5 h-6 w-[1.5px]"}`}
      />
      <div
        className={`relative flex flex-col items-center rounded-t-[999px] rounded-b-2xl bg-white text-center shadow-[0_6px_16px_-6px_rgba(22,32,74,0.45)] ${
          sm ? "min-w-[66px] px-2 pt-3.5 pb-1.5" : "min-w-[112px] px-4 pt-6 pb-3"
        }`}
      >
        {/* lỗ đục */}
        <span
          aria-hidden
          className={`absolute left-1/2 -translate-x-1/2 rounded-full border-2 border-ink/20 bg-paper ${
            sm ? "top-1 size-1.5" : "top-2 size-3"
          }`}
        />
        {prefix && <span className={`text-ink-soft ${sm ? "text-[9px] leading-tight" : "text-xs"}`}>{prefix}</span>}
        <span
          className={`font-display font-bold leading-none text-tomato tabular-nums ${sm ? "text-[15px]" : "text-2xl"}`}
        >
          {formatVnd(price)}
        </span>
        {compareAt && compareAt > price && (
          <s className={`mt-0.5 text-ink-soft tabular-nums ${sm ? "text-[9px]" : "text-xs"}`}>{formatVnd(compareAt)}</s>
        )}
      </div>
    </div>
  );
}
