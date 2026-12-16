"use client";

import { useLayoutEffect, useRef, useState } from "react";

const vnd = new Intl.NumberFormat("vi-VN");

/** "1890000" -> "1.890.000"; chuỗi rỗng giữ rỗng */
export function formatMoneyDigits(raw: string | number | null | undefined) {
  const digits = String(raw ?? "").replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  return digits ? vnd.format(Number(digits)) : "";
}

type Props = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue" | "type"
> & {
  value?: string | number;
  defaultValue?: string | number;
};

/**
 * Ô nhập số tiền: bàn phím số, tự chèn dấu chấm hàng nghìn khi gõ (189.000),
 * số căn phải, chữ "đ" cố định bên phải. Server đã bỏ dấu chấm khi đọc
 * (actions.ts) nên gửi nguyên chuỗi có dấu chấm là được.
 * Có `value` thì là ô có kiểm soát: onChange nhận e.target.value đã định dạng.
 */
export function MoneyInput({
  className = "",
  value,
  defaultValue,
  onChange,
  placeholder,
  ...props
}: Props) {
  const controlled = value !== undefined;
  const [inner, setInner] = useState(() => formatMoneyDigits(defaultValue));
  const shown = controlled ? formatMoneyDigits(value) : inner;
  const ref = useRef<HTMLInputElement>(null);
  // số chữ số đứng trước con trỏ, để giữ con trỏ đúng chỗ sau khi chèn dấu chấm
  const caretDigits = useRef<number | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    const want = caretDigits.current;
    if (!el || want === null || document.activeElement !== el) return;
    caretDigits.current = null;
    let pos = 0;
    for (let seen = 0; pos < shown.length && seen < want; pos++) {
      if (/\d/.test(shown[pos])) seen++;
    }
    el.setSelectionRange(pos, pos);
  });

  return (
    <span className="relative block">
      <input
        ref={ref}
        inputMode="numeric"
        autoComplete="off"
        {...props}
        value={shown}
        placeholder={placeholder ? formatMoneyDigits(placeholder) : undefined}
        onChange={(e) => {
          const el = e.target;
          const before = el.value.slice(0, el.selectionStart ?? el.value.length);
          caretDigits.current = before.replace(/\D/g, "").length;
          const next = formatMoneyDigits(el.value);
          if (!controlled) setInner(next);
          el.value = next;
          onChange?.(e);
        }}
        className={`admin-input pr-9 text-right tabular-nums ${className}`}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-sm text-ink-soft"
      >
        đ
      </span>
    </span>
  );
}
