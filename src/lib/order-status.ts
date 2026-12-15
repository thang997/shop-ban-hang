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

/** class nhãn trạng thái (xem .badge-* trong globals.css) */
export const STATUS_BADGE: Record<OrderStatus, string> = {
  NEW: "badge-warning",
  CONFIRMED: "badge-primary",
  SHIPPING: "badge-info",
  DELIVERED: "badge-success",
  PAID: "badge-success-solid",
  RETURNED: "badge-error",
  CANCELLED: "badge-light",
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
