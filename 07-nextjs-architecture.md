# Build plan and architecture (Next.js)

Written 2026-12-02. Submission closes **2026-12-09 08:00 UTC**. This is the build blueprint for the fixed idea in `03-project-plan.md` and `06-decisions-and-features.md`. Nothing is scaffolded yet.

**Idea:** "Your feed is your basket, and your agent builds it." An Agent ID holder's agent drafts a basket of bStocks from X posts, the holder confirms, and the basket is published (or copied) onchain under their Agent ID.

**Target:** Agent Application Innovation Award (needs a live product, 30 real Agent ID wallets, and a strong Agent ID depth story).

## 1. Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js (App Router, TypeScript), same major as `../stock-reels` (16.x, React 19) | Lets us copy files from Stock Reels with little change |
| Wallet / chain | wagmi + viem, chain `bsc` (56), `bscTestnet` (97) for dev | Already used in Stock Reels |
| Data | `@tanstack/react-query` | Already used |
| Contract | Solidity + Foundry, deployed to BSC, verified on BscScan | Small, ownerless |
| Agent LLM | Anthropic API (`claude-sonnet-5-5`) called server-side from `/api/draft-basket` | Structured JSON output with citations |
| Social | X API v2 (bearer token, server-side only) | X only, per decisions |
| Prices | GeckoTerminal (`bsc`) or the Binance Web3 market API, whichever covers bStocks | Verify in phase 0 |
| Hosting | Vercel | Live URL needed for submission |
| Storage | **None** (no DB). Onchain events plus an event indexer in a route handler | Fewer moving parts, no session storage (red line 1) |

## 2. High-level architecture

```
                    Browser (Next.js client)
   ┌───────────────────────────────────────────────────────┐
   │ Desk UI: feed ─ ticker chips ─ basket rail ─ draft    │
   │ Wallet (wagmi): connect, confirm every tx             │
   └───────┬───────────────────────────┬───────────────────┘
           │ fetch                     │ signed txs (user confirms)
           ▼                           ▼
   ┌───────────────────┐       ┌───────────────────────────┐
   │ Next.js API routes│       │ BNB Chain                 │
   │  /api/desk        │       │  AgentID (ERC-721, SBT)   │
   │  /api/draft-basket│       │  AgentBaskets (ours)      │
   │  /api/prices      │       │  bStocks (BEP-20)         │
   │  /api/baskets     │◄──────│  DEX / aggregator router  │
   │  /api/og          │ logs  └───────────────────────────┘
   └───┬─────────┬─────┘
       │         │
       ▼         ▼
     X API    Anthropic API        (keys live only on the server)
```

Principles:
- **The server never holds keys or signs anything.** All assets move only through the user's wallet after an explicit confirm screen.
- **No database.** Baskets live in contract events; the API reads logs and caches them.
- **The agent only proposes.** Its output is data (a draft), never a transaction.

## 3. Smart contract: `AgentBaskets`

No owner, no admin, no upgrade, no pause, no fees, no custody.

```solidity
interface IAgentID { function balanceOf(address) external view returns (uint256); }

contract AgentBaskets {
    IAgentID public constant AGENT_ID = IAgentID(0x60b9262456de011f7d15a54cdd8c48baaa8b022f);

    struct Basket {
        address author;
        uint64  createdAt;
        uint32  copies;
        address[] tokens;
        uint16[]  weightsBps;   // sum must equal 10_000
        string    note;         // short, length-capped
    }

    mapping(uint256 => Basket) private baskets;
    uint256 public nextId;

    event BasketPublished(uint256 indexed id, address indexed author, address[] tokens, uint16[] weightsBps, string note);
    event BasketCopied(uint256 indexed id, address indexed copier, uint256 indexed newId);

    modifier onlyAgentID() { require(AGENT_ID.balanceOf(msg.sender) > 0, "NO_AGENT_ID"); _; }

    function publish(address[] calldata tokens, uint16[] calldata weightsBps, string calldata note) external onlyAgentID returns (uint256 id);
    function copy(uint256 id) external onlyAgentID returns (uint256 newId);   // bumps copies, emits event
    function getBasket(uint256 id) external view returns (Basket memory);
}
```

Rules enforced in code: 1 to 10 tokens, equal array lengths, weights sum to 10,000, no duplicate tokens, `note` max 280 bytes. `copy` makes a new basket owned by the copier (so provenance is "copied from `id`") and increments the original's counter.

The buy is **not** in this contract. The swap is a separate wallet transaction batch, so the contract never touches funds. Optional later: a `recordBuy(id)` event call, only if it adds value.

Tests (Foundry): reverts without Agent ID, weight-sum validation, duplicates, copy counter, events. Fork test against BSC mainnet using the real Agent ID contract.

## 4. Repo layout

