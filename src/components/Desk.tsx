"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { addItem, type BasketItem } from "@/lib/basket";
import { BSTOCKS } from "@/lib/bstocks";
import { basketPath } from "@/lib/chain";
import type { Draft } from "@/lib/draft";
import { readLocal, writeLocal, readLocalDraft, writeLocalDraft } from "@/lib/deskStorage";
import { byteLength, emptyEvidence, NOTE_MAX_BYTES, REASON_MAX_BYTES, sourceLink, TITLE_MAX_BYTES, type Evidence } from "@/lib/evidence";
import { emptyDraft } from "@/lib/publish";
import type { PublishedBasket } from "@/lib/published";
import { useMounted } from "@/lib/useMounted";
import type { Quote } from "@/lib/prices";
import type { FeedStatus, Mode, Post } from "@/lib/social";
import { AppFooter } from "@/components/AppFooter";
import { AppNav } from "@/components/AppNav";
import { BasketRail } from "@/components/BasketRail";
import { DraftButton } from "@/components/DraftButton";
import { DraftPanel } from "@/components/DraftPanel";
import { PublishButton } from "@/components/PublishButton";
import { Feed, FeedSkeleton } from "@/components/Feed";
import { RiskNotice } from "@/components/RiskNotice";
import { StockLogo } from "@/components/StockLogo";
import { SourcePicker } from "@/components/SourcePicker";

type DeskData = { posts: Post[]; quotes: Record<string, Quote>; status: FeedStatus; message?: string };
type CopySource = { address: string; id: string } | null;

const HANDLES_KEY = "sourcefolio:x-handles";
const MODE_KEY = "sourcefolio:feed-mode:v2";
const field = "w-full rounded-xl bg-[#fdfdfc] px-3 py-2 text-sm ring-1 ring-[#e3e7f5] focus:outline-[#0000FF]";

type DeskProps = { from: CopySource; defaultMode: Mode };

export function Desk({ from, defaultMode }: DeskProps) {
  const mounted = useMounted();
  return mounted ? <DeskBody from={from} defaultMode={defaultMode} /> : <main className="p-5">Opening your dashboard…</main>;
}

