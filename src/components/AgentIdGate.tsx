"use client";

import { useAgentId } from "@/lib/agentId";
import { useMounted } from "@/lib/useMounted";
import { ConnectButton } from "@/components/ConnectButton";

/**
 * Wraps actions that need an Agent ID (publish, copy). Browsing and drafting
 * stay open to everyone; only the wrapped children are gated.
 */
export function AgentIdGate({ children, action = "publish or copy baskets", projectWallet }: {
  children: React.ReactNode;
  action?: string;
  projectWallet?: React.ReactNode;
}) {
  const state = useAgentId();
  const mounted = useMounted();

  if (mounted && state.status === "holder") return <>{children}{projectWallet}</>;

  const box = "rounded-2xl bg-[#f3f5ff] p-4 text-sm text-[#3d3d45] ring-1 ring-[#e3e7f5]";
  if (!mounted || state.status === "checking") {
    return <div className={`${box} animate-pulse`}>Checking your Agent ID…</div>;
  }

  if (state.status === "disconnected" || state.status === "wrong_network") {
    return (
      <div className="space-y-3">
        <div className={`${box} flex flex-col gap-3`}>
          <p>
            {state.status === "disconnected"
              ? `Connect your wallet to ${action}.`
              : `Switch to BNB Smart Chain to ${action}.`}
          </p>
          <ConnectButton />
        </div>
        {projectWallet}
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="space-y-3">
        <div className={`${box} flex items-center justify-between gap-3`}>
          <p>We couldn&apos;t check your Agent ID.</p>
          <button type="button" onClick={state.retry} className="rounded-full bg-[#0000FF] px-3 py-1.5 text-xs font-semibold text-white">
            Try again
          </button>
        </div>
        {projectWallet}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {projectWallet ?? (
        <div className={`${box} flex flex-col gap-2`}>
          <p className="font-semibold">You need an Agent ID to {action}.</p>
          <p className="text-[#6b6b73]">
            Claim one in the Binance App under <b>Wallet &gt; homepage banner &gt; Agent ID</b>, then connect
            the wallet that holds it. Browsing and drafting are open to everyone.
          </p>
        </div>
      )}
    </div>
  );
}
