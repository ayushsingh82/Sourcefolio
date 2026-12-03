# Task split: you and Shikhar

The [phased delivery plan](docs/phases.md) carries forward these roles and updates the sequencing, handoffs and acceptance evidence.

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

## Progress: app side (updated 2026-12-03)

Done and on `main`. "You" in the tables above is Ayush.

| Area | Done | Files |
|---|---|---|
| Wallet and identity | Injected wallet connect on `bsc` (no QR), switch-network button, own Agent ID check via `balanceOf`, badge, gate around publish/copy | `src/lib/agentId.ts`, `ConnectButton`, `AgentIdBadge`, `AgentIdGate` |
| Prices | `/api/prices` from GeckoTerminal (`bsc`), last-good fallback marked stale, `TickerChip` with sample/stale/missing states | `src/lib/prices.ts`, `src/app/api/prices/route.ts`, `TickerChip` |
| Feed | `/api/desk` (X only, accounts you follow or cashtag search), `SourcePicker`, `Feed` with loading/error/empty states. Labelled sample posts until `X_BEARER_TOKEN` is set | `src/lib/social.ts`, `src/app/api/desk/route.ts`, `SourcePicker`, `Feed` |
| Basket building | Whole-percent weights, min 1%, always exactly 100%, max 10 stocks, `toBps()` for the contract | `src/lib/basket.ts`, `BasketRail` |
| Agent | `/api/draft-basket` (`claude-sonnet-5-5`, structured output, allow-list + cited-post + weight checks, one retry, per-IP limit). Rule-based "sample draft" until `ANTHROPIC_API_KEY` is set | `src/lib/draft.ts`, `src/app/api/draft-basket/route.ts`, `DraftButton`, `DraftPanel` |
| Desk | `/desk` puts it together: feed, basket rail, agent draft, gated publish button | `src/components/Desk.tsx` |

### For Shikhar (where your work plugs in)

| Your piece | Where it goes | What the app expects |
|---|---|---|
| bStocks addresses | `src/lib/bstocks.ts`, set `address` on each entry (add or remove entries as needed) | `{ ticker, name, address, decimals }`. Once `address` is set, prices go live with no other change. The draft allow-list reads the same list |
| Price source | `src/lib/prices.ts` | Currently GeckoTerminal by token address. Change it only if bStocks have no DEX pools there |
| Contract address and ABI | `src/lib/chain.ts`, `BASKETS_ADDRESS` (env `NEXT_PUBLIC_BASKETS_ADDRESS`), add the `AgentBaskets` ABI | `publish(address[] tokens, uint16[] weightsBps, string note)`: the app sends `toBps(items)` (sum 10,000) and a note of at most 280 bytes |
| `X_BEARER_TOKEN` | `.env.local` (never commit) | Needs `tweets/search/recent` |

### Still to do (app side)

`PublishButton`, `CopyButton`, `ConfirmModal`, `TxStatus` (need the contract), `/basket/[id]`, `/explore`, `/me` (need `/api/baskets`), `/about`, `BasketBuy` (needs the buy route), Vercel deploy, demo video.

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
