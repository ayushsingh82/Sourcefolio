import { Suspense } from "react";
import { Desk } from "@/components/Desk";
import { configuredBasket, parseBasketId } from "@/lib/chain";

type Query = Promise<{ from?: string | string[] }>;

export default function DeskPage({ searchParams }: { searchParams: Query }) {
  return <Suspense fallback={<main className="p-5">Opening your dashboard…</main>}><DeskWithCopy searchParams={searchParams} /></Suspense>;
}

async function DeskWithCopy({ searchParams }: { searchParams: Query }) {
  const { from } = await searchParams;
  const parts = typeof from === "string" ? from.split(":") : [];
  const address = parts.length === 2 ? configuredBasket(parts[0]) : undefined;
  const id = address ? parseBasketId(parts[1]) : null;
  return <Desk defaultMode={process.env.DEMO_MODE === "1" && !process.env.VERCEL ? "saved" : "cashtags"} from={address && id !== null ? { address, id: id.toString() } : null} />;
}
