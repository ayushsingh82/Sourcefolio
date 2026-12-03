import catalog from "@/lib/bscCatalog.json";
import type { Address } from "viem";

export type BStock = { ticker: string; name: string; address: Address; decimals: number };
export const BSTOCKS = catalog.stocks as BStock[];
export const BSTOCK_BY_TICKER = new Map(BSTOCKS.map((stock) => [stock.ticker, stock]));
export const BSTOCK_BY_ADDRESS = new Map(BSTOCKS.map((stock) => [stock.address.toLowerCase(), stock]));
export const KNOWN_TICKERS = BSTOCKS.map((stock) => stock.ticker);
