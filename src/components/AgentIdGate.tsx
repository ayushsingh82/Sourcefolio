"use client";

import { useAgentId } from "@/lib/agentId";
import { useMounted } from "@/lib/useMounted";
import { ConnectButton } from "@/components/ConnectButton";

/**
 * Wraps actions that need an Agent ID (publish, copy). Browsing and drafting
 * stay open to everyone; only the wrapped children are gated.
 */
export function AgentIdGate({ children, action = "publish or copy baskets" }: { children: React.ReactNode; action?: string }) {
  const state = useAgentId();
  const mounted = useMounted();

  if (mounted && state.status === "holder") return <>{children}</>;

  const box = "rounded-2xl bg-[#fff8dc] p-4 text-sm text-[#3d3a2c] ring-1 ring-[#f0e3b0]";
  if (!mounted || state.status === "checking") {
    return <div className={`${box} animate-pulse`}>Checking your Agent ID…</div>;
  }

  if (state.status === "disconnected" || state.status === "wrong_network") {
    return (
      <div className={`${box} flex flex-col gap-3`}>
        <p>
          {state.status === "disconnected"
            ? `Connect your wallet to ${action}.`
            : `Switch to BNB Smart Chain to ${action}.`}
        </p>
        <ConnectButton />
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className={`${box} flex items-center justify-between gap-3`}>
        <p>We couldn&apos;t check your Agent ID.</p>
        <button type="button" onClick={state.retry} className="rounded-full bg-[#17171a] px-3 py-1.5 text-xs font-semibold text-[#F0B90B]">
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className={`${box} flex flex-col gap-2`}>
      <p className="font-semibold">You need an Agent ID to {action}.</p>
      <p className="text-[#6b6a63]">
        Claim one in the Binance App: <b>Wallet &gt; homepage banner &gt; Agent ID</b>. Then come back
        with the same wallet. You can still browse and let your agent draft baskets without one.
      </p>
    </div>
  );
}
