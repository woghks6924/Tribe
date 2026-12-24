"use client";

import { useEffect } from "react";

// 모바일에서는 아래에서 올라오는 시트, 넓은 화면에서는 가운데 창.
export function XmasModal({
  title,
  onClose,
  children,
  wide = false,
}: {
  title?: string;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal aria-label={title}>
      <button
        type="button"
        aria-label="닫기"
        onClick={onClose}
        className="xmas-backdrop absolute inset-0 cursor-default bg-black/70 backdrop-blur-sm"
      />
      <div
        className={`xmas-sheet relative max-h-[92svh] w-full overflow-y-auto border border-(--x-line) bg-(--x-bg-2) px-5 pt-5 pb-[max(20px,env(safe-area-inset-bottom))] sm:px-7 sm:pt-6 ${
          wide ? "sm:max-w-2xl" : "sm:max-w-md"
        }`}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          {title ? <h2 className="xmas-display text-3xl">{title}</h2> : <span />}
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="-mt-1 -mr-2 cursor-pointer px-2 py-1 text-2xl leading-none text-(--x-muted) hover:text-(--x-ink)"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function FieldLabel({ children }: { children: React.ReactNode }) {
  return <span className="xmas-label mb-1.5 block text-(--x-muted)">{children}</span>;
}

export function ErrorLine({ children }: { children: React.ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="border-l-2 border-(--x-red) bg-(--x-red)/10 px-3 py-2 text-sm text-(--x-ink)">
      {children}
    </p>
  );
}

export const BTN_PRIMARY =
  "inline-flex cursor-pointer items-center justify-center gap-2 bg-(--x-ink) px-4 whitespace-nowrap sm:px-5 py-3.5 text-sm font-bold tracking-[0.08em] text-(--x-bg)! uppercase transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50";
export const BTN_GHOST =
  "inline-flex cursor-pointer items-center justify-center gap-2 border border-(--x-line) px-4 whitespace-nowrap sm:px-5 py-3.5 text-sm font-bold tracking-[0.08em] text-(--x-ink) uppercase transition-colors duration-200 hover:border-(--x-ink) disabled:cursor-not-allowed disabled:opacity-50";
