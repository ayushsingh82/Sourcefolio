import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { DraftError, draftWithAgent, sampleDraft } from "@/lib/draft";
import { deskFeed } from "@/lib/social";

const requestSchema = z.object({
  mode: z.enum(["following", "cashtags"]),
  handles: z.array(z.string().max(16)).max(10),
  postIds: z.array(z.string().regex(/^(?:x:[1-9][0-9]{0,19}|sample:[1-9][0-9]?)$/)).min(1).max(20),
  sample: z.boolean().optional(),
});

// Per-instance limits supplement the hosted provider's project budget.
const hits = new Map<string, number>();
let windowEnds = 0;
let liveDrafts = 0;

function limited(ip: string): boolean {
  const now = Date.now();
  if (now >= windowEnds) {
    windowEnds = now + 60_000;
    liveDrafts = 0;
    hits.clear();
  }
  const count = hits.get(ip) ?? 0;
  if (count >= 6 || hits.size >= 1000) return true;
  hits.set(ip, count + 1);
  return false;
}

async function readDraftBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > 4000) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) return Response.json({ error: "Too many drafts. Try again in a minute." }, { status: 429 });
  const text = await readDraftBody(request).catch(() => "");
  if (text === null) return Response.json({ error: "Draft request is too large." }, { status: 413 });

  let body: unknown;
  try { body = JSON.parse(text); } catch { body = null; }
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Choose 1 to 20 posts from the feed." }, { status: 400 });
  const { mode, handles, postIds, sample } = parsed.data;
  const feed = await deskFeed(mode, handles, sample);
  if (feed.status === "error" || (feed.status === "not_configured" && !feed.sample)) {
    return Response.json({ error: "The X feed is unavailable. You can still build a basket by hand." }, { status: 503 });
  }
  const ids = new Set(postIds);
  const posts = feed.posts.filter((post) => ids.has(post.id) && post.tickers.length > 0);
  if (posts.length !== ids.size) {
    return Response.json({ error: "Some selected posts are missing from the current feed. Refresh and try again." }, { status: 422 });
  }

  if (feed.sample) return Response.json({ draft: sampleDraft(posts) });
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: "Agent drafting is unavailable. You can still build a basket by hand." }, { status: 503 });
  }
  if (liveDrafts >= 30) return Response.json({ error: "The agent is busy. Try again in a minute." }, { status: 429 });
  liveDrafts++;

  try {
    return Response.json({ draft: await draftWithAgent(posts) });
  } catch (error) {
    if (error instanceof DraftError) return Response.json({ error: error.message }, { status: 422 });
    if (error instanceof Anthropic.APIError) {
      console.error("draft-basket provider status", error.status);
      return Response.json({ error: "The agent is unavailable right now." }, { status: error.status === 429 ? 503 : 502 });
    }
    console.error("draft-basket failed", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "Drafting failed." }, { status: 500 });
  }
}
