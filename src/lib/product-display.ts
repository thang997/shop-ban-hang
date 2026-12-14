/** Hiển thị sản phẩm trên landing: tách size, tính khoảng tuổi, mức tiết kiệm. */

export type SizeOption = { code: string; age: string; height: string };

/** "S | 1-2 tuổi | 80-90cm" -> { code: "S", age: "1-2 tuổi", height: "80-90cm" } */
export function parseSize(raw: string): SizeOption {
  const [code = "", age = "", height = ""] = raw.split("|").map((s) => s.trim());
  return { code, age, height };
}

export function parseSizes(raw: string[]): SizeOption[] {
  return raw.map(parseSize).filter((s) => s.code);
}

/** "1-2 tuổi" ... "4-5 tuổi" -> "1–5 tuổi" (dùng trên thẻ sản phẩm) */
export function ageRange(sizes: SizeOption[]): string | null {
  const ages = sizes.map((s) => s.age).filter(Boolean);
  if (ages.length === 0) return null;
  const first = ages[0].match(/^(\d+)/)?.[1];
  const lastMatch = ages[ages.length - 1].match(/(\d+)\s*([^\d]*)$/);
  if (!first || !lastMatch) return ages[0];
  return `${first}–${lastMatch[1]} ${lastMatch[2].trim()}`.trim();
}

export function savingPercent(price: number, compareAt?: number | null): number | null {
  if (!compareAt || compareAt <= price) return null;
  const pct = Math.round((1 - price / compareAt) * 100);
  return pct >= 5 ? pct : null;
}

/** Chỉ hiện "đã giao" khi con số đủ lớn để có ý nghĩa — không hiện số nhỏ, không bịa số. */
export const SOLD_DISPLAY_MIN = 20;

/** Các cam kết shop đang áp dụng (khớp trang chính sách). Sửa ở đây là đổi trên mọi trang. */
export const PROMISES = [
  { key: "ship", text: "Miễn phí giao hàng toàn quốc" },
  { key: "check", text: "Xem hàng rồi mới trả tiền" },
  { key: "return", text: "Đổi trả nếu lỗi từ nhà sản xuất" },
] as const;
