// bStocks prices from GeckoTerminal on BSC (free, no key). Server-only.
// If a fetch fails we serve the last good price with status "stale", so the
// UI can say how old it is instead of going blank.
import { cacheLife } from "next/cache";
import { BSTOCKS, BSTOCK_BY_TICKER, type BStock } from "@/lib/bstocks";

export type Quote = {
  ticker: string;
  name: string;
  priceUsd: number | null;
  change24hPct: number | null;
  updatedAt: string | null; // ISO, when we last got a good price
  status: "live" | "stale" | "sample" | "missing";
};

const API = "https://api.geckoterminal.com/api/v2/networks/bsc/tokens/multi";
const STALE_AFTER_MS = 10 * 60_000;

type Live = { priceUsd: number; change24hPct: number | null };
type GtToken = {
  attributes: { address: string; price_usd: string | null };
  relationships?: { top_pools?: { data?: { id: string }[] } };
};
type GtPool = {
  id: string;
  attributes: { base_token_price_usd: string | null; price_change_percentage?: { h24?: string | null } };
};

const num = (v: string | null | undefined) => {
  const n = v == null ? NaN : Number(v);
  return Number.isFinite(n) ? n : null;
};

// Throws on failure so a failed call is never cached.
async function fetchLive(addresses: string[]): Promise<Record<string, Live>> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 600 });
  const res = await fetch(`${API}/${addresses.join(",")}?include=top_pools`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`GeckoTerminal returned ${res.status}`);
  const json = (await res.json()) as { data?: GtToken[]; included?: GtPool[] };
  const pools = new Map((json.included ?? []).map((p) => [p.id, p]));
  const out: Record<string, Live> = {};
  for (const t of json.data ?? []) {
    const price = num(t.attributes.price_usd);
    if (price == null) continue;
    // Trust the pool's 24h change only if our token is its base token
    // (otherwise the sign is flipped): check by comparing prices.
    const pool = pools.get(t.relationships?.top_pools?.data?.[0]?.id ?? "");
    const base = num(pool?.attributes.base_token_price_usd);
    const change =
      base != null && Math.abs(base - price) / price < 0.02
        ? num(pool?.attributes.price_change_percentage?.h24)
        : null;
    out[t.attributes.address.toLowerCase()] = { priceUsd: price, change24hPct: change };
  }
  return out;
}

// Last good price per address, kept for the life of the server instance.
const lastGood = new Map<string, Live & { at: number }>();

// Deterministic small move for sample prices so the chips show both colours.
const sampleChange = (t: string) => ((([...t].reduce((s, c) => s + c.charCodeAt(0), 0) % 70) - 30) / 10);

export async function getQuotes(tickers: string[] = BSTOCKS.map((s) => s.ticker)): Promise<Record<string, Quote>> {
  const stocks = [...new Set(tickers.map((t) => t.toUpperCase()))]
    .map((t) => BSTOCK_BY_TICKER.get(t))
    .filter((s): s is BStock => Boolean(s));

  const addresses = stocks.flatMap((s) => (s.address ? [s.address.toLowerCase()] : []));
  let live: Record<string, Live> = {};
  if (addresses.length) {
    try {
      // GeckoTerminal takes up to 30 addresses per call.
      for (let i = 0; i < addresses.length; i += 30) {
        Object.assign(live, await fetchLive(addresses.slice(i, i + 30)));
      }
    } catch {
      live = {};
    }
  }

  const now = Date.now();
  const out: Record<string, Quote> = {};
  for (const s of stocks) {
    const base = { ticker: s.ticker, name: s.name };
    if (!s.address) {
      out[s.ticker] = { ...base, priceUsd: s.samplePriceUsd, change24hPct: sampleChange(s.ticker), updatedAt: null, status: "sample" };
      continue;
    }
    const key = s.address.toLowerCase();
    const hit = live[key];
    if (hit) {
      lastGood.set(key, { ...hit, at: now });
      out[s.ticker] = { ...base, ...hit, updatedAt: new Date(now).toISOString(), status: "live" };
      continue;
    }
    const prev = lastGood.get(key);
    out[s.ticker] = prev
      ? {
          ...base,
          priceUsd: prev.priceUsd,
          change24hPct: prev.change24hPct,
          updatedAt: new Date(prev.at).toISOString(),
          status: now - prev.at > STALE_AFTER_MS ? "stale" : "live",
        }
      : { ...base, priceUsd: null, change24hPct: null, updatedAt: null, status: "missing" };
  }
  return out;
}
