"use client";

import { useEffect, useId, useRef, useState } from "react";

/**
 * Menu thả xuống kiểu TailAdmin. Nội dung luôn nằm trong DOM (chỉ ẩn/hiện) để
 * form gọi server action bên trong gửi được trọn vẹn khi bấm.
 * Menu định vị theo màn hình (position: fixed) nên không bị bảng cuộn ngang cắt mép.
 * Mục bên trong dùng class `dropdown-item` (thêm `dropdown-item-danger` cho mục huỷ).
 */
export function Dropdown({
  trigger,
  label,
  triggerClassName = "btn-ghost btn-icon",
  children,
}: {
  trigger: React.ReactNode;
  label: string;
  triggerClassName?: string;
  children: React.ReactNode;
}) {
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  const open = pos !== null;

  function toggle() {
    if (open) return setPos(null);
    const r = button.current!.getBoundingClientRect();
    setPos({
      top: r.bottom + 8,
      right: Math.max(8, window.innerWidth - r.right),
    });
  }

  useEffect(() => {
    if (!open) return;
    const close = () => setPos(null);
    const onDown = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    // cuộn trang thì đóng menu (trừ khi đang mở hộp thoại từ menu)
    const onScroll = () =>
      !box.current?.querySelector("dialog[open]") && close();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  return (
    <div ref={box} className="relative inline-block text-left">
      <button
        ref={button}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        onClick={toggle}
        className={triggerClassName}
      >
        {trigger}
      </button>
      <div
        id={id}
        hidden={!open}
        style={
          pos
            ? { position: "fixed", top: pos.top, right: pos.right }
            : undefined
        }
        // bấm một mục thì đóng menu (sau khi trình duyệt đã gửi form / mở link).
        // Mục mở hộp thoại thì giữ menu, vì hộp thoại nằm trong menu sẽ bị ẩn theo.
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("dialog, [data-modal-trigger]"))
            return;
          setTimeout(() => setPos(null), 0);
        }}
        className="dropdown-panel"
      >
        {children}
      </div>
    </div>
  );
}
