import Link from "next/link";
import { Suspense } from "react";
import { SearchIcon } from "@/components/admin/icons";
import { OrderCard, OrderRowActions, RiskTags } from "@/components/admin/order-card";
import { Empty, PageHeader, Pagination, StatusBadge } from "@/components/admin/ui";
import { DEFAULT_PAGE_SIZE, pageHref, pageOf } from "@/lib/paging";
import { requireAdmin } from "@/lib/admin-guard";
import { orderCardInclude } from "@/lib/admin-orders";
import { db } from "@/lib/db";
import { formatDateTime, formatVnd } from "@/lib/format";
import { ALL_STATUSES, isOrderStatus } from "@/lib/order-status";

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

  const where = {
    ...(status && { status }),
    ...(q && {
      OR: [
        { code: { contains: q, mode: "insensitive" as const } },
        { shipPhone: { contains: q } },
        { shipName: { contains: q, mode: "insensitive" as const } },
      ],
    }),
  };
  const [total, counts] = await Promise.all([
    db.order.count({ where }),
    db.order.groupBy({ by: ["status"], _count: true }),
  ]);
  const { page, pages, perPage, skip, take } = pageOf(sp, total);
  const orders = await db.order.findMany({
    where,
    // đơn mới: cũ nhất trước (gọi lần lượt); còn lại: mới nhất trước
    orderBy: [{ createdAt: status === "NEW" ? "asc" : "desc" }, { id: "asc" }],
    skip,
    take,
    include: orderCardInclude,
  });
  const countOf = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;
  const keep = { "trang-thai": status, q: q || undefined };
  // bấm nút xử lý nhanh xong thì quay về đúng trang đang xem
  const back = pageHref("/admin/don-hang", keep, page, perPage);

  return (
    <div className="mx-auto max-w-(--breakpoint-2xl)">
      <PageHeader title="Đơn hàng" count={counts.reduce((n, c) => n + c._count, 0)} />

      {loi && <p role="alert" className="alert-error mb-4">{loi}</p>}

      <section className="table-card">
        <div className="flex flex-col gap-4 px-4 py-4 sm:px-5 2xl:flex-row 2xl:items-center 2xl:justify-between">
          <nav aria-label="Lọc theo trạng thái" className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
            <div className="inline-flex gap-0.5 rounded-lg bg-gray-100 p-0.5">
              <Tab href={pageHref("/admin/don-hang", {}, 1, perPage)} active={!status}>
                Tất cả
              </Tab>
              {ALL_STATUSES.map((s) => (
                <Tab key={s} href={pageHref("/admin/don-hang", { "trang-thai": s }, 1, perPage)} active={status === s}>
                  {CHIP_LABEL[s]} <span className="tabular-nums text-ink-soft">{countOf(s)}</span>
                </Tab>
              ))}
            </div>
          </nav>
          <form className="relative w-full sm:max-w-sm 2xl:max-w-xs">
            {status && <input type="hidden" name="trang-thai" value={status} />}
            {perPage !== DEFAULT_PAGE_SIZE && <input type="hidden" name="so" value={perPage} />}
            <SearchIcon aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-gray-400" />
            <input
              name="q"
              defaultValue={q}
              type="search"
              aria-label="Tìm đơn"
              placeholder="Mã đơn, SĐT hoặc tên khách"
              className="admin-input pl-12"
            />
          </form>
        </div>

        {orders.length === 0 ? (
          <div className="border-t border-gray-100 p-5">
            <Empty>{q ? `Không tìm thấy đơn khớp "${q}".` : "Chưa có đơn ở trạng thái này."}</Empty>
          </div>
        ) : (
          <>
            {/* điện thoại, máy tính bảng: thẻ đơn */}
            <div className="grid gap-3 border-t border-gray-100 bg-paper p-3 sm:p-4 lg:grid-cols-2 xl:hidden">
              {orders.map((o) => (
                <OrderCard key={o.id} order={o} back={back} now={now} showStatus={!status} />
              ))}
            </div>

            {/* màn rộng: bảng */}
            <div className="hidden max-w-full overflow-x-auto xl:block">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Khách hàng</th>
                    <th>Sản phẩm</th>
                    <th className="text-right">Thu COD</th>
                    <th>Trạng thái</th>
                    <th className="hidden 2xl:table-cell">Nguồn</th>
                    <th>Đặt lúc</th>
                    <th className="text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gray-100 text-sm font-semibold text-ink">
                            {o.shipName.trim().split(/\s+/).pop()?.charAt(0).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <Link href={`/admin/don-hang/${o.id}`} className="font-medium whitespace-nowrap text-ink hover:text-cobalt">
                              {o.shipName}
                            </Link>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-ink-soft">
                              <span className="tabular-nums">{o.shipPhone}</span>
                              <RiskTags orderId={o.id} customer={o.customer} />
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="min-w-44 text-ink-soft">{o.items.map((i) => i.label).join(", ")}</td>
                      <td className="text-right font-medium text-ink tabular-nums">{formatVnd(o.codAmount)}</td>
                      <td>
                        <StatusBadge status={o.status} />
                        <div className="mt-1 text-xs text-ink-soft">{o.code}</div>
                      </td>
                      <td className="hidden max-w-40 text-xs break-words text-ink-soft 2xl:table-cell">
                        {[o.utmSource, o.utmCampaign].filter(Boolean).join(" / ") || "—"}
                      </td>
                      <td className="text-xs whitespace-nowrap text-ink-soft tabular-nums">
                        {formatDateTime(o.createdAt)
                          .split(" ")
                          .map((part) => (
                            <span key={part} className="block">
                              {part}
                            </span>
                          ))}
                      </td>
                      <td>
                        <OrderRowActions id={o.id} status={o.status} name={o.shipName} phone={o.shipPhone} back={back} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
        <Pagination path="/admin/don-hang" keep={keep} page={page} pages={pages} perPage={perPage} total={total} unit="đơn" />
      </section>
    </div>
  );
}

function Tab({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md px-3 text-sm font-medium whitespace-nowrap transition-colors ${
        active ? "bg-white text-ink shadow-theme-xs" : "text-ink-soft hover:text-ink"
      }`}
    >
      {children}
    </Link>
  );
}
