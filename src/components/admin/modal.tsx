"use client";

import { createContext, useContext, useId, useRef } from "react";
import { XIcon } from "@/components/admin/icons";

const ModalContext = createContext<() => void>(() => {});

/**
 * Hộp thoại kiểu TailAdmin, dùng thẻ <dialog> của trình duyệt (khoá nền, Esc để đóng).
 * Nội dung (form gọi server action) được giữ trong DOM khi đóng, nên gửi form không bị huỷ.
 * Gửi form bên trong thì hộp thoại tự đóng.
 */
export function Modal({
  trigger,
  triggerClassName = "btn",
  triggerLabel,
  title,
  description,
  size = "md",
  children,
}: {
  trigger: React.ReactNode;
  triggerClassName?: string;
  /** nhãn cho trình đọc màn hình khi nút chỉ có biểu tượng */
  triggerLabel?: string;
  title: string;
  description?: React.ReactNode;
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const close = () => ref.current?.close();
  const width =
    size === "lg"
      ? "sm:max-w-3xl"
      : size === "sm"
        ? "sm:max-w-md"
        : "sm:max-w-xl";

  return (
    <>
      <button
        type="button"
        data-modal-trigger
        className={triggerClassName}
        aria-label={triggerLabel}
        onClick={() => ref.current?.showModal()}
      >
        {trigger}
      </button>
      <dialog
        ref={ref}
        aria-labelledby={titleId}
        // bấm ra vùng tối bên ngoài thì đóng
        onClick={(e) => e.target === ref.current && close()}
        onSubmit={() => close()}
        className={`m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] ${width} overflow-y-auto rounded-2xl border border-gray-200 bg-white p-0 text-left text-sm text-gray-700 shadow-theme-lg backdrop:bg-black/50 backdrop:backdrop-blur-xs open:animate-[modal-in_150ms_ease-out]`}
      >
        <div className="relative p-6 sm:p-8">
          <button
            type="button"
            onClick={close}
            aria-label="Đóng"
            className="absolute top-4 right-4 grid size-10 place-items-center rounded-full bg-gray-100 text-gray-500 transition-colors hover:bg-gray-200 hover:text-ink sm:top-5 sm:right-5"
          >
            <XIcon className="size-5" />
          </button>
          <h2 id={titleId} className="pr-12 text-xl font-semibold text-ink">
            {title}
          </h2>
          {description && (
            <div className="mt-1.5 pr-12 text-sm text-ink-soft">
              {description}
            </div>
          )}
          <ModalContext.Provider value={close}>
            <div className="mt-6">{children}</div>
          </ModalContext.Provider>
        </div>
      </dialog>
    </>
  );
}

/** Nút "Thôi" trong hộp thoại */
export function ModalClose({
  children = "Thôi",
  className = "btn-outline",
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  const close = useContext(ModalContext);
  return (
    <button type="button" onClick={close} className={className}>
      {children}
    </button>
  );
}
