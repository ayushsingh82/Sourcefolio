import { KNOWN_TICKERS } from "@/lib/bstocks";
import { getQuotes } from "@/lib/prices";
import { cleanHandle, getXPosts, isHandle, samplePosts, type Mode } from "@/lib/social";

// GET /api/desk?mode=following|cashtags&handles=a,b[&demo=1]
// X posts with $TICKER mentions from the bStocks allow-list, plus a quote
// for every ticker mentioned.
export async function GET(request: Request) {
  const sp = new URL(request.url).searchParams;
  const mode: Mode = sp.get("mode") === "cashtags" ? "cashtags" : "following";
  const handles = (sp.get("handles") ?? "").split(",").map(cleanHandle).filter(isHandle).slice(0, 10);

  const x =
    sp.get("demo") === "1"
      ? { posts: [], status: "not_configured" as const, message: undefined }
      : await getXPosts({ mode, handles, known: KNOWN_TICKERS });

  // No X token (or ?demo=1): labelled sample posts instead of a blank page.
  const sample = x.status === "not_configured";
  const posts = sample ? samplePosts() : x.posts;
  const quotes = await getQuotes([...new Set(posts.flatMap((p) => p.tickers))]);

  return Response.json({
    posts,
    quotes,
    sample,
    status: x.status,
    message: x.message,
  });
}
