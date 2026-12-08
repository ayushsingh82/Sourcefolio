"use client";

import { useState } from "react";
import type { Mode } from "@/lib/social";

const clean = (h: string) => h.trim().replace(/^@/, "");
const valid = (h: string) => /^[A-Za-z0-9_]{1,15}$/.test(h);
export const MAX_HANDLES = 10;

/** Pick the X accounts the feed reads, or switch to a cashtag search. */
export function SourcePicker({
  mode,
  handles,
  onMode,
  onHandles,
}: {
  mode: Mode;
  handles: string[];
  onMode: (m: Mode) => void;
  onHandles: (h: string[]) => void;
}) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);

  function add() {
    const h = clean(draft);
    if (!h) return;
    if (!valid(h)) return setError("X handles are letters, numbers and _ (max 15).");
    if (handles.some((x) => x.toLowerCase() === h.toLowerCase())) return setError("Already added.");
    if (handles.length >= MAX_HANDLES) return setError(`Up to ${MAX_HANDLES} accounts.`);
    onHandles([...handles, h]);
    setDraft("");
    setError(null);
  }

  const tab = (m: Mode, label: string) => (
    <button
      type="button"
      onClick={() => onMode(m)}
      aria-pressed={mode === m}
      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${mode === m ? "bg-[#0000FF] text-white" : "text-[#6b6b73] hover:bg-black/5"}`}
    >
      {label}
    </button>
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex w-fit flex-wrap gap-1 rounded-full bg-[#eef1ff] p-1">
        {tab("saved", "Saved X posts")}
        {tab("following", "Accounts I follow")}
        {tab("cashtags", "All stock cashtags")}
      </div>

      {mode === "following" ? (
        <>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              add();
            }}
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="@handle on X"
              aria-label="X handle to follow"
              className="min-w-0 flex-1 rounded-full bg-[#fdfdfc] px-4 py-2 text-sm ring-1 ring-[#e3e7f5] outline-none focus:ring-[#0000FF]"
            />
            <button type="submit" className="rounded-full bg-[#0000FF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0000cc]">
              Add
            </button>
          </form>
          {error ? <p className="text-xs text-rose-600">{error}</p> : null}
          {handles.length ? (
            <div className="flex flex-wrap gap-1.5">
              {handles.map((h) => (
                <span key={h} className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs ring-1 ring-[#e3e7f5]">
                  @{h}
                  <button
                    type="button"
                    aria-label={`Remove @${h}`}
                    onClick={() => onHandles(handles.filter((x) => x !== h))}
                    className="text-[#8e8d88] hover:text-rose-600"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          ) : null}
        </>
      ) : (
        <p className="text-xs text-[#6b6b73]">{mode === "saved" ? "Summaries of public X posts. Each links to the original. Stock tags were added by Sourcefolio." : "Recent posts on X that mention a supported stock cashtag."}</p>
      )}
    </div>
  );
}
