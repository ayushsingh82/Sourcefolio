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
    <div className="flex flex-col gap-3 rounded-2xl bg-[#fffbea] p-4 ring-1 ring-[#f0e3b0]">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">{draft.source === "agent" ? "Your agent's draft" : "Sample draft"}</h3>
        {draft.source === "sample" ? (
          <span className="rounded-full bg-[#f3f1e8] px-2 py-0.5 text-[10px] uppercase tracking-wide text-[#8e8a76]" title="ANTHROPIC_API_KEY is not set, so this was built from mention counts, not by the agent">
            not from the agent
          </span>
        ) : null}
      </div>
      {draft.note ? <p className="text-sm text-[#3d3a2c]">{draft.note}</p> : null}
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
                <p className="text-xs leading-relaxed text-[#6b6a63]">
                  {r.why}{" "}
                  {r.postUrl === "https://x.com" ? (
                    <span className="text-[#8e8a76]">(@{r.handle})</span>
                  ) : (
                    <a href={r.postUrl} target="_blank" rel="noreferrer" className="font-medium text-[#7a5a00] underline-offset-2 hover:underline">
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
          className="flex-1 rounded-full bg-[#F0B90B] px-4 py-2 text-sm font-semibold text-[#17171a] hover:bg-[#e0ab00]"
        >
          Use this draft
        </button>
        <button type="button" onClick={onDiscard} className="rounded-full px-4 py-2 text-sm font-medium text-[#6b6a63] hover:bg-black/5">
          Discard
        </button>
      </div>
      <RiskNotice />
    </div>
  );
}
