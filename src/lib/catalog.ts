import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";

/**
 * Dữ liệu cho landing được cache để trang tải nhanh khi chạy quảng cáo.
 * Admin sửa sản phẩm -> gọi updateTag("products") để làm mới.
 */

export async function getActiveProducts() {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  return db.product.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
    include: {
      packages: { where: { isActive: true }, orderBy: { sortOrder: "asc" } },
    },
  });
}

export async function getProductBySlug(slug: string) {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  return db.product.findFirst({
    where: { slug, isActive: true },
    include: {
      packages: { where: { isActive: true }, orderBy: { sortOrder: "asc" } },
    },
  });
}

/**
 * Số sản phẩm đã giao thành công (đơn DELIVERED/PAID) — con số thật để hiện trên landing.
 * Cache theo giờ: không cần chính xác từng phút.
 */
export async function getDeliveredCount(productId: string) {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  const result = await db.orderItem.aggregate({
    where: { productId, order: { status: { in: ["DELIVERED", "PAID"] } } },
    _sum: { quantity: true },
  });
  return result._sum.quantity ?? 0;
}
