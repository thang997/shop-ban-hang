import Link from "next/link";
import { ChevronDownIcon } from "@/components/admin/icons";
import type { OrderStatus } from "@/generated/prisma/enums";
import { STATUS_BADGE, STATUS_LABEL } from "@/lib/order-status";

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

/** Ô trống có viền nét đứt */
export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-2xl border border-dashed border-gray-300 bg-white px-4 py-8 text-center text-sm text-ink-soft">
      {children}
    </p>
  );
}
