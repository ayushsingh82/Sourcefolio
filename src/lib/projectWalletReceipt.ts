import { decodeFunctionData, isAddressEqual, parseEventLogs, type Hex, type Transaction, type TransactionReceipt } from "viem";
import { basketsAbi } from "@/lib/agentBasketsAbi";
import { BSC_MAINNET_BASKETS_ADDRESS, PROJECT_AGENT_WALLET } from "@/lib/constant";

export function projectWalletBasketId(data: Hex, transaction: Transaction, receipt: TransactionReceipt): bigint | undefined {
  const target = BSC_MAINNET_BASKETS_ADDRESS;
  const account = PROJECT_AGENT_WALLET.address;
  if (receipt.status !== "success" || receipt.transactionHash !== transaction.hash || receipt.blockHash !== transaction.blockHash
    || !transaction.to || !isAddressEqual(transaction.to, target) || !isAddressEqual(transaction.from, account)
    || transaction.value !== 0n || transaction.input.toLowerCase() !== data.toLowerCase()) return;

  const action = decodeFunctionData({ abi: basketsAbi, data });
  if (action.functionName === "publish") {
    return parseEventLogs({ abi: basketsAbi, eventName: "BasketPublished", logs: receipt.logs })
      .find((event) => isAddressEqual(event.address, target) && isAddressEqual(event.args.author, account)
        && event.args.parentId === action.args[3])?.args.id;
  }
  if (action.functionName === "copy") {
    return parseEventLogs({ abi: basketsAbi, eventName: "BasketCopied", logs: receipt.logs })
      .find((event) => isAddressEqual(event.address, target) && isAddressEqual(event.args.holder, account)
        && event.args.id === action.args[0])?.args.id;
  }
}
