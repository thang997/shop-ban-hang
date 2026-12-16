import { Suspense } from "react";
import { importStock } from "@/app/admin/actions";
import { DownloadIcon, UploadIcon } from "@/components/admin/icons";
import { Modal, ModalClose } from "@/components/admin/modal";
import { MoneyInput } from "@/components/admin/money-input";
import {
  PageHeader,
  Pagination,
  TableCard,
  pageOf,
} from "@/components/admin/ui";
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

const REASON_BADGE: Record<string, string> = {
  IMPORT: "badge-success",
  SHIP: "badge-primary",
  RETURN: "badge-warning",
  ADJUST: "badge-light",
};

const PER_PAGE = 20;

export default function StockPage({ searchParams }: PageProps<"/admin/kho">) {
  return (
    <Suspense fallback={<p className="text-ink-soft">Đang tải kho...</p>}>
      <Stock searchParams={searchParams} />
    </Suspense>
  );
}

async function Stock({
  searchParams,
}: {
  searchParams: PageProps<"/admin/kho">["searchParams"];
}) {
  await requireAdmin();
  const { loi, trang } = await searchParams;
  const [products, totals, moveCount] = await Promise.all([
    db.product.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, costPrice: true, isActive: true },
    }),
    db.stockMove.groupBy({ by: ["productId"], _sum: { quantity: true } }),
    db.stockMove.count(),
  ]);
  const { page, pages, skip, take } = pageOf(trang, moveCount, PER_PAGE);
  const moves = await db.stockMove.findMany({
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    skip,
    take,
    include: { product: { select: { name: true } } },
  });
  const stockOf = (id: string) =>
    totals.find((t) => t.productId === id)?._sum.quantity ?? 0;
  const totalValue = products.reduce(
    (n, p) => n + Math.max(0, stockOf(p.id)) * p.costPrice,
    0,
  );

  type P = (typeof products)[number];
  const stockForm = (productId: string, kieu: "nhap" | "xuat") => (
    <form action={importStock} className="space-y-5">
      <input type="hidden" name="kieu" value={kieu} />
      <label className="field">
        Sản phẩm
        <select
          name="productId"
          required
          defaultValue={productId}
          className="admin-input"
        >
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
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="field">
          Số lượng {kieu === "xuat" ? "xuất" : "nhập"}
          <input
            name="quantity"
            inputMode="numeric"
            required
            placeholder="20"
            className="admin-input text-right tabular-nums"
          />
        </label>
        {kieu === "nhap" && (
          <label className="field">
            Giá vốn mới
            <MoneyInput name="unitCost" placeholder="95000" />
            <span className="field-hint">Để trống nếu giá không đổi</span>
          </label>
        )}
      </div>
      <label className="field">
        Ghi chú
        <input
          name="note"
          placeholder={
            kieu === "xuat" ? "Hàng lỗi, tặng khách..." : "Lô hàng ngày 14/12"
          }
          className="admin-input"
        />
      </label>
      <div className="flex justify-end gap-3">
        <ModalClose />
        <button className={kieu === "xuat" ? "btn-destructive" : "btn"}>
          {kieu === "xuat" ? "Xuất kho" : "Nhập kho"}
        </button>
      </div>
    </form>
  );
  const stockModal = (
    p: P | null,
    kieu: "nhap" | "xuat",
    trigger: React.ReactNode,
    cls: string,
  ) => (
    <Modal
      trigger={trigger}
      triggerClassName={cls}
      triggerLabel={
        p ? `${kieu === "nhap" ? "Nhập" : "Xuất"} kho ${p.name}` : undefined
      }
      title={kieu === "nhap" ? "Nhập kho" : "Xuất bớt kho"}
      description={
        kieu === "nhap"
          ? "Cộng thêm hàng vào kho."
          : "Trừ hàng hỏng, mất hoặc tặng (không qua đơn)."
      }
    >
      {stockForm(p?.id ?? "", kieu)}
    </Modal>
  );

  return (
    <div className="mx-auto max-w-(--breakpoint-2xl)">
      <PageHeader
        title="Kho"
        actions={
          <span className="badge badge-light py-1 text-sm">
            Giá trị tồn{" "}
            <b className="ml-1 font-semibold text-ink tabular-nums">
              {formatVnd(totalValue)}
            </b>
          </span>
        }
      />
      {typeof loi === "string" && (
        <p role="alert" className="alert-error mb-4">
          {loi}
        </p>
      )}

      <div className="space-y-6">
        <TableCard
          title="Tồn kho"
          description={`Dưới ${LOW_STOCK} cái được tô cam, hết hàng tô đỏ.`}
          actions={stockModal(
            null,
            "nhap",
            <>
              <DownloadIcon aria-hidden className="size-5" />
              Nhập kho
            </>,
            "btn",
          )}
        >
          <table className="data-table sm:min-w-[640px]">
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th className="text-right">Tồn</th>
                <th className="hidden text-right sm:table-cell">Giá vốn</th>
                <th className="hidden text-right sm:table-cell">Giá trị tồn</th>
                <th className="text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const qty = stockOf(p.id);
                const low = qty < LOW_STOCK;
                return (
                  <tr key={p.id}>
                    <td>
                      <span
                        className={
                          p.isActive ? "font-medium text-ink" : "text-ink-soft"
                        }
                      >
                        {p.name}
                      </span>
                      {!p.isActive && (
                        <span className="badge badge-light ml-2">Đang ẩn</span>
                      )}
                    </td>
                    <td className="text-right">
                      <span
                        className={`badge tabular-nums ${qty <= 0 ? "badge-error" : low ? "badge-warning" : "badge-light"}`}
                      >
                        {qty}
                      </span>
                    </td>
                    <td className="hidden text-right text-ink-soft tabular-nums sm:table-cell">
                      {formatVnd(p.costPrice)}
                    </td>
                    <td className="hidden text-right tabular-nums sm:table-cell">
                      {formatVnd(Math.max(0, qty) * p.costPrice)}
                    </td>
                    <td>
                      <div className="flex justify-end gap-1.5 sm:gap-2">
                        {stockModal(
                          p,
                          "nhap",
                          <>
                            <DownloadIcon aria-hidden className="size-4" />
                            <span className="hidden sm:inline">Nhập</span>
                          </>,
                          "btn-outline btn-xs",
                        )}
                        {stockModal(
                          p,
                          "xuat",
                          <>
                            <UploadIcon aria-hidden className="size-4" />
                            <span className="hidden sm:inline">Xuất</span>
                          </>,
                          "btn-outline btn-xs",
                        )}
                      </div>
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
        </TableCard>

        <TableCard
          title="Lịch sử kho"
          description="Mọi lần nhập, xuất, hoàn, mới nhất ở trên."
        >
          <table className="data-table min-w-[620px]">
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
                  <td className="whitespace-nowrap text-ink-soft tabular-nums">
                    {formatDateTime(m.createdAt)}
                  </td>
                  <td className="text-ink">{m.product.name}</td>
                  <td>
                    <span
                      className={`badge ${REASON_BADGE[m.reason] ?? "badge-light"}`}
                    >
                      {REASON_LABEL[m.reason] ?? m.reason}
                    </span>
                  </td>
                  <td
                    className={`text-right font-semibold tabular-nums ${m.quantity < 0 ? "text-red-700" : "text-green-700"}`}
                  >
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
          <Pagination
            page={page}
            pages={pages}
            total={moveCount}
            perPage={PER_PAGE}
            href={(n) => (n > 1 ? `/admin/kho?trang=${n}` : "/admin/kho")}
            unit="lần"
          />
        </TableCard>
      </div>
    </div>
  );
}
