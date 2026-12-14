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
