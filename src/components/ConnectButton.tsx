"use client";

import { useState } from "react";
import { useConnect, useConnectors, useDisconnect, useSwitchChain } from "wagmi";
import { short, useAgentId } from "@/lib/agentId";
import { useMounted } from "@/lib/useMounted";
import { chain } from "@/lib/chain";

// Standard injected wallet connect only. No QR or pairing-code login.
export function ConnectButton() {
  const state = useAgentId();
  const connectors = useConnectors();
  const connect = useConnect();
  const [selected, setSelected] = useState<string>();
  const disconnect = useDisconnect();
  const switchChain = useSwitchChain();

  // Wallet state only exists in the browser; render a stable placeholder on the server.
  const mounted = useMounted();
  if (!mounted) return <span className="h-9 w-36 rounded-full bg-[#fff3c4]" />;

  if (state.status === "disconnected") {
    const injected = connectors.find((connector) => connector.uid === selected) ?? connectors[0];
    return (
      <div className="flex flex-col items-end gap-1">
        {connectors.length > 1 && (
          <select aria-label="Wallet provider" value={injected?.uid} onChange={(event) => setSelected(event.target.value)}
            className="max-w-48 rounded-full border border-[#f0e3b0] bg-white px-3 py-1 text-xs">
            {connectors.map((connector) => <option key={connector.uid} value={connector.uid}>{connector.name}</option>)}
          </select>
        )}
        <button
          type="button"
          disabled={!injected || connect.isPending}
          onClick={() => injected && connect.mutate({ connector: injected, chainId: chain.id })}
          className="rounded-full bg-[#17171a] px-4 py-2 text-sm font-semibold text-[#F0B90B] transition-colors hover:bg-[#2c2c30] disabled:opacity-50"
        >
          {connect.isPending ? "Check your wallet…" : "Connect wallet"}
        </button>
        {connect.error ? (
          <span className="text-xs text-rose-600">
            {/rejected|denied/i.test(connect.error.message) ? "You cancelled the request." : "No browser wallet found."}
          </span>
        ) : null}
      </div>
    );
  }

  if (state.status === "wrong_network") {
    return (
      <button
        type="button"
        disabled={switchChain.isPending}
        onClick={() => switchChain.mutate({ chainId: chain.id })}
        className="rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
      >
        {switchChain.isPending ? "Switching…" : "Switch to BNB Smart Chain"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => disconnect.mutate()}
      title="Disconnect"
      className="rounded-full bg-white px-4 py-2 font-mono text-sm font-medium text-[#17171a] ring-1 ring-[#f0e3b0] transition-colors hover:bg-[#fff8dc]"
    >
      {short(state.address)}
    </button>
  );
}
