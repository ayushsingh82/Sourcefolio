import { encodeFunctionData, type Hex } from "viem";
import { BASKETS_ADDRESS, basketsAbi, parseBasketId } from "@/lib/chain";
import { toBps, validateBasket, type BasketItem } from "@/lib/basket";
import { BSTOCK_BY_TICKER, KNOWN_TICKERS } from "@/lib/bstocks";
import { byteLength, NOTE_MAX_BYTES, parseSourceId, REASON_MAX_BYTES, TITLE_MAX_BYTES, type Evidence } from "@/lib/evidence";

export type BasketDraft = {
  items: BasketItem[];
  title: string;
  note: string;
  evidence: Record<string, Evidence>;
  sample: boolean;
  parent: { address: string; id: string } | null;
};

export const emptyDraft: BasketDraft = { items: [], title: "", note: "", evidence: {}, sample: false, parent: null };

export function buildPublish(draft: BasketDraft): { ok: true; data: Hex } | { ok: false; reason: string } {
  const { items, title, note, evidence, parent, sample } = draft;
  if (!BASKETS_ADDRESS) return { ok: false, reason: "Publishing will open once the basket contract is configured." };
  if (sample) return { ok: false, reason: "Start a manual basket before publishing. Sample drafts are for preview." };
  const invalid = validateBasket(items, new Set(KNOWN_TICKERS));
  if (invalid) return { ok: false, reason: invalid };
  if (!title.trim() || byteLength(title.trim()) > TITLE_MAX_BYTES) return { ok: false, reason: "Enter a title of 1 to 64 bytes." };
  if (byteLength(note.trim()) > NOTE_MAX_BYTES) return { ok: false, reason: "The note must fit within 280 bytes." };

  const parentId = parent && parent.address.toLowerCase() === BASKETS_ADDRESS.toLowerCase() ? parseBasketId(parent.id) : null;
  if (parent && parentId === null) return { ok: false, reason: "This basket is from another contract. Start a fresh basket to publish." };

  const positions = [];
  for (const item of items) {
    const stock = BSTOCK_BY_TICKER.get(item.ticker);
    if (!stock) return { ok: false, reason: `${item.ticker} has no supported token address.` };
    const entry = evidence[item.ticker];
    const reason = entry?.reason.trim() ?? "";
    const source = entry?.sourcePostId.trim() ?? "";
    const sourcePostId = source ? parseSourceId(source) : 0n;
    if (sourcePostId === null) return { ok: false, reason: `Enter a valid X post ID for ${item.ticker}.` };
    if (byteLength(reason) > REASON_MAX_BYTES || (sourcePostId > 0n && !reason)) {
      return { ok: false, reason: `${item.ticker} needs a reason of up to 120 bytes when a source is attached.` };
    }
    positions.push({ token: stock.address, weightBps: toBps(item.pct), sourcePostId, reason });
  }

  return {
    ok: true,
    data: encodeFunctionData({ abi: basketsAbi, functionName: "publish", args: [positions, title.trim(), note.trim(), parentId ?? 0n] }),
  };
}
