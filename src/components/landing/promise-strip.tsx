import { PackageOpen, RefreshCcw, Truck } from "lucide-react";
import { PROMISES } from "@/lib/product-display";

const ICON = { ship: Truck, check: PackageOpen, return: RefreshCcw } as const;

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
