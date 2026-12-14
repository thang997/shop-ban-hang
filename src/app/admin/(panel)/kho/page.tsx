import { ArrowDownToLine, ArrowUpFromLine } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { importStock } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin-guard";
import { db } from "@/lib/db";
import { formatDateTime, formatVnd } from "@/lib/format";
import { LOW_STOCK } from "@/lib/report";

const REASON_LABEL: Record<string, string> = {
  IMPORT: "Nhập hàng",
  SHIP: "Xuất giao",
  RETURN: "Hoàn về",
  ADJUST: "Điều chỉnh",
};

export default function StockPage({ searchParams }: PageProps<"/admin/kho">) {
  return (
    <Suspense fallback={<p className="text-ink-soft">Đang tải kho...</p>}>
      <Stock searchParams={searchParams} />
    </Suspense>
  );
}

async function Stock({ searchParams }: { searchParams: PageProps<"/admin/kho">["searchParams"] }) {
  await requireAdmin();
  const { loi, sp } = await searchParams;
  const [products, totals, moves] = await Promise.all([
    db.product.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, costPrice: true, isActive: true } }),
    db.stockMove.groupBy({ by: ["productId"], _sum: { quantity: true } }),
    db.stockMove.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { product: { select: { name: true } } },
    }),
  ]);
  const stockOf = (id: string) => totals.find((t) => t.productId === id)?._sum.quantity ?? 0;
  const totalValue = products.reduce((n, p) => n + Math.max(0, stockOf(p.id)) * p.costPrice, 0);
  const selected = typeof sp === "string" && products.some((p) => p.id === sp) ? sp : "";

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="font-display text-3xl leading-none font-bold">Kho</h1>
        <p className="text-sm text-ink-soft">
          Giá trị tồn <b className="font-semibold text-ink tabular-nums">{formatVnd(totalValue)}</b>
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-ink/6">
          <table className="data-table">
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th className="text-right">Tồn</th>
                <th className="hidden text-right sm:table-cell">Giá vốn</th>
                <th className="hidden text-right sm:table-cell">Giá trị tồn</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const qty = stockOf(p.id);
                const low = qty < LOW_STOCK;
                return (
                  <tr key={p.id} className={p.id === selected ? "bg-sun-soft/60" : ""}>
                    <td className={p.isActive ? "font-medium" : "text-ink-soft"}>
                      {p.name}
                      {!p.isActive && <span className="ml-2 text-xs">(đang ẩn)</span>}
                    </td>
                    <td className="text-right">
                      <span
                        className={`inline-block min-w-10 rounded-full px-2 py-0.5 text-center font-semibold tabular-nums ${
                          qty <= 0 ? "bg-tomato text-white" : low ? "bg-tomato/10 text-tomato" : ""
                        }`}
                      >
                        {qty}
                      </span>
                    </td>
                    <td className="hidden text-right text-ink-soft tabular-nums sm:table-cell">{formatVnd(p.costPrice)}</td>
                    <td className="hidden text-right tabular-nums sm:table-cell">{formatVnd(Math.max(0, qty) * p.costPrice)}</td>
                    <td className="text-right">
                      <Link href={`/admin/kho?sp=${p.id}#nhap`} className="btn-outline btn-sm" aria-label={`Nhập kho ${p.name}`}>
                        Nhập
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {products.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-ink-soft">
                    Chưa có sản phẩm
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <section id="nhap" className="panel scroll-mt-20 lg:sticky lg:top-6" aria-labelledby="nhap-tieu-de">
          <h2 id="nhap-tieu-de" className="font-semibold">
            Nhập hoặc xuất kho
          </h2>
          {typeof loi === "string" && (
            <p className="mt-3 rounded-xl bg-tomato/10 px-3 py-2 text-sm font-medium text-tomato">{loi}</p>
          )}
          {/* key: đổi sản phẩm được chọn từ bảng thì form vẽ lại với giá trị mới */}
          <form key={selected} action={importStock} className="mt-4 space-y-4">
            <div role="radiogroup" aria-label="Loại phiếu" className="grid grid-cols-2 gap-1 rounded-xl bg-paper p-1">
              <Segment value="nhap" defaultChecked icon={ArrowDownToLine}>
                Nhập thêm
              </Segment>
              <Segment value="xuat" icon={ArrowUpFromLine}>
                Xuất bớt
              </Segment>
            </div>
            <label className="field">
              Sản phẩm
              <select name="productId" required defaultValue={selected} className="admin-input">
                <option value="" disabled>
                  Chọn sản phẩm
                </option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (còn {stockOf(p.id)})
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="field">
                Số lượng
                <input name="quantity" inputMode="numeric" required placeholder="20" className="admin-input text-right tabular-nums" />
              </label>
              <label className="field">
                Giá vốn mới
                <span className="relative">
                  <input name="unitCost" inputMode="numeric" placeholder="95000" className="admin-input pr-8 text-right tabular-nums" />
                  <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-sm text-ink-soft">đ</span>
                </span>
              </label>
            </div>
            <p className="field-hint -mt-2">Giá vốn để trống nếu không đổi. Có giá mới thì báo cáo lãi dùng giá này.</p>
            <label className="field">
              Ghi chú
              <input name="note" placeholder="Lô hàng ngày 14/12" className="admin-input" />
            </label>
            <button className="btn w-full">Lưu phiếu kho</button>
          </form>
        </section>
      </div>

      <section aria-labelledby="lich-su">
        <h2 id="lich-su" className="mb-3 font-semibold">
          Lịch sử kho <span className="font-normal text-ink-soft">50 lần gần nhất</span>
        </h2>
        <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-ink/6">
          <table className="data-table min-w-[560px]">
            <thead>
              <tr>
                <th>Thời gian</th>
                <th>Sản phẩm</th>
                <th>Loại</th>
                <th className="text-right">Số lượng</th>
                <th>Ghi chú</th>
              </tr>
            </thead>
            <tbody>
              {moves.map((m) => (
                <tr key={m.id}>
                  <td className="whitespace-nowrap text-ink-soft tabular-nums">{formatDateTime(m.createdAt)}</td>
                  <td>{m.product.name}</td>
                  <td className="text-ink-soft">{REASON_LABEL[m.reason] ?? m.reason}</td>
                  <td className={`text-right font-semibold tabular-nums ${m.quantity < 0 ? "text-tomato" : "text-cobalt"}`}>
                    {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                  </td>
                  <td className="text-ink-soft">{m.note}</td>
                </tr>
              ))}
              {moves.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-ink-soft">
                    Chưa có lần nhập xuất nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function Segment({
  value,
  defaultChecked,
  icon: Icon,
  children,
}: {
  value: string;
  defaultChecked?: boolean;
  icon: typeof ArrowDownToLine;
  children: React.ReactNode;
}) {
  return (
    <label className="flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-sm font-medium text-ink-soft transition-colors has-[:checked]:bg-white has-[:checked]:text-ink has-[:checked]:shadow-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-cobalt/40">
      <input type="radio" name="kieu" value={value} defaultChecked={defaultChecked} className="sr-only" />
      <Icon aria-hidden className="size-4" />
      {children}
    </label>
  );
}
