"use client";

import type { Quote } from "@/lib/prices";

const usd = (n: number) => `$${n >= 1000 ? Math.round(n).toLocaleString("en-US") : n.toFixed(2)}`;

function age(iso: string | null) {
  if (!iso) return "";
  const mins = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60_000));
  return mins < 90 ? `${mins}m old` : `${Math.round(mins / 60)}h old`;
}

/** $TICKER with price and 24h move. Says plainly when a price is sample, stale or missing. */
export function TickerChip({ ticker, quote, onAdd }: { ticker: string; quote?: Quote; onAdd?: (ticker: string) => void }) {
  const change = quote?.change24hPct;
  const up = (change ?? 0) >= 0;
  const status = quote?.status ?? "missing";

  const body = (
    <>
      <span className="font-semibold">${ticker}</span>
      {quote?.priceUsd != null ? <span className="text-[#3d3a2c]">{usd(quote.priceUsd)}</span> : <span className="text-[#8e8a76]">no price</span>}
      {change != null ? (
        <span className={up ? "text-emerald-600" : "text-rose-500"}>
          {up ? "▲" : "▼"}
          {Math.abs(change).toFixed(1)}%
        </span>
      ) : null}
      {status === "sample" ? (
        <span className="rounded-full bg-white/70 px-1.5 text-[10px] uppercase tracking-wide text-[#8e8a76]">sample</span>
      ) : null}
      {status === "stale" ? (
        <span className="text-[10px] text-amber-700" suppressHydrationWarning>
          {age(quote?.updatedAt ?? null)}
        </span>
      ) : null}
      {onAdd ? <span className="ml-0.5 text-[#7a5a00]">+</span> : null}
    </>
  );

  const cls =
    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 transition-colors " +
    (status === "stale" ? "bg-amber-50 ring-amber-200 " : status === "missing" ? "bg-[#f3f1e8] ring-[#e6e2d2] " : "bg-[#fff3c4] ring-[#f0e3b0] ");

  const title =
    status === "sample"
      ? "Sample price: the real bStocks address is not set yet"
      : status === "stale"
        ? "Price source is not responding; showing the last known price"
        : status === "missing"
          ? "No price available"
          : "Live DEX price on BNB Chain";

  return onAdd ? (
    <button type="button" title={`${title}. Add to basket`} onClick={() => onAdd(ticker)} className={`${cls} hover:bg-[#ffe98a]`}>
      {body}
    </button>
  ) : (
    <span title={title} className={cls}>
      {body}
    </span>
  );
}
