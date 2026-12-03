import Link from "next/link";
import { Suspense } from "react";
import { BASKETS_ADDRESS, basketPath, parseBasketId } from "@/lib/chain";
import { recentBaskets } from "@/lib/published";

type Query = Promise<{ before?: string | string[] }>;

export default function Explore({ searchParams }: { searchParams: Query }) {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-5 p-5 sm:p-8">
      <nav className="flex gap-4 text-sm font-semibold">
        <Link href="/" className="underline">Home</Link>
        <Link href="/desk" className="underline">Open Desk</Link>
      </nav>
      <h1 className="text-3xl font-semibold tracking-tight">Recent baskets</h1>
      <Suspense fallback={<p>Reading recent publications…</p>}>
        <Recent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Recent({ searchParams }: { searchParams: Query }) {
  if (!BASKETS_ADDRESS) return <p>Public baskets will appear when the registry is configured.</p>;
  const { before } = await searchParams;
  const address = BASKETS_ADDRESS;
  let page: Awaited<ReturnType<typeof recentBaskets>>;
  try {
    page = await recentBaskets(address, typeof before === "string" ? parseBasketId(before) : null);
  } catch {
    return <p role="status">The registry is temporarily unavailable. <a href="/explore" className="underline">Retry</a></p>;
  }
  if (!page.records.length) return <p>No baskets have been published yet.</p>;

  return (
    <>
      <ul className="divide-y divide-[#f0e3b0] rounded-2xl bg-white ring-1 ring-[#f0e3b0]">
        {page.records.map((record) => (
          <li key={record.id}>
            <Link href={basketPath(address, record.id)} className="block space-y-1 rounded-xl p-4 hover:bg-[#fff8dc]">
              <p className="break-words font-semibold">{record.title}</p>
              <p className="break-all text-xs text-[#6b6a63]">#{record.id} · {record.date} UTC · {record.author}</p>
              <ul className="flex flex-wrap gap-2 pt-1 text-xs">
                {record.allocation.map((position) => (
                  <li key={position.label} className="break-all rounded-full bg-[#fff3c4] px-2 py-1">{position.label} {position.pct}%</li>
                ))}
              </ul>
            </Link>
          </li>
        ))}
      </ul>
      {page.next && <Link href={`/explore?before=${page.next}`} className="underline">Older baskets</Link>}
    </>
  );
}
