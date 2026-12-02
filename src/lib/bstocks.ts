// bStocks allow-list: the only tokens the feed, prices and agent draft may use.
//
// MOCK for now. Shikhar replaces this with verified BscScan addresses and the
// chosen price source. While `address` is null, /api/prices serves clearly
// labelled sample prices so the UI can be built and demoed.

export type BStock = {
  ticker: string; // the cashtag people write, e.g. "NVDA"
  name: string;
  address: `0x${string}` | null; // BEP-20 on BSC (56); null until verified
  decimals: number;
  samplePriceUsd: number; // used only while address is null
};

export const BSTOCKS: BStock[] = [
  { ticker: "NVDA", name: "NVIDIA", address: null, decimals: 18, samplePriceUsd: 182.4 },
  { ticker: "TSLA", name: "Tesla", address: null, decimals: 18, samplePriceUsd: 341.1 },
  { ticker: "AAPL", name: "Apple", address: null, decimals: 18, samplePriceUsd: 236.8 },
  { ticker: "MSFT", name: "Microsoft", address: null, decimals: 18, samplePriceUsd: 512.3 },
  { ticker: "AMZN", name: "Amazon", address: null, decimals: 18, samplePriceUsd: 221.9 },
  { ticker: "GOOGL", name: "Alphabet", address: null, decimals: 18, samplePriceUsd: 204.5 },
  { ticker: "META", name: "Meta Platforms", address: null, decimals: 18, samplePriceUsd: 701.2 },
  { ticker: "COIN", name: "Coinbase", address: null, decimals: 18, samplePriceUsd: 318.6 },
  { ticker: "HOOD", name: "Robinhood", address: null, decimals: 18, samplePriceUsd: 108.7 },
  { ticker: "MSTR", name: "Strategy", address: null, decimals: 18, samplePriceUsd: 389.5 },
];

export const BSTOCK_BY_TICKER = new Map(BSTOCKS.map((s) => [s.ticker, s]));
export const KNOWN_TICKERS = BSTOCKS.map((s) => s.ticker);
