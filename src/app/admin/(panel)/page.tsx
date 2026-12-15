import { ArrowRight, Mail, PackageOpen, Phone, PhoneCall, Truck } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { markLeadDone } from "@/app/admin/actions";
import { OrderCard } from "@/components/admin/order-card";
import { OrderStatus } from "@/generated/prisma/enums";
import { requireAdmin } from "@/lib/admin-guard";
import { orderCardInclude, waitedFor } from "@/lib/admin-orders";
import { db } from "@/lib/db";
import { compactVnd, getLowStock, getSummary, LOW_STOCK } from "@/lib/report";

export default function TodayPage({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<p className="text-ink-soft">Đang tải việc hôm nay...</p>}>
      <Today searchParams={searchParams} />
    </Suspense>
  );
}

const nowMs = () => Date.now();

async function Today({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  await requireAdmin();
  const { loi } = await searchParams;
  const now = nowMs();

  const [toCall, toShip, newCount, toShipCount, lowStock, week, leads] = await Promise.all([
    db.order.findMany({
      where: { status: OrderStatus.NEW },
      orderBy: { createdAt: "asc" }, // cũ nhất lên trước
      take: 30,
      include: orderCardInclude,
    }),
    db.order.findMany({
      where: { status: OrderStatus.CONFIRMED },
      orderBy: { confirmedAt: "asc" },
      take: 10,
      include: orderCardInclude,
    }),
    db.order.count({ where: { status: OrderStatus.NEW } }),
    db.order.count({ where: { status: OrderStatus.CONFIRMED } }),
    getLowStock(),
    getSummary(7),
    db.lead.findMany({
      where: { doneAt: null },
      orderBy: { createdAt: "asc" },
      take: 20,
      include: { product: { select: { name: true } } },
    }),
  ]);

  const today = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(now);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-xl font-semibold sm:text-2xl">Hôm nay</h1>
        <p className="text-sm text-ink-soft first-letter:uppercase">{today}</p>
      </div>

      {typeof loi === "string" && <p role="alert" className="alert-error">{loi}</p>}

      <div className="grid grid-cols-3 gap-3 md:gap-6">
        <Queue
          href="/admin/don-hang?trang-thai=NEW"
          icon={PhoneCall}
          label="Đơn mới chờ gọi"
          value={newCount}
          hint={toCall[0] ? `cũ nhất ${waitedFor(toCall[0].createdAt, now)}` : "đã gọi hết"}
          urgent={newCount > 0}
        />
        <Queue
          href="/admin/don-hang?trang-thai=CONFIRMED"
          icon={Truck}
          label="Chờ gửi hàng"
          value={toShipCount}
          hint="đã xác nhận"
        />
        <Queue
          href="/admin/kho"
          icon={PackageOpen}
          label="Sắp hết hàng"
          value={lowStock.length}
          hint={`dưới ${LOW_STOCK} cái`}
          warn={lowStock.length > 0}
        />
      </div>

      {leads.length > 0 && (
        <section aria-labelledby="nho-tu-van">
          <SectionHead id="nho-tu-van" title="Khách nhờ tư vấn" note="Chưa đặt hàng, để lại thông tin" />
          <ul className="divide-y divide-gray-100 rounded-2xl border border-gray-200 bg-white">
            {leads.map((l) => (
              <li key={l.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">
                    {l.name ? `${l.name} · ` : ""}
                    <span className="tabular-nums">{l.contact}</span>
                  </p>
                  <p className="text-sm text-ink-soft">
                    {[l.product?.name, waitedFor(l.createdAt, now)].filter(Boolean).join(" · ")}
                  </p>
                  {l.message && <p className="mt-1 text-sm">“{l.message}”</p>}
                </div>
                <div className="flex gap-2">
                  <a
                    href={l.isEmail ? `mailto:${l.contact}` : `tel:${l.contact}`}
                    aria-label={`${l.isEmail ? "Gửi email" : "Gọi"} ${l.contact}`}
                    className="btn-outline w-10 px-0 text-cobalt"
                  >
                    {l.isEmail ? <Mail aria-hidden className="size-4.5" /> : <Phone aria-hidden className="size-4.5" />}
                  </a>
                  <form action={markLeadDone}>
                    <input type="hidden" name="id" value={l.id} />
                    <button className="btn">Đã liên hệ</button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="goi-xac-nhan">
        <SectionHead id="goi-xac-nhan" title="Gọi xác nhận" note="Đơn cũ nhất ở trên cùng" />
        {toCall.length === 0 ? (
          <Empty>Không còn đơn nào chờ gọi. Đơn mới từ landing sẽ hiện ở đây.</Empty>
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            {toCall.map((o) => (
              <OrderCard key={o.id} order={o} back="/admin" now={now} />
            ))}
          </div>
        )}
      </section>

      {toShip.length > 0 && (
        <section aria-labelledby="cho-gui">
          <SectionHead
            id="cho-gui"
            title="Chờ gửi hàng"
            note="Tạo vận đơn rồi bấm Đã gửi hàng (trừ kho tự động)"
            more={toShipCount > toShip.length ? { href: "/admin/don-hang?trang-thai=CONFIRMED", label: `Xem cả ${toShipCount} đơn` } : undefined}
          />
          <div className="grid gap-3 lg:grid-cols-2">
            {toShip.map((o) => (
              <OrderCard key={o.id} order={o} back="/admin" now={now} />
            ))}
          </div>
        </section>
      )}

      {lowStock.length > 0 && (
        <section aria-labelledby="sap-het">
          <SectionHead id="sap-het" title="Sắp hết hàng" more={{ href: "/admin/kho", label: "Nhập kho" }} />
          <ul className="divide-y divide-gray-100 rounded-2xl border border-gray-200 bg-white">
            {lowStock.map((p) => (
              <li key={p.id} className="flex items-center justify-between px-4 py-3 text-sm">
                {p.name}
                <span className={`font-semibold tabular-nums ${p.stock <= 0 ? "text-tomato" : "text-ink"}`}>
                  {p.stock <= 0 ? "Hết hàng" : `còn ${p.stock}`}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Link
        href="/admin/bao-cao"
        className="flex flex-wrap items-center gap-x-6 gap-y-1 rounded-2xl border border-ink/10 px-4 py-3 text-sm text-ink-soft hover:border-cobalt/40"
      >
        <span className="font-medium text-ink">7 ngày qua</span>
        <span>
          Doanh thu <b className="font-semibold text-ink tabular-nums">{compactVnd(week.revenue)}</b>
        </span>
        <span>
          Hoàn <b className="font-semibold text-ink tabular-nums">{Math.round(week.returnRate * 100)}%</b>
        </span>
        <span>
          Lãi gộp <b className="font-semibold text-ink tabular-nums">{compactVnd(week.grossProfit)}</b>
        </span>
        <span className="ml-auto flex items-center gap-1 text-cobalt">
          Báo cáo <ArrowRight aria-hidden className="size-4" />
        </span>
      </Link>
    </div>
  );
}

function Queue({
  href,
  icon: Icon,
  label,
  value,
  hint,
  urgent,
  warn,
}: {
  href: string;
  icon: typeof PhoneCall;
  label: string;
  value: number;
  hint: string;
  urgent?: boolean;
  warn?: boolean;
}) {
  // thẻ số liệu kiểu TailAdmin: ô biểu tượng, nhãn, số lớn
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-gray-200 bg-white p-4 transition-colors hover:border-cobalt/40 sm:p-5"
    >
      <span
        className={`grid size-10 place-items-center rounded-xl sm:size-12 ${
          urgent ? "bg-cobalt text-white" : warn ? "bg-tomato/10 text-tomato-deep" : "bg-gray-100 text-ink"
        }`}
      >
        <Icon aria-hidden className="size-5 sm:size-6" strokeWidth={1.75} />
      </span>
      <p className="mt-4 text-xs text-ink-soft sm:mt-5 sm:text-sm">{label}</p>
      <div className="mt-1 flex flex-wrap items-end justify-between gap-x-2 gap-y-1">
        <p className={`text-2xl font-bold tabular-nums sm:text-3xl ${warn ? "text-tomato-deep" : urgent ? "text-cobalt" : ""}`}>{value}</p>
        <span
          className={`rounded-full px-2 py-0.5 text-2xs font-medium sm:text-xs ${
            urgent ? "bg-sun-soft text-ink" : "bg-gray-100 text-ink-soft"
          }`}
        >
          {hint}
        </span>
      </div>
    </Link>
  );
}

function SectionHead({ id, title, note, more }: { id: string; title: string; note?: string; more?: { href: string; label: string } }) {
  return (
    <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h2 id={id} className="text-lg font-semibold">
        {title}
        {note && <span className="ml-2 font-sans text-sm font-normal text-ink-soft">{note}</span>}
      </h2>
      {more && (
        <Link href={more.href} className="text-sm font-medium text-cobalt hover:underline">
          {more.label}
        </Link>
      )}
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl border-2 border-dashed border-ink/12 px-4 py-6 text-center text-sm text-ink-soft">{children}</p>;
}
