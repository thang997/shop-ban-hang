import Link from "next/link";
import { Suspense } from "react";
import { OrderStatus } from "@/generated/prisma/enums";
import { requireAdmin } from "@/lib/admin-guard";
import { db } from "@/lib/db";
import { formatVnd } from "@/lib/format";
import { ALL_STATUSES, STATUS_COLOR, STATUS_LABEL } from "@/lib/order-status";

const RANGES = [7, 30, 90];
const DONE = [OrderStatus.DELIVERED, OrderStatus.PAID] as OrderStatus[];

export default function DashboardPage({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<p className="text-zinc-500">Đang tải số liệu...</p>}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}

async function Dashboard({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  await requireAdmin();
  const { ngay } = await searchParams;
  const days = RANGES.includes(Number(ngay)) ? Number(ngay) : 30;
  const since = daysAgo(days);
  const where = { createdAt: { gte: since } };

  const [byStatus, byCampaign, doneOrders, stock, products] = await Promise.all([
    db.order.groupBy({ by: ["status"], where, _count: true, _sum: { codAmount: true } }),
    db.order.groupBy({
      by: ["utmSource", "utmCampaign", "status"],
      where,
      _count: true,
      _sum: { codAmount: true },
    }),
    db.order.findMany({
      where: { ...where, status: { in: [...DONE, OrderStatus.RETURNED] } },
      select: { status: true, shippingFee: true, items: { select: { quantity: true, unitCost: true } } },
    }),
    db.stockMove.groupBy({ by: ["productId"], _sum: { quantity: true } }),
    db.product.findMany({ where: { isActive: true }, select: { id: true, name: true } }),
  ]);

  const count = (s: OrderStatus) => byStatus.find((r) => r.status === s)?._count ?? 0;
  const total = byStatus.reduce((n, r) => n + r._count, 0);
  const done = DONE.reduce((n, s) => n + count(s), 0);
  const returned = count(OrderStatus.RETURNED);
  const revenue = byStatus
    .filter((r) => DONE.includes(r.status))
    .reduce((n, r) => n + (r._sum.codAmount ?? 0), 0);
  const costOfGoods = doneOrders
    .filter((o) => DONE.includes(o.status))
    .reduce((n, o) => n + o.items.reduce((m, i) => m + i.quantity * i.unitCost, 0), 0);
  const shippingCost = doneOrders.reduce((n, o) => n + o.shippingFee, 0); // gồm cả phí ship đơn hoàn
  const returnRate = done + returned > 0 ? returned / (done + returned) : 0;

  // gom theo chiến dịch quảng cáo
  const campaigns = new Map<string, { source: string; campaign: string; orders: number; done: number; returned: number; revenue: number }>();
  for (const row of byCampaign) {
    const key = `${row.utmSource ?? ""}|${row.utmCampaign ?? ""}`;
    const c = campaigns.get(key) ?? {
      source: row.utmSource ?? "(không rõ)",
      campaign: row.utmCampaign ?? "(không rõ)",
      orders: 0,
      done: 0,
      returned: 0,
      revenue: 0,
    };
    c.orders += row._count;
    if (DONE.includes(row.status)) {
      c.done += row._count;
      c.revenue += row._sum.codAmount ?? 0;
    }
    if (row.status === OrderStatus.RETURNED) c.returned += row._count;
    campaigns.set(key, c);
  }

  const stockOf = (id: string) => stock.find((s) => s.productId === id)?._sum.quantity ?? 0;
  const lowStock = products.filter((p) => stockOf(p.id) < 10);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Tổng quan {days} ngày</h1>
        <div className="flex gap-2">
          {RANGES.map((d) => (
            <Link key={d} href={`/admin?ngay=${d}`} className={d === days ? "btn" : "btn-outline"}>
              {d} ngày
            </Link>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Tổng đơn" value={String(total)} />
        <Stat label="Giao thành công" value={String(done)} />
        <Stat label="Tỉ lệ hoàn" value={`${(returnRate * 100).toFixed(1)}%`} warn={returnRate > 0.2} />
        <Stat label="Doanh thu thực (đã giao)" value={formatVnd(revenue)} />
        <Stat label="Giá vốn" value={formatVnd(costOfGoods)} />
        <Stat label="Phí ship" value={formatVnd(shippingCost)} />
        <Stat
          label="Lãi gộp (chưa trừ quảng cáo)"
          value={formatVnd(revenue - costOfGoods - shippingCost)}
        />
        <Stat label="Chờ xác nhận" value={String(count(OrderStatus.NEW))} warn={count(OrderStatus.NEW) > 0} />
      </div>

      <section>
        <h2 className="mb-3 font-semibold">Đơn theo trạng thái</h2>
        <div className="flex flex-wrap gap-2">
          {ALL_STATUSES.map((s) => (
            <Link key={s} href={`/admin/don-hang?trang-thai=${s}`} className={`rounded-full px-3 py-1 text-sm ${STATUS_COLOR[s]}`}>
              {STATUS_LABEL[s]}: <b>{count(s)}</b>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-semibold">Hiệu quả theo nguồn / chiến dịch (UTM)</h2>
        <div className="overflow-x-auto rounded-lg border bg-white">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-left">
              <tr>
                <th className="p-3">Nguồn</th>
                <th className="p-3">Chiến dịch</th>
                <th className="p-3 text-right">Đơn</th>
                <th className="p-3 text-right">Giao thành công</th>
                <th className="p-3 text-right">Hoàn</th>
                <th className="p-3 text-right">Doanh thu thực</th>
              </tr>
            </thead>
            <tbody>
              {[...campaigns.values()]
                .sort((a, b) => b.revenue - a.revenue)
                .map((c) => (
                  <tr key={`${c.source}|${c.campaign}`} className="border-t">
                    <td className="p-3">{c.source}</td>
                    <td className="p-3">{c.campaign}</td>
                    <td className="p-3 text-right">{c.orders}</td>
                    <td className="p-3 text-right">{c.done}</td>
                    <td className="p-3 text-right">{c.returned}</td>
                    <td className="p-3 text-right">{formatVnd(c.revenue)}</td>
                  </tr>
                ))}
              {campaigns.size === 0 && (
                <tr>
                  <td colSpan={6} className="p-3 text-center text-zinc-500">
                    Chưa có đơn
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-zinc-500">
          Giai đoạn 2: tự lấy chi phí quảng cáo từ Meta để tính chi phí / đơn và ROAS thật.
        </p>
      </section>

      {lowStock.length > 0 && (
        <section className="rounded-lg border border-amber-300 bg-amber-50 p-4">
          <h2 className="mb-2 font-semibold">⚠ Sắp hết hàng (dưới 10)</h2>
          <ul className="text-sm">
            {lowStock.map((p) => (
              <li key={p.id}>
                {p.name}: còn <b>{stockOf(p.id)}</b>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Stat({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <div className={`rounded-lg border bg-white p-4 ${warn ? "border-amber-400" : ""}`}>
      <p className="text-sm text-zinc-500">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </div>
  );
}

function daysAgo(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}
