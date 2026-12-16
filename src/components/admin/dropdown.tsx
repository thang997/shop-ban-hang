"use client";

import { useEffect, useId, useRef, useState } from "react";

/**
 * Menu thả xuống kiểu TailAdmin. Nội dung luôn nằm trong DOM (chỉ ẩn/hiện) để
 * form gọi server action bên trong gửi được trọn vẹn khi bấm.
 * Menu định vị theo màn hình (position: fixed) nên không bị bảng cuộn ngang cắt mép.
 * Mục bên trong dùng class `dropdown-item` (thêm `dropdown-item-danger` cho mục huỷ,
 * `<hr className="dropdown-sep" />` để ngăn nhóm). Phím ↑ ↓ Home End đi giữa các mục,
 * Esc đóng và trả con trỏ về nút mở.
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
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  const open = pos !== null;

  // các mục bấm được của menu (bỏ qua nội dung trong hộp thoại mở từ menu)
  const items = () =>
    [...(panel.current?.querySelectorAll<HTMLElement>(".dropdown-item") ?? [])].filter(
      (el) => !el.closest("dialog"),
    );

  function onPanelKey(e: React.KeyboardEvent) {
    if ((e.target as HTMLElement).closest("dialog")) return;
    const list = items();
    if (!list.length) return;
    const i = list.indexOf(document.activeElement as HTMLElement);
    const go = (n: number) => {
      e.preventDefault();
      list[(n + list.length) % list.length].focus();
    };
    if (e.key === "ArrowDown") go(i + 1);
    else if (e.key === "ArrowUp") go(i < 0 ? -1 : i - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(-1);
    else if (e.key === "Tab") setPos(null);
  }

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
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || box.current?.querySelector("dialog[open]")) return;
      close();
      button.current?.focus();
    };
    // mở bằng bàn phím thì đưa con trỏ vào mục đầu tiên
    if (box.current?.contains(document.activeElement)) items()[0]?.focus({ preventScroll: true });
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
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            toggle();
          }
        }}
        className={triggerClassName}
      >
        {trigger}
      </button>
      <div
        ref={panel}
        id={id}
        hidden={!open}
        onKeyDown={onPanelKey}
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
