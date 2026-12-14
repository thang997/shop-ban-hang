import { Search } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { NextAction, OrderCard, RiskTags } from "@/components/admin/order-card";
import { requireAdmin } from "@/lib/admin-guard";
import { orderCardInclude } from "@/lib/admin-orders";
import { db } from "@/lib/db";
import { formatDateTime, formatVnd } from "@/lib/format";
import { ALL_STATUSES, isOrderStatus, STATUS_COLOR, STATUS_LABEL } from "@/lib/order-status";

/** Nhãn ngắn cho chip lọc (nhãn đầy đủ dài quá trên điện thoại) */
const CHIP_LABEL: Record<string, string> = {
  NEW: "Mới",
  CONFIRMED: "Đã xác nhận",
  SHIPPING: "Đang giao",
  DELIVERED: "Giao xong",
  PAID: "Đã nhận tiền",
  RETURNED: "Hoàn",
  CANCELLED: "Huỷ",
};

export default function OrdersPage({ searchParams }: PageProps<"/admin/don-hang">) {
  return (
    <Suspense fallback={<p className="text-ink-soft">Đang tải đơn...</p>}>
      <Orders searchParams={searchParams} />
    </Suspense>
  );
}

const nowMs = () => Date.now();

async function Orders({ searchParams }: { searchParams: PageProps<"/admin/don-hang">["searchParams"] }) {
  await requireAdmin();
  const sp = await searchParams;
  const status = isOrderStatus(sp["trang-thai"]) ? sp["trang-thai"] : undefined;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const loi = typeof sp.loi === "string" ? sp.loi : null;
  const now = nowMs();

  const [orders, counts] = await Promise.all([
    db.order.findMany({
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
      // đơn mới: cũ nhất trước (gọi lần lượt); còn lại: mới nhất trước
      orderBy: { createdAt: status === "NEW" ? "asc" : "desc" },
      take: 200,
      include: orderCardInclude,
    }),
    db.order.groupBy({ by: ["status"], _count: true }),
  ]);
  const countOf = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;
  const back = `/admin/don-hang${status ? `?trang-thai=${status}` : ""}`;

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <h1 className="font-display text-3xl leading-none font-bold">Đơn hàng</h1>

      <nav aria-label="Lọc theo trạng thái" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
        <Chip href="/admin/don-hang" active={!status}>
          Tất cả
        </Chip>
        {ALL_STATUSES.map((s) => (
          <Chip key={s} href={`/admin/don-hang?trang-thai=${s}`} active={status === s}>
            {CHIP_LABEL[s]} <span className="tabular-nums opacity-75">{countOf(s)}</span>
          </Chip>
        ))}
      </nav>

      <form className="relative max-w-md">
        {status && <input type="hidden" name="trang-thai" value={status} />}
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-soft" />
        <input
          name="q"
          defaultValue={q}
          type="search"
          aria-label="Tìm đơn"
          placeholder="Mã đơn, số điện thoại hoặc tên khách"
          className="h-11 w-full rounded-xl border-2 border-ink/10 bg-white pr-3 pl-10 text-sm outline-none focus:border-cobalt"
        />
      </form>

      {loi && <p className="rounded-xl bg-tomato/10 px-4 py-3 text-sm font-medium text-tomato">{loi}</p>}

      {orders.length === 0 ? (
        <p className="rounded-2xl border-2 border-dashed border-ink/12 px-4 py-8 text-center text-sm text-ink-soft">
          {q ? `Không tìm thấy đơn khớp "${q}".` : "Chưa có đơn ở trạng thái này."}
        </p>
      ) : (
        <>
          {/* điện thoại: thẻ đơn */}
          <div className="space-y-3 md:hidden">
            {orders.map((o) => (
              <OrderCard key={o.id} order={o} back={back} now={now} showStatus={!status} />
            ))}
          </div>

          {/* máy tính: bảng */}
          <div className="hidden overflow-hidden rounded-2xl bg-white md:block">
            <table className="w-full text-sm">
              <thead className="border-b border-ink/8 text-left text-xs text-ink-soft">
                <tr>
                  <th className="px-4 py-3 font-medium">Khách</th>
                  <th className="px-4 py-3 font-medium">Sản phẩm</th>
                  <th className="px-4 py-3 text-right font-medium">Thu COD</th>
                  <th className="px-4 py-3 font-medium">Trạng thái</th>
                  <th className="px-4 py-3 font-medium">Nguồn</th>
                  <th className="px-4 py-3 font-medium">Đặt lúc</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/6">
                {orders.map((o) => (
                  <tr key={o.id} className="align-top hover:bg-paper/60">
                    <td className="px-4 py-3">
                      <Link href={`/admin/don-hang/${o.id}`} className="font-semibold hover:text-cobalt">
                        {o.shipName}
                      </Link>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-ink-soft">
                        <a href={`tel:${o.shipPhone}`} className="tabular-nums hover:text-cobalt">
                          {o.shipPhone}
                        </a>
                        <RiskTags orderId={o.id} customer={o.customer} />
                      </div>
                    </td>
                    <td className="min-w-56 px-4 py-3">{o.items.map((i) => i.label).join(", ")}</td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatVnd(o.codAmount)}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs whitespace-nowrap ${STATUS_COLOR[o.status]}`}>
                        {STATUS_LABEL[o.status]}
                      </span>
                      <div className="mt-1 text-xs text-ink-soft">{o.code}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-soft">
                      {[o.utmSource, o.utmCampaign].filter(Boolean).join(" / ") || "—"}
                    </td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap text-ink-soft tabular-nums">{formatDateTime(o.createdAt)}</td>
                    <td className="px-4 py-3">
                      <NextAction id={o.id} status={o.status} back={back} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
        active ? "bg-cobalt text-white" : "bg-white text-ink hover:bg-sun-soft"
      }`}
    >
      {children}
    </Link>
  );
}
