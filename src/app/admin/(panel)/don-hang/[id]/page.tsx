import { ArrowRight, ChevronLeft, MessageCircle, Phone, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { toggleBlacklist, updateOrderStatus, updateShipping } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin-guard";
import { db } from "@/lib/db";
import { formatDateTime, formatVnd } from "@/lib/format";
import { NEXT_STATUS, STATUS_COLOR, STATUS_LABEL } from "@/lib/order-status";

export default function OrderDetailPage(props: PageProps<"/admin/don-hang/[id]">) {
  return (
    <Suspense fallback={<p className="text-ink-soft">Đang tải đơn...</p>}>
      <OrderDetail {...props} />
    </Suspense>
  );
}

async function OrderDetail({ params, searchParams }: PageProps<"/admin/don-hang/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const { loi } = await searchParams;

  const order = await db.order.findUnique({
    where: { id },
    include: {
      items: true,
      customer: {
        include: {
          orders: { select: { id: true, code: true, status: true, createdAt: true }, orderBy: { createdAt: "desc" } },
        },
      },
      history: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!order) notFound();

  const pastOrders = order.customer.orders.filter((o) => o.id !== order.id);
  const returnedBefore = pastOrders.filter((o) => o.status === "RETURNED").length;
  const zaloPhone = order.shipPhone.replace(/^0/, "84");

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <Link href="/admin/don-hang" className="inline-flex items-center gap-1 text-sm font-medium text-ink-soft hover:text-cobalt">
        <ChevronLeft aria-hidden className="size-4" />
        Đơn hàng
      </Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl leading-none font-bold tabular-nums">{order.code}</h1>
        <span className={`rounded-full px-3 py-1 text-sm font-medium ${STATUS_COLOR[order.status]}`}>{STATUS_LABEL[order.status]}</span>
      </div>

      {typeof loi === "string" && <p className="rounded-xl bg-tomato/10 px-4 py-3 text-sm font-medium text-tomato">{loi}</p>}

      {(order.customer.isBlacklist || returnedBefore > 0) && (
        <p className="flex items-start gap-2 rounded-xl bg-tomato/10 px-4 py-3 text-sm text-tomato">
          <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>
            {order.customer.isBlacklist && <b className="font-semibold">Khách trong danh sách bom hàng. </b>}
            {returnedBefore > 0 && `Đã hoàn ${returnedBefore} đơn trước đây. Gọi kỹ trước khi gửi.`}
          </span>
        </p>
      )}

      {NEXT_STATUS[order.status].length > 0 && (
        <section className="panel" aria-labelledby="buoc-tiep">
          <h2 id="buoc-tiep" className="font-semibold">
            Bước tiếp theo
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {NEXT_STATUS[order.status].map((to) => {
              const danger = to === "CANCELLED" || to === "RETURNED";
              return (
                <form key={to} action={updateOrderStatus}>
                  <input type="hidden" name="id" value={order.id} />
                  <input type="hidden" name="to" value={to} />
                  <button className={danger ? "btn-outline text-tomato hover:border-tomato/40 hover:bg-tomato/5" : "btn"}>
                    {STATUS_LABEL[to]}
                    {!danger && <ArrowRight aria-hidden className="size-4" />}
                  </button>
                </form>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-ink-soft">
            Chuyển sang Đang giao sẽ tự trừ kho. Hoàn hàng tự cộng lại kho. Giao thành công gửi sự kiện mua hàng lên Meta.
          </p>
        </section>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <section className="panel space-y-3 text-sm" aria-labelledby="khach">
          <h2 id="khach" className="font-semibold">
            Khách hàng
          </h2>
          <div>
            <p className="text-base font-semibold">{order.shipName}</p>
            <p className="mt-0.5 text-ink-soft">{order.shipAddress}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={`tel:${order.shipPhone}`} className="btn-outline btn-sm tabular-nums">
              <Phone aria-hidden className="size-3.5" />
              {order.shipPhone}
            </a>
            <a href={`https://zalo.me/${zaloPhone}`} target="_blank" rel="noreferrer" className="btn-outline btn-sm">
              <MessageCircle aria-hidden className="size-3.5" />
              Zalo
            </a>
          </div>
          {order.note && (
            <p className="rounded-xl bg-sun-soft px-3 py-2">
              <span className="font-medium">Khách ghi chú:</span> {order.note}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink/8 pt-3">
            <p className="text-ink-soft">Đã đặt {order.customer.orders.length} đơn</p>
            <form action={toggleBlacklist}>
              <input type="hidden" name="customerId" value={order.customerId} />
              <input type="hidden" name="orderId" value={order.id} />
              <button className={`btn-outline btn-sm ${order.customer.isBlacklist ? "" : "text-tomato"}`}>
                {order.customer.isBlacklist ? "Bỏ khỏi danh sách bom hàng" : "Đánh dấu bom hàng"}
              </button>
            </form>
          </div>
        </section>

        <section className="panel text-sm" aria-labelledby="don">
          <h2 id="don" className="font-semibold">
            Hàng trong đơn
          </h2>
          <ul className="mt-3 divide-y divide-ink/6">
            {order.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-3 py-2 first:pt-0">
                <span>
                  {i.label}
                  <span className="block text-xs text-ink-soft">{i.quantity} sản phẩm</span>
                </span>
                <span className="tabular-nums">{formatVnd(i.price)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex items-baseline justify-between border-t border-ink/8 pt-3">
            <span className="font-medium">Thu COD</span>
            <span className="font-display text-2xl font-bold text-tomato tabular-nums">{formatVnd(order.codAmount)}</span>
          </div>
          <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-xs text-ink-soft">
            <dt>Đặt lúc</dt>
            <dd className="text-ink tabular-nums">{formatDateTime(order.createdAt)}</dd>
            <dt>Nguồn</dt>
            <dd className="text-ink">{[order.utmSource, order.utmCampaign, order.utmContent].filter(Boolean).join(" / ") || "Không rõ"}</dd>
          </dl>
        </section>
      </div>

      <section className="panel" aria-labelledby="van-chuyen">
        <h2 id="van-chuyen" className="font-semibold">
          Vận chuyển
        </h2>
        <form action={updateShipping} className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <input type="hidden" name="id" value={order.id} />
          <label className="field">
            Hãng vận chuyển
            <select name="carrier" defaultValue={order.carrier ?? ""} className="admin-input">
              <option value="">Chưa chọn</option>
              <option value="GHN">GHN</option>
              <option value="GHTK">GHTK</option>
              <option value="VTP">Viettel Post</option>
              <option value="JT">J&amp;T</option>
              <option value="SPX">SPX</option>
            </select>
          </label>
          <label className="field">
            Mã vận đơn
            <input name="trackingNo" defaultValue={order.trackingNo ?? ""} placeholder="GHN123456" className="admin-input" />
          </label>
          <label className="field">
            Phí ship shop trả
            <span className="relative">
              <input
                name="shippingFee"
                inputMode="numeric"
                defaultValue={order.shippingFee || ""}
                placeholder="30000"
                className="admin-input pr-8 text-right tabular-nums"
              />
              <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-sm text-ink-soft">đ</span>
            </span>
          </label>
          <label className="field">
            Ghi chú
            <input name="note" defaultValue={order.note ?? ""} className="admin-input" />
          </label>
          <div className="flex justify-end sm:col-span-2 lg:col-span-4">
            <button className="btn">Lưu vận chuyển</button>
          </div>
        </form>
      </section>

      <section className="panel text-sm" aria-labelledby="lich-su">
        <h2 id="lich-su" className="font-semibold">
          Lịch sử
        </h2>
        <ol className="mt-3 space-y-3 border-l-2 border-ink/8 pl-4">
          {order.history.map((h) => (
            <li key={h.id} className="relative">
              <span aria-hidden className="absolute top-1.5 -left-[21px] size-2 rounded-full bg-cobalt" />
              <p>
                {h.from ? <span className="text-ink-soft">{STATUS_LABEL[h.from]} sang </span> : null}
                <b className="font-semibold">{STATUS_LABEL[h.to]}</b>
              </p>
              <p className="text-xs text-ink-soft tabular-nums">
                {formatDateTime(h.createdAt)}
                {h.note && ` · ${h.note}`}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
