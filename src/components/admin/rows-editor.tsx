"use client";

import { Plus, X } from "lucide-react";
import { useState } from "react";

export type RowsColumn = {
  key: string;
  label: string;
  placeholder?: string;
  /** "money": chỉ nhận số, hiện đuôi đ; "number": chỉ nhận số */
  kind?: "text" | "number" | "money";
  width?: string;
  required?: boolean;
};

/**
 * Bảng nhập nhiều dòng (gói bán, size...). Gửi lên server dưới dạng
 * một chuỗi "a | b | c" mỗi dòng trong input ẩn `name` – giữ nguyên định
 * dạng cũ mà server action đang đọc.
 */
export function RowsEditor({
  name,
  columns,
  initial,
  addLabel,
  minRows = 0,
}: {
  name: string;
  columns: RowsColumn[];
  initial: string[][];
  addLabel: string;
  minRows?: number;
}) {
  const blank = () => columns.map(() => "");
  const [rows, setRows] = useState<string[][]>(initial.length ? initial : [blank()]);

  const set = (r: number, c: number, v: string) =>
    setRows((prev) => prev.map((row, i) => (i === r ? row.map((cell, j) => (j === c ? v : cell)) : row)));

  const serialized = rows
    .filter((row) => row.some((cell) => cell.trim()))
    .map((row) => {
      const cells = row.map((cell) => cell.trim());
      while (cells.length > 1 && !cells[cells.length - 1]) cells.pop(); // bỏ cột trống ở cuối
      return cells.join(" | ");
    })
    .join("\n");

  const template = columns.map((c) => c.width ?? "minmax(0,1fr)").join(" ") + " 2.5rem";

  return (
    <div className="space-y-2">
      <input type="hidden" name={name} value={serialized} />
      <div className="hidden gap-2 px-1 text-xs text-ink-soft sm:grid"
        style={{ gridTemplateColumns: template }}>
        {columns.map((c) => (
          <span key={c.key}>{c.label}</span>
        ))}
      </div>
      {rows.map((row, r) => (
        <div
          key={r}
          className="grid grid-cols-2 gap-2 rounded-xl bg-paper p-2 sm:grid-cols-(--cols) sm:bg-transparent sm:p-0"
          style={{ "--cols": template } as React.CSSProperties}
        >
          {columns.map((c, j) => (
            <label key={c.key} className={j === 0 ? "col-span-2 sm:col-span-1" : ""}>
              <span className="mb-1 block text-xs text-ink-soft sm:sr-only">{c.label}</span>
              <span className="relative block">
                <input
                  value={row[j]}
                  onChange={(e) => set(r, j, c.kind && c.kind !== "text" ? e.target.value.replace(/[^\d]/g, "") : e.target.value)}
                  inputMode={c.kind && c.kind !== "text" ? "numeric" : undefined}
                  placeholder={c.placeholder}
                  required={c.required && r === 0}
                  aria-label={`${c.label} dòng ${r + 1}`}
                  className={`admin-input ${c.kind === "money" ? "pr-8 text-right tabular-nums" : c.kind === "number" ? "text-right tabular-nums" : ""}`}
                />
                {c.kind === "money" && (
                  <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-sm text-ink-soft">đ</span>
                )}
              </span>
            </label>
          ))}
          <button
            type="button"
            onClick={() => setRows((prev) => prev.filter((_, i) => i !== r))}
            disabled={rows.length <= Math.max(1, minRows)}
            aria-label={`Xoá dòng ${r + 1}`}
            className="flex h-11 items-center justify-center self-end rounded-xl text-ink-soft transition-colors hover:bg-tomato/10 hover:text-tomato disabled:invisible sm:col-span-1"
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>
      ))}
      <button type="button" onClick={() => setRows((prev) => [...prev, blank()])} className="btn-outline btn-sm">
        <Plus aria-hidden className="size-3.5" />
        {addLabel}
      </button>
    </div>
  );
}
