import Link from "next/link";
import { StockLogo } from "@/components/StockLogo";
import { Words } from "@/components/landing/Words";

const COINS = [
  { t: "NVDA", left: "8%", top: "26%", size: 104 },
  { t: "TSLA", left: "18%", top: "52%", size: 76 },
  { t: "AAPL", left: "3%", top: "46%", size: 60 },
  { t: "AMZN", left: "80%", top: "22%", size: 116 },
];

function Coin({ t, size }: { t: string; size: number }) {
  return (
    <div
      className="lp-bob rounded-full shadow-[0_12px_40px_rgba(0,10,120,0.35)] ring-4 ring-white/40"
      style={{ width: size, height: size, animationDelay: `${(size % 7) * 0.2}s` }}
    >
      <StockLogo ticker={t} size={size} className="block" />
      <span className="sr-only">{t}</span>
    </div>
  );
}

function Tile({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-[168px] w-[248px] shrink-0 flex-col justify-between rounded-[24px] bg-white/90 p-4 text-[#17171a] shadow-[0_18px_50px_rgba(0,10,120,0.18)] ring-1 ring-white/70 backdrop-blur-xl md:h-[190px] md:w-[290px] md:p-5">
      {children}
    </div>
  );
}

const Label = ({ children }: { children: React.ReactNode }) => (
  <p className="text-xs font-semibold uppercase tracking-wider text-[#8e8d88]">{children}</p>
);
const Chip = ({ t, up = true }: { t: string; up?: boolean }) => (
  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef1ff] px-2.5 py-1 text-xs font-semibold text-[#0000FF]">
    <StockLogo ticker={t} />${t}<span className={up ? "text-emerald-600" : "text-rose-500"}>{up ? "▲" : "▼"}</span>
  </span>
);

function TileRow() {
  return (
    <>
      <Tile>
        <Label>From your feed · 4m</Label>
        <p className="text-[15px] leading-snug">Rotation into <b className="text-[#0000FF]">$NVDA</b> and <b className="text-[#0000FF]">$TSLA</b> continues.</p>
        <div className="flex gap-2"><Chip t="NVDA" /><Chip t="TSLA" up={false} /></div>
      </Tile>
      <Tile>
        <Label>Agent draft</Label>
        <p className="text-[15px] leading-snug">3 stocks, each with a reason and a link to the post it came from.</p>
        <div className="flex h-2 overflow-hidden rounded-full bg-[#eee]"><span className="w-[45%] bg-[#0000FF]" /><span className="w-[30%] bg-[#0000FF]" /><span className="w-[25%] bg-[#6f98ff]" /></div>
      </Tile>
      <Tile>
        <Label>You confirm</Label>
        <p className="text-[15px] leading-snug">You see every token and weight first. Nothing is signed for you.</p>
        <span className="self-start rounded-full bg-[#0000FF] px-4 py-2 text-xs font-semibold text-white">Confirm in wallet</span>
      </Tile>
      <Tile>
        <Label>Published under your Agent ID</Label>
        <p className="text-[15px] leading-snug">Your basket gets an onchain record with you as the author.</p>
        <span className="self-start rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-700">Basket published</span>
      </Tile>
      <Tile>
        <Label>Copy basket</Label>
        <p className="text-[15px] leading-snug">Other Agent ID holders can copy it in one transaction.</p>
        <span className="self-start rounded-full bg-[#eef1ff] px-3 py-1.5 text-xs font-semibold text-[#0000FF]">Copied by N agents</span>
      </Tile>
      <Tile>
        <Label>Share it</Label>
        <p className="text-[15px] leading-snug">Every publication has a link anyone can open.</p>
        <span className="self-start rounded-full bg-[#eef1ff] px-3 py-1.5 text-xs font-semibold text-[#0000FF]">Open public basket</span>
      </Tile>
    </>
  );
}

export function Hero() {
  return (
    <section id="top" className="relative isolate flex min-h-[760px] flex-col overflow-x-clip md:h-[100svh] md:max-h-[1000px] md:min-h-[600px]">
      <div aria-hidden className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,#0000ff_0%,#1f4dff_28%,#6f98ff_58%,#cfdcff_80%,#fdfdfc_96%)]" />
      <div aria-hidden className="absolute -left-[10%] top-[34%] -z-10 h-40 w-[55%] rounded-full bg-white/40 blur-3xl" />
      <div aria-hidden className="absolute -right-[8%] top-[22%] -z-10 h-48 w-[50%] rounded-full bg-white/35 blur-3xl" />
      <div aria-hidden className="absolute inset-x-0 bottom-[8%] -z-10 h-56 bg-white/50 blur-3xl" />

      {COINS.map((c, i) => (
        <div key={c.t} className="absolute -z-10 max-md:hidden" style={{ left: c.left, top: c.top }}>
          <div className="lp-pop" style={{ animationDelay: `${0.3 + i * 0.08}s` }}>
            <Coin {...c} />
          </div>
        </div>
      ))}

      <div className="mx-auto flex max-w-[960px] flex-col items-center gap-5 px-4 pt-[130px] text-center md:pt-[clamp(96px,16vh,150px)]">
        <p className="lp-rise rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-white ring-1 ring-white/30 backdrop-blur" style={{ animationDelay: "0.1s" }}>
          Tokenized stocks · built around Agent ID
        </p>
        <h1 className="font-display text-[56px] font-extrabold leading-[0.98] tracking-[-0.035em] text-white md:text-[clamp(64px,min(8vw,12vh),108px)]">
          <Words text="Your feed" /> <br />
          <span className="font-accent text-[1.06em] font-normal italic tracking-[-0.01em] text-white"><Words text="is your basket." delay={0.35} /></span>
        </h1>
        <p className="lp-rise max-w-[580px] text-base leading-normal text-white/90 md:text-lg" style={{ animationDelay: "0.55s" }}>
          Your agent reads posts from the X accounts you select and drafts a basket of tokenized stocks.
          You review it, confirm it, and publish it onchain under your Agent ID, so other holders can copy it.
        </p>
        <div className="lp-rise flex flex-wrap justify-center gap-3 pt-2" style={{ animationDelay: "0.7s" }}>
          <Link href="/app" className="rounded-full bg-white px-7 py-3.5 text-[15px] font-semibold text-[#0000FF] shadow-[0_10px_30px_rgba(0,0,80,0.3)] transition-transform hover:-translate-y-0.5">
            Open app
          </Link>
          <a href="#how" className="rounded-full bg-white/15 px-7 py-3.5 text-[15px] font-semibold text-white ring-1 ring-white/40 backdrop-blur transition-colors hover:bg-white/25">
            See how it works
          </a>
        </div>
      </div>

      <div className="lp-carousel lp-rise mt-auto overflow-hidden pt-8 [mask-image:linear-gradient(180deg,#000_70%,transparent)] md:pt-4" style={{ animationDelay: "0.9s" }} aria-hidden>
        <div className="lp-drift flex w-max gap-4 pb-6 pl-4">
          <TileRow />
          <TileRow />
        </div>
      </div>
    </section>
  );
}
