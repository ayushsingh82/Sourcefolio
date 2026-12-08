import { decodeFunctionData, encodeFunctionData, type Hex } from "viem";
import { basketsAbi } from "@/lib/agentBasketsAbi";
import { BSC_CATALOG } from "@/lib/constant";

export function walletCall(data: unknown) {
  if (typeof data !== "string" || data.length > 16384 || !/^0x(?:[a-f0-9]{2})+$/i.test(data)) return;
  try {
    const call = decodeFunctionData({ abi: basketsAbi, data: data as Hex });
    if (call.functionName !== "copy" && call.functionName !== "publish") return;
    const canonical = encodeFunctionData({ abi: basketsAbi, ...call });
    if (canonical !== data.toLowerCase()) return;
    if (call.functionName === "copy") return { data: canonical, action: call.functionName, description: `Copy basket #${call.args[0]}` };
    const [items, title, note, parent] = call.args;
    const positions = items.map(({ token, weightBps, reason, sourcePostId }) => {
      const stock = BSC_CATALOG.stocks.find((stock) => stock.address === token.toLowerCase());
      return `${stock?.ticker ?? token} ${weightBps / 100}% · X post ${sourcePostId} · ${reason}`;
    });
    return { data: canonical, action: call.functionName, description: [title, note, parent ? `Based on basket #${parent}` : "", ...positions].filter(Boolean).join("\n") };
  } catch {
    return;
  }
}

export const walletLoopbackHosts = ["localhost", "127.0.0.1", "[::1]"];
