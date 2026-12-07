"use client";

import { evenSplit, MAX_ITEMS, MIN_PCT, removeItem, setWeight, TOTAL, type BasketItem } from "@/lib/basket";
import type { Quote } from "@/lib/prices";
import { TickerChip } from "@/components/TickerChip";

/** The basket being built: one slider per stock, always adding up to 100%. */
export function BasketRail({
  items,
  quotes,
  onChange,
  renderEvidence,
}: {
  items: BasketItem[];
  quotes: Record<string, Quote>;
  onChange: (items: BasketItem[]) => void;
  renderEvidence: (ticker: string) => React.ReactNode;
}) {
  if (items.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-[#e3e7f5] px-4 py-6 text-center text-xs text-[#8e8d88]">
        Choose a stock above or draft from the feed.
      </p>
    );
  }

  const max = TOTAL - (items.length - 1) * MIN_PCT;
  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-3">
        {items.map((it) => (
          <li key={it.ticker} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <TickerChip ticker={it.ticker} quote={quotes[it.ticker]} />
              <span className="flex items-center gap-2">
                <span className="min-w-12 text-right font-mono text-sm font-semibold tabular-nums">{it.pct}%</span>
                <button
                  type="button"
                  aria-label={`Remove ${it.ticker}`}
                  onClick={() => onChange(removeItem(items, it.ticker))}
                  className="grid h-6 w-6 place-items-center rounded-full text-[#8e8d88] hover:bg-rose-50 hover:text-rose-600"
                >
                  ×
                </button>
              </span>
            </div>
            <input
              type="range"
              min={MIN_PCT}
              max={max}
              step={MIN_PCT}
              value={it.pct}
              disabled={items.length === 1}
              aria-label={`${it.ticker} weight`}
              onChange={(e) => onChange(setWeight(items, it.ticker, Number(e.target.value)))}
              className="w-full accent-[#0000FF] disabled:opacity-40"
            />
            {renderEvidence(it.ticker)}
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between border-t border-[#f3ecd0] pt-3 text-xs text-[#6b6b73]">
        <span>
          {items.length}/{MAX_ITEMS} stocks · <b className="text-[#17171a]">100%</b>
        </span>
        <span className="flex gap-1">
          <button type="button" onClick={() => onChange(evenSplit(items.map((i) => i.ticker)))} className="rounded-full px-2.5 py-1 hover:bg-black/5">
            Split evenly
          </button>
          <button type="button" onClick={() => onChange([])} className="rounded-full px-2.5 py-1 hover:bg-black/5">
            Clear
          </button>
        </span>
      </div>
    </div>
  );
}
