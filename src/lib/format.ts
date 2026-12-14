const vnd = new Intl.NumberFormat("vi-VN");

/** 299000 -> "299.000đ" */
export function formatVnd(amount: number) {
  return `${vnd.format(amount)}đ`;
}

export function formatDateTime(date: Date) {
  return date.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
}

/**
 * Chuẩn hoá SĐT Việt Nam về dạng 0xxxxxxxxx (10 số).
 * Trả về null nếu không hợp lệ.
 */
export function normalizePhone(input: string): string | null {
  let digits = input.replace(/\D/g, "");
  if (digits.startsWith("84")) digits = "0" + digits.slice(2);
  if (!digits.startsWith("0")) digits = "0" + digits;
  return /^0[35789]\d{8}$/.test(digits) ? digits : null;
}

/** Mã đơn dễ đọc: DH + yymmdd + 4 ký tự ngẫu nhiên, ví dụ DH261214K7QA */
export function generateOrderCode(now = new Date()) {
  const vn = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Ho_Chi_Minh" }));
  const yy = String(vn.getFullYear()).slice(2);
  const mm = String(vn.getMonth() + 1).padStart(2, "0");
  const dd = String(vn.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, "X");
  return `DH${yy}${mm}${dd}${rand}`;
}

/** "Kem dưỡng da" -> "kem-duong-da" */
export function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
