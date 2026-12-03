// Store percentages in the Desk and do allocation arithmetic in basis points.

export const MAX_ITEMS = 4;
export const MIN_PCT = 0.01;
export const TOTAL = 100;
export const toBps = (pct: number) => Math.round(pct * 100);

export type BasketItem = { ticker: string; pct: number };

/**
 * Split `total` across `weights` proportionally, every slot at least `min`,
 * integers only, exact sum (largest-remainder rounding).
 */
export function scaleTo(weights: number[], total: number, min = 1): number[] {
  const n = weights.length;
  if (n === 0) return [];
  const rest = total - n * min;
  if (rest < 0) throw new Error("basket too large for the minimum weight");
  const w = weights.map((x) => (Number.isFinite(x) && x > 0 ? x : 0));
  const sum = w.reduce((s, x) => s + x, 0);
  const raw = sum > 0 ? w.map((x) => (x / sum) * rest) : w.map(() => rest / n);
  const out = raw.map((x) => Math.floor(x));
  let left = rest - out.reduce((s, x) => s + x, 0);
  const order = raw.map((x, i) => [x - Math.floor(x), i] as const).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (const [, i] of order) {
    if (left <= 0) break;
    out[i]++;
    left--;
  }
  return out.map((x) => x + min);
}

const rebuild = (tickers: string[], pcts: number[]): BasketItem[] => tickers.map((ticker, i) => ({ ticker, pct: pcts[i] / 100 }));

export function evenSplit(tickers: string[]): BasketItem[] {
  const list = [...new Set(tickers)].slice(0, MAX_ITEMS);
  return rebuild(list, scaleTo(list.map(() => 1), toBps(TOTAL)));
}

/** Add a ticker at an equal share; the others shrink proportionally. */
export function addItem(items: BasketItem[], ticker: string): BasketItem[] {
  if (items.some((i) => i.ticker === ticker) || items.length >= MAX_ITEMS) return items;
  if (items.length === 0) return [{ ticker, pct: TOTAL }];
  const share = Math.round(TOTAL / (items.length + 1));
  return setWeight([...items, { ticker, pct: share }], ticker, share);
}

/** Remove a ticker; its weight goes back to the others proportionally. */
export function removeItem(items: BasketItem[], ticker: string): BasketItem[] {
  const rest = items.filter((i) => i.ticker !== ticker);
  return rebuild(rest.map((i) => i.ticker), scaleTo(rest.map((i) => i.pct), toBps(TOTAL)));
}

/** Pin one ticker to `pct`; the others share what's left in their current ratio. */
export function setWeight(items: BasketItem[], ticker: string, pct: number): BasketItem[] {
  const idx = items.findIndex((i) => i.ticker === ticker);
  if (idx < 0) return items;
  if (items.length === 1) return [{ ticker, pct: TOTAL }];
  const others = items.filter((_, i) => i !== idx);
  const max = toBps(TOTAL) - others.length;
  const pinned = Math.min(max, Math.max(1, toBps(pct)));
  const scaled = scaleTo(others.map((o) => o.pct), toBps(TOTAL) - pinned);
  let k = 0;
  return items.map((it, i) => (i === idx ? { ticker, pct: pinned / 100 } : { ticker: it.ticker, pct: scaled[k++] / 100 }));
}

/** null if the basket is publishable, else the reason it isn't. */
export function validateBasket(items: BasketItem[], allowed: Set<string>): string | null {
  if (items.length === 0) return "Add at least one stock.";
  if (items.length > MAX_ITEMS) return `Up to ${MAX_ITEMS} stocks.`;
  const seen = new Set<string>();
  for (const it of items) {
    if (!allowed.has(it.ticker)) return `${it.ticker} is not a supported bStock.`;
    if (seen.has(it.ticker)) return `${it.ticker} is in the basket twice.`;
    seen.add(it.ticker);
    if (!Number.isFinite(it.pct) || it.pct < MIN_PCT || toBps(it.pct) / 100 !== it.pct) {
      return `${it.ticker} needs a weight of at least ${MIN_PCT}% with at most two decimal places.`;
    }
  }
  const sum = items.reduce((total, item) => total + toBps(item.pct), 0);
  return sum === toBps(TOTAL) ? null : `Weights add up to ${sum / 100}%, expected 100%.`;
}
