"use client";

import { useRouter } from "next/navigation";
import { PAGE_SIZES, pageHref } from "@/lib/paging";

/** Ô chọn số dòng mỗi trang; đổi xong vẫn giữ dòng đầu tiên đang xem trong khung */
export function PageSizeSelect({
  path,
  keep,
  perPage,
  firstIndex,
}: {
  path: string;
  keep: Record<string, string | undefined>;
  perPage: number;
  /** vị trí (tính từ 0) của dòng đầu tiên đang hiện */
  firstIndex: number;
}) {
  const router = useRouter();
  return (
    <label className="flex items-center gap-2 text-sm whitespace-nowrap text-ink-soft">
      <select
        aria-label="Số dòng mỗi trang"
        value={perPage}
        onChange={(e) => {
          const size = Number(e.target.value);
          router.push(pageHref(path, keep, Math.floor(firstIndex / size) + 1, size));
        }}
        className="admin-input h-9 w-auto pr-9 pl-3 tabular-nums"
      >
        {PAGE_SIZES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <span>/ trang</span>
    </label>
  );
}
