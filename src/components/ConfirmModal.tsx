"use client";

import { useEffect, useId, useRef, useState } from "react";
import { RiskNotice } from "@/components/RiskNotice";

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
  blockedReason?: string | null;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const [checked, setChecked] = useState(false);
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const modal = dialog.current;
    if (!modal) return;
    const previous = document.activeElement;
    modal.showModal();
    heading.current?.focus();
    return () => {
      modal.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClick={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-[28px] bg-white p-0 shadow-[0_24px_80px_rgba(60,40,0,0.3)] backdrop:bg-black/40"
    >
      <div className="flex flex-col gap-4 p-6">
        <h2 ref={heading} id={titleId} tabIndex={-1} className="text-lg font-semibold tracking-tight outline-none">
          {title}
        </h2>
        {children}
        <label className="flex items-start gap-2 text-sm text-[#3d3a2c]">
          <input type="checkbox" checked={checked} onChange={(event) => setChecked(event.target.checked)}
            className="mt-0.5 accent-[#F0B90B]" />
          I reviewed this action and the network fee. I’ll confirm in my wallet.
        </label>
        {blockedReason && <p role="status" className="rounded-2xl bg-amber-50 px-3 py-2 text-xs text-amber-800">{blockedReason}</p>}
        <div className="flex gap-2">
          <button type="button" disabled={!checked || busy || Boolean(blockedReason)} onClick={onConfirm}
            className="flex-1 rounded-full bg-[#17171a] px-4 py-3 text-sm font-semibold text-[#F0B90B] hover:bg-[#2c2c30] disabled:opacity-40">
            {busy ? "Check your wallet…" : confirmLabel}
          </button>
          <button type="button" disabled={busy} onClick={onClose}
            className="rounded-full px-4 py-3 text-sm font-medium text-[#6b6a63] hover:bg-black/5 disabled:opacity-40">
            Cancel
          </button>
        </div>
        <RiskNotice />
      </div>
    </dialog>
  );
}