```
agent-baskets/                 (new Next.js app, name has no "Binance" or "BNB")
├─ contracts/                  Foundry project
│  ├─ src/AgentBaskets.sol
│  ├─ test/AgentBaskets.t.sol
│  └─ script/Deploy.s.sol
├─ src/
│  ├─ app/
│  │  ├─ page.tsx              landing + risk notice
│  │  ├─ desk/page.tsx         main app (feed + basket + draft)
│  │  ├─ basket/[id]/page.tsx  public basket page (share link)
│  │  ├─ explore/page.tsx      published baskets, copied-by counts
│  │  └─ api/
│  │     ├─ desk/route.ts          X posts -> ticker mentions
│  │     ├─ draft-basket/route.ts  agent drafting
│  │     ├─ prices/route.ts        bStocks prices, 24h
│  │     ├─ baskets/route.ts       list/get baskets from logs
│  │     ├─ quote/route.ts         swap quote (if swappable)
│  │     └─ og/route.tsx           share preview image
│  ├─ components/
│  │  ├─ Desk.tsx, Feed.tsx, BasketRail.tsx
│  │  ├─ DraftPanel.tsx        agent draft + reasons + confirm
│  │  ├─ AgentIdGate.tsx       "Claim your Agent ID" state
│  │  ├─ PublishButton.tsx, CopyButton.tsx, BasketBuy.tsx
│  │  └─ RiskNotice.tsx        shown on every trading view
│  └─ lib/
│     ├─ chain.ts              bsc config, addresses, ABIs
│     ├─ agentId.ts            balanceOf hook/helper
│     ├─ bstocks.ts            token list (verified addresses)
│     ├─ social.ts             X fetch + ticker extraction  (from stock-reels)
│     ├─ basket.ts             allocation weighting          (from stock-reels)
│     ├─ draft.ts              prompt, schema, validation
│     └─ swap.ts               approve+swap batch builder
└─ README.md                   owner permissions: none; risk; how Agent ID is used
```

## 5. Key flows

### 5.1 Connect and gate
1. User connects a wallet (injected or WalletConnect). **No QR/pairing login for Agentic Wallet** (red line 1).
2. Client calls `AgentID.balanceOf(address)`.
3. `> 0`: show their Agent ID state and unlock publish/copy. `= 0`: browsing and drafting still work, publish/copy show `AgentIdGate` ("Claim your Agent ID in the Binance App: Wallet > banner > Agent ID").
4. Show only the user's own Agent ID, never resolve names for other wallets (red line 9).

### 5.2 Feed to draft to publish
1. `/api/desk` fetches X posts from the user's saved sources, extracts `$TICKER`s, maps them to bStocks, and returns mentions with price and 24h move.
2. User scrolls; the basket rail fills with weights (reuse `basket.ts`).
3. User clicks **Draft with my agent**. The client posts the mentions to `/api/draft-basket`.
4. Server prompts the model with the posts and the allowed token list. Output is validated JSON: `{ tokens[], weightsBps[], reasons[{ticker, postUrl, why}], note }`. Server rejects any token not in the allow-list and any weights that don't sum to 10,000. One retry on invalid output, then an error.
5. `DraftPanel` shows the basket, each reason with its source post link, and a risk notice. The user can edit weights.
6. **Confirm** sends `publish(...)` from the user's wallet. The UI shows tokens, weights and the gas estimate first.
7. Event `BasketPublished` is indexed; the share page `/basket/[id]` works.

### 5.3 Copy
`/basket/[id]` or `/explore` shows author as truncated address plus the copied-by count. **Copy** calls `copy(id)` (needs Agent ID) and loads the basket into the user's rail.

### 5.4 Buy (depends on phase 0 result)
- **A: swappable.** One wallet confirmation per swap batch: exact-amount `approve` then swap (aggregator route, network 56). Never unlimited approvals, no bundled extra transfers, show per-token amounts.
- **B: restricted.** Show the basket and deep-link to Binance Convert/Spot for the purchase. Publish/copy still work.
- **C: neither.** Basket of liquid BEP-20 tokens plus a bStocks watch layer, stated plainly in the UI.

## 6. API details

| Route | In | Out | Notes |
|---|---|---|---|
| `GET /api/desk` | `sources[]` (X handles) | posts + ticker mentions + prices | Cache 60s; X token server-side |
| `POST /api/draft-basket` | mentions, budget hint | validated draft | Rate-limit per IP; no wallet data sent to the model |
| `GET /api/prices` | tickers | price, 24h | Falls back to cached value with a staleness flag |
| `GET /api/baskets` | `?id`, `?author`, paging | baskets with copy counts | Reads logs via viem `getLogs`; cache; backfill from deploy block |
| `GET /api/og` | basket id | PNG | For share previews |

