import Link from "next/link";
import { Suspense } from "react";
import { BarChartIcon, BoxIcon, CartIcon, DollarIcon, type IconProps } from "@/components/admin/icons";
import { Card, PageHeader, TableCard } from "@/components/admin/ui";
import { OrderStatus } from "@/generated/prisma/enums";
import { requireAdmin } from "@/lib/admin-guard";
import { db } from "@/lib/db";
import { formatVnd } from "@/lib/format";
import { ALL_STATUSES, STATUS_BADGE, STATUS_LABEL } from "@/lib/order-status";
import { compactVnd, daysAgo, DONE_STATUSES, getSummary } from "@/lib/report";

const RANGES = [7, 30, 90];
const TZ = "Asia/Ho_Chi_Minh";

export default function ReportPage({ searchParams }: PageProps<"/admin/bao-cao">) {
  return (
    <Suspense fallback={<p className="text-ink-soft">Đang tải số liệu...</p>}>
      <Report searchParams={searchParams} />
    </Suspense>
  );
}

/** Khoá ngày theo giờ Việt Nam: "2026-12-14" */
const dayKey = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d);

async function Report({ searchParams }: { searchParams: PageProps<"/admin/bao-cao">["searchParams"] }) {
  await requireAdmin();
  const { ngay } = await searchParams;
  const days = RANGES.includes(Number(ngay)) ? Number(ngay) : 7;
  const since = daysAgo(days);

  const [s, byCampaign, doneOrders] = await Promise.all([
    getSummary(days),
    db.order.groupBy({
      by: ["utmSource", "utmCampaign", "status"],
      where: { createdAt: { gte: since } },
      _count: true,
      _sum: { codAmount: true },
    }),
    db.order.findMany({
      where: { createdAt: { gte: since }, status: { in: DONE_STATUSES } },
      select: { createdAt: true, codAmount: true },
    }),
  ]);

  // doanh thu thực theo ngày đặt đơn
  const daily = Array.from({ length: days }, (_, i) => {
    const date = daysAgo(days - 1 - i);
    return { key: dayKey(date), date, revenue: 0 };
  });
  for (const o of doneOrders) {
    const bucket = daily.find((d) => d.key === dayKey(o.createdAt));
    if (bucket) bucket.revenue += o.codAmount;
  }
  const maxDay = Math.max(1, ...daily.map((d) => d.revenue));
  const labelEvery = days <= 7 ? 1 : days <= 30 ? 5 : 15;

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
    if (DONE_STATUSES.includes(row.status)) {
      c.done += row._count;
      c.revenue += row._sum.codAmount ?? 0;
    }
    if (row.status === OrderStatus.RETURNED) c.returned += row._count;
    campaigns.set(key, c);
  }
  const campaignRows = [...campaigns.values()].sort((a, b) => b.revenue - a.revenue || b.orders - a.orders);

  return (
    <div className="mx-auto max-w-(--breakpoint-2xl)">
      <PageHeader
        title="Báo cáo"
        actions={
          <nav aria-label="Khoảng thời gian" className="inline-flex gap-0.5 rounded-lg bg-gray-100 p-0.5">
            {RANGES.map((d) => (
              <Link
                key={d}
                href={`/admin/bao-cao?ngay=${d}`}
                aria-current={d === days ? "page" : undefined}
                className={`inline-flex h-9 items-center rounded-md px-3 text-sm font-medium ${d === days ? "bg-white text-ink shadow-theme-xs" : "text-ink-soft hover:text-ink"}`}
              >
                {d} ngày
              </Link>
            ))}
          </nav>
        }
      />
      <div className="space-y-6">

      <div className="grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-4">
        <Stat icon={DollarIcon} label="Doanh thu thực" value={compactVnd(s.revenue)} hint="đơn đã giao xong" />
        <Stat icon={CartIcon} label="Đơn giao xong" value={String(s.done)} hint={`trên ${s.total} đơn đặt`} />
        <Stat
          icon={BoxIcon}
          label="Tỉ lệ hoàn"
          value={`${(s.returnRate * 100).toLocaleString("vi-VN", { maximumFractionDigits: 1 })}%`}
          hint="nên dưới 15%"
          warn={s.returnRate > 0.15}
        />
        <Stat icon={BarChartIcon} label="Lãi gộp" value={compactVnd(s.grossProfit)} hint="chưa trừ quảng cáo" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card title="Doanh thu thực theo ngày" description="Tính theo ngày đặt, chỉ đơn đã giao xong">
          <div className="flex h-44 items-end gap-[3px] border-b border-gray-200" role="img" aria-label={`Biểu đồ doanh thu ${days} ngày`}>
            {daily.map((d, i) => {
              const isToday = i === daily.length - 1;
              return (
                <div key={d.key} className="group relative flex h-full flex-1 items-end">
                  <div
                    className={`w-full rounded-t-[3px] ${isToday ? "bg-cobalt" : "bg-cobalt/30 group-hover:bg-cobalt/60"}`}
                    style={{ height: `${Math.max(d.revenue > 0 ? 3 : 0, (d.revenue / maxDay) * 100)}%` }}
                  />
                  <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-md bg-ink px-2 py-1 text-xs whitespace-nowrap text-white group-hover:block">
                    {new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", timeZone: TZ }).format(d.date)}:{" "}
                    {formatVnd(d.revenue)}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="mt-1.5 flex gap-[3px] text-2xs text-ink-soft tabular-nums">
            {daily.map((d, i) => (
              <span key={d.key} className="flex-1 text-center">
                {i === daily.length - 1
                  ? "Nay"
                  : (daily.length - 1 - i) % labelEvery === 0
                    ? new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", timeZone: TZ }).format(d.date)
                    : ""}
              </span>
            ))}
          </div>
        </Card>

        <Card title="Từ doanh thu đến lãi gộp">
          <dl className="space-y-3 text-sm">
            <Line label="Doanh thu thực" value={formatVnd(s.revenue)} />
            <Line label="Giá vốn hàng giao" value={`− ${formatVnd(s.costOfGoods)}`} />
            <Line label="Phí ship (gồm đơn hoàn)" value={`− ${formatVnd(s.shippingCost)}`} />
            <div className="border-t border-gray-100 pt-3">
              <Line label="Lãi gộp" value={formatVnd(s.grossProfit)} strong />
            </div>
          </dl>
          <p className="mt-4 text-xs text-ink-soft">Chưa trừ tiền quảng cáo. Giai đoạn sau sẽ lấy chi phí từ Meta để tính ROAS.</p>
        </Card>
      </div>

      <Card title="Đơn theo trạng thái" description="Bấm để xem danh sách đơn">
        <div className="flex flex-wrap gap-2">
          {ALL_STATUSES.map((st) => (
            <Link key={st} href={`/admin/don-hang?trang-thai=${st}`} className={`badge ${STATUS_BADGE[st]} px-3 py-1.5 text-sm hover:opacity-80`}>
              {STATUS_LABEL[st]} <b className="font-semibold tabular-nums">{s.count(st)}</b>
            </Link>
          ))}
        </div>
      </Card>

      <TableCard title="Theo nguồn và chiến dịch quảng cáo" description={`${days} ngày qua, xếp theo doanh thu thực`}>
        <table className="data-table min-w-[620px] tabular-nums">
          <thead>
            <tr>
              <th>Nguồn</th>
              <th>Chiến dịch</th>
              <th className="text-right">Đơn</th>
              <th className="text-right">Giao xong</th>
              <th className="text-right">Hoàn</th>
              <th className="text-right">Doanh thu thực</th>
            </tr>
          </thead>
          <tbody>
            {campaignRows.map((c) => (
              <tr key={`${c.source}|${c.campaign}`}>
                <td>
                  <span className="badge badge-light">{c.source}</span>
                </td>
                <td className="text-ink">{c.campaign}</td>
                <td className="text-right">{c.orders}</td>
                <td className="text-right">{c.done}</td>
                <td className="text-right">{c.returned > 0 ? <span className="badge badge-error">{c.returned}</span> : 0}</td>
                <td className="text-right font-semibold text-ink">{formatVnd(c.revenue)}</td>
              </tr>
            ))}
            {campaignRows.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-ink-soft">
                  Chưa có đơn trong {days} ngày qua
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </TableCard>
      </div>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  hint,
  warn,
}: {
  icon: (p: IconProps) => React.ReactNode;
  label: string;
  value: string;
  hint: string;
  warn?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 md:p-6">
      <div className={`grid size-10 place-items-center rounded-xl md:size-12 ${warn ? "bg-red-50 text-red-700" : "bg-gray-100 text-ink"}`}>
        <Icon aria-hidden className="size-5 md:size-6" />
      </div>
      <p className="mt-4 text-sm text-ink-soft md:mt-5">{label}</p>
      <p className={`mt-1 text-xl font-bold tabular-nums md:text-2xl ${warn ? "text-tomato-deep" : "text-ink"}`}>{value}</p>
      <p className={`mt-2 inline-flex badge ${warn ? "badge-error" : "badge-light"}`}>{hint}</p>
    </div>
  );
}

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className={strong ? "font-semibold" : "text-ink-soft"}>{label}</dt>
      <dd className={`tabular-nums ${strong ? "text-lg font-semibold" : ""}`}>{value}</dd>
    </div>
  );
}
