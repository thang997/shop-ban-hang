/** Phân trang cho danh sách admin: ?trang= (trang hiện tại), ?so= (số dòng mỗi trang) */

export const PAGE_SIZES = [10, 20, 50, 100] as const;
export const DEFAULT_PAGE_SIZE = 20;

type Params = Record<string, string | string[] | undefined>;

/**
 * Đọc ?trang= và ?so=, tính skip/take cho Prisma. Số dòng ngoài danh sách cho
 * phép thì về mặc định; trang ngoài phạm vi thì kẹp về trang hợp lệ gần nhất.
 */
export function pageOf(sp: Params, total: number) {
  const size = Number(sp.so);
  const perPage = (PAGE_SIZES as readonly number[]).includes(size)
    ? size
    : DEFAULT_PAGE_SIZE;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const n = Number(typeof sp.trang === "string" ? sp.trang : 1);
  const page = Number.isInteger(n) ? Math.min(Math.max(n, 1), pages) : 1;
  return { page, pages, perPage, skip: (page - 1) * perPage, take: perPage };
}

/** Đường dẫn tới trang `page` với `perPage` dòng, giữ nguyên các bộ lọc trong `keep` */
export function pageHref(
  path: string,
  keep: Record<string, string | undefined>,
  page: number,
  perPage: number,
) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(keep)) if (v) p.set(k, v);
  if (perPage !== DEFAULT_PAGE_SIZE) p.set("so", String(perPage));
  if (page > 1) p.set("trang", String(page));
  const q = p.toString();
  return q ? `${path}?${q}` : path;
}
