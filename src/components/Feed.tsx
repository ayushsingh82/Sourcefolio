"use client";

import type { Quote } from "@/lib/prices";
import type { Post } from "@/lib/social";
import { TickerChip } from "@/components/TickerChip";

function ago(iso: string) {
  const mins = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60_000));
  if (mins < 60) return `${mins}m`;
  const h = Math.round(mins / 60);
  return h < 48 ? `${h}h` : `${Math.round(h / 24)}d`;
}

// Turn $TICKER in the text into bold spans so they stand out.
function Text({ text }: { text: string }) {
  const parts = text.split(/(\$[A-Za-z]{1,6}\b)/g);
  return (
    <p className="whitespace-pre-line break-words text-[15px] leading-relaxed text-[#17171a]">
      {parts.map((p, i) => (p.startsWith("$") ? <b key={i} className="text-[#7a5a00]">{p}</b> : p))}
    </p>
  );
}

function PostCard({ post, quotes, sample, onAdd, selected, onSelect }: {
  post: Post;
  quotes: Record<string, Quote>;
  sample: boolean;
  onAdd: (ticker: string) => void;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <article className="flex flex-col gap-3 border-b border-[#f3ecd0] py-4 last:border-0">
      <header className="flex items-center gap-2.5 text-sm">
        {post.author.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.author.avatar} alt="" className="h-9 w-9 rounded-full" />
        ) : (
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#fff3c4] font-semibold text-[#7a5a00]">
            {post.author.name.slice(0, 1)}
          </span>
        )}
        <span className="min-w-0 flex-1 truncate">
          <b className="font-semibold">{post.author.name}</b>{" "}
          <span className="text-[#8e8a76]" suppressHydrationWarning>
            @{post.author.handle} · {ago(post.timestamp)}
          </span>
        </span>
        {sample ? (
          <span className="rounded-full bg-[#f3f1e8] px-2 py-0.5 text-[10px] uppercase tracking-wide text-[#8e8a76]">sample</span>
        ) : (
          <a href={post.url} target="_blank" rel="noreferrer" className="text-xs text-[#8e8a76] hover:text-[#17171a]">
            View on X ↗
          </a>
        )}
      </header>
      <Text text={post.text} />
      {post.tickers.length ? (
        <div className="flex flex-wrap gap-1.5">
          {post.tickers.map((t) => (
            <TickerChip key={t} ticker={t} quote={quotes[t]} onAdd={onAdd} />
          ))}
        </div>
      ) : null}
      {post.tickers.length > 0 && (
        <label className="flex w-fit items-center gap-2 text-xs text-[#6b6a63]">
          <input type="checkbox" aria-label={`Include @${post.author.handle} post in draft`} checked={selected}
            onChange={() => onSelect(post.id)} className="accent-[#F0B90B]" />
          Include in draft
        </label>
      )}
    </article>
  );
}

export function FeedSkeleton() {
  return (
    <div className="flex flex-col">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex animate-pulse flex-col gap-3 border-b border-[#f3ecd0] py-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-full bg-[#f6f0d8]" />
            <div className="h-3 w-40 rounded bg-[#f6f0d8]" />
          </div>
          <div className="h-3 w-full rounded bg-[#f6f0d8]" />
          <div className="h-3 w-2/3 rounded bg-[#f6f0d8]" />
        </div>
      ))}
    </div>
  );
}

export function Feed({
  posts,
  quotes,
  sample,
  onAdd,
  excluded,
  onSelect,
}: {
  posts: Post[];
  quotes: Record<string, Quote>;
  sample: boolean;
  onAdd: (ticker: string) => void;
  excluded: string[];
  onSelect: (id: string) => void;
}) {
  return (
    <div className="flex flex-col">
      {posts.map((p) => (
        <PostCard key={p.id} post={p} quotes={quotes} sample={sample} onAdd={onAdd} selected={!excluded.includes(p.id)} onSelect={onSelect} />
      ))}
    </div>
  );
}
