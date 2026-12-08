import { savedPosts } from "@/lib/savedPosts";
import Link from "next/link";
import { BSC_EXPLORER_ORIGIN } from "@/lib/constant";
import { Logo } from "@/components/Logo";
import { RiskNotice } from "@/components/RiskNotice";
import { StockLogo } from "@/components/StockLogo";
import { BASKETS_ADDRESS } from "@/lib/chain";

const wrap = "mx-auto w-full max-w-[1120px] px-5 md:px-8";
const eyebrow = "text-xs font-semibold uppercase tracking-[0.18em] text-[#0000FF]";
const h2 = "mt-3 font-display text-[36px] font-bold leading-[1.05] tracking-[-0.03em] md:text-[54px]";

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
);

export function Statement() {
  return (
    <section className={`${wrap} py-24 md:py-36`}>
      <p className="text-[34px] font-semibold leading-[1.12] tracking-[-1.2px] text-[#17171a] md:text-[64px] md:tracking-[-2.4px]">
        Every stock you read about <span className="text-[#0000FF]">fills a basket.</span>{" "}
        <span className="text-[#17171a]/45">Your agent drafts it. You decide.</span>
      </p>
    </section>
  );
}

const STEPS = [
  ["01", "Follow the feed", "Pick the X accounts you trust. Every $TICKER in a post becomes a chip with a live price and 24h move.", "M4 6h16M4 12h16M4 18h10"],
  ["02", "Your agent drafts", "One tap and your agent proposes a basket of tokenized stocks. Each pick comes with a reason and a link to the post.", "M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"],
  ["03", "You confirm", "Edit the weights, read the reasons, and confirm in your own wallet. The agent never signs anything for you.", "M5 13l4 4L19 7"],
  ["04", "Publish or copy", "Publish the basket onchain under your Agent ID, or copy one from another holder.", "M9 9h11v11H9zM5 15H4V4h11v1"],
] as const;

