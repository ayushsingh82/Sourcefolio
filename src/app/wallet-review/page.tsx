"use client";

import { useSyncExternalStore } from "react";
import { ProjectWalletAction } from "@/components/ProjectWalletAction";
import { walletCall, walletLoopbackHosts } from "@/lib/projectWalletCall";

function watchHash(update: () => void) {
  window.addEventListener("hashchange", update);
  return () => window.removeEventListener("hashchange", update);
}

export default function WalletReviewPage() {
  const hash = useSyncExternalStore(watchHash, () => walletLoopbackHosts.includes(location.hostname) ? location.hash.slice(1) : "", () => "");
  const call = walletCall(hash);
  return <main className="mx-auto w-full max-w-2xl space-y-4 p-6">
    <h1 className="text-2xl font-semibold">Project wallet review</h1>
    {call ? <>
      <p className="whitespace-pre-line break-words">{call.description}</p>
      <ProjectWalletAction action={call.action} data={call.data} />
    </> : <p>Open the basket from the Sourcefolio dashboard on the paired computer.</p>}
  </main>;
}
