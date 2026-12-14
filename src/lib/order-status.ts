import { OrderStatus } from "@/generated/prisma/enums";

export const STATUS_LABEL: Record<OrderStatus, string> = {
  NEW: "Mới – chờ xác nhận",
  CONFIRMED: "Đã xác nhận",
  SHIPPING: "Đang giao",
  DELIVERED: "Giao thành công",
  PAID: "Đã nhận tiền COD",
  RETURNED: "Hoàn hàng",
  CANCELLED: "Đã huỷ",
};

export const STATUS_COLOR: Record<OrderStatus, string> = {
  NEW: "bg-amber-100 text-amber-800",
  CONFIRMED: "bg-sky-100 text-sky-800",
  SHIPPING: "bg-indigo-100 text-indigo-800",
  DELIVERED: "bg-emerald-100 text-emerald-800",
  PAID: "bg-green-200 text-green-900",
  RETURNED: "bg-rose-100 text-rose-800",
  CANCELLED: "bg-zinc-200 text-zinc-700",
};

/** Các bước được phép chuyển tiếp — chặn bấm nhầm (vd đang giao mà huỷ) */
export const NEXT_STATUS: Record<OrderStatus, OrderStatus[]> = {
  NEW: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
  CONFIRMED: [OrderStatus.SHIPPING, OrderStatus.CANCELLED],
  SHIPPING: [OrderStatus.DELIVERED, OrderStatus.RETURNED],
  DELIVERED: [OrderStatus.PAID, OrderStatus.RETURNED],
  PAID: [],
  RETURNED: [],
  CANCELLED: [OrderStatus.NEW],
};

export const ALL_STATUSES = Object.values(OrderStatus);

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === "string" && (ALL_STATUSES as string[]).includes(value);
}
