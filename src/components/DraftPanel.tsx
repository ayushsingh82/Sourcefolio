"use client";

import type { BasketItem } from "@/lib/basket";
import type { Draft } from "@/lib/draft";
import type { Quote } from "@/lib/prices";
import { RiskNotice } from "@/components/RiskNotice";
import { TickerChip } from "@/components/TickerChip";

/**
 * The agent's proposal, with a reason and a source post for every pick.
 * Nothing happens until the user chooses to load it into their basket.
 */
export function DraftPanel({
  draft,
  quotes,
  onUse,
  onDiscard,
}: {
  draft: Draft;
  quotes: Record<string, Quote>;
  onUse: (items: BasketItem[]) => void;
  onDiscard: () => void;
}) {
  const reason = new Map(draft.reasons.map((r) => [r.ticker, r]));
  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-[#f7f8ff] p-4 ring-1 ring-[#e3e7f5]">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">{draft.source === "agent" ? "Your agent's draft" : "Sample draft"}</h3>
        {draft.source === "sample" ? (
          <span className="rounded-full bg-[#f2f2f0] px-2 py-0.5 text-[10px] uppercase tracking-wide text-[#8e8d88]" title="ANTHROPIC_API_KEY is not set, so this was built from mention counts, not by the agent">
            not from the agent
          </span>
        ) : null}
      </div>
      {draft.note ? <p className="text-sm text-[#3d3d45]">{draft.note}</p> : null}
      <ul className="flex flex-col gap-2.5">
        {draft.items.map((it) => {
          const r = reason.get(it.ticker);
          return (
            <li key={it.ticker} className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <TickerChip ticker={it.ticker} quote={quotes[it.ticker]} />
                <span className="font-mono text-sm font-semibold tabular-nums">{it.pct}%</span>
              </div>
              {r ? (
                <p className="text-xs leading-relaxed text-[#6b6b73]">
                  {r.why}{" "}
                  {r.postUrl === "https://x.com" ? (
                    <span className="text-[#8e8d88]">(@{r.handle})</span>
                  ) : (
                    <a href={r.postUrl} target="_blank" rel="noreferrer" className="font-medium text-[#0000FF] underline-offset-2 hover:underline">
                      @{r.handle} ↗
                    </a>
                  )}
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onUse(draft.items)}
          className="flex-1 rounded-full bg-[#0000FF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0000cc]"
        >
          Use this draft
        </button>
        <button type="button" onClick={onDiscard} className="rounded-full px-4 py-2 text-sm font-medium text-[#6b6b73] hover:bg-black/5">
          Discard
        </button>
      </div>
      <RiskNotice />
    </div>
  );
}
