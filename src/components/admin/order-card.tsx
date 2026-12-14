import { Phone } from "lucide-react";
import Link from "next/link";
import { updateOrderStatus } from "@/app/admin/actions";
import { OrderStatus } from "@/generated/prisma/enums";
import { customerRisk, PRIMARY_NEXT, waitedFor } from "@/lib/admin-orders";
import { formatVnd } from "@/lib/format";
import { STATUS_COLOR, STATUS_LABEL } from "@/lib/order-status";

export type CardOrder = {
  id: string;
  code: string;
  status: OrderStatus;
  shipName: string;
  shipPhone: string;
  shipAddress: string;
  codAmount: number;
  createdAt: Date;
  items: { id: string; label: string }[];
  customer: { isBlacklist: boolean; orders: { id: string; status: OrderStatus }[] };
};

/**
 * Thẻ đơn hàng: đủ thông tin để gọi khách và xử lý ngay, không cần mở chi tiết.
 * `back` là trang quay về sau khi bấm nút.
 */
export function OrderCard({ order: o, back, now, showStatus = false }: { order: CardOrder; back: string; now: number; showStatus?: boolean }) {
  const risk = customerRisk(o.id, o.customer);
  const next = PRIMARY_NEXT[o.status];
  return (
    <article className="rounded-2xl bg-white p-4 shadow-[0_1px_2px_rgba(22,32,74,0.06)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link href={`/admin/don-hang/${o.id}`} className="font-semibold text-ink hover:text-cobalt">
            {o.shipName}
          </Link>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {risk.blacklisted && <Tag tone="danger">Bom hàng</Tag>}
            {!risk.blacklisted && risk.returned > 0 && <Tag tone="danger">Từng hoàn {risk.returned} đơn</Tag>}
            {risk.previous > 0 && risk.returned === 0 && !risk.blacklisted && <Tag tone="info">Khách quen · {risk.previous} đơn</Tag>}
            {showStatus && <span className={`rounded-full px-2 py-0.5 text-xs ${STATUS_COLOR[o.status]}`}>{STATUS_LABEL[o.status]}</span>}
          </div>
        </div>
        <span className="shrink-0 text-xs text-ink-soft tabular-nums">{waitedFor(o.createdAt, now)}</span>
      </div>

      <p className="mt-2 text-sm text-ink">{o.items.map((i) => i.label).join(", ")}</p>
      <p className="mt-0.5 line-clamp-2 text-xs text-ink-soft">{o.shipAddress}</p>

      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="font-display text-lg font-bold text-tomato tabular-nums">{formatVnd(o.codAmount)}</span>
        <div className="flex gap-2">
          <a
            href={`tel:${o.shipPhone}`}
            aria-label={`Gọi ${o.shipName} ${o.shipPhone}`}
            className="grid size-10 place-items-center rounded-xl border-2 border-cobalt/25 text-cobalt hover:bg-paper"
          >
            <Phone aria-hidden className="size-[18px]" strokeWidth={2} />
          </a>
          {o.status === OrderStatus.NEW && (
            <form action={updateOrderStatus}>
              <input type="hidden" name="id" value={o.id} />
              <input type="hidden" name="to" value={OrderStatus.CANCELLED} />
              <input type="hidden" name="note" value="Huỷ nhanh từ danh sách" />
              <input type="hidden" name="back" value={back} />
              <button className="h-10 rounded-xl border-2 border-ink/12 px-3 text-sm font-medium text-ink-soft hover:border-tomato/40 hover:text-tomato">
                Huỷ
              </button>
            </form>
          )}
          {next && (
            <form action={updateOrderStatus}>
              <input type="hidden" name="id" value={o.id} />
              <input type="hidden" name="to" value={next.to} />
              <input type="hidden" name="back" value={back} />
              <button className="h-10 rounded-xl bg-cobalt px-4 text-sm font-semibold text-white hover:bg-cobalt-deep">
                {next.label}
              </button>
            </form>
          )}
        </div>
      </div>
    </article>
  );
}

function Tag({ tone, children }: { tone: "danger" | "info"; children: React.ReactNode }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${tone === "danger" ? "bg-tomato/10 text-tomato" : "bg-cobalt/10 text-cobalt"}`}
    >
      {children}
    </span>
  );
}

/** Nút bước tiếp theo dùng trong bảng đơn (máy tính) */
export function NextAction({ id, status, back }: { id: string; status: OrderStatus; back: string }) {
  const next = PRIMARY_NEXT[status];
  if (!next) return null;
  return (
    <form action={updateOrderStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="to" value={next.to} />
      <input type="hidden" name="back" value={back} />
      <button className="h-8 rounded-lg bg-cobalt px-3 text-xs font-semibold whitespace-nowrap text-white hover:bg-cobalt-deep">
        {next.label}
      </button>
    </form>
  );
}

export function RiskTags({ orderId, customer }: { orderId: string; customer: CardOrder["customer"] }) {
  const risk = customerRisk(orderId, customer);
  if (risk.blacklisted) return <Tag tone="danger">Bom hàng</Tag>;
  if (risk.returned > 0) return <Tag tone="danger">Từng hoàn {risk.returned}</Tag>;
  if (risk.previous > 0) return <Tag tone="info">Khách quen</Tag>;
  return null;
}
