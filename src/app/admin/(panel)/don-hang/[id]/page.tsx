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
    <Suspense fallback={<p className="text-zinc-500">Đang tải đơn...</p>}>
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
    <div className="max-w-4xl space-y-6">
      <Link href="/admin/don-hang" className="text-sm text-zinc-500">
        ← Danh sách đơn
      </Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-mono text-2xl font-bold">{order.code}</h1>
        <span className={`rounded-full px-3 py-1 text-sm ${STATUS_COLOR[order.status]}`}>
          {STATUS_LABEL[order.status]}
        </span>
      </div>

      {typeof loi === "string" && <p className="rounded bg-rose-50 p-3 text-sm text-rose-700">{loi}</p>}

      {(order.customer.isBlacklist || returnedBefore > 0) && (
        <p className="rounded border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800">
          ⚠ Cảnh báo: {order.customer.isBlacklist && "khách trong danh sách bom hàng. "}
          {returnedBefore > 0 && `Đã hoàn ${returnedBefore} đơn trước đây.`}
        </p>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <section className="space-y-1 rounded-lg border bg-white p-4 text-sm">
          <h2 className="mb-2 font-semibold">Khách hàng</h2>
          <p className="text-base font-medium">{order.shipName}</p>
          <p>
            <a href={`tel:${order.shipPhone}`} className="text-blue-700 underline">
              {order.shipPhone}
            </a>{" "}
            ·{" "}
            <a href={`https://zalo.me/${zaloPhone}`} target="_blank" rel="noreferrer" className="text-blue-700 underline">
              Zalo
            </a>
          </p>
          <p>{order.shipAddress}</p>
          {order.note && <p className="text-zinc-600">Ghi chú: {order.note}</p>}
          <p className="text-zinc-500">Đã đặt {order.customer.orders.length} đơn</p>
          <form action={toggleBlacklist} className="pt-2">
            <input type="hidden" name="customerId" value={order.customerId} />
            <input type="hidden" name="orderId" value={order.id} />
            <button className="btn-outline">
              {order.customer.isBlacklist ? "Bỏ khỏi danh sách bom hàng" : "Đánh dấu bom hàng"}
            </button>
          </form>
        </section>

        <section className="space-y-1 rounded-lg border bg-white p-4 text-sm">
          <h2 className="mb-2 font-semibold">Đơn hàng</h2>
          {order.items.map((i) => (
            <p key={i.id}>
              {i.label} (x{i.quantity} sp) – {formatVnd(i.price)}
            </p>
          ))}
          <p className="pt-2 text-base">
            Thu COD: <b>{formatVnd(order.codAmount)}</b>
          </p>
          <p className="text-zinc-500">Đặt lúc {formatDateTime(order.createdAt)}</p>
          <p className="text-zinc-500">
            Nguồn: {[order.utmSource, order.utmCampaign, order.utmContent].filter(Boolean).join(" / ") || "—"}
          </p>
        </section>
      </div>

      <section className="rounded-lg border bg-white p-4">
        <h2 className="mb-3 font-semibold">Chuyển trạng thái</h2>
        {NEXT_STATUS[order.status].length === 0 ? (
          <p className="text-sm text-zinc-500">Đơn đã kết thúc.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {NEXT_STATUS[order.status].map((to) => (
              <form key={to} action={updateOrderStatus}>
                <input type="hidden" name="id" value={order.id} />
                <input type="hidden" name="to" value={to} />
                <button className={to === "CANCELLED" || to === "RETURNED" ? "btn-outline" : "btn"}>
                  → {STATUS_LABEL[to]}
                </button>
              </form>
            ))}
          </div>
        )}
        <p className="mt-2 text-xs text-zinc-500">
          Đang giao: tự trừ kho · Hoàn hàng: tự cộng lại kho · Giao thành công: gửi sự kiện Purchase lên Meta
        </p>
      </section>

      <section className="rounded-lg border bg-white p-4">
        <h2 className="mb-3 font-semibold">Vận chuyển</h2>
        <form action={updateShipping} className="grid gap-3 sm:grid-cols-2">
          <input type="hidden" name="id" value={order.id} />
          <label className="text-sm">
            Hãng vận chuyển
            <select name="carrier" defaultValue={order.carrier ?? ""} className="admin-input mt-1">
              <option value="">—</option>
              <option value="GHN">GHN</option>
              <option value="GHTK">GHTK</option>
              <option value="VTP">Viettel Post</option>
              <option value="JT">J&amp;T</option>
              <option value="SPX">SPX</option>
            </select>
          </label>
          <label className="text-sm">
            Mã vận đơn
            <input name="trackingNo" defaultValue={order.trackingNo ?? ""} className="admin-input mt-1" />
          </label>
          <label className="text-sm">
            Phí ship shop trả (đ)
            <input name="shippingFee" inputMode="numeric" defaultValue={order.shippingFee} className="admin-input mt-1" />
          </label>
          <label className="text-sm">
            Ghi chú
            <input name="note" defaultValue={order.note ?? ""} className="admin-input mt-1" />
          </label>
          <div>
            <button className="btn">Lưu</button>
          </div>
        </form>
      </section>

      <section className="rounded-lg border bg-white p-4 text-sm">
        <h2 className="mb-3 font-semibold">Lịch sử</h2>
        <ul className="space-y-1">
          {order.history.map((h) => (
            <li key={h.id}>
              <span className="text-zinc-500">{formatDateTime(h.createdAt)}</span> –{" "}
              {h.from ? `${STATUS_LABEL[h.from]} → ` : ""}
              <b>{STATUS_LABEL[h.to]}</b>
              {h.note && ` (${h.note})`}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
