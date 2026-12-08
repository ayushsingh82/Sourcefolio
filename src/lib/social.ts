// X posts for the Desk (X API v2, server-side only so the token never reaches
// the browser). Adapted from stock-reels, X only.
import { xSearchError } from "@/lib/xSearchStatus";
import { savedPosts } from "@/lib/savedPosts";
import { cacheLife } from "next/cache";
import { KNOWN_TICKERS } from "@/lib/bstocks";
import { parseSourceId, sourceLink } from "@/lib/evidence";

export type Post = {
  id: string;
  text: string;
  author: { name: string; handle: string; avatar?: string };
  timestamp: string; // ISO
  likes?: number;
  reposts?: number;
  replies?: number;
  url: string;
  tickers: string[]; // allow-listed tickers mentioned as $TICKER
};

export type FeedStatus = "ok" | "not_configured" | "error";
type LiveMode = "following" | "cashtags";
export type Mode = LiveMode | "saved";

const X_API = "https://api.x.com/2";

/** Allow-listed tickers written as $TICKER. Unknown cashtags are ignored. */
export function extractTickers(text: string, known: Set<string>): string[] {
  const out = new Set<string>();
  for (const m of text.matchAll(/\$([A-Za-z]{1,6})\b/g)) {
    const t = m[1].toUpperCase();
    if (known.has(t)) out.add(t);
  }
  return [...out];
}

// "$NVDA/USDT" style posts are about crypto pairs, not the stock.
const isPairNoise = (text: string, tickers: string[]) =>
  tickers.length === 1 && new RegExp(`(\\$${tickers[0]}\\s*/|/\\s*\\$?${tickers[0]}\\b)`, "i").test(text);

export const cleanHandle = (h: string) => h.trim().replace(/^@/, "").toLowerCase();
export const isHandle = (h: string) => /^[A-Za-z0-9_]{1,15}$/.test(h);

type XTweet = {
  id: string;
  text: string;
  created_at?: string;
  author_id?: string;
  public_metrics?: { like_count?: number; retweet_count?: number; reply_count?: number };
};
type XUser = { id: string; username: string; name: string; profile_image_url?: string };

let searchWindow = 0;
let searches = 0;

function reserveSearch() {
  if (Date.now() >= searchWindow) {
    searchWindow = Date.now() + 60_000;
    searches = 0;
  }
  if (searches >= 20) throw new Error("X search budget temporarily exhausted.");
  searches++;
}

type XFeed = { posts: Post[]; status: FeedStatus; message?: string };

async function loadX(mode: LiveMode, handles: string[], knownList: string[]): Promise<XFeed> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 120, expire: 600 });
  const known = new Set(knownList);
  const query =
    mode === "following"
      ? `(${handles.map((h) => `from:${h}`).join(" OR ")}) -is:retweet`
      : `(${knownList.slice(0, 12).map((t) => `$${t}`).join(" OR ")}) -is:retweet lang:en`;

  const url = new URL(`${X_API}/tweets/search/recent`);
  url.searchParams.set("query", query);
  url.searchParams.set("max_results", "20");
  url.searchParams.set("tweet.fields", "created_at,public_metrics,author_id");
  url.searchParams.set("expansions", "author_id");
  url.searchParams.set("user.fields", "username,name,profile_image_url");
  reserveSearch();
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${process.env.X_BEARER_TOKEN?.trim()}` },
    redirect: "error",
    signal: AbortSignal.timeout(7000),
  });
  if (!res.ok) {
    // Keep provider failures short-lived so Retry can recover after a credit top-up.
    cacheLife({ stale: 0, revalidate: 1, expire: 2 });
    return { posts: [], status: "error", message: xSearchError(res.status) };
  }
  const json = (await res.json()) as { data?: XTweet[]; includes?: { users?: XUser[] } };
  const users = new Map((json.includes?.users ?? []).map((u) => [u.id, u]));

  const posts = (json.data ?? [])
    .filter((tweet) => parseSourceId(tweet.id) !== null && Number.isFinite(Date.parse(tweet.created_at ?? "")))
    .map((t): Post => {
      const u = t.author_id ? users.get(t.author_id) : undefined;
      return {
        id: `x:${t.id}`,
        text: t.text,
        author: { name: u?.name ?? "X user", handle: u?.username ?? "i", avatar: u?.profile_image_url },
        timestamp: t.created_at!,
        likes: t.public_metrics?.like_count ?? 0,
        reposts: t.public_metrics?.retweet_count ?? 0,
        replies: t.public_metrics?.reply_count ?? 0,
        url: sourceLink(t.id) ?? "https://x.com",
        tickers: extractTickers(t.text, known),
      };
    })
    .filter((p) => mode === "following" || (p.tickers.length > 0 && !isPairNoise(p.text, p.tickers)));
  return { posts: posts.sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp)), status: "ok" };
}

async function getXPosts(args: {
  mode: LiveMode;
  handles: string[];
  known: string[];
}): Promise<XFeed> {
  if (!process.env.X_BEARER_TOKEN) return { posts: [], status: "not_configured" };
  if (args.mode === "following" && args.handles.length === 0) {
    return { posts: [], status: "ok", message: "Add the X accounts you follow to see their posts." };
  }
  try {
    return await loadX(args.mode, args.handles, args.known);
  } catch (error) {
    console.error("X search failed", error instanceof Error ? error.message : "unknown");
    return { posts: [], status: "error", message: "X search is temporarily unavailable." };
  }
}

export async function deskFeed(rawMode: string | null, rawHandles: string[], demoRequested = false) {
  if (rawMode === "saved" || demoRequested) {
    return { posts: savedPosts, status: "ok" as const, message: undefined };
  }
  const mode: Mode = rawMode === "cashtags" ? "cashtags" : "following";
  const handles = mode === "following"
    ? [...new Set(rawHandles.slice(0, 40).map(cleanHandle).filter(isHandle))].sort().slice(0, 10)
    : [];
  const feed = await getXPosts({ mode, handles, known: KNOWN_TICKERS });
  return { ...feed, message: feed.message ?? (feed.status === "not_configured" ? "Live X search is not connected. Open Saved X posts to build a sourced basket." : undefined) };
}
