import { BaseError, UserRejectedRequestError } from "viem";

/** Short, human message for a failed wallet or contract call. */
export function txErrorMessage(error: unknown): string {
  if (error instanceof BaseError) {
    if (error.walk((e) => e instanceof UserRejectedRequestError)) return "You cancelled the transaction in your wallet.";
    if (/AgentIdRequired/.test(error.message)) return "This wallet doesn't hold an Agent ID.";
    return error.shortMessage || "The transaction failed.";
  }
  return error instanceof Error ? error.message : "The transaction failed.";
}
