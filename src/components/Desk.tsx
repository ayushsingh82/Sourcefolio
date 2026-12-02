"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useState } from "react";
import { addItem, type BasketItem } from "@/lib/basket";
import type { Draft } from "@/lib/draft";
import { useMounted } from "@/lib/useMounted";
import type { Quote } from "@/lib/prices";
import type { FeedStatus, Mode, Post } from "@/lib/social";
import { AgentIdBadge } from "@/components/AgentIdBadge";
import { AgentIdGate } from "@/components/AgentIdGate";
import { BasketRail } from "@/components/BasketRail";
import { ConnectButton } from "@/components/ConnectButton";
import { DraftButton } from "@/components/DraftButton";
import { DraftPanel } from "@/components/DraftPanel";
import { PublishButton } from "@/components/PublishButton";
import { Feed, FeedSkeleton } from "@/components/Feed";
import { Logo } from "@/components/Logo";
import { RiskNotice } from "@/components/RiskNotice";
import { SourcePicker } from "@/components/SourcePicker";

type DeskData = { posts: Post[]; quotes: Record<string, Quote>; sample: boolean; status: FeedStatus; message?: string };

// Only the list of X handles is kept in the browser. No sessions, no keys.
const HANDLES_KEY = "agent-baskets:x-handles";
const MODE_KEY = "agent-baskets:feed-mode";

function load<T>(read: () => T, fallback: T): T {
  try {
    return read();
  } catch {
    return fallback;
  }
}

// The body reads localStorage, so it only renders in the browser.
export function Desk() {
  const mounted = useMounted();
  return mounted ? <DeskBody /> : <DeskBody placeholder />;
}

function DeskBody({ placeholder = false }: { placeholder?: boolean }) {
  const [mode, setMode] = useState<Mode>(() =>
    placeholder ? "following" : load(() => (localStorage.getItem(MODE_KEY) === "cashtags" ? "cashtags" : "following"), "following"),
  );
  const [handles, setHandles] = useState<string[]>(() =>
    placeholder
      ? []
      : load(() => {
          const h: unknown = JSON.parse(localStorage.getItem(HANDLES_KEY) ?? "[]");
          return Array.isArray(h) ? h.filter((x): x is string => typeof x === "string").slice(0, 10) : [];
        }, []),
  );
  const [basket, setBasket] = useState<BasketItem[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [note, setNote] = useState("");
  const loaded = !placeholder;

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(HANDLES_KEY, JSON.stringify(handles));
    localStorage.setItem(MODE_KEY, mode);
  }, [handles, mode, loaded]);

  const desk = useQuery({
    queryKey: ["desk", mode, handles],
    enabled: loaded,
    refetchInterval: 60_000,
    queryFn: async (): Promise<DeskData> => {
      const qs = new URLSearchParams({ mode, handles: handles.join(",") });
      const res = await fetch(`/api/desk?${qs}`);
      if (!res.ok) throw new Error(`Desk returned ${res.status}`);
      return res.json();
    },
  });

  const quotes = desk.data?.quotes ?? {};
  const add = (t: string) => setBasket((b) => addItem(b, t));

  return (
    <div className="flex min-h-dvh flex-col bg-[#fffdf5]">
      <header className="flex items-center justify-between gap-3 border-b border-[#f0e3b0] bg-white px-5 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <Logo size={30} />
          <span className="font-semibold tracking-tight">Agent Baskets</span>
        </Link>
        <div className="flex items-center gap-2">
          <AgentIdBadge />
          <ConnectButton />
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-[1200px] flex-1 items-start gap-4 p-4 md:grid-cols-[1fr_360px]">
        <section className="rounded-[28px] bg-white p-6 ring-1 ring-[#f0e3b0]">
          <div className="flex items-baseline justify-between">
            <h1 className="text-xl font-semibold tracking-tight">Feed</h1>
            {desk.isFetching && !desk.isPending ? <span className="text-xs text-[#8e8a76]">Refreshing…</span> : null}
          </div>
          <div className="mt-4">
            <SourcePicker mode={mode} handles={handles} onMode={setMode} onHandles={setHandles} />
          </div>

          {desk.data?.sample ? (
            <p className="mt-4 rounded-2xl bg-[#fff8dc] px-4 py-3 text-xs text-[#7a5a00] ring-1 ring-[#f0e3b0]">
              Showing <b>sample posts</b>: the X API is not connected yet. Prices marked “sample” are placeholders until bStocks
              addresses are verified.
            </p>
          ) : null}

          <div className="mt-2">
            {desk.isPending ? (
              <FeedSkeleton />
            ) : desk.isError || desk.data?.status === "error" ? (
              <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
                <span>Couldn&apos;t load posts from X. {desk.data?.message ? <span className="text-xs">({desk.data.message})</span> : null}</span>
                <button type="button" onClick={() => desk.refetch()} className="rounded-full bg-white px-3 py-1 text-xs font-semibold ring-1 ring-rose-200">
                  Retry
                </button>
              </div>
            ) : desk.data && desk.data.posts.length === 0 ? (
              <p className="py-10 text-center text-sm text-[#6b6a63]">
                {desk.data.message ??
                  (mode === "following" ? "No recent posts from these accounts." : "No recent posts mention a supported stock.")}
              </p>
            ) : desk.data ? (
              <Feed posts={desk.data.posts} quotes={quotes} sample={desk.data.sample} onAdd={add} />
            ) : null}
          </div>
        </section>

        <aside className="flex flex-col gap-4 rounded-[28px] bg-white p-6 ring-1 ring-[#f0e3b0] md:sticky md:top-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Your basket</h2>
            <p className="mt-1 text-sm text-[#6b6a63]">Tap a $TICKER in the feed to add it, or let your agent draft one. You review every pick before anything is published.</p>
          </div>
          {draft ? (
            <DraftPanel
              draft={draft}
              quotes={quotes}
              onUse={(items) => {
                setBasket(items);
                setNote(draft.source === "agent" ? draft.note : "");
                setDraft(null);
              }}
              onDiscard={() => setDraft(null)}
            />
          ) : (
            <DraftButton posts={desk.data?.posts ?? []} onDraft={setDraft} />
          )}
          <BasketRail items={basket} quotes={quotes} onChange={setBasket} />
          <AgentIdGate action="publish baskets">
            <PublishButton items={basket} note={note} onNote={setNote} />
          </AgentIdGate>
        </aside>
      </main>
      <RiskNotice className="mx-auto w-full max-w-[1200px] px-5 pb-6" />
    </div>
  );
}
