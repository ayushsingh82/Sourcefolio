import Anthropic from "@anthropic-ai/sdk";
import { cleanPosts, DraftError, DraftInput, draftWithAgent, sampleDraft } from "@/lib/draft";

// POST /api/draft-basket  { posts: [{ id, text, handle, url, likes? }] }
// Returns a validated draft. No wallet data is sent here or to the model.

// Simple per-IP limit: 6 drafts a minute per server instance.
const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 6;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) return Response.json({ error: "Too many drafts. Wait a minute and try again." }, { status: 429 });

  const body: unknown = await request.json().catch(() => null);
  const parsed = DraftInput.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Send 1 to 40 posts to draft from." }, { status: 400 });

  const posts = cleanPosts(parsed.data);
  if (posts.length === 0) {
    return Response.json({ error: "None of these posts mention a supported stock." }, { status: 422 });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    const likes = new Map(parsed.data.posts.map((p) => [p.id, p.likes ?? 0]));
    return Response.json({ draft: sampleDraft(posts, likes) });
  }

  try {
    return Response.json({ draft: await draftWithAgent(posts) });
  } catch (e) {
    if (e instanceof DraftError) return Response.json({ error: e.message }, { status: 422 });
    if (e instanceof Anthropic.RateLimitError) {
      return Response.json({ error: "The agent is busy. Try again in a minute." }, { status: 503 });
    }
    if (e instanceof Anthropic.APIError) {
      console.error("draft-basket: API error", e.status, e.message);
      return Response.json({ error: "The agent is unavailable right now." }, { status: 502 });
    }
    console.error("draft-basket:", e);
    return Response.json({ error: "Drafting failed." }, { status: 500 });
  }
}
