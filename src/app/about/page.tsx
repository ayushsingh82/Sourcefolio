import Link from "next/link";
import { AGENT_ID_ADDRESS, BASKETS_ADDRESS, explorerTx } from "@/lib/chain";
import { RiskNotice } from "@/components/RiskNotice";

export default function About() {
  const publicExplorer = explorerTx("") !== null;
  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 p-5 sm:p-8">
      <nav className="flex flex-wrap gap-4 text-sm font-semibold">
        <Link href="/" className="underline">Home</Link>
        <Link href="/desk" className="underline">Open Desk</Link>
        <Link href="/explore" className="underline">Recent baskets</Link>
      </nav>
      <h1 className="text-3xl font-semibold tracking-tight">About Agent Baskets</h1>
      <div className="space-y-5 rounded-[28px] bg-white p-5 ring-1 ring-[#f0e3b0] sm:p-7">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">How Agent ID is used</h2>
          <p>Anyone can read a published basket. Publishing and copying require a wallet that holds an Agent ID. The registry checks the transaction sender at the time of each action.</p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">Who can change a basket</h2>
          <p>A publication is permanent. The contract has no owner, upgrade or pause controls, and stores research allocations without taking custody. Authors can publish revisions with a link to the earlier basket.</p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">Contract addresses</h2>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="font-semibold">Agent Baskets</dt>
              <dd className="break-all">
                {BASKETS_ADDRESS ? publicExplorer
                  ? <a className="underline" href={`https://bscscan.com/address/${BASKETS_ADDRESS}`} target="_blank" rel="noreferrer">{BASKETS_ADDRESS}</a>
                  : <code>{BASKETS_ADDRESS}</code>
                  : "Deployment address pending."}
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Agent ID lookup</dt>
              <dd className="break-all"><code>{AGENT_ID_ADDRESS}</code></dd>
            </div>
          </dl>
        </section>
        <RiskNotice />
      </div>
    </main>
  );
}
