import { cacheLife } from "next/cache";
import { BSTOCKS, BSTOCK_BY_TICKER, type BStock } from "@/lib/bstocks";

export type Quote = {
  ticker: string;
  name: string;
  priceUsd: number | null;
  change24hPct: number | null;
  updatedAt: string | null;
  status: "live" | "stale" | "missing";
};

const API = "https://api.geckoterminal.com/api/v2/networks/bsc/tokens/multi";
const STALE_AFTER_MS = 5 * 60_000;
type Live = { priceUsd: number; change24hPct: number | null; at: number };
type Relation = { id: string };
type GtToken = {
  attributes: { address: string; price_usd: string | null };
  relationships?: { top_pools?: { data?: Relation[] } };
};
type GtPool = {
  id: string;
  attributes: { price_change_percentage?: { h24?: string | null } };
  relationships?: { base_token?: { data?: Relation } };
};

const num = (value: string | null | undefined) => {
  const number = value?.trim() ? Number(value) : NaN;
  return Number.isFinite(number) ? number : null;
};

async function fetchLive(addresses: string[]): Promise<Record<string, Live>> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 600 });
  const response = await fetch(`${API}/${addresses.join(",")}?include=top_pools`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw new Error(`GeckoTerminal returned ${response.status}`);
  const json = (await response.json()) as { data?: GtToken[]; included?: GtPool[] };
  const pools = new Map((json.included ?? []).map((pool) => [pool.id, pool]));
  const at = Date.now();
  const quotes: Record<string, Live> = {};
  for (const token of json.data ?? []) {
    const address = token.attributes.address.toLowerCase();
    const priceUsd = num(token.attributes.price_usd);
    if (priceUsd === null || priceUsd <= 0) continue;
    const pool = pools.get(token.relationships?.top_pools?.data?.[0]?.id ?? "");
    const isBase = pool?.relationships?.base_token?.data?.id.toLowerCase() === `bsc_${address}`;
    quotes[address] = { priceUsd, change24hPct: isBase ? num(pool?.attributes.price_change_percentage?.h24) : null, at };
  }
  return quotes;
}

// Last known values survive upstream failures for the life of this server instance.
const lastGood = new Map<string, Live>();

export async function getQuotes(tickers: string[] = BSTOCKS.map((stock) => stock.ticker)): Promise<Record<string, Quote>> {
  const stocks = [...new Set(tickers.map((ticker) => ticker.toUpperCase()))]
    .map((ticker) => BSTOCK_BY_TICKER.get(ticker))
    .filter((stock): stock is BStock => Boolean(stock));
  if (!stocks.length) return {};

  let live: Record<string, Live> = {};
  try {
    live = await fetchLive(BSTOCKS.map((stock) => stock.address));
  } catch {
    // Serving a cached quote with its original fetch time is safe during outages.
  }

  const out: Record<string, Quote> = {};
  for (const stock of stocks) {
    const base = { ticker: stock.ticker, name: stock.name };
    const hit = live[stock.address];
    const previous = lastGood.get(stock.address);
    if (hit && (!previous || hit.at > previous.at)) lastGood.set(stock.address, hit);
    const quote = lastGood.get(stock.address);
    out[stock.ticker] = quote ? {
      ...base,
      priceUsd: quote.priceUsd,
      change24hPct: quote.change24hPct,
      updatedAt: new Date(quote.at).toISOString(),
      status: hit && Date.now() - quote.at <= STALE_AFTER_MS ? "live" : "stale",
    } : { ...base, priceUsd: null, change24hPct: null, updatedAt: null, status: "missing" };
  }
  return out;
}
