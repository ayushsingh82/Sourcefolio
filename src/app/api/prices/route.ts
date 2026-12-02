import { getQuotes } from "@/lib/prices";

// GET /api/prices?tickers=NVDA,TSLA  (omit tickers for the whole allow-list)
export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("tickers");
  const tickers = raw
    ? raw.split(",").map((t) => t.trim().toUpperCase()).filter((t) => /^[A-Z]{1,6}$/.test(t)).slice(0, 30)
    : undefined;
  const quotes = await getQuotes(tickers);
  return Response.json({ quotes });
}
