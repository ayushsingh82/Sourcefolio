"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import type { ReactNode } from "react";
import { BasketCard, type BasketSummary } from "@/components/BasketCard";
import { ConnectButton } from "@/components/ConnectButton";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/States";
import { short, useAgentId } from "@/lib/agentId";
import { BASKETS_ADDRESS, basketPath } from "@/lib/chain";
import { useMounted } from "@/lib/useMounted";

type HolderBaskets = { published: BasketSummary[]; copied: BasketSummary[]; partial: boolean };

// The connected wallet's own Agent ID and baskets. Never used to look up other people.
export function MyBaskets() {
  const mounted = useMounted();
  const state = useAgentId();
  const holder = state.status === "disconnected" ? undefined : state.address;
  const baskets = useQuery({
    queryKey: ["holder-baskets", BASKETS_ADDRESS, holder],
    enabled: Boolean(BASKETS_ADDRESS && holder && state.status !== "wrong_network"),
    queryFn: async (): Promise<HolderBaskets> => {
      const response = await fetch(`/api/baskets/${BASKETS_ADDRESS}/holder/${holder}`);
      if (!response.ok) throw new Error("unavailable");
      return response.json();
    },
  });

  if (!mounted) return <ListSkeleton label="Loading your wallet" />;
  if (state.status === "disconnected") return (
    <EmptyState title="Connect your wallet" action={<div className="flex justify-center"><ConnectButton /></div>}>
      See your Agent ID status and the baskets you published or copied.
    </EmptyState>
  );
  if (state.status === "wrong_network") return (
    <EmptyState title="Switch to BNB Smart Chain" action={<div className="flex justify-center"><ConnectButton /></div>}>
      Your baskets live on BNB Smart Chain.
    </EmptyState>
  );

  return (
    <div className="space-y-5">
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-[28px] bg-white p-5 ring-1 ring-[#f0e3b0]">
        <div>
          <p className="text-xs text-[#6b6a63]">Connected wallet</p>
          <p className="font-mono text-sm" title={state.address}>{short(state.address)}</p>
        </div>
        <AgentIdStatus state={state} />
      </section>

      {!BASKETS_ADDRESS ? (
        <EmptyState title="Registry not configured yet">Your baskets will appear here once the contract is deployed.</EmptyState>
      ) : baskets.isPending ? (
        <ListSkeleton label="Reading your baskets" />
      ) : baskets.isError ? (
        <ErrorState title="Couldn't read your baskets"
          action={<button type="button" onClick={() => baskets.refetch()} className="underline">Retry</button>}>
          The chain could not be reached. Your baskets are safe on-chain.
        </ErrorState>
      ) : (
        <>
          <BasketList title="Published" items={baskets.data.published}
            empty={<>You haven&apos;t published a basket yet. <Link href="/desk" className="underline">Open the Desk</Link></>} />
          <BasketList title="Copied" items={baskets.data.copied} badge="Copied"
            empty={<>You haven&apos;t copied a basket yet. <Link href="/explore" className="underline">Explore baskets</Link></>} />
          {baskets.data.partial && <p className="text-xs text-[#6b6a63]">Showing activity from the most recent publications only.</p>}
        </>
      )}
    </div>
  );
}

function AgentIdStatus({ state }: { state: ReturnType<typeof useAgentId> }) {
  const base = "rounded-full px-3 py-1.5 text-xs font-semibold";
  switch (state.status) {
    case "holder":
      return <span className={`${base} bg-emerald-50 text-emerald-700`}>Agent ID holder · can publish and copy</span>;
    case "none":
      return <span className={`${base} bg-[#f3f1e8] text-[#6b6a63]`}>No Agent ID · you can read baskets but not publish or copy</span>;
    case "error":
      return <button type="button" onClick={state.retry} className={`${base} bg-rose-50 text-rose-700`}>Agent ID check failed · retry</button>;
    default:
      return <span className={`${base} bg-[#fff3c4] text-[#7a5a00]`}>Checking Agent ID…</span>;
  }
}

function BasketList({ title, items, badge, empty }: { title: string; items: BasketSummary[]; badge?: string; empty: ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-lg font-semibold">{title} <span className="text-sm font-normal text-[#6b6a63]">({items.length})</span></h2>
      {items.length ? (
        <ul className="divide-y divide-[#f0e3b0] rounded-2xl bg-white ring-1 ring-[#f0e3b0]">
          {items.map((basket) => (
            <li key={basket.id}><BasketCard basket={basket} href={basketPath(BASKETS_ADDRESS!, basket.id)} badge={badge} /></li>
          ))}
        </ul>
      ) : <p className="rounded-2xl bg-white p-4 text-sm text-[#6b6a63] ring-1 ring-[#f0e3b0]">{empty}</p>}
    </section>
  );
}
