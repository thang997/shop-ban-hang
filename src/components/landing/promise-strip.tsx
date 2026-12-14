import { PackageOpen, RefreshCcw, Sparkle, Truck } from "lucide-react";
import { PROMISES } from "@/lib/product-display";

const ICON = { ship: Truck, check: PackageOpen, return: RefreshCcw } as const;

/** Dải cam kết chạy ngang (nền cobalt). Người dùng tắt chuyển động -> đứng yên. */
export function PromiseMarquee() {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {PROMISES.map((p) => (
        <li key={p.key} className="flex items-center gap-3 px-4 font-display text-[15px] font-semibold whitespace-nowrap">
          {p.text}
          <Sparkle aria-hidden className="size-3.5 fill-sun text-sun" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="overflow-hidden bg-cobalt py-2.5 text-white">
      <div className="flex w-max animate-marquee">
        {row(false)}
        {row(true)}
        {row(true)}
        {row(true)}
      </div>
    </div>
  );
}

/** Hàng biểu tượng cam kết, đứng yên — đặt gần nút đặt hàng */
export function PromiseRow({ className = "" }: { className?: string }) {
  return (
    <ul className={`grid grid-cols-3 gap-2 text-center ${className}`}>
      {PROMISES.map((p) => {
        const Icon = ICON[p.key];
        return (
          <li key={p.key} className="flex flex-col items-center gap-1.5 text-xs leading-snug text-ink-soft">
            <span className="grid size-10 place-items-center rounded-full bg-sun-soft text-cobalt">
              <Icon aria-hidden className="size-5" strokeWidth={1.75} />
            </span>
            {p.text}
          </li>
        );
      })}
    </ul>
  );
}
