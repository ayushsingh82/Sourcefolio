# Task split: you and Shikhar

Who builds what. Architecture is in `07-nextjs-architecture.md`; rules are in `01-announcement.md`.

**Shikhar:** Agent ID and BNB Chain (identity, bStocks, contract, deploy, buy route).
**You:** app, UI, feed and agent (everything the user sees, plus the drafting step).

Shikhar starts first. Your publish, copy and gate screens depend on his contract and `chain.ts`. Until they land, build the feed, basket rail, agent draft and landing page against a mock `chain.ts`.

## Work split

| Area | Shikhar (Agent ID and BNB) | You (app, UI, agent) |
|---|---|---|
| Account setup | Make sure the Binance account is verified (KYC, as Binance requires), set up the Agentic Wallet, and register the agent. Also check whether bStocks eligibility needs extra verification or has region limits. Only the account holder can do this. | Nothing. Use the wallet Shikhar sets up for testing. |
| Identity | Claim an Agent ID in the Binance App (Wallet > banner > Agent ID) and confirm `balanceOf` is above 0 | Wallet connect on `bsc` (no QR login), `AgentIdBadge` (your own ID only), `AgentIdGate` |
| bStocks | Verify addresses, swap-ability, restrictions and price source, then pick buy route A, B or C | `/api/prices`, `TickerChip` with price and 24h move, stale-price state |
| Contract | `AgentBaskets.sol` (gate, `publish`, `copy`, events, no owner) with Foundry and fork tests | Nothing. You only call it from the UI. |
| Registry and contract setup | Register the project's contract addresses for the hackathon (so interactions are counted), and list them in the submission | Show the registered contract address in the landing page and `/about` |
| Deploy | Deploy to BSC testnet then mainnet and verify on BscScan | Deploy the app to Vercel and set env vars |
| Chain code | `lib/chain.ts` (addresses, ABIs), `agentId.ts` helper, event indexing for `/api/baskets` | Use those in the UI. Mock them until they land. |
| Buy flow | Approve plus swap batch with exact amounts, or the Convert/Spot handoff, plus `/api/quote` | `BasketBuy` UI, `EligibilityCheck`, `ConfirmModal` for buys |
| Feed | Get an X API bearer token (developer.x.com, a plan that allows `tweets/search/recent`), check it works, and share it privately (never commit it or paste it in chat) | `/api/desk`, `Feed`, `SourcePicker`, `social.ts` (X only) |
| Basket building | Nothing | `BasketRail` (weights, sliders, always 100%), `basket.ts` |
| Agent | Nothing | `/api/draft-basket` (prompt, schema, allow-list and weight validation, citations), `DraftButton`, `DraftPanel` |
| Basket actions | Nothing. The contract handles them. | `PublishButton`, `CopyButton`, `ConfirmModal`, `TxStatus` |
| Pages | Nothing | `/` landing, `/desk`, `/explore`, `/basket/[id]`, `/me`, `/about` |
| Shared UI | Nothing | `Providers`, `Nav`, `BasketCard`, `ShareButtons`, `/api/og`, `EmptyState`, `ErrorState`, `Skeleton` |
| Compliance | README owner-permissions text and the Agent ID usage text for the submission | `RiskNotice` on every trading view, wording check, no `name.ai` lookup of other people |
| Shared | Outreach for 30 real Agent ID holders, the X post with `#BinanceWalletHackathon #AgenticWallet`, and the final submission | Outreach for 30 real Agent ID holders, the demo video, and the final submission |

## Hand-offs (who waits on whom)

| You need | From | For |
|---|---|---|
| `lib/chain.ts`, ABIs, `agentId.ts` | Shikhar | `AgentIdGate`, `PublishButton`, `CopyButton`, `/explore` |
| Indexed baskets (`/api/baskets`) | Shikhar | `/explore`, `/basket/[id]`, `/me` |
| Buy route decision (A, B or C) | Shikhar | `BasketBuy`, `ConfirmModal` for buys |
| bStocks address list and price source | Shikhar | `/api/prices`, `TickerChip`, the draft allow-list |
| Deployed contract address | Shikhar | Landing page, `/about`, submission |
| X API bearer token (`X_BEARER_TOKEN`) | Shikhar | Real posts in `/api/desk` and `Feed` (until then the feed shows labelled sample posts) |
| Live app URL | You | Submission, outreach, X post |

## UI inventory (yours)

**Pages:** `/` landing, `/desk` main app, `/explore` published baskets, `/basket/[id]` single basket, `/me` your Agent ID and baskets, `/about` Agent ID usage and owner-permissions statement.

**Components:** `Providers`, `Nav`, `ConnectButton`, `AgentIdBadge`, `AgentIdGate`, `Feed`, `SourcePicker`, `TickerChip`, `BasketRail`, `DraftButton`, `DraftPanel`, `ConfirmModal`, `PublishButton`, `CopyButton`, `BasketCard`, `BasketBuy`, `TxStatus`, `ShareButtons`, `RiskNotice`, `EligibilityCheck`, `EmptyState`, `ErrorState`, `Skeleton`.

**States:** wallet not connected, wrong network, connected without Agent ID, connected with Agent ID, agent drafting, draft or API error, tx rejected, stale or missing price, buy not possible (handoff).

**Demo minimum:** `/desk`, `/basket/[id]`, `AgentIdGate`, `DraftPanel`, `ConfirmModal`, `PublishButton`, `CopyButton`, `RiskNotice`. Build `/explore`, `/me` and polish after.

## Rules for both

- Every action that moves assets or writes onchain goes through a confirm screen. The agent never signs.
- Other people's wallets show as truncated addresses, never `name.ai`. No search by name.
- No "Binance" or "BNB" in the project name, logo or domain.
- No "passive income", "alpha" or "auto-profit" wording, and no promised returns.
- No QR or pairing-code login, no stored sessions, no collected keys or seed phrases.
- Exact-amount approvals only. No bundled extra transfers.
- Outreach uses real Agent ID holders only. No fake accounts.