export function Steps() {
  return (
    <section id="how" className={`${wrap} scroll-mt-24 py-16 md:py-24`}>
      <p className={eyebrow}>How it works</p>
      <h2 className={`${h2} max-w-[640px]`}>From a post to a basket in four steps.</h2>
      <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map(([n, title, body, icon]) => (
          <li key={n} className="group relative overflow-hidden rounded-[28px] bg-white p-6 ring-1 ring-[#e3e7f5] transition duration-300 hover:-translate-y-1 hover:bg-[#0000FF] hover:text-white hover:shadow-[0_24px_60px_rgba(0,0,200,0.25)]">
            <span aria-hidden className="absolute -right-2 top-1 font-display text-[110px] font-extrabold leading-none text-[#eef1ff] transition-colors group-hover:text-white/10">{n}</span>
            <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-[#0000FF] text-white transition-colors group-hover:bg-white group-hover:text-[#0000FF]"><Icon d={icon} /></span>
            <h3 className="relative mt-10 text-xl font-bold tracking-tight">{title}</h3>
            <p className="relative mt-2 text-[15px] leading-relaxed text-[#55555e] transition-colors group-hover:text-white/85">{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

const AGENT_ID = [
  ["Access control", "Publishing and copying need an Agent ID. The contract checks it onchain and reverts without one.", "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z"],
  ["Identity", "Every published basket is authored by an Agent ID holder, and every copy is attributed to the copier.", "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c1-4 4-6 8-6s7 2 8 6"],
  ["Your own agent", "The agent that drafts is yours. You review its reasons and confirm. It only proposes, it never signs.", "M6 8h12v11H6zM12 4v4M9.5 13v.5M14.5 13v.5"],
  ["A trust signal", "A basket's copied-by count shows how many Agent ID holders chose to follow it.", "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5"],
] as const;

export function AgentIdSection() {
  return (
    <section id="agent-id" className="scroll-mt-24 px-3 md:px-4">
      <div className="rounded-[40px] bg-[linear-gradient(160deg,#e4eaff_0%,#f1f4ff_45%,#dfe8ff_100%)] py-16 md:py-24">
        <div className={`${wrap} grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]`}>
          <div>
            <p className={eyebrow}>Agent ID</p>
            <h2 className={h2}>Agent ID is the core of the product, not a badge.</h2>
            <div aria-hidden className="mt-8 max-w-sm -rotate-2 rounded-[28px] bg-[linear-gradient(135deg,#3d6bff,#0000ff)] p-6 text-white shadow-[0_24px_60px_rgba(0,0,200,0.28)]">
              <div className="flex items-center justify-between">
                <span className="rounded-xl ring-1 ring-white/40"><Logo size={34} /></span>
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">Holder</span>
              </div>
              <p className="mt-10 font-display text-2xl font-bold tracking-tight">Agent ID</p>
              <p className="mt-1 text-sm text-white/80">Publish · Copy · Attribution</p>
            </div>
            <p className="mt-8 max-w-sm text-sm leading-relaxed text-[#55555e]">
              No Agent ID yet? Claim one in the Binance App: Wallet, then the Agent ID banner. Only you can claim yours.
            </p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {AGENT_ID.map(([title, body, icon]) => (
              <li key={title} className="rounded-[28px] bg-white p-6 shadow-[0_16px_50px_rgba(0,10,120,0.08)] transition-transform duration-300 hover:-translate-y-1">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#eef1ff] text-[#0000FF]"><Icon d={icon} /></span>
                <h3 className="mt-6 text-lg font-bold tracking-tight">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[#55555e]">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

// An illustration of a published basket, labelled as an example so it is not read as live data.
const EXAMPLE = savedPosts.slice(1);

export function Baskets() {
  return (
    <section id="baskets" className={`${wrap} grid scroll-mt-24 items-center gap-12 py-20 md:py-28 lg:grid-cols-2`}>
      <div>
        <p className={eyebrow}>Baskets</p>
        <h2 className={h2}>Read an allocation and its sources.</h2>
        <p className="mt-4 max-w-[480px] text-lg text-[#55555e]">Open a published basket to see its exact weights, rationale and cited posts.</p>
        <Link className="mt-7 inline-block rounded-full bg-[#0000FF] px-6 py-3.5 font-semibold text-white shadow-[0_10px_30px_rgba(0,0,200,0.25)] transition-transform hover:-translate-y-0.5" href="/explore">Browse recent baskets</Link>
      </div>
      <div className="rounded-[32px] bg-[#eef1ff] p-4 md:p-6">
        <div className="rounded-[24px] bg-white p-5 shadow-[0_20px_60px_rgba(0,10,120,0.12)] md:p-6">
          <div className="flex items-center justify-between gap-3">
            <p className="font-display text-xl font-bold tracking-tight">Product announcements</p>
            <span className="rounded-full bg-[#eef1ff] px-3 py-1 text-xs font-semibold text-[#0000FF]">Example</span>
          </div>
          <ul className="mt-5 space-y-4">
            {EXAMPLE.map((post, index) => {
              const ticker = post.tickers[0];
              const pct = index === 0 ? 34 : 33;
              return (
                <li key={ticker} className="flex items-center gap-3">
                  <StockLogo ticker={ticker} size={40} />
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between text-sm font-semibold"><span>${ticker}</span><span className="font-mono">{pct}%</span></div>
                    <div className="mt-1.5 h-2 rounded-full bg-[#eef1ff]"><div className="h-2 rounded-full bg-[#0000FF]" style={{ width: `${pct}%` }} /></div>
                    <p className="mt-1.5 text-xs text-[#8e8d88]">{post.text} <a href={post.url} target="_blank" rel="noreferrer" className="text-[#0000ff] underline">View source</a></p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

const SAFETY = [
  ["You sign everything", "You confirm every publish and copy in your wallet.", "M5 13l4 4L19 7"],
  ["Nothing to take over", "The contract has no owner, no admin, no fees, no pause and holds no funds.", "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"],
  ["No secrets collected", "No QR or pairing-code login, no stored sessions, and we never ask for keys or seed phrases.", "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z"],
] as const;

export function Safety() {
  return (
    <section id="safety" className={`${wrap} scroll-mt-24 py-20 md:py-28`}>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="relative isolate overflow-hidden rounded-[36px] bg-[linear-gradient(160deg,#1f4dff,#0000ff)] p-8 text-white md:p-10">
          <p className={`${eyebrow} !text-white/80`}>Safety</p>
          <h2 className={h2}>Built so you stay in control.</h2>
          <svg viewBox="0 0 24 24" className="absolute -bottom-10 -right-8 -z-10 h-64 w-64 text-white/15" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden>
            <path d="M12 2l9 3.5v6.500c0 5.500-4.500 9-9 10-4.500-1-9-4.500-9-10V5.500zM8 12l3 3 5-6" />
          </svg>
          <p className="mt-24 max-w-[240px] text-sm text-white/80 lg:mt-32">The agent proposes. Only your wallet can act.</p>
        </div>
        <ul className="flex flex-col justify-between gap-4">
          {SAFETY.map(([title, text, icon]) => (
            <li key={title} className="flex flex-1 items-center gap-5 rounded-[28px] bg-white p-6 ring-1 ring-[#e3e7f5] transition-shadow hover:shadow-[0_18px_50px_rgba(0,10,120,0.1)] md:p-7">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#eef1ff] text-[#0000FF]"><Icon d={icon} /></span>
              <div>
                <h3 className="text-xl font-bold tracking-tight">{title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-[#55555e]">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const FAQ = [
  ["Do I need an Agent ID?", "To publish or copy a basket, yes. You can browse and draft without one. Claim yours in the Binance App under Wallet."],
  ["Does the agent trade for me?", "Sourcefolio publishes research allocations. Publishing records weights and sources on BNB Chain. It does not buy shares or move tokens."],
  ["Which stocks can I include?", "The first catalog includes NVIDIA, Tesla, Apple and Amazon bStocks on BNB Smart Chain."],
  ["Is this financial advice?", "No. Drafts can be wrong, tokenized stocks are volatile, and you can lose money."],
] as const;

export function Faq() {
  return (
    <section id="faq" className={`${wrap} scroll-mt-24 py-20 md:py-28`}>
      <p className={eyebrow}>FAQ</p>
      <h2 className={h2}>Questions.</h2>
      <div className="mt-8 divide-y divide-[#e3e7f5] rounded-[28px] bg-white ring-1 ring-[#e3e7f5]">
        {FAQ.map(([q, a]) => (
          <details key={q} className="group px-6 py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between text-lg font-semibold tracking-tight">
              {q}<span className="text-[#0000FF] transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 max-w-[720px] text-[15px] leading-relaxed text-[#55555e]">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Finale() {
  return (
    <section className="px-4 pb-10">
      <div className="mx-auto max-w-[1120px] rounded-[40px] bg-[#0000FF] px-6 py-16 text-center md:py-24">
        <h2 className="text-[34px] font-semibold leading-[1.05] tracking-[-1.2px] text-white md:text-[56px] md:tracking-[-2px]">
          Turn what you read into a basket.
        </h2>
        <Link href="/app" className="btn-shimmer mt-8 inline-block rounded-full bg-white px-8 py-4 text-base font-semibold text-[#0000FF] transition-transform hover:-translate-y-0.5">
          Open app
        </Link>
      </div>
    </section>
  );
}

const FOOTER_LINKS = [
  ["Product", [["Dashboard", "/app"], ["Explore baskets", "/explore"], ["My baskets", "/me"]]],
  ["Learn", [["Safety", "#safety"], ["FAQ", "#faq"], ["Agent ID and contract details", "/about"]]],
] as const;

export function Footer() {
  return (
    <footer className="relative isolate overflow-hidden text-white">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,#fdfdfc_0%,#cfdcff_8%,#1f4dff_30%,#0000ff_100%)]" />
      <div className={`${wrap} pb-12 pt-32 md:pt-44`}>
        <div className="grid gap-10 md:grid-cols-[minmax(0,2fr)_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="rounded-2xl ring-1 ring-white/15"><Logo size={40} /></span>
              <span className="font-display text-2xl font-semibold tracking-tight">Sourcefolio</span>
            </div>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-white/85">
              Stock baskets with receipts. Every position can point back to the post that inspired it.
            </p>
          </div>
          {FOOTER_LINKS.map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white">{title}</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {links.map(([label, href]) => (
                  <li key={href}><Link href={href} className="text-white/85 hover:text-white hover:underline">{label}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-12 space-y-4 border-t border-white/25 pt-6">
          {BASKETS_ADDRESS && (
            <p className="text-sm">
              Contract on BNB Smart Chain:{" "}
              <a href={`${BSC_EXPLORER_ORIGIN}/address/${BASKETS_ADDRESS}`} target="_blank" rel="noreferrer" className="break-all font-mono underline">{BASKETS_ADDRESS}</a>
            </p>
          )}
          <RiskNotice className="max-w-[760px] !text-white/80" />
        </div>
      </div>
    </footer>
  );
}
