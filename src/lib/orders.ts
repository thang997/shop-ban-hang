import { OrderStatus } from "@/generated/prisma/enums";
import { db } from "@/lib/db";
import { generateOrderCode } from "@/lib/format";
import { sendMetaEvent } from "@/lib/meta-capi";
import { NEXT_STATUS } from "@/lib/order-status";

export type CreateOrderInput = {
  packageId: string;
  quantity: number; // số gói
  size?: string; // size khách chọn (bắt buộc nếu sản phẩm có size)
  name: string;
  phone: string; // đã chuẩn hoá
  address: string;
  note?: string;
  utm: {
    source?: string;
    medium?: string;
    campaign?: string;
    content?: string;
    term?: string;
  };
  fbclid?: string;
  fbc?: string;
  fbp?: string;
  clientIp?: string;
  userAgent?: string;
};

export class OrderError extends Error {}

export async function createCodOrder(input: CreateOrderInput) {
  const pkg = await db.productPackage.findFirst({
    where: { id: input.packageId, isActive: true, product: { isActive: true } },
    include: { product: true },
  });
  if (!pkg) throw new OrderError("Sản phẩm không còn bán");

  // Sản phẩm có bảng size -> bắt buộc chọn 1 size có trong danh sách
  const sizeOptions = pkg.product.sizes.map((s) => s.split("|")[0].trim()).filter(Boolean);
  const size = input.size?.trim() || undefined;
  if (sizeOptions.length > 0 && (!size || !sizeOptions.includes(size))) {
    throw new OrderError("Vui lòng chọn size cho bé");
  }

  const customer = await db.customer.upsert({
    where: { phone: input.phone },
    create: { phone: input.phone, name: input.name, address: input.address },
    update: { name: input.name, address: input.address },
  });

  // Khách bấm gửi 2 lần -> trả lại đơn cũ thay vì tạo đơn trùng
  const duplicate = await db.order.findFirst({
    where: {
      customerId: customer.id,
      status: OrderStatus.NEW,
      createdAt: { gte: new Date(Date.now() - 10 * 60 * 1000) },
      items: { some: { packageId: pkg.id, variant: size ?? null } },
    },
  });
  if (duplicate) return { order: duplicate, duplicate: true };

  const subtotal = pkg.price * input.quantity;

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const order = await db.order.create({
        data: {
          code: generateOrderCode(),
          customerId: customer.id,
          shipName: input.name,
          shipPhone: input.phone,
          shipAddress: input.address,
          note: input.note,
          subtotal,
          codAmount: subtotal, // miễn phí ship cho khách; shop trả phí ship
          utmSource: input.utm.source,
          utmMedium: input.utm.medium,
          utmCampaign: input.utm.campaign,
          utmContent: input.utm.content,
          utmTerm: input.utm.term,
          fbclid: input.fbclid,
          fbc: input.fbc,
          fbp: input.fbp,
          clientIp: input.clientIp,
          userAgent: input.userAgent,
          items: {
            create: {
              productId: pkg.productId,
              packageId: pkg.id,
              label: `${pkg.product.name} – ${pkg.label}${size ? ` – size ${size}` : ""}`,
              variant: size,
              quantity: pkg.quantity * input.quantity,
              price: subtotal,
              unitCost: pkg.product.costPrice,
            },
          },
          history: { create: { to: OrderStatus.NEW, note: "Khách đặt qua landing" } },
        },
      });
      return { order, duplicate: false };
    } catch (err) {
      // trùng mã đơn (rất hiếm) -> thử lại mã khác
      if ((err as { code?: string }).code !== "P2002") throw err;
    }
  }
  throw new OrderError("Không tạo được mã đơn, vui lòng thử lại");
}

/**
 * Chuyển trạng thái đơn + cập nhật kho:
 * - SHIPPING: trừ kho
 * - RETURNED: cộng lại kho
 * - DELIVERED: gửi sự kiện Purchase lên Meta
 */
export async function changeOrderStatus(orderId: string, to: OrderStatus, note?: string) {
  const order = await db.$transaction(async (tx) => {
    const current = await tx.order.findUniqueOrThrow({
      where: { id: orderId },
      include: { items: true },
    });
    if (!NEXT_STATUS[current.status].includes(to)) {
      throw new OrderError(`Không thể chuyển từ ${current.status} sang ${to}`);
    }

    const now = new Date();
    const updated = await tx.order.update({
      where: { id: orderId },
      data: {
        status: to,
        ...(to === OrderStatus.CONFIRMED && { confirmedAt: now }),
        ...(to === OrderStatus.DELIVERED && { deliveredAt: now }),
        ...(to === OrderStatus.PAID && { paidAt: now }),
        history: { create: { from: current.status, to, note } },
      },
    });

    if (to === OrderStatus.SHIPPING || to === OrderStatus.RETURNED) {
      await tx.stockMove.createMany({
        data: current.items.map((item) => ({
          productId: item.productId,
          quantity: to === OrderStatus.SHIPPING ? -item.quantity : item.quantity,
          reason: to === OrderStatus.SHIPPING ? "SHIP" : "RETURN",
          orderId,
        })),
      });
    }
    return updated;
  });

  if (to === OrderStatus.DELIVERED) {
    await sendMetaEvent({
      eventName: "Purchase",
      eventId: `purchase-${order.id}`,
      phone: order.shipPhone,
      fullName: order.shipName,
      clientIp: order.clientIp,
      userAgent: order.userAgent,
      fbc: order.fbc,
      fbp: order.fbp,
      value: order.codAmount,
    }).catch((err) => console.error("[meta-capi] Purchase", err));
  }
  return order;
}
