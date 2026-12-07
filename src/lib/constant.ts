export const PROJECT_AGENT_WALLET = {
  name: "cogenta.ai",
  address: "0x07281b54F39Eb3f13fDD3bad00cA78e21ebDCd62",
} as const;

export const BSC_EXPLORER_ORIGIN = "https://bscscan.com";

export const BSC_CATALOG = {
  agentId: "0x60b9262456de011f7d15a54cdd8c48baaa8b022f",
  stocks: [
    { ticker: "NVDA", name: "NVIDIA", address: "0x02fca66c1d1afb4e2a7884261eb00f63598a7436", decimals: 18 },
    { ticker: "TSLA", name: "Tesla", address: "0x5b1910eaad6450e50f816082aa078c41f10c292f", decimals: 18 },
    { ticker: "AAPL", name: "Apple", address: "0x431a3bee82e2ca41e49895cbece5bb0f76a89b7a", decimals: 18 },
    { ticker: "AMZN", name: "Amazon", address: "0x1a4b499833a79a09ad7cf1d42d7dacf71e92eb00", decimals: 18 },
  ],
} as const;

export const BSC_TESTNET_REHEARSAL_ASSETS = [
  "0x0000000000000000000000000000000000001001",
  "0x0000000000000000000000000000000000001002",
  "0x0000000000000000000000000000000000001003",
  "0x0000000000000000000000000000000000001004",
] as const;
