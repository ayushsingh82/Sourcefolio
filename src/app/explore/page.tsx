import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AppFooter } from "@/components/AppFooter";
import { AppNav } from "@/components/AppNav";
import { BasketCard } from "@/components/BasketCard";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/States";
import { BASKETS_ADDRESS, basketPath, parseBasketId } from "@/lib/chain";
import { recentBaskets } from "@/lib/published";

export const metadata: Metadata = { title: "Explore baskets · Sourcefolio" };

type Query = Promise<{ before?: string | string[] }>;

export default function Explore({ searchParams }: { searchParams: Query }) {
  return (
    <div className="flex min-h-dvh flex-col bg-[#fdfdfc] lg:pl-64">
      <AppNav active="/explore" />
      <main className="mx-auto w-full max-w-3xl space-y-5 p-5 sm:p-8">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Recent baskets</h1>
          <p className="mt-1 text-[#6b6b73]">Published allocations, with the author and sources for each one.</p>
        </div>
        <Suspense fallback={<ListSkeleton rows={4} label="Reading recent publications" />}>
          <Recent searchParams={searchParams} />
        </Suspense>
      </main>
      <AppFooter />
    </div>
  );
}

async function Recent({ searchParams }: { searchParams: Query }) {
  if (!BASKETS_ADDRESS) return <EmptyState title="No registry yet">Public baskets will appear once the contract is deployed.</EmptyState>;
  const { before } = await searchParams;
  const address = BASKETS_ADDRESS;
  let page: Awaited<ReturnType<typeof recentBaskets>>;
  try {
    page = await recentBaskets(address, typeof before === "string" ? parseBasketId(before) : null);
  } catch {
    return <ErrorState title="Couldn't read baskets" action={<a href="/explore" className="underline">Retry</a>}>The registry is temporarily unavailable.</ErrorState>;
  }
  if (!page.records.length) return <EmptyState title="No baskets yet" action={<Link href="/app" className="underline">Publish the first one</Link>}>Nobody has published a basket yet.</EmptyState>;

  return (
    <>
      <ul className="divide-y divide-[#e3e7f5] rounded-2xl bg-white ring-1 ring-[#e3e7f5]">
        {page.records.map((record) => (
          <li key={record.id}><BasketCard basket={record} href={basketPath(address, record.id)} /></li>
        ))}
      </ul>
      {page.next && <Link href={`/explore?before=${page.next}`} className="underline">Older baskets</Link>}
    </>
  );
}
