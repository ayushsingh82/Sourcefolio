"use client";

import { useEffect, useId, useRef, useState } from "react";
import { RiskNotice } from "@/components/RiskNotice";

/**
 * The confirm screen every onchain action goes through. The user must tick
 * the box before the confirm button works; the wallet then asks again.
 */
export function ConfirmModal({
  title,
  children,
  confirmLabel,
  busy = false,
  blockedReason,
  onConfirm,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  confirmLabel: string;
  busy?: boolean;
  blockedReason?: string | null; // shown instead of enabling confirm
  onConfirm: () => void;
  onClose: () => void;
}) {
  const [checked, setChecked] = useState(false);
  const titleId = useId();
  const dialog = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dialog.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={() => !busy && onClose()}>
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90dvh] w-full max-w-md flex-col gap-4 overflow-y-auto rounded-[28px] bg-white p-6 shadow-[0_24px_80px_rgba(60,40,0,0.3)] outline-none"
      >
        <h2 id={titleId} className="text-lg font-semibold tracking-tight">
          {title}
        </h2>
        {children}
        <label className="flex items-start gap-2 text-sm text-[#3d3a2c]">
          <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} className="mt-0.5 accent-[#F0B90B]" />
          I checked every stock, weight and the note. My wallet will ask me to sign, and nothing is sent until I do.
        </label>
        {blockedReason ? <p className="rounded-2xl bg-amber-50 px-3 py-2 text-xs text-amber-800 ring-1 ring-amber-200">{blockedReason}</p> : null}
        <div className="flex gap-2">
          <button
            type="button"
            disabled={!checked || busy || Boolean(blockedReason)}
            onClick={onConfirm}
            className="flex-1 rounded-full bg-[#17171a] px-4 py-3 text-sm font-semibold text-[#F0B90B] transition-colors hover:bg-[#2c2c30] disabled:opacity-40"
          >
            {busy ? "Check your wallet…" : confirmLabel}
          </button>
          <button type="button" disabled={busy} onClick={onClose} className="rounded-full px-4 py-3 text-sm font-medium text-[#6b6a63] hover:bg-black/5 disabled:opacity-40">
            Cancel
          </button>
        </div>
        <RiskNotice />
      </div>
    </div>
  );
}
