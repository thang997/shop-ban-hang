"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { updateTag } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-guard";
import { createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/auth";
import { db } from "@/lib/db";
import { slugify } from "@/lib/format";
import { isOrderStatus } from "@/lib/order-status";
import { changeOrderStatus, OrderError } from "@/lib/orders";
import { uploadImage, UploadError } from "@/lib/storage";

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const int = (form: FormData, key: string) => {
  const n = Number(text(form, key).replace(/[.,\s]/g, ""));
  return Number.isFinite(n) ? Math.round(n) : 0;
};

// ---------- Đăng nhập ----------

const hash = (v: string) => createHash("sha256").update(v).digest();

export async function login(form: FormData) {
  const expected = process.env.ADMIN_PASSWORD;
  const given = text(form, "password");
  if (!expected || !timingSafeEqual(hash(given), hash(expected))) {
    redirect("/admin/login?loi=1");
  }
  const store = await cookies();
  store.set(SESSION_COOKIE, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  redirect("/admin");
}

export async function logout() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect("/admin/login");
}

// ---------- Đơn hàng ----------

/** Chỉ cho quay lại trang trong /admin (chặn chuyển hướng ra ngoài) */
function safeBack(path: string) {
  return /^\/admin(\/|\?|$)/.test(path) && !path.startsWith("//") ? path : null;
}

function withParam(path: string, key: string, value: string) {
  const url = new URL(path, "http://x");
  url.searchParams.set(key, value);
  return url.pathname + url.search;
}

export async function updateOrderStatus(form: FormData) {
  await requireAdmin();
  const id = text(form, "id");
  const to = text(form, "to");
  if (!isOrderStatus(to)) throw new Error("Trạng thái không hợp lệ");
  // nút xử lý nhanh ở danh sách / trang Hôm nay gửi kèm "back" để quay lại đúng trang
  const back = safeBack(text(form, "back")) ?? `/admin/don-hang/${id}`;
  try {
    await changeOrderStatus(id, to, text(form, "note") || undefined);
  } catch (err) {
    if (err instanceof OrderError) redirect(withParam(back, "loi", err.message));
    throw err;
  }
  redirect(back);
}

export async function updateShipping(form: FormData) {
  await requireAdmin();
  const id = text(form, "id");
  await db.order.update({
    where: { id },
    data: {
      carrier: text(form, "carrier") || null,
      trackingNo: text(form, "trackingNo") || null,
      shippingFee: int(form, "shippingFee"),
      note: text(form, "note") || null,
    },
  });
  redirect(`/admin/don-hang/${id}`);
}

export async function toggleBlacklist(form: FormData) {
  await requireAdmin();
  const customerId = text(form, "customerId");
  const customer = await db.customer.findUniqueOrThrow({ where: { id: customerId } });
  await db.customer.update({ where: { id: customerId }, data: { isBlacklist: !customer.isBlacklist } });
  redirect(`/admin/don-hang/${text(form, "orderId")}`);
}

// ---------- Sản phẩm ----------

/**
 * Gói bán nhập mỗi dòng 1 gói: "Tên gói | số lượng | giá"
 * ví dụ:  1 hộp | 1 | 299000
 *         Combo 2 hộp | 2 | 549000
 */
const toVnd = (s: string) => Number(s.replace(/[.,\s]/g, "")) || 0;

/** Mỗi dòng 1 ý, bỏ dòng trống */
const lines = (raw: string) =>
  raw
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

function parsePackages(raw: string) {
  return raw
    .split(/\r?\n/)
    .map((line) => line.split("|").map((s) => s.trim()))
    .filter((parts) => (parts.length === 3 || parts.length === 4) && parts[0])
    .map(([label, qty, price, compareAt], i) => ({
      label,
      quantity: Math.max(1, Number(qty) || 1),
      price: toVnd(price),
      // cột 4 (tuỳ chọn): giá gốc để gạch ngang, chỉ nhận khi cao hơn giá bán
      compareAtPrice: compareAt && toVnd(compareAt) > toVnd(price) ? toVnd(compareAt) : null,
      sortOrder: i,
    }))
    .filter((p) => p.price > 0);
}

export async function createProduct(form: FormData) {
  await requireAdmin();
  const name = text(form, "name");
  if (!name) redirect("/admin/san-pham?loi=Thiếu tên sản phẩm");
  const packages = parsePackages(text(form, "packages"));
  if (packages.length === 0) redirect("/admin/san-pham?loi=Cần ít nhất 1 gói bán hợp lệ");

  await db.product.create({
    data: {
      name,
      slug: slugify(text(form, "slug") || name),
      description: text(form, "description") || null,
      tagline: text(form, "tagline") || null,
      category: text(form, "category") || null,
      highlights: lines(text(form, "highlights")),
      sizes: lines(text(form, "sizes")),
      imageUrl: text(form, "imageUrl") || null,
      costPrice: int(form, "costPrice"),
      packages: { create: packages },
    },
  });
  updateTag("products");
  redirect("/admin/san-pham");
}

export async function toggleProduct(form: FormData) {
  await requireAdmin();
  const id = text(form, "id");
  const product = await db.product.findUniqueOrThrow({ where: { id } });
  await db.product.update({ where: { id }, data: { isActive: !product.isActive } });
  updateTag("products");
  redirect("/admin/san-pham");
}

export async function updateProductImage(form: FormData) {
  await requireAdmin();
  await db.product.update({
    where: { id: text(form, "id") },
    data: { imageUrl: text(form, "imageUrl") || null },
  });
  updateTag("products");
  redirect("/admin/san-pham");
}

// ---------- Ảnh ----------

/** Gọi từ ô chọn ảnh (client); trả kết quả thay vì redirect */
export async function uploadProductImage(
  form: FormData,
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  await requireAdmin();
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Chưa chọn ảnh" };
  try {
    return { ok: true, url: await uploadImage(file) };
  } catch (err) {
    if (err instanceof UploadError) return { ok: false, error: err.message };
    console.error("[upload]", err);
    return { ok: false, error: "Không tải được ảnh lên, kiểm tra cấu hình R2" };
  }
}

// ---------- Kho ----------

export async function importStock(form: FormData) {
  await requireAdmin();
  const productId = text(form, "productId");
  // "xuat" = xuất bớt (hỏng, tặng, kiểm kê thiếu); mặc định nhập thêm. Vẫn nhận số âm như cũ.
  const raw = int(form, "quantity");
  const quantity = text(form, "kieu") === "xuat" ? -Math.abs(raw) : raw;
  if (!productId || quantity === 0) redirect("/admin/kho?loi=Chọn sản phẩm và nhập số lượng");
  const unitCost = int(form, "unitCost") || null;

  await db.$transaction([
    db.stockMove.create({
      data: {
        productId,
        quantity,
        unitCost,
        reason: quantity > 0 ? "IMPORT" : "ADJUST",
        note: text(form, "note") || null,
      },
    }),
    // cập nhật giá vốn mới nhất để tính lợi nhuận
    ...(unitCost ? [db.product.update({ where: { id: productId }, data: { costPrice: unitCost } })] : []),
  ]);
  redirect("/admin/kho");
}

// ---------- Khách nhờ tư vấn ----------

export async function markLeadDone(form: FormData) {
  await requireAdmin();
  await db.lead.update({ where: { id: text(form, "id") }, data: { doneAt: new Date() } });
  redirect("/admin");
}
