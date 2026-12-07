"use client";

import { useAgentId } from "@/lib/agentId";
import { useMounted } from "@/lib/useMounted";

// The user's own Agent ID state. Never shown for other wallets.
export function AgentIdBadge() {
  const state = useAgentId();
  const mounted = useMounted();
  if (!mounted || state.status === "disconnected" || state.status === "wrong_network") return null;

  const base = "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold";
  switch (state.status) {
    case "checking":
      return <span className={`${base} bg-[#eef1ff] text-[#0000FF]`}>Checking Agent ID…</span>;
    case "error":
      return (
        <button type="button" onClick={state.retry} className={`${base} bg-rose-50 text-rose-700`}>
          Agent ID check failed · retry
        </button>
      );
    case "none":
      return <span className={`${base} bg-[#f2f2f0] text-[#6b6b73]`}>No Agent ID</span>;
    case "holder":
      return (
        <span className={`${base} bg-emerald-50 text-emerald-700`}>
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Agent ID holder
        </span>
      );
  }
}
