import { z } from "zod";
import { MAX_ITEMS, validateBasket } from "@/lib/basket";
import { KNOWN_TICKERS } from "@/lib/bstocks";
import { emptyDraft, type BasketDraft } from "@/lib/publish";

const DRAFT_KEY = "agent-baskets:draft:v1";
const schema = z.object({
  items: z.array(z.object({ ticker: z.string(), pct: z.number() })).max(MAX_ITEMS),
  title: z.string().max(256),
  note: z.string().max(1000),
  evidence: z.record(z.string(), z.object({ reason: z.string().max(500), sourcePostId: z.string().max(24) })),
  sample: z.boolean(),
  parent: z.object({ address: z.string().max(42), id: z.string().max(78) }).nullable(),
});

export function readLocal<T>(read: () => T, fallback: T): T {
  try { return read(); } catch { return fallback; }
}

export function writeLocal(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* The Desk can still hold an in-memory draft. */ }
}

export function readLocalDraft(): BasketDraft {
  const parsed = readLocal(() => schema.safeParse(JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null")), null);
  if (!parsed?.success) return emptyDraft;
  const draft = parsed.data;
  return draft.items.length && validateBasket(draft.items, new Set(KNOWN_TICKERS)) ? emptyDraft : draft;
}

export function writeLocalDraft(draft: BasketDraft) {
  writeLocal(DRAFT_KEY, JSON.stringify(draft));
}
