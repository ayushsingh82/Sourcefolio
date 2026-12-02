// Basket weights in whole percent. Every function returns a basket whose
// weights are integers >= MIN_PCT that add up to exactly 100, so the UI can
// never show (or publish) a basket that isn't 100%.

export const MAX_ITEMS = 10; // the contract allows 1 to 10 tokens
export const MIN_PCT = 1;
export const TOTAL = 100;

export type BasketItem = { ticker: string; pct: number };

/**
 * Split `total` across `weights` proportionally, every slot at least `min`,
 * integers only, exact sum (largest-remainder rounding).
 */
export function scaleTo(weights: number[], total: number, min = MIN_PCT): number[] {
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

const rebuild = (tickers: string[], pcts: number[]): BasketItem[] => tickers.map((ticker, i) => ({ ticker, pct: pcts[i] }));

export function evenSplit(tickers: string[]): BasketItem[] {
  const list = [...new Set(tickers)].slice(0, MAX_ITEMS);
  return rebuild(list, scaleTo(list.map(() => 1), TOTAL));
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
  return rebuild(rest.map((i) => i.ticker), scaleTo(rest.map((i) => i.pct), TOTAL));
}

/** Pin one ticker to `pct`; the others share what's left in their current ratio. */
export function setWeight(items: BasketItem[], ticker: string, pct: number): BasketItem[] {
  const idx = items.findIndex((i) => i.ticker === ticker);
  if (idx < 0) return items;
  if (items.length === 1) return [{ ticker, pct: TOTAL }];
  const others = items.filter((_, i) => i !== idx);
  const max = TOTAL - others.length * MIN_PCT;
  const pinned = Math.min(max, Math.max(MIN_PCT, Math.round(pct)));
  const scaled = scaleTo(others.map((o) => o.pct), TOTAL - pinned);
  let k = 0;
  return items.map((it, i) => (i === idx ? { ticker, pct: pinned } : { ticker: it.ticker, pct: scaled[k++] }));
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
    if (!Number.isInteger(it.pct) || it.pct < MIN_PCT) return `${it.ticker} needs at least ${MIN_PCT}%.`;
  }
  const sum = items.reduce((s, i) => s + i.pct, 0);
  return sum === TOTAL ? null : `Weights add up to ${sum}%, not 100%.`;
}

/** Weights in basis points for the contract (sum 10,000). */
export const toBps = (items: BasketItem[]) => items.map((i) => i.pct * 100);
