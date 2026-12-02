// X posts for the Desk (X API v2, server-side only so the token never reaches
// the browser). Adapted from stock-reels, X only.
import { cacheLife } from "next/cache";

export type Post = {
  id: string;
  text: string;
  author: { name: string; handle: string; avatar?: string };
  timestamp: string; // ISO
  likes: number;
  reposts: number;
  replies: number;
  url: string;
  tickers: string[]; // allow-listed tickers mentioned as $TICKER
};

export type FeedStatus = "ok" | "not_configured" | "error";
export type Mode = "following" | "cashtags";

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

export const cleanHandle = (h: string) => h.trim().replace(/^@/, "");
export const isHandle = (h: string) => /^[A-Za-z0-9_]{1,15}$/.test(h);

type XTweet = {
  id: string;
  text: string;
  created_at?: string;
  author_id?: string;
  public_metrics?: { like_count?: number; retweet_count?: number; reply_count?: number };
};
type XUser = { id: string; username: string; name: string; profile_image_url?: string };

// Throws on failure so a failed call is never cached.
async function loadX(mode: Mode, handles: string[], knownList: string[]): Promise<Post[]> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 120, expire: 600 });
  const known = new Set(knownList);
  const query =
    mode === "following"
      ? `(${handles.map((h) => `from:${h}`).join(" OR ")}) -is:retweet`
      : `(${knownList.slice(0, 12).map((t) => `$${t}`).join(" OR ")}) -is:retweet lang:en`;

  const url = new URL(`${X_API}/tweets/search/recent`);
  url.searchParams.set("query", query);
  url.searchParams.set("max_results", "50");
  url.searchParams.set("tweet.fields", "created_at,public_metrics,author_id");
  url.searchParams.set("expansions", "author_id");
  url.searchParams.set("user.fields", "username,name,profile_image_url");
  const res = await fetch(url, { headers: { Authorization: `Bearer ${process.env.X_BEARER_TOKEN}` } });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`X returned ${res.status}${body ? `: ${body.slice(0, 120)}` : ""}`);
  }
  const json = (await res.json()) as { data?: XTweet[]; includes?: { users?: XUser[] } };
  const users = new Map((json.includes?.users ?? []).map((u) => [u.id, u]));

  return (json.data ?? [])
    .map((t): Post => {
      const u = t.author_id ? users.get(t.author_id) : undefined;
      return {
        id: `x:${t.id}`,
        text: t.text,
        author: { name: u?.name ?? "X user", handle: u?.username ?? "i", avatar: u?.profile_image_url },
        timestamp: t.created_at ?? new Date().toISOString(),
        likes: t.public_metrics?.like_count ?? 0,
        reposts: t.public_metrics?.retweet_count ?? 0,
        replies: t.public_metrics?.reply_count ?? 0,
        url: `https://x.com/${u?.username ?? "i"}/status/${t.id}`,
        tickers: extractTickers(t.text, known),
      };
    })
    .filter((p) => mode === "following" || (p.tickers.length > 0 && !isPairNoise(p.text, p.tickers)));
}

export async function getXPosts(args: {
  mode: Mode;
  handles: string[];
  known: string[];
}): Promise<{ posts: Post[]; status: FeedStatus; message?: string }> {
  if (!process.env.X_BEARER_TOKEN) return { posts: [], status: "not_configured" };
  if (args.mode === "following" && args.handles.length === 0) {
    return { posts: [], status: "ok", message: "Add the X accounts you follow to see their posts." };
  }
  try {
    const posts = await loadX(args.mode, args.handles, args.known);
    posts.sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp) || b.likes - a.likes);
    return { posts, status: "ok" };
  } catch (e) {
    return { posts: [], status: "error", message: e instanceof Error ? e.message : "failed" };
  }
}

/** Clearly labelled sample posts, used when no X token is set or ?demo=1. */
export function samplePosts(): Post[] {
  const now = Date.now();
  const mk = (i: number, handle: string, name: string, text: string, tickers: string[], mins: number, likes: number): Post => ({
    id: `sample:${i}`,
    text,
    author: { name, handle },
    tickers,
    timestamp: new Date(now - mins * 60_000).toISOString(),
    likes,
    reposts: Math.round(likes / 6),
    replies: Math.round(likes / 9),
    url: "https://x.com",
  });
  return [
    mk(1, "sample_chips", "Sample Chips Analyst", "Data-center capex guidance keeps going up. $NVDA is still the cleanest way to own that, $MSFT is the second.", ["NVDA", "MSFT"], 6, 412),
    mk(2, "sample_macro", "Sample Macro", "Rotation out of $TSLA into $AAPL continues into the close. Watching the open tomorrow.", ["TSLA", "AAPL"], 22, 288),
    mk(3, "sample_onchain", "Sample Onchain", "If crypto volumes stay this high, $COIN and $HOOD both print a big quarter.", ["COIN", "HOOD"], 49, 157),
    mk(4, "sample_earnings", "Sample Earnings", "Earnings week. $META and $AMZN are the two names everyone is positioned around.", ["META", "AMZN"], 95, 903),
    mk(5, "sample_btc", "Sample BTC Desk", "$MSTR keeps trading as a BTC proxy. Size it like one.", ["MSTR"], 140, 76),
  ];
}
