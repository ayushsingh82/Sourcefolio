import Link from "next/link";

// Other people's wallets are always shown truncated.
const short = (address: string) => `${address.slice(0, 6)}…${address.slice(-4)}`;

export type BasketSummary = {
  id: string;
  title: string;
  author: string;
  date: string;
  allocation: { label: string; pct: number }[];
};

export function BasketCard({ basket, href, badge }: { basket: BasketSummary; href: string; badge?: string }) {
  return (
    <Link href={href} className="block space-y-1 rounded-xl p-4 hover:bg-[#fff8dc]">
      <div className="flex items-start justify-between gap-3">
        <p className="break-words font-semibold">{basket.title}</p>
        {badge && <span className="shrink-0 rounded-full bg-[#fff3c4] px-2 py-0.5 text-xs font-semibold">{badge}</span>}
      </div>
      <p className="text-xs text-[#6b6a63]">
        #{basket.id} · {basket.date} UTC · <span className="font-mono" title={basket.author}>{short(basket.author)}</span>
      </p>
      <ul className="flex flex-wrap gap-2 pt-1 text-xs">
        {basket.allocation.map((position) => (
          <li key={position.label} className="break-all rounded-full bg-[#fff3c4] px-2 py-1">{position.label} {position.pct}%</li>
        ))}
      </ul>
    </Link>
  );
}
