import { isAddress } from "viem";
import { MAX_ITEMS, toBps, validateBasket, type BasketItem } from "@/lib/basket";
import { BSTOCK_BY_TICKER, KNOWN_TICKERS } from "@/lib/bstocks";
import { BASKETS_ADDRESS } from "@/lib/chain";

export const NOTE_MAX_BYTES = 280; // contract limit

export const noteBytes = (s: string) => new TextEncoder().encode(s).length;

export type PublishArgs = readonly [readonly `0x${string}`[], readonly number[], string];

/**
 * Turn the basket into `publish(tokens, weightsBps, note)` arguments, or say
 * plainly why it can't be published yet.
 */
export function buildPublish(
  items: BasketItem[],
  note: string,
): { ok: true; address: `0x${string}`; args: PublishArgs } | { ok: false; reason: string } {
  if (!BASKETS_ADDRESS || !isAddress(BASKETS_ADDRESS)) {
    return { ok: false, reason: "The basket contract isn't deployed yet." };
  }
  const invalid = validateBasket(items, new Set(KNOWN_TICKERS));
  if (invalid) return { ok: false, reason: invalid };
  if (items.length > MAX_ITEMS) return { ok: false, reason: `Up to ${MAX_ITEMS} stocks.` };
  if (noteBytes(note) > NOTE_MAX_BYTES) return { ok: false, reason: `Keep the note under ${NOTE_MAX_BYTES} bytes.` };

  const tokens: `0x${string}`[] = [];
  for (const it of items) {
    const address = BSTOCK_BY_TICKER.get(it.ticker)?.address;
    if (!address) return { ok: false, reason: `${it.ticker} has no verified token address yet.` };
    tokens.push(address);
  }
  return { ok: true, address: BASKETS_ADDRESS, args: [tokens, toBps(items), note] as const };
}