Secrets (server env only): `X_BEARER_TOKEN`, `ANTHROPIC_API_KEY`, `BSC_RPC_URL`. Public: `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_BASKETS_ADDRESS`, `NEXT_PUBLIC_WALLETCONNECT_ID`. BscScan key is used only for contract verification (CLI), never in the app.

## 7. Reuse from `../stock-reels`

| Copy as is | Adapt | Rewrite |
|---|---|---|
| `basket.ts`, share/OG route, `Feed`, `Reveal`/styling pieces | `wagmi.ts` (bsc), `social.ts` (X only), `BasketBuy.tsx` (BSC USDC has 18 decimals), `quotes.ts`/`velora.ts` (network 56), `market.ts` (bStocks list) | `chain.ts`, `AgentIdGate`, `PublishButton`, `CopyButton`, `draft.ts`, the contract |

Do **not** import Base-only code (Builder Code attribution, Coinbase token list, Farcaster manifest). Prefer copying into the new app over a shared `chain` config, so nothing can break the Base submission (due Dec 5).

## 8. Agent ID depth (30% of the score)

State this plainly in the submission and the README:
1. **Access control:** the contract reverts without an Agent ID.
2. **Identity:** every basket is authored by an Agent ID holder; copies are attributed to the copier's Agent ID.
3. **Agent flow:** the holder's own agent drafts, the holder confirms.
4. **Reputation:** "copied by N Agent IDs" is the quality signal.
5. Optional if time: expose `draft-basket` as an Agent OS skill or MCP tool.

## 9. Red-line compliance built into the design

| Red line | Design answer |
|---|---|
| No QR/pairing login, no stored sessions | Standard wallet connect only; no DB, no server sessions |
| No bypassing confirmation | Every publish, copy, approval and swap has a visible confirm screen; the agent only returns data |
| No unauthorized transfers / unlimited approvals | Exact-amount approvals, no scheduled or bundled transfers, contract holds no funds |
| Open source, owner permissions disclosed | Verified on BscScan; README states "no owner, no admin, no upgrade, no pause, no fees" |
| No Binance/BNB in names | Neutral project and domain name |
| No credentials collected | Keys server-side only; nothing asked of the user |
| No promised returns | Copy review: ban "passive income", "alpha", "auto-profit" |
| Risk warnings | `RiskNotice` on every page that can trade |
| No name lookup | Truncated addresses for others; own Agent ID only |

## 10. Phases

| Phase | Output | Exit check |
|---|---|---|
| 0. Verify (30 min) | bStocks addresses, swap-ability, restrictions, price source; you claim an Agent ID | Route A, B or C chosen. If bStocks fail badly, reconsider |
| 1. Contract | `AgentBaskets` + tests on testnet, then mainnet + BscScan verify | Verified source; first publish tx from a real Agent ID wallet |
| 2. Scaffold app | Next.js app, wagmi on `bsc`, Agent ID gate, deploy to Vercel | Live URL; connect shows Agent ID state |
| 3. Desk port | Feed, ticker chips, basket rail, prices | Real X posts produce a basket |
| 4. Agent draft | `/api/draft-basket` with validation and citations | Draft publishes onchain after confirm |
| 5. Copy + explore + share | `copy`, `/explore`, `/basket/[id]`, OG image | Copy counter increments |
| 6. Buy flow | Route A/B/C per phase 0 | One real small buy or a working handoff |
| 7. Polish + outreach | Risk notices, README, demo video, 30 real holders | 30 distinct Agent ID wallets in the data |
| 8. Submit | Name, URL, contract address, Agent ID usage text, reward address; X post with `#BinanceWalletHackathon #AgenticWallet` | Before Dec 9, 08:00 UTC |

Order of priority if time runs short: contract live and verified (starts the data window) > Agent ID gate + publish > agent draft > copy > buy flow > polish.

## 11. Open questions and risks

- **bStocks swap-ability** is the main unknown (phase 0).
- **30 Agent ID wallets** cannot be guaranteed. Start outreach on day 1 and never use fake accounts.
- **X API is paid**; confirm the token works before building the feed.
- **Base deadline (Dec 5)** competes for time. Per `06-decisions-and-features.md`, finish Base first, unless the bStocks check fails fast.
- LLM output must never be trusted: validate against the allow-list and weight rules on the server and again in the contract.
- Gas on BSC is cheap, but `publish` with 10 tokens plus a note is the heaviest call; cap sizes to keep it under a few cents.

## 12. Needed from you

- [ ] Claim an Agent ID (Binance App: Wallet > banner > Agent ID).
- [ ] X API bearer token, Anthropic API key.
- [ ] BSC wallet with a little BNB, BscScan API key.
- [ ] A neutral project name (no "Binance" or "BNB").
