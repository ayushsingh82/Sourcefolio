"use client";

import { useMutation } from "@tanstack/react-query";
import type { Draft } from "@/lib/draft";
import type { Mode, Post } from "@/lib/social";

export function DraftButton({ posts, mode, handles, localDemo, onDraft }: {
  posts: Post[];
  mode: Mode;
  handles: string[];
  localDemo: boolean;
  onDraft: (draft: Draft) => void;
}) {
  const usable = posts.filter((post) => post.tickers.length > 0).slice(0, 20);
  const draft = useMutation({
    mutationFn: async (): Promise<Draft> => {
      const res = await fetch("/api/draft-basket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode, handles, postIds: usable.map((post) => post.id),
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
        className="w-full rounded-full bg-[#0000FF] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0000cc] disabled:opacity-50"
      >
        {draft.isPending ? "Drafting…" : mode === "saved" ? "Build equal-weight draft" : "Draft with my agent"}
      </button>
      {usable.length === 0 ? <p className="text-center text-xs text-[#8e8d88]">Select at least one post with a stock mention.</p> : null}
      {usable.length > 0 ? <p className="text-center text-xs text-[#6b6b73]">{usable.length} selected {usable.length === 1 ? "post" : "posts"}</p> : null}
      {draft.isError ? <p className="text-center text-xs text-rose-600">{localDemo && mode !== "saved" ? "Couldn’t build a live draft. Try Saved X posts." : draft.error.message}</p> : null}
    </div>
  );
}
