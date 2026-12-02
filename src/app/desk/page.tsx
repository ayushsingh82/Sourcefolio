import Link from "next/link";
import { Logo } from "@/components/Logo";
import { RiskNotice } from "@/components/RiskNotice";

// Layout shell for the Desk. Feed, basket rail and agent draft come next.
export default function Desk() {
  return (
    <div className="flex min-h-dvh flex-col bg-[#fffdf5]">
      <header className="flex items-center justify-between border-b border-[#f0e3b0] bg-white px-5 py-3">
        <Link href="/" className="flex items-center gap-2.5"><Logo size={30} /><span className="font-semibold tracking-tight">Agent Baskets</span></Link>
        <span className="rounded-full bg-[#fff3c4] px-3 py-1.5 text-xs font-semibold text-[#7a5a00]">Wallet not connected</span>
      </header>
      <main className="mx-auto grid w-full max-w-[1200px] flex-1 gap-4 p-4 md:grid-cols-[1fr_360px]">
        <section className="rounded-[28px] bg-white p-6 ring-1 ring-[#f0e3b0]">
          <h1 className="text-xl font-semibold tracking-tight">Feed</h1>
          <p className="mt-2 text-sm text-[#6b6a63]">X posts with $TICKER chips will appear here.</p>
        </section>
        <aside className="rounded-[28px] bg-white p-6 ring-1 ring-[#f0e3b0]">
          <h2 className="text-xl font-semibold tracking-tight">Your basket</h2>
          <p className="mt-2 text-sm text-[#6b6a63]">Stocks you pick fill this rail. Your agent can draft one for you.</p>
          <button disabled className="mt-4 w-full rounded-full bg-[#17171a] px-5 py-3 text-sm font-semibold text-[#F0B90B] opacity-50">
            Draft with my agent
          </button>
        </aside>
      </main>
      <RiskNotice className="mx-auto w-full max-w-[1200px] px-5 pb-6" />
    </div>
  );
}
