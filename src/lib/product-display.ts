/** Hiển thị sản phẩm trên landing: tách size, tính khoảng tuổi, mức tiết kiệm. */

export type SizeOption = { code: string; age: string; height: string };

/** "S | 1-2 tuổi | 80-90cm" -> { code: "S", age: "1-2 tuổi", height: "80-90cm" } */
export function parseSize(raw: string): SizeOption {
  const [code = "", age = "", height = ""] = raw
    .split("|")
    .map((s) => s.trim());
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

export function savingPercent(
  price: number,
  compareAt?: number | null,
): number | null {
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

/**
 * Thông tin giao hàng / đổi trả dùng chung cho landing, câu hỏi thường gặp và trang chính sách.
 * TODO: chủ shop xác nhận lại đúng cam kết thật trước khi chạy quảng cáo.
 */
export const SHOP_FACTS = {
  shipping: "Miễn phí giao hàng toàn quốc",
  deliveryDays: "2–5 ngày tuỳ khu vực",
  carriers: "GHN, GHTK hoặc Viettel Post",
  returns:
    "Đổi trả trong 7 ngày nếu sản phẩm lỗi do nhà sản xuất hoặc giao sai mẫu",
} as const;

/** Ba bước đặt hàng — đúng quy trình thật: shop gọi xác nhận từng đơn trước khi gửi. */
export const ORDER_STEPS = [
  {
    title: "Chọn size và gói, điền 3 ô",
    text: "Họ tên, số điện thoại, địa chỉ. Không cần tài khoản, không chuyển khoản trước.",
  },
  {
    title: "Shop gọi xác nhận",
    text: "Nhân viên gọi lại trong ngày để chốt size và địa chỉ rồi mới gửi hàng.",
  },
  {
    title: "Nhận hàng, mở xem rồi trả tiền",
    text: `Giao ${SHOP_FACTS.deliveryDays}. Không vừa ý thì không nhận, không mất phí.`,
  },
] as const;

export const FAQ = [
  {
    q: "Có phải chuyển khoản trước không?",
    a: "Không. Bạn trả tiền mặt cho người giao hàng sau khi đã mở gói kiểm tra.",
  },
  {
    q: "Bao lâu thì nhận được hàng?",
    a: `${SHOP_FACTS.deliveryDays}, giao qua ${SHOP_FACTS.carriers}. Shop gọi xác nhận trước khi gửi.`,
  },
  { q: "Phí ship bao nhiêu?", a: `${SHOP_FACTS.shipping}.` },
  {
    q: "Mặc không vừa thì sao?",
    a: `Bạn được mở xem trước khi trả tiền, không vừa có thể từ chối nhận. ${SHOP_FACTS.returns}.`,
  },
  {
    q: "Không biết chọn size nào?",
    a: "Chọn theo chiều cao của bé trong bảng size. Bé ở giữa hai size thì lấy size lớn hơn, hoặc để lại số điện thoại để shop tư vấn.",
  },
] as const;
