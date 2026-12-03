import { createConfig, http } from "wagmi";
import { chain, rpcUrl } from "@/lib/chain";
import { injected } from "wagmi/connectors";

// Standard wallet connect only. No QR or pairing-code login.
export const wagmiConfig = createConfig({
  chains: [chain],
  connectors: [injected()],
  transports: { [chain.id]: http(rpcUrl, { timeout: 10000 }) },
  batch: { multicall: false },
  ssr: true,
});
