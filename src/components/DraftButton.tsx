"use client";

import { useMutation } from "@tanstack/react-query";
import type { Draft } from "@/lib/draft";
import type { Post } from "@/lib/social";

/** Sends the feed's posts to the agent. Only post text goes out; no wallet data. */
export function DraftButton({ posts, onDraft }: { posts: Post[]; onDraft: (d: Draft) => void }) {
  const usable = posts.filter((p) => p.tickers.length > 0).slice(0, 40);
  const draft = useMutation({
    mutationFn: async (): Promise<Draft> => {
      const res = await fetch("/api/draft-basket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          posts: usable.map((p) => ({ id: p.id, text: p.text, handle: p.author.handle, url: p.url, likes: p.likes })),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { draft?: Draft; error?: string };
      if (!res.ok || !json.draft) throw new Error(json.error ?? `Drafting failed (${res.status}).`);
      return json.draft;
    },
    onSuccess: onDraft,
  });

  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        disabled={usable.length === 0 || draft.isPending}
        onClick={() => draft.mutate()}
        className="w-full rounded-full bg-[#17171a] px-5 py-3 text-sm font-semibold text-[#F0B90B] transition-colors hover:bg-[#2c2c30] disabled:opacity-50"
      >
        {draft.isPending ? "Your agent is drafting…" : "Draft with my agent"}
      </button>
      {usable.length === 0 ? <p className="text-center text-xs text-[#8e8a76]">No posts with stock mentions to draft from yet.</p> : null}
      {draft.isError ? <p className="text-center text-xs text-rose-600">{draft.error.message}</p> : null}
    </div>
  );
}
