import { OrderStatus } from "@/generated/prisma/enums";
import { db } from "@/lib/db";

export const DONE_STATUSES = [OrderStatus.DELIVERED, OrderStatus.PAID] as OrderStatus[];
export const LOW_STOCK = 10;

export function daysAgo(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

/** Tổng hợp số liệu N ngày gần nhất (theo ngày đặt đơn) */
export async function getSummary(days: number) {
  const where = { createdAt: { gte: daysAgo(days) } };
  const [byStatus, closed] = await Promise.all([
    db.order.groupBy({ by: ["status"], where, _count: true, _sum: { codAmount: true } }),
    db.order.findMany({
      where: { ...where, status: { in: [...DONE_STATUSES, OrderStatus.RETURNED] } },
      select: { status: true, shippingFee: true, items: { select: { quantity: true, unitCost: true } } },
    }),
  ]);

  const count = (s: OrderStatus) => byStatus.find((r) => r.status === s)?._count ?? 0;
  const total = byStatus.reduce((n, r) => n + r._count, 0);
  const done = DONE_STATUSES.reduce((n, s) => n + count(s), 0);
  const returned = count(OrderStatus.RETURNED);
  const revenue = byStatus.filter((r) => DONE_STATUSES.includes(r.status)).reduce((n, r) => n + (r._sum.codAmount ?? 0), 0);
  const costOfGoods = closed
    .filter((o) => DONE_STATUSES.includes(o.status))
    .reduce((n, o) => n + o.items.reduce((m, i) => m + i.quantity * i.unitCost, 0), 0);
  const shippingCost = closed.reduce((n, o) => n + o.shippingFee, 0); // gồm cả phí ship đơn hoàn
  const returnRate = done + returned > 0 ? returned / (done + returned) : 0;

  return {
    count,
    total,
    done,
    returned,
    revenue,
    costOfGoods,
    shippingCost,
    grossProfit: revenue - costOfGoods - shippingCost,
    returnRate,
  };
}

/** Sản phẩm đang bán có tồn kho dưới ngưỡng */
export async function getLowStock() {
  const [stock, products] = await Promise.all([
    db.stockMove.groupBy({ by: ["productId"], _sum: { quantity: true } }),
    db.product.findMany({ where: { isActive: true }, select: { id: true, name: true } }),
  ]);
  return products
    .map((p) => ({ ...p, stock: stock.find((s) => s.productId === p.id)?._sum.quantity ?? 0 }))
    .filter((p) => p.stock < LOW_STOCK)
    .sort((a, b) => a.stock - b.stock);
}

/** Rút gọn tiền cho ô số liệu: 8.400.000 -> "8,4tr" */
export function compactVnd(n: number) {
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })}tr`;
  if (Math.abs(n) >= 1_000) return `${Math.round(n / 1_000)}k`;
  return `${n}đ`;
}
