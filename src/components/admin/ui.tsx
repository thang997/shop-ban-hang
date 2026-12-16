import Link from "next/link";
import { ChevronDownIcon } from "@/components/admin/icons";
import type { OrderStatus } from "@/generated/prisma/enums";
import { PageSizeSelect } from "@/components/admin/page-size";
import { STATUS_BADGE, STATUS_LABEL } from "@/lib/order-status";
import { PAGE_SIZES, pageHref } from "@/lib/paging";

/** Tiêu đề trang + đường dẫn (breadcrumb) kiểu TailAdmin */
export function PageHeader({
  title,
  current,
  count,
  crumbs = [],
  actions,
}: {
  title: React.ReactNode;
  /** chữ ở cuối đường dẫn khi tiêu đề không phải chữ thuần */
  current?: string;
  count?: number;
  /** các trang cha, trang hiện tại tự thêm cuối */
  crumbs?: { href: string; label: string }[];
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <nav aria-label="Đường dẫn" className="mb-1">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ink-soft">
            {[{ href: "/admin", label: "Trang chủ" }, ...crumbs].map((c) => (
              <li key={c.href} className="flex items-center gap-1.5">
                <Link href={c.href} className="hover:text-cobalt">
                  {c.label}
                </Link>
                <ChevronDownIcon
                  aria-hidden
                  className="size-4 -rotate-90 text-gray-400"
                />
              </li>
            ))}
            <li aria-current="page" className="text-ink">
              {current ?? (typeof title === "string" ? title : "Chi tiết")}
            </li>
          </ol>
        </nav>
        <h1 className="flex items-center gap-2 text-xl font-semibold text-ink sm:text-2xl">
          {title}
          {count !== undefined && (
            <span className="badge badge-light text-sm tabular-nums">
              {count}
            </span>
          )}
        </h1>
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      )}
    </div>
  );
}

export function StatusBadge({
  status,
  className = "",
}: {
  status: OrderStatus;
  className?: string;
}) {
  return (
    <span className={`badge ${STATUS_BADGE[status]} ${className}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

/** Thẻ trắng có tiêu đề (TailAdmin Card) */
export function Card({
  title,
  description,
  actions,
  children,
  className = "",
}: {
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel ${className}`}>
      {(title || actions) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && (
              <h2 className="text-lg font-semibold text-ink">{title}</h2>
            )}
            {description && (
              <p className="mt-1 text-sm text-ink-soft">{description}</p>
            )}
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

/** Thẻ chứa bảng: tiêu đề + nút ở trên, bảng tràn hai mép, cuộn ngang khi hẹp */
export function TableCard({
  title,
  description,
  actions,
  children,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="table-card">
      <div className="table-card-head">
        <div>
          <h2 className="text-lg font-semibold text-ink">{title}</h2>
          {description && (
            <p className="mt-0.5 text-sm text-ink-soft">{description}</p>
          )}
        </div>
        {actions && (
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        )}
      </div>
      <div className="max-w-full overflow-x-auto">{children}</div>
    </section>
  );
}

/** Các số trang cần hiện: 1 … 4 5 6 … 12 */
function pageList(page: number, pages: number): (number | "…")[] {
  const keep = new Set([1, pages, page - 1, page, page + 1]);
  const out: (number | "…")[] = [];
  for (let i = 1; i <= pages; i++) {
    if (keep.has(i)) out.push(i);
    else if (out[out.length - 1] !== "…") out.push("…");
  }
  return out;
}

/**
 * Thanh phân trang kiểu TailAdmin, nằm cuối thẻ bảng.
 * Trái: chọn số dòng mỗi trang + "21–40 trong 134 đơn".
 * Phải: Trước / số trang (trang hiện tại tô cobalt) / Sau + "Trang 2/7".
 * Điện thoại: chỉ Trước, "2/7", Sau.
 */
export function Pagination({
  path,
  keep = {},
  page,
  pages,
  perPage,
  total,
  unit = "dòng",
}: {
  path: string;
  /** bộ lọc cần giữ khi chuyển trang, vd { "trang-thai": "NEW", q: "0912" } */
  keep?: Record<string, string | undefined>;
  page: number;
  pages: number;
  perPage: number;
  total: number;
  unit?: string;
}) {
  // ít hơn cỡ trang nhỏ nhất thì không cần thanh này
  if (total <= PAGE_SIZES[0]) return null;
  const href = (n: number) => pageHref(path, keep, n, perPage);
  const from = (page - 1) * perPage + 1;
  const to = Math.min(page * perPage, total);
  const arrow = (dir: "prev" | "next") => (
    <ChevronDownIcon
      aria-hidden
      className={`size-4 ${dir === "prev" ? "rotate-90" : "-rotate-90"}`}
    />
  );
  const step = (n: number, label: string, dir: "prev" | "next") =>
    n < 1 || n > pages ? (
      <span
        aria-disabled="true"
        className="btn-outline btn-sm pointer-events-none px-2.5 opacity-50 sm:px-3.5"
      >
        {dir === "prev" && arrow(dir)}
        <span className="hidden sm:inline">{label}</span>
        {dir === "next" && arrow(dir)}
      </span>
    ) : (
      <Link
        href={href(n)}
        rel={dir}
        aria-label={`${label} (trang ${n})`}
        className="btn-outline btn-sm px-2.5 sm:px-3.5"
      >
        {dir === "prev" && arrow(dir)}
        <span className="hidden sm:inline">{label}</span>
        {dir === "next" && arrow(dir)}
      </Link>
    );

  return (
    <nav
      aria-label="Phân trang"
      className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-4 py-3 sm:px-5"
    >
      <div className="flex items-center gap-3">
        <PageSizeSelect
          path={path}
          keep={keep}
          perPage={perPage}
          firstIndex={from - 1}
        />
        <p className="text-sm text-ink-soft tabular-nums">
          <b className="font-medium text-ink">
            {from}–{to}
          </b>{" "}
          trong {total} {unit}
        </p>
      </div>
      <div className="flex items-center gap-1.5">
        {step(page - 1, "Trước", "prev")}
        <span
          aria-current="page"
          className="px-1 text-sm text-ink-soft tabular-nums sm:hidden"
        >
          Trang <b className="font-medium text-ink">{page}</b>/{pages}
        </span>
        <ol className="hidden items-center gap-1 sm:flex">
          {pageList(page, pages).map((n, i) =>
            n === "…" ? (
              <li key={`gap-${i}`} aria-hidden className="w-6 text-center text-ink-soft">
                …
              </li>
            ) : (
              <li key={n}>
                <Link
                  href={href(n)}
                  aria-label={`Trang ${n}`}
                  aria-current={n === page ? "page" : undefined}
                  className={`inline-flex size-9 items-center justify-center rounded-lg text-sm font-medium tabular-nums transition-colors ${
                    n === page
                      ? "bg-cobalt text-white"
                      : "text-gray-700 hover:bg-gray-100 active:bg-gray-200"
                  }`}
                >
                  {n}
                </Link>
              </li>
            ),
          )}
        </ol>
        {step(page + 1, "Sau", "next")}
      </div>
    </nav>
  );
}

/** Ô trống có viền nét đứt */
export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-2xl border border-dashed border-gray-300 bg-white px-4 py-8 text-center text-sm text-ink-soft">
      {children}
    </p>
  );
}
