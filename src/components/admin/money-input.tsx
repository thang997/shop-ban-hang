/** Ô nhập số tiền: chỉ bàn phím số, số căn phải, chữ "đ" cố định bên phải */
export function MoneyInput({
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <span className="relative block">
      <input
        inputMode="numeric"
        {...props}
        className={`admin-input pr-8 text-right tabular-nums ${className}`}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-sm text-ink-soft"
      >
        đ
      </span>
    </span>
  );
}
