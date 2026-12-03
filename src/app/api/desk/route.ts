import { getQuotes } from "@/lib/prices";
import { deskFeed } from "@/lib/social";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const feed = await deskFeed(params.get("mode"), (params.get("handles") ?? "").split(","), params.get("demo") === "1");
  return Response.json({ ...feed, quotes: await getQuotes() });
}
