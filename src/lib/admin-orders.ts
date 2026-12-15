import { OrderStatus } from "@/generated/prisma/enums";

/** Phần include dùng chung cho danh sách đơn: đủ để vẽ thẻ đơn và cảnh báo khách */
export const orderCardInclude = {
  items: { select: { id: true, label: true, variant: true, quantity: true } },
  customer: { select: { isBlacklist: true, orders: { select: { id: true, status: true } } } },
} as const;

type CustomerForRisk = { isBlacklist: boolean; orders: { id: string; status: OrderStatus }[] };

/** Khách từng hoàn hàng / bị đánh dấu bom hàng — để nhân viên gọi kỹ hơn */
export function customerRisk(orderId: string, customer: CustomerForRisk) {
  const others = customer.orders.filter((o) => o.id !== orderId);
  return {
    blacklisted: customer.isBlacklist,
    returned: others.filter((o) => o.status === OrderStatus.RETURNED).length,
    previous: others.length,
  };
}

/** "2 giờ", "15 phút", "3 ngày" — để biết đơn đã chờ bao lâu */
export function waitedFor(date: Date, now: number) {
  const minutes = Math.max(0, Math.round((now - date.getTime()) / 60000));
  if (minutes < 1) return "vừa xong";
  if (minutes < 60) return `${minutes} phút`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} giờ`;
  return `${Math.round(hours / 24)} ngày`;
}

/** Nút chính cho từng trạng thái (bước tiếp theo hay dùng nhất) */
export const PRIMARY_NEXT: Partial<Record<OrderStatus, { to: OrderStatus; label: string }>> = {
  NEW: { to: OrderStatus.CONFIRMED, label: "Xác nhận" },
  CONFIRMED: { to: OrderStatus.SHIPPING, label: "Đã gửi hàng" },
  SHIPPING: { to: OrderStatus.DELIVERED, label: "Giao xong" },
  DELIVERED: { to: OrderStatus.PAID, label: "Đã nhận tiền" },
};
