import { AGENT_ID_ADDRESS, BASKETS_ADDRESS, explorerTx } from "@/lib/chain";
import { BSC_EXPLORER_ORIGIN, PROJECT_AGENT_WALLET } from "@/lib/constant";
import { AppFooter } from "@/components/AppFooter";
import { AppNav } from "@/components/AppNav";
import { RiskNotice } from "@/components/RiskNotice";

export default function About() {
  const publicExplorer = explorerTx("") !== null;
  return (
    <div className="flex min-h-dvh flex-col bg-[#fdfdfc] lg:pl-64">
    <AppNav active="/about" />
    <main className="mx-auto w-full max-w-3xl space-y-6 p-5 sm:p-8">
      <h1 className="text-3xl font-semibold tracking-tight">About Sourcefolio</h1>
      <div className="space-y-5 rounded-[28px] bg-white p-5 ring-1 ring-[#e3e7f5] sm:p-7">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">How Agent ID is used</h2>
          <p>Anyone can read a published basket. When someone publishes or copies, the basket contract checks the transaction sender’s Agent ID balance in the registry.</p>
        </section>
        <section id="project-wallet" className="space-y-2">
          <h2 className="text-lg font-semibold">Project Agentic Wallet</h2>
          <p>View the account and transaction history for our project wallet on BNB Smart Chain. Publish or copy with a connected Agent ID wallet, or prepare a transaction for the project wallet owner to sign.</p>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="font-semibold">Project Agent ID</dt>
              <dd>{PROJECT_AGENT_WALLET.name}</dd>
            </div>
            <div>
              <dt className="font-semibold">Public wallet address</dt>
              <dd className="break-all">
                <a className="font-mono underline" href={`${BSC_EXPLORER_ORIGIN}/address/${PROJECT_AGENT_WALLET.address}`} target="_blank" rel="noreferrer">
                  {PROJECT_AGENT_WALLET.address}
                </a>
              </dd>
            </div>
          </dl>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">Who can change a basket</h2>
          <p>A publication is permanent. The contract has no owner, upgrade or pause controls, and stores research allocations without taking custody. Authors can publish revisions with a link to the earlier basket.</p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">Contract addresses</h2>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="font-semibold">Sourcefolio</dt>
              <dd className="break-all">
                {BASKETS_ADDRESS ? publicExplorer
                  ? <a className="underline" href={`${BSC_EXPLORER_ORIGIN}/address/${BASKETS_ADDRESS}`} target="_blank" rel="noreferrer">{BASKETS_ADDRESS}</a>
                  : <code>{BASKETS_ADDRESS}</code>
                  : "Deployment address pending."}
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Agent ID registry</dt>
              <dd className="break-all"><code>{AGENT_ID_ADDRESS}</code></dd>
            </div>
          </dl>
        </section>
        <RiskNotice />
      </div>
    </main>
      <AppFooter />
    </div>
  );
}
