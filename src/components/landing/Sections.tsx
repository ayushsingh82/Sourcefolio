import Link from "next/link";
import { BSC_EXPLORER_ORIGIN } from "@/lib/constant";
import { Logo } from "@/components/Logo";
import { RiskNotice } from "@/components/RiskNotice";
import { BASKETS_ADDRESS } from "@/lib/chain";

const wrap = "mx-auto w-full max-w-[1120px] px-5 md:px-8";
const eyebrow = "text-xs font-semibold uppercase tracking-[0.18em] text-[#9a7400]";
const h2 = "mt-3 text-[34px] font-semibold leading-[1.08] tracking-[-1px] md:text-[48px] md:tracking-[-1.6px]";

export function Statement() {
  return (
    <section className={`${wrap} py-24 md:py-36`}>
      <p className="text-[34px] font-semibold leading-[1.12] tracking-[-1.2px] text-[#17171a] md:text-[64px] md:tracking-[-2.4px]">
        Every stock you read about <span className="rounded-2xl bg-[#F0B90B] px-3">fills a basket.</span>{" "}
        <span className="text-[#17171a]/45">Your agent drafts it. You decide.</span>
      </p>
    </section>
  );
}

const STEPS = [
  ["01", "Follow the feed", "Pick the X accounts you trust. Every $TICKER in a post becomes a chip with a live price and 24h move."],
  ["02", "Your agent drafts", "One tap and your agent proposes a basket of tokenized stocks. Each pick comes with a reason and a link to the post."],
  ["03", "You confirm", "Edit the weights, read the reasons, and confirm in your own wallet. The agent never signs anything for you."],
  ["04", "Publish or copy", "Publish the basket onchain under your Agent ID, or copy one from another holder."],
] as const;

