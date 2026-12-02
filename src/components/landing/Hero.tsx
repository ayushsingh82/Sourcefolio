import Link from "next/link";
import { Words } from "@/components/landing/Words";

const COINS = [
  { t: "NVDA", left: "8%", top: "26%", size: 104 },
  { t: "TSLA", left: "18%", top: "52%", size: 76 },
  { t: "AAPL", left: "3%", top: "46%", size: 52, blur: true },
  { t: "MSFT", left: "80%", top: "22%", size: 116 },
  { t: "COIN", left: "75%", top: "54%", size: 84 },
  { t: "HOOD", left: "90%", top: "42%", size: 56, blur: true },
];

function Coin({ t, size, blur }: { t: string; size: number; blur?: boolean }) {
  return (
    <div
      className={`lp-bob grid place-items-center rounded-full bg-white/30 font-black text-[#17171a] shadow-[0_12px_40px_rgba(120,80,0,0.25),inset_0_1px_0_rgba(255,255,255,0.8)] ring-1 ring-white/60 backdrop-blur-md ${blur ? "blur-[2px]" : ""}`}
      style={{ width: size, height: size, fontSize: size * 0.22, animationDelay: `${(size % 7) * 0.2}s` }}
    >
      {t}
    </div>
  );
}

function Tile({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-[168px] w-[248px] shrink-0 flex-col justify-between rounded-[24px] bg-white/90 p-4 text-[#17171a] shadow-[0_18px_50px_rgba(120,80,0,0.18)] ring-1 ring-white/70 backdrop-blur-xl md:h-[190px] md:w-[290px] md:p-5">
      {children}
    </div>
  );
}

const Label = ({ children }: { children: React.ReactNode }) => (
  <p className="text-xs font-semibold uppercase tracking-wider text-[#8e8a76]">{children}</p>
);
const Chip = ({ t, up = true }: { t: string; up?: boolean }) => (
  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff3c4] px-2.5 py-1 text-xs font-semibold text-[#7a5a00]">
    ${t}<span className={up ? "text-emerald-600" : "text-rose-500"}>{up ? "▲" : "▼"}</span>
  </span>
);

function TileRow() {
  return (
    <>
      <Tile>
        <Label>From your feed · 4m</Label>
        <p className="text-[15px] leading-snug">Rotation into <b className="text-[#7a5a00]">$NVDA</b> and <b className="text-[#7a5a00]">$TSLA</b> continues.</p>
        <div className="flex gap-2"><Chip t="NVDA" /><Chip t="TSLA" up={false} /></div>
      </Tile>
      <Tile>
        <Label>Agent draft</Label>
        <p className="text-[15px] leading-snug">3 stocks, each with a reason and a link to the post it came from.</p>
        <div className="flex h-2 overflow-hidden rounded-full bg-[#eee]"><span className="w-[45%] bg-[#F0B90B]" /><span className="w-[30%] bg-[#17171a]" /><span className="w-[25%] bg-[#fadf7a]" /></div>
      </Tile>
      <Tile>
        <Label>You confirm</Label>
        <p className="text-[15px] leading-snug">You see every token and weight first. Nothing is signed for you.</p>
        <span className="self-start rounded-full bg-[#17171a] px-4 py-2 text-xs font-semibold text-[#F0B90B]">Confirm in wallet</span>
      </Tile>
      <Tile>
        <Label>Published under your Agent ID</Label>
        <p className="text-[15px] leading-snug">Your basket gets an onchain record with you as the author.</p>
        <span className="self-start rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-700">Basket published</span>
      </Tile>
      <Tile>
        <Label>Copy basket</Label>
        <p className="text-[15px] leading-snug">Other Agent ID holders can copy it in one transaction.</p>
        <span className="self-start rounded-full bg-[#fff3c4] px-3 py-1.5 text-xs font-semibold text-[#7a5a00]">Copied by N agents</span>
      </Tile>
      <Tile>
        <Label>Share it</Label>
        <p className="text-[15px] leading-snug">Every basket has its own link and preview image.</p>
        <span className="self-start rounded-full bg-[#fff3c4] px-3 py-1.5 text-xs font-semibold text-[#7a5a00]">/basket/42</span>
      </Tile>
    </>
  );
}

export function Hero() {
  return (
    <section id="top" className="relative isolate flex min-h-[760px] flex-col overflow-x-clip md:h-[100svh] md:max-h-[1000px] md:min-h-[600px]">
      <div aria-hidden className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,#f0b90b_0%,#f7c92d_28%,#fbdc72_58%,#fff0b8_80%,#fffdf5_96%)]" />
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
        <p className="lp-rise rounded-full bg-white/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#17171a] ring-1 ring-black/10 backdrop-blur" style={{ animationDelay: "0.1s" }}>
          Tokenized stocks · built around Agent ID
        </p>
        <h1 className="text-[46px] font-semibold leading-[1.04] tracking-[-1.6px] text-[#17171a] md:text-[clamp(52px,min(6vw,9vh),80px)] md:tracking-[-2.8px]">
          <Words text="Your feed" /> <br />
          <span className="text-[#17171a]/60"><Words text="is your basket." delay={0.35} /></span>
        </h1>
        <p className="lp-rise max-w-[580px] text-base leading-normal text-[#3d3a2c] md:text-lg" style={{ animationDelay: "0.55s" }}>
          Your agent reads the posts you follow and drafts a basket of tokenized stocks.
          You review it, confirm it, and publish it onchain under your Agent ID, so other holders can copy it.
        </p>
        <div className="lp-rise flex flex-wrap justify-center gap-3 pt-2" style={{ animationDelay: "0.7s" }}>
          <Link href="/desk" className="btn-shimmer rounded-full bg-[#17171a] px-7 py-3.5 text-[15px] font-semibold text-[#F0B90B] shadow-[0_10px_30px_rgba(60,40,0,0.3)] transition-transform hover:-translate-y-0.5">
            Open the Desk
          </Link>
          <a href="#how" className="rounded-full bg-white/50 px-7 py-3.5 text-[15px] font-semibold text-[#17171a] ring-1 ring-black/15 backdrop-blur transition-colors hover:bg-white/70">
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
