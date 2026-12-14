import { Suspense } from "react";
import { importStock } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin-guard";
import { db } from "@/lib/db";
import { formatDateTime, formatVnd } from "@/lib/format";

const REASON_LABEL: Record<string, string> = {
  IMPORT: "Nhập hàng",
  SHIP: "Xuất giao",
  RETURN: "Hoàn về",
  ADJUST: "Điều chỉnh",
};

export default function StockPage({ searchParams }: PageProps<"/admin/kho">) {
  return (
    <Suspense fallback={<p className="text-zinc-500">Đang tải...</p>}>
      <Stock searchParams={searchParams} />
    </Suspense>
  );
}

async function Stock({ searchParams }: { searchParams: PageProps<"/admin/kho">["searchParams"] }) {
  await requireAdmin();
  const { loi } = await searchParams;
  const [products, totals, moves] = await Promise.all([
    db.product.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, costPrice: true } }),
    db.stockMove.groupBy({ by: ["productId"], _sum: { quantity: true } }),
    db.stockMove.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { product: { select: { name: true } } },
    }),
  ]);
  const stockOf = (id: string) => totals.find((t) => t.productId === id)?._sum.quantity ?? 0;

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Kho</h1>

      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left">
            <tr>
              <th className="p-3">Sản phẩm</th>
              <th className="p-3 text-right">Tồn</th>
              <th className="p-3 text-right">Giá vốn</th>
              <th className="p-3 text-right">Giá trị tồn</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const qty = stockOf(p.id);
              return (
                <tr key={p.id} className="border-t">
                  <td className="p-3">{p.name}</td>
                  <td className={`p-3 text-right font-semibold ${qty < 10 ? "text-rose-600" : ""}`}>{qty}</td>
                  <td className="p-3 text-right">{formatVnd(p.costPrice)}</td>
                  <td className="p-3 text-right">{formatVnd(qty * p.costPrice)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <section className="max-w-xl rounded-lg border bg-white p-4">
        <h2 className="mb-3 font-semibold">Nhập hàng / điều chỉnh</h2>
        {typeof loi === "string" && <p className="mb-3 rounded bg-rose-50 p-2 text-sm text-rose-700">{loi}</p>}
        <form action={importStock} className="grid gap-3 text-sm sm:grid-cols-2">
          <label className="sm:col-span-2">
            Sản phẩm
            <select name="productId" required className="admin-input mt-1">
              <option value="">— chọn —</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Số lượng (số âm = xuất bớt)
            <input name="quantity" inputMode="numeric" required className="admin-input mt-1" />
          </label>
          <label>
            Giá vốn / sp (đ)
            <input name="unitCost" inputMode="numeric" className="admin-input mt-1" />
          </label>
          <label className="sm:col-span-2">
            Ghi chú
            <input name="note" className="admin-input mt-1" />
          </label>
          <div>
            <button className="btn">Lưu</button>
          </div>
        </form>
      </section>

      <section>
        <h2 className="mb-3 font-semibold">Lịch sử kho (50 gần nhất)</h2>
        <div className="overflow-x-auto rounded-lg border bg-white">
          <table className="w-full text-sm">
            <tbody>
              {moves.map((m) => (
                <tr key={m.id} className="border-t first:border-t-0">
                  <td className="p-3 text-zinc-500">{formatDateTime(m.createdAt)}</td>
                  <td className="p-3">{m.product.name}</td>
                  <td className="p-3">{REASON_LABEL[m.reason] ?? m.reason}</td>
                  <td className={`p-3 text-right font-semibold ${m.quantity < 0 ? "text-rose-600" : "text-emerald-700"}`}>
                    {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                  </td>
                  <td className="p-3 text-zinc-500">{m.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
