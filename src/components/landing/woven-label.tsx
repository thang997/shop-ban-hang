/** Nhãn dệt khâu viền — dùng cho nhóm hàng ("Bé gái", "Sơ sinh"...) */
export function WovenLabel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={`stitch inline-flex items-center rounded-lg bg-sun px-3 py-1.5 font-display text-sm font-semibold leading-none text-ink ${className}`}
    >
      {children}
    </span>
  );
}
