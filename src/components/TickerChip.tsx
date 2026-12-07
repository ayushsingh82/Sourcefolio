"use client";

import { StockLogo } from "@/components/StockLogo";
import type { Quote } from "@/lib/prices";

const usd = (n: number) => `$${n >= 1000 ? Math.round(n).toLocaleString("en-US") : n.toFixed(2)}`;

function age(iso: string | null) {
  if (!iso) return "";
  const mins = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60_000));
  return mins < 90 ? `${mins}m old` : `${Math.round(mins / 60)}h old`;
}

/** $TICKER with price and 24h move. Labels indicative quotes and their age. */
export function TickerChip({ ticker, quote, onAdd }: { ticker: string; quote?: Quote; onAdd?: (ticker: string) => void }) {
  const change = quote?.change24hPct;
  const up = (change ?? 0) >= 0;
  const status = quote?.status ?? "missing";

  const body = (
    <>
      <StockLogo ticker={ticker} className="-ml-1" />
      <span className="font-semibold">${ticker}</span>
      {quote?.priceUsd != null ? <span className="text-[#3d3d45]">{usd(quote.priceUsd)}</span> : <span className="text-[#8e8d88]">no price</span>}
      {change != null ? (
        <span className={up ? "text-emerald-600" : "text-rose-500"}>
          {up ? "▲" : "▼"}
          {Math.abs(change).toFixed(1)}%
        </span>
      ) : null}
      {status === "stale" ? (
        <span className="text-[10px] text-amber-700" suppressHydrationWarning>
          Stale · {age(quote?.updatedAt ?? null)}
        </span>
      ) : null}
      {onAdd ? <span className="ml-0.5 text-[#0000FF]">+</span> : null}
    </>
  );

  const cls =
    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 transition-colors " +
    (status === "stale" ? "bg-amber-50 ring-amber-200 " : status === "missing" ? "bg-[#f2f2f0] ring-[#e5e5e2] " : "bg-[#eef1ff] ring-[#e3e7f5] ");

  const title = status === "stale"
    ? "Last known indicative DEX quote"
    : status === "missing" ? "No price available"
      : `Indicative DEX quote on BNB Chain · fetched ${quote?.updatedAt ?? "recently"}`;


  return onAdd ? (
    <button type="button" title={`${title}. Add to basket`} onClick={() => onAdd(ticker)} className={`${cls} hover:bg-[#dde3ff]`}>
      {body}
    </button>
  ) : (
    <span title={title} className={cls}>
      {body}
    </span>
  );
}
