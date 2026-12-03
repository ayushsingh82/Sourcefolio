"use client";

import { useState } from "react";

export function ShareBasket({ path }: { path: string }) {
  const [state, setState] = useState<"ready" | "copied" | "manual">("ready");
  return (
    <div className="space-y-2">
      <button type="button" className="rounded-full border border-[#e5d798] px-4 py-2 text-sm font-semibold"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(new URL(path, window.location.origin).href);
            setState("copied");
          } catch {
            setState("manual");
          }
        }}>
        {state === "copied" ? "Link copied" : "Copy share link"}
      </button>
      {state === "manual" && <input aria-label="Share link" className="w-full rounded-xl border px-2 py-1 text-sm" readOnly
        value={new URL(path, window.location.origin).href} onFocus={(event) => event.target.select()} />}
    </div>
  );
}
