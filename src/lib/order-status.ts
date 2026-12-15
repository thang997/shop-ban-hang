import { OrderStatus } from "@/generated/prisma/enums";

export const STATUS_LABEL: Record<OrderStatus, string> = {
  NEW: "Chờ xác nhận",
  CONFIRMED: "Đã xác nhận",
  SHIPPING: "Đang giao",
  DELIVERED: "Giao xong",
  PAID: "Đã nhận tiền",
  RETURNED: "Hoàn hàng",
  CANCELLED: "Đã huỷ",
};

export const STATUS_COLOR: Record<OrderStatus, string> = {
  NEW: "bg-sun-soft text-ink",
  CONFIRMED: "bg-cobalt/10 text-cobalt",
  SHIPPING: "bg-cobalt text-white",
  DELIVERED: "bg-leaf/12 text-leaf",
  PAID: "bg-leaf text-white",
  RETURNED: "bg-tomato/10 text-tomato-deep",
  CANCELLED: "bg-ink/8 text-ink-soft",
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
