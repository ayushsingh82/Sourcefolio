import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, cache } from "react";
import { basketPath, configuredBasket, explorerTx, parseBasketId } from "@/lib/chain";
import { readBasket } from "@/lib/published";
import { sourceLink } from "@/lib/evidence";
import { CopyBasket } from "@/components/CopyBasket";
import { RiskNotice } from "@/components/RiskNotice";
import { ShareBasket } from "@/components/ShareBasket";

type Params = Promise<{ contract: string; id: string }>;

const loadBasket = cache(async (contract: string, id: string) => {
  const address = configuredBasket(contract);
  const basketId = parseBasketId(id);
  if (!address || basketId === null) return null;
  try {
    return await readBasket(address, basketId);
  } catch {
    return "unavailable" as const;
  }
});

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { contract, id } = await params;
  const basket = await loadBasket(contract, id);
  if (!basket || basket === "unavailable") return { title: "Basket · Agent Baskets" };
  return {
    title: `${basket.title} · Agent Baskets`,
    description: basket.note || `A published research basket with ${basket.positions.length} positions.`,
    openGraph: { title: basket.title, description: basket.note || "Published allocation on BNB Smart Chain." },
  };
}

export default function BasketPage({ params }: { params: Params }) {
  return (
    <main className="mx-auto w-full max-w-3xl p-4 sm:p-8">
      <nav className="mb-6 flex flex-wrap gap-4 text-sm font-semibold">
        <Link href="/explore" className="underline">Recent baskets</Link>
        <Link href="/desk" className="underline">Open Desk</Link>
      </nav>
      <Suspense fallback={<p>Reading basket from BNB Smart Chain…</p>}>
        <BasketRecord params={params} />
      </Suspense>
    </main>
  );
}

async function BasketRecord({ params }: { params: Params }) {
  const { contract, id } = await params;
  const basket = await loadBasket(contract, id);
  if (!basket) notFound();
  if (basket === "unavailable") return (
    <section className="space-y-3 rounded-[28px] bg-[#fff8dc] p-6">
      <h1 className="text-2xl font-semibold">Basket temporarily unavailable</h1>
      <p>The chain could not be reached. Reload this page in a moment.</p>
      <a href={basketPath(contract, id)} className="underline">Retry readback</a>
    </section>
  );
  const path = basketPath(basket.address, basket.id);
  const receipt = basket.transaction ? explorerTx(basket.transaction) : null;

  return (
    <article className="space-y-5 rounded-[28px] bg-white p-5 ring-1 ring-[#f0e3b0] sm:p-8">
      <div className="space-y-2">
        <p className="text-sm text-[#6b6a63]">Basket #{basket.id} · {basket.copyCount} {basket.copyCount === "1" ? "copy" : "copies"}</p>
        <h1 className="break-words text-3xl font-semibold tracking-tight sm:text-4xl">{basket.title}</h1>
        <p className="break-all text-xs text-[#6b6a63]">Published by <code>{basket.author}</code></p>
        <time className="text-xs text-[#6b6a63]" dateTime={new Date(basket.createdAt * 1000).toISOString()}>
          {new Date(basket.createdAt * 1000).toISOString().slice(0, 10)} UTC
        </time>
        {basket.note && <p className="whitespace-pre-wrap break-words">{basket.note}</p>}
        {basket.parentId !== "0" && <Link className="block text-sm underline" href={basketPath(basket.address, basket.parentId)}>Based on basket #{basket.parentId}</Link>}
      </div>
      <section>
        <h2 className="mb-2 text-lg font-semibold">Allocation and sources</h2>
        <ul className="divide-y divide-[#f0e3b0] rounded-2xl border border-[#f0e3b0]">
          {basket.positions.map((position) => {
            const source = sourceLink(position.sourcePostId);
            return (
              <li key={position.token} className="space-y-1 px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <strong className="break-all">{position.ticker ? `$${position.ticker}` : position.token}</strong>
                  <span className="font-mono">{position.pct}%</span>
                </div>
                {position.reason && <p className="whitespace-pre-wrap break-words text-sm text-[#3d3a2c]">{position.reason}</p>}
                {source && <a href={source} target="_blank" rel="noreferrer" className="text-sm underline">Open cited X post</a>}
              </li>
            );
          })}
        </ul>
      </section>
      <ShareBasket path={path} />
      <CopyBasket target={basket.address} id={basket.id} author={basket.author} />
      {receipt ? <a href={receipt} target="_blank" rel="noreferrer" className="inline-block text-sm underline">Publication receipt on BscScan</a> :
        basket.transaction ? <p className="break-all font-mono text-xs">{basket.transaction}</p> :
          <p className="text-xs text-[#6b6a63]">The publication receipt is temporarily unavailable.</p>}
      <RiskNotice />
    </article>
  );
}