function DeskBody({ from, defaultMode }: DeskProps) {
  const router = useRouter();
  const localDemo = ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
  const [mode, setMode] = useState<Mode>(() =>
    localDemo ? "saved" : readLocal(() => {
      const previous = localStorage.getItem(MODE_KEY);
      return previous === "cashtags" || previous === "following" || previous === "saved" ? previous : defaultMode;
    }, defaultMode),
  );
  const [handles, setHandles] = useState<string[]>(() => readLocal(() => {
    const value: unknown = JSON.parse(localStorage.getItem(HANDLES_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((handle): handle is string => typeof handle === "string").slice(0, 10) : [];
  }, []));
  const [basket, setBasket] = useState(readLocalDraft);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [excludedPosts, setExcludedPosts] = useState<string[]>([]);
  const [imported, setImported] = useState<string | null>(null);

  useEffect(() => {
    writeLocal(HANDLES_KEY, JSON.stringify(handles));
    if (!localDemo) writeLocal(MODE_KEY, mode);
  }, [handles, mode, localDemo]);
  useEffect(() => writeLocalDraft(basket), [basket]);

  const desk = useQuery({
    queryKey: ["desk", mode, handles],
    staleTime: 60_000,
    refetchInterval: (query) => query.state.data?.status === "error" ? false : 60_000,
    queryFn: async (): Promise<DeskData> => {
      const params = new URLSearchParams({ mode, handles: handles.join(",") });
      const response = await fetch(`/api/desk?${params}`);
      if (!response.ok) throw new Error("Could not load the dashboard.");
      return response.json();
    },
  });
  const feedUnavailable = desk.isError || desk.data?.status === "error" || desk.data?.status === "not_configured";

  const incoming = useQuery({
    queryKey: ["copy-basket", from?.address, from?.id],
    enabled: Boolean(from),
    retry: false,
    queryFn: async (): Promise<PublishedBasket> => {
      if (!from) throw new Error("Missing basket link.");
      const response = await fetch(`/api/baskets/${from.address}/${from.id}`);
      if (!response.ok) throw new Error(response.status === 404 ? "Basket not found." : "Could not read the basket yet.");
      return response.json();
    },
  });

  function changeItems(items: BasketItem[]) {
    setBasket((previous) => ({
      ...previous,
      items,
      evidence: Object.fromEntries(items.flatMap(({ ticker }) => previous.evidence[ticker] ? [[ticker, previous.evidence[ticker]]] : [])),
    }));
  }

  function importBasket(record: PublishedBasket) {
    const items: BasketItem[] = [];
    const evidence: Record<string, Evidence> = {};
    for (const position of record.positions) {
      if (!position.ticker) return;
      items.push({ ticker: position.ticker, pct: position.pct });
      evidence[position.ticker] = { reason: position.reason, sourcePostId: position.sourcePostId };
    }
    const next = { items, evidence, title: record.title, note: "", sample: false, parent: { address: record.address, id: record.id } };
    writeLocalDraft(next);
    setBasket(next);
    setDraft(null);
    setImported(record.id);
    router.replace("/app", { scroll: false });
  }

  function editEvidence(ticker: string, value: Evidence) {
    setBasket((previous) => ({ ...previous, evidence: { ...previous.evidence, [ticker]: value } }));
  }

  const quotes = desk.data?.quotes ?? {};
  function add(ticker: string, post?: Post) {
    setBasket((previous) => {
      const evidence = { ...previous.evidence };
      if (post && !evidence[ticker]?.sourcePostId) {
        evidence[ticker] = {
          reason: evidence[ticker]?.reason || (mode === "saved" ? post.text : ""),
          sourcePostId: post.id.slice(2),
        };
      }
      return { ...previous, items: addItem(previous.items, ticker), evidence };
    });
  }
  const hasDraft = Boolean(basket.items.length || basket.title || basket.note || draft);

  return (
    <div className="flex min-h-dvh flex-col bg-[#fdfdfc] lg:pl-64">
      <AppNav active="/app" />

      <div className="mx-auto w-full max-w-[1200px] px-4 pt-5 lg:px-6 lg:pt-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="mt-1 text-sm text-[#6b6b73]">Read the feed, build a basket, publish it with its sources.</p>
          </div>
          <dl className="flex flex-wrap gap-2 text-xs font-semibold">
            {[
              ["Posts", desk.data ? `${desk.data.posts.filter((post) => post.tickers.length && !excludedPosts.includes(post.id)).length} selected` : "…"],
              ["Basket", `${basket.items.length} of ${BSTOCKS.length} stocks`],
              ["Feed", !desk.data ? "…" : mode === "saved" ? "Saved" : desk.data.status === "ok" ? "Live" : desk.data.status === "error" ? "Unavailable" : "Not connected"],
            ].map(([term, value]) => (
              <div key={term} className="flex gap-1.5 rounded-full bg-white px-3 py-1.5 ring-1 ring-[#e3e7f5]">
                <dt className="text-[#8e8d88]">{term}</dt><dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="mt-5 text-xs text-[#6b6b73]">Indicative bStock prices on BNB Chain · GeckoTerminal · 24h change</p>
        <div className="mt-2 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Add a stock">
          {BSTOCKS.map((stock) => {
            const quote = quotes[stock.ticker];
            const change = quote?.change24hPct;
            const added = basket.items.some((item) => item.ticker === stock.ticker);
            return (
              <button key={stock.ticker} type="button" onClick={() => add(stock.ticker)} disabled={added}
                aria-label={added ? `$${stock.ticker} is in your basket` : `Add $${stock.ticker}`}
                className={`flex flex-col gap-3 rounded-3xl bg-white p-4 text-left ring-1 transition ${added ? "ring-2 ring-[#0000FF]" : "ring-[#e3e7f5] hover:-translate-y-0.5 hover:shadow-[0_14px_36px_rgba(0,10,120,0.12)]"}`}>
                <span className="flex items-center gap-3">
                  <StockLogo ticker={stock.ticker} size={38} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold">{stock.ticker}</span>
                    <span className="block truncate text-xs text-[#8e8d88]">{stock.name}</span>
                  </span>
                  <span aria-hidden className={`grid h-7 w-7 place-items-center rounded-full text-sm font-bold ${added ? "bg-[#0000FF] text-white" : "bg-[#eef1ff] text-[#0000FF]"}`}>{added ? "✓" : "+"}</span>
                </span>
                <span className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-xl font-bold tabular-nums">{quote?.priceUsd != null ? `$${quote.priceUsd.toFixed(2)}` : "No price"}</span>
                  <span className={`text-xs font-semibold ${quote?.status === "stale" ? "text-amber-700" : (change ?? 0) >= 0 ? "text-emerald-600" : "text-rose-500"}`}>
                    {quote?.status === "stale" ? "Stale" : change != null ? `${change >= 0 ? "▲" : "▼"} ${Math.abs(change).toFixed(1)}%` : ""}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <main className="mx-auto grid w-full max-w-[1200px] flex-1 items-start gap-4 p-4 lg:px-6 xl:grid-cols-[minmax(0,1fr)_390px]">
        <section className="min-w-0 rounded-[28px] bg-white p-4 ring-1 ring-[#e3e7f5] sm:p-6">
          <h2 className="text-2xl font-semibold tracking-tight">Feed</h2>
          <p className="mt-1 text-sm text-[#6b6b73]">Select the sources for your basket.</p>
          <div className="mt-4"><SourcePicker mode={mode} handles={handles} onMode={(next) => { setMode(next); setExcludedPosts([]); }}
            onHandles={(next) => { setHandles(next); setExcludedPosts([]); }} /></div>
          <div className="mt-2">
            {desk.isPending ? <FeedSkeleton /> : feedUnavailable ? (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
                <span role="status">{localDemo && mode !== "saved" ? "Saved X posts are available for the demo." : (desk.data?.message ?? "Couldn’t load the feed. You can still edit your basket.")}</span>
                {mode !== "saved" && <button type="button" onClick={() => { setMode("saved"); setExcludedPosts([]); }} className="underline">Open saved X posts</button>}
                <button type="button" onClick={() => void desk.refetch()} className="underline">Retry</button>
              </div>
            ) : desk.data.posts.length === 0 ? (
              <p className="py-10 text-center text-sm text-[#6b6b73]">{desk.data.message ??
                (mode === "following" ? "No recent posts from these accounts." : "No recent posts mention a supported stock.")}</p>
            ) : <Feed posts={desk.data.posts} quotes={quotes} saved={mode === "saved"} onAdd={add} excluded={excludedPosts}
              onSelect={(id) => setExcludedPosts((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id])} />}
          </div>
        </section>

        <aside className="flex min-w-0 flex-col gap-4 rounded-[28px] bg-white p-4 ring-1 ring-[#e3e7f5] sm:p-6">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Your basket</h2>
            <p className="mt-1 text-sm text-[#6b6b73]">Set the weights and keep a source for each stock.</p>
          </div>
          {from && (
            <div className="space-y-2 rounded-xl bg-[#f3f5ff] p-3 text-sm" aria-live="polite">
              {incoming.isPending ? <p>Loading basket #{from.id}…</p> : incoming.isError ? (
                <div><p>{incoming.error.message}</p><button type="button" className="underline" onClick={() => void incoming.refetch()}>Retry</button></div>
              ) : incoming.data.positions.some((position) => !position.ticker) ? <p>This basket contains an asset outside the current Desk catalog.</p> : (
                <>
                  <p className="break-words"><b>{incoming.data.title}</b>. Load its original weights and sources.</p>
                  <button type="button" className="font-semibold underline" onClick={() => importBasket(incoming.data)}>
                    {hasDraft ? "Replace my draft with this basket" : "Load allocation into Desk"}
                  </button>
                </>
              )}
              <button type="button" className="ml-3 underline" onClick={() => router.replace("/app", { scroll: false })}>Dismiss</button>
            </div>
          )}
          {imported && !from && <p role="status" className="text-sm">Basket #{imported} opened in your dashboard.</p>}
          {basket.parent && <Link className="w-fit text-sm underline" href={basketPath(basket.parent.address, basket.parent.id)}>Based on basket #{basket.parent.id}</Link>}
          {draft ? <DraftPanel draft={draft} quotes={quotes} onDiscard={() => setDraft(null)} onUse={(items) => {
            const evidence = Object.fromEntries(draft.reasons.map((reason) => [reason.ticker, {
              reason: reason.why, sourcePostId: reason.postId.startsWith("x:") ? reason.postId.slice(2) : "",
            }]));
            setBasket({ ...emptyDraft, items, title: basket.title, note: draft.note, evidence });
            setDraft(null);
          }} /> : <DraftButton posts={desk.data?.posts.filter((post) => !excludedPosts.includes(post.id)) ?? []} mode={mode} handles={handles} localDemo={localDemo} onDraft={setDraft} />}
          {basket.sample && (
            <div className="space-y-2 rounded-xl bg-[#f3f5ff] p-3 text-sm">
              <p>This sample draft is for preview.</p>
              <button type="button" className="font-semibold underline" onClick={() => setBasket(emptyDraft)}>Start a manual basket</button>
            </div>
          )}
          <BasketRail items={basket.items} quotes={quotes} onChange={changeItems} renderEvidence={(ticker) => (
            <PositionEvidence ticker={ticker} evidence={basket.evidence[ticker] ?? emptyEvidence} onChange={(value) => editEvidence(ticker, value)} />
          )} />
          {basket.items.length > 0 && (
            <>
              <label className="flex flex-col gap-1 text-sm">
                <span>Basket title <small className="text-[#6b6b73]">{byteLength(basket.title)}/{TITLE_MAX_BYTES}</small></span>
                <input value={basket.title} maxLength={256} onChange={(event) => setBasket({ ...basket, title: event.target.value })} className={field} />
              </label>
              <label className="flex flex-col gap-1 text-sm">
                <span>Public note <small className="text-[#6b6b73]">{byteLength(basket.note)}/{NOTE_MAX_BYTES}</small></span>
                <textarea value={basket.note} maxLength={1000} rows={2} onChange={(event) => setBasket({ ...basket, note: event.target.value })} className={field} />
              </label>
            </>
          )}
          <PublishButton draft={basket} />
        </aside>
      </main>
      <RiskNotice className="mx-auto w-full max-w-[1200px] px-5 pb-6" />
      <AppFooter />
    </div>
  );
}

function PositionEvidence({ ticker, evidence, onChange }: { ticker: string; evidence: Evidence; onChange: (value: Evidence) => void }) {
  const citation = sourceLink(evidence.sourcePostId.trim());
  return (
    <details className="text-xs">
      <summary className="cursor-pointer text-[#6b6b73]">{ticker} rationale and source{evidence.reason && !evidence.sourcePostId ? " · Author entry" : ""}</summary>
      <div className="mt-2 space-y-2">
        <label className="block">
          Rationale ({byteLength(evidence.reason)}/{REASON_MAX_BYTES})
          <textarea aria-label={`${ticker} rationale`} className={field} rows={2} value={evidence.reason} maxLength={500}
            onChange={(event) => onChange({ ...evidence, reason: event.target.value })} />
        </label>
        <label className="block">
          X post ID {citation && <a className="underline" href={citation} target="_blank" rel="noreferrer">Open post</a>}
          <input aria-label={`${ticker} X post ID`} inputMode="numeric" className={field} value={evidence.sourcePostId} maxLength={24}
            onChange={(event) => onChange({ ...evidence, sourcePostId: event.target.value })} />
        </label>
      </div>
    </details>
  );
}
