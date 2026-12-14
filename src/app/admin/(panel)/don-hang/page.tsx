import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin-guard";
import { db } from "@/lib/db";
import { formatDateTime, formatVnd } from "@/lib/format";
import { ALL_STATUSES, isOrderStatus, STATUS_COLOR, STATUS_LABEL } from "@/lib/order-status";

export default function OrdersPage({ searchParams }: PageProps<"/admin/don-hang">) {
  return (
    <Suspense fallback={<p className="text-zinc-500">Đang tải đơn...</p>}>
      <Orders searchParams={searchParams} />
    </Suspense>
  );
}

async function Orders({ searchParams }: { searchParams: PageProps<"/admin/don-hang">["searchParams"] }) {
  await requireAdmin();
  const sp = await searchParams;
  const status = isOrderStatus(sp["trang-thai"]) ? sp["trang-thai"] : undefined;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";

  const orders = await db.order.findMany({
    where: {
      ...(status && { status }),
      ...(q && {
        OR: [
          { code: { contains: q, mode: "insensitive" } },
          { shipPhone: { contains: q } },
          { shipName: { contains: q, mode: "insensitive" } },
        ],
      }),
    },
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { customer: { select: { isBlacklist: true, _count: { select: { orders: true } } } }, items: true },
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Đơn hàng</h1>

      <div className="flex flex-wrap gap-2">
        <Link href="/admin/don-hang" className={!status ? "btn" : "btn-outline"}>
          Tất cả
        </Link>
        {ALL_STATUSES.map((s) => (
          <Link key={s} href={`/admin/don-hang?trang-thai=${s}`} className={status === s ? "btn" : "btn-outline"}>
            {STATUS_LABEL[s]}
          </Link>
        ))}
      </div>

      <form className="flex max-w-md gap-2">
        {status && <input type="hidden" name="trang-thai" value={status} />}
        <input name="q" defaultValue={q} placeholder="Tìm mã đơn, SĐT, tên..." className="admin-input" />
        <button className="btn">Tìm</button>
      </form>

      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left">
            <tr>
              <th className="p-3">Mã</th>
              <th className="p-3">Khách</th>
              <th className="p-3">Sản phẩm</th>
              <th className="p-3 text-right">Thu COD</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3">Nguồn</th>
              <th className="p-3">Thời gian</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-t hover:bg-zinc-50">
                <td className="p-3 font-mono">
                  <Link href={`/admin/don-hang/${o.id}`} className="text-blue-700 underline">
                    {o.code}
                  </Link>
                </td>
                <td className="p-3">
                  <div className="font-medium">
                    {o.shipName}
                    {o.customer.isBlacklist && (
                      <span className="ml-2 rounded bg-rose-600 px-1.5 text-xs text-white">BOM HÀNG</span>
                    )}
                    {o.customer._count.orders > 1 && (
                      <span className="ml-2 rounded bg-zinc-200 px-1.5 text-xs">{o.customer._count.orders} đơn</span>
                    )}
                  </div>
                  <a href={`tel:${o.shipPhone}`} className="text-zinc-600">
                    {o.shipPhone}
                  </a>
                </td>
                <td className="p-3">{o.items.map((i) => i.label).join(", ")}</td>
                <td className="p-3 text-right font-semibold">{formatVnd(o.codAmount)}</td>
                <td className="p-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs ${STATUS_COLOR[o.status]}`}>
                    {STATUS_LABEL[o.status]}
                  </span>
                </td>
                <td className="p-3 text-xs text-zinc-600">
                  {[o.utmSource, o.utmCampaign, o.utmContent].filter(Boolean).join(" / ") || "—"}
                </td>
                <td className="p-3 text-xs text-zinc-600">{formatDateTime(o.createdAt)}</td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={7} className="p-6 text-center text-zinc-500">
                  Không có đơn
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