export function Steps() {
  return (
    <section id="how" className={`${wrap} scroll-mt-24 py-16 md:py-24`}>
      <p className={eyebrow}>How it works</p>
      <h2 className={h2}>From a post to a basket in four steps.</h2>
      <div className="mt-10 grid gap-4 md:grid-cols-4">
        {STEPS.map(([n, title, body]) => (
          <div key={n} className="rounded-[28px] bg-white p-6 shadow-[0_10px_40px_rgba(120,80,0,0.08)] ring-1 ring-[#f0e3b0]">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#F0B90B] text-sm font-black text-[#17171a]">{n}</span>
            <h3 className="mt-5 text-lg font-semibold tracking-tight">{title}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-[#55524a]">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const AGENT_ID = [
  ["Access control", "Publishing and copying need an Agent ID. The contract checks it onchain and reverts without one."],
  ["Identity", "Every published basket is authored by an Agent ID holder, and every copy is attributed to the copier."],
  ["Your own agent", "The agent that drafts is yours. You review its reasons and confirm. It only proposes, it never signs."],
  ["A trust signal", "A basket's copied-by count shows how many Agent ID holders chose to follow it."],
] as const;

export function AgentIdSection() {
  return (
    <section id="agent-id" className="scroll-mt-24 bg-[#17171a] py-20 text-white md:py-28">
      <div className={wrap}>
        <p className={`${eyebrow} !text-[#F0B90B]`}>Agent ID</p>
        <h2 className={h2}>Agent ID is the core of the product, not a badge.</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {AGENT_ID.map(([title, body]) => (
            <div key={title} className="rounded-[28px] bg-white/[0.06] p-7 ring-1 ring-white/10">
              <h3 className="text-xl font-semibold tracking-tight text-[#F0B90B]">{title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-white/75">{body}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 text-sm text-white/55">
          No Agent ID yet? Claim one in the Binance App: Wallet, then the Agent ID banner. Only you can claim yours.
        </p>
      </div>
    </section>
  );
}

export function Baskets() {
  return (
    <section id="baskets" className={`${wrap} scroll-mt-24 py-20 md:py-28`}>
      <h2 className={h2}>Read an allocation and its sources.</h2>
      <p className="mt-3 max-w-[560px] text-[#55524a]">Open a published basket to see its exact weights, rationale and cited posts.</p>
      <Link className="mt-5 inline-block rounded-full bg-[#17171a] px-5 py-3 font-semibold text-[#F0B90B]" href="/explore">Browse recent baskets</Link>
    </section>
  );
}

const SAFETY = [
  "You confirm every publish and copy in your wallet.",
  "The contract has no owner, no admin, no fees, no pause and holds no funds.",
  "No QR or pairing-code login, no stored sessions, and we never ask for keys or seed phrases.",

] as const;

export function Safety() {
  return (
    <section id="safety" className="scroll-mt-24 bg-[#fff3c4] py-20 md:py-28">
      <div className={wrap}>
        <p className={eyebrow}>Safety</p>
        <h2 className={h2}>Built so you stay in control.</h2>
        <ul className="mt-8 grid gap-3 md:grid-cols-2">
          {SAFETY.map((s) => (
            <li key={s} className="flex gap-3 rounded-2xl bg-white/70 p-4 text-[15px] leading-relaxed ring-1 ring-black/5">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#17171a] text-[11px] text-[#F0B90B]">✓</span>
              {s}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const FAQ = [
  ["Do I need an Agent ID?", "To publish or copy a basket, yes. You can browse and draft without one. Claim yours in the Binance App under Wallet."],
  ["Does the agent trade for me?", "No. The agent only drafts a basket. Every action that writes onchain or moves assets needs your confirmation in your wallet."],
  ["Which stocks can I include?", "The first catalog includes NVIDIA, Tesla, Apple and Amazon bStocks on BNB Smart Chain."],
  ["Is this financial advice?", "No. Drafts can be wrong, tokenized stocks are volatile, and you can lose money."],
] as const;

export function Faq() {
  return (
    <section id="faq" className={`${wrap} scroll-mt-24 py-20 md:py-28`}>
      <p className={eyebrow}>FAQ</p>
      <h2 className={h2}>Questions.</h2>
      <div className="mt-8 divide-y divide-[#eadfb5] rounded-[28px] bg-white ring-1 ring-[#f0e3b0]">
        {FAQ.map(([q, a]) => (
          <details key={q} className="group px-6 py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between text-lg font-semibold tracking-tight">
              {q}<span className="text-[#9a7400] transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 max-w-[720px] text-[15px] leading-relaxed text-[#55524a]">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Finale() {
  return (
    <section className="px-4 pb-10">
      <div className="mx-auto max-w-[1120px] rounded-[40px] bg-[linear-gradient(180deg,#f7c92d,#f0b90b)] px-6 py-16 text-center md:py-24">
        <h2 className="text-[34px] font-semibold leading-[1.05] tracking-[-1.2px] text-[#17171a] md:text-[56px] md:tracking-[-2px]">
          Turn what you read into a basket.
        </h2>
        <Link href="/desk" className="btn-shimmer mt-8 inline-block rounded-full bg-[#17171a] px-8 py-4 text-base font-semibold text-[#F0B90B] transition-transform hover:-translate-y-0.5">
          Open the Desk
        </Link>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className={`${wrap} pb-12 pt-6`}>
      <div className="flex items-center gap-2.5"><Logo size={28} /><span className="font-semibold tracking-tight">Agent Baskets</span></div>
      {BASKETS_ADDRESS && (
        <p className="mt-4 text-sm">
          Contract on BNB Smart Chain:{" "}
          <a href={`${BSC_EXPLORER_ORIGIN}/address/${BASKETS_ADDRESS}`} target="_blank" rel="noreferrer" className="break-all font-mono underline">{BASKETS_ADDRESS}</a>
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm">
        <Link href="/about" className="underline">Agent ID and contract details</Link>
        <Link href="/about#project-wallet" className="underline">Project wallet</Link>
      </div>
      <RiskNotice className="mt-4 max-w-[760px]" />
    </footer>
  );
}
