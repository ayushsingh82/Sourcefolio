# Project plan: agentic stock baskets on BNB Chain with Agent ID

Written 2026-12-01. Submission closes **2026-12-09 08:00 UTC**, so about 8 days. Read `01-announcement.md` (rules) and `02-bstocks-research.md` (open questions) first.

## The pitch (one line)

**"Your feed is your basket, and your agent builds it."** An Agent ID (`name.ai`) holder reads Farcaster and X, an agent drafts a basket of bStocks from what people are talking about, and the holder confirms and buys it. Baskets are published onchain under the holder's Agent ID, so anyone with an Agent ID can copy them.

It reuses the Stock Reels idea ("Your feed is your basket") and puts Agent ID at the centre, which is what the 30% "Agent ID Application Depth" score asks for.

## Why this fits the scoring

| Criterion (weight) | How we answer it |
|---|---|
| Agent ID depth (30%) | Agent ID gates publishing and copying baskets (access control) and is the identity on every published basket. Not decoration: the contract reverts without one. |
| Practicality (25%) | A real flow people already do: see a ticker on X or Farcaster, want exposure. Baskets of RWAs are what "everyone is building". |
| Completion (25%) | The Desk UI, basket allocation, social feeds and share links already exist (see "Reuse map"). |
| Innovation (20%) | Agent-drafted, human-confirmed baskets from social feeds, with onchain provenance ("who called it"). |

The **Pioneer Award** (29,000 USDC) is a separate ranking by Agent ID addresses interacting with our contract, plus volume and tx count. Every publish, copy and buy being a contract call is what feeds that metric.

## Design

### Contract: `AgentBaskets` (BNB Chain, verified and open source)

Kept deliberately small and ownerless, so the "disclose owner permissions" red line is trivial: **no owner, no admin, no upgrade, no pause, no fees, no custody of funds.**

- `publish(tokens[], weightsBps[], note)`: requires `AgentID.balanceOf(msg.sender) > 0`. Stores a basket and emits `BasketPublished(id, author, tokens, weights)`.
- `copy(id)`: requires an Agent ID. Emits `BasketCopied(id, copier)`. Counts as a tx for the metric and gives authors a "copied by N agents" number.
- `recordBuy(id, usdAmount)` or the buy itself routes through a router: see the open question on swaps below. The contract never holds user funds.
- Agent ID contract: `0x60b9262456de011f7d15a54cdd8c48baaa8b022f` (ERC-721, non-transferable). Check holders with `balanceOf`.

### Agent flow (the "agentic" part)

1. Agent reads the feed (reuse `/api/desk`) and the user's saved sources.
2. Agent drafts a basket (reuse `allocate()` weighting) and explains why, citing the posts.
3. **The user sees the basket and confirms in their wallet.** Never auto-sign (red line 2). Note that Agentic Wallet has "Secure Auto Sign": our skill and UI must not rely on it for anything that moves assets.
4. On confirm: buy bStocks (route TBD) and call `publish` or `copy`.

Agent OS offers MCP and a Skill Hub, so the drafting step can be exposed as a skill other agents call, which is extra "depth". Only do this if the core is done.

### Buying bStocks: the biggest unknown

bStocks may have **transfer restrictions**. Three possible outcomes, in order of preference:

1. A normal DEX or aggregator swap works on BNB Chain. Then we reuse the Velora-style approve + swap batch (network 56).
2. Swaps only work for eligible or whitelisted wallets. Then the app shows the basket and deep-links to Binance Convert or Spot for the actual purchase. Weaker, but still valid for Agent ID access control and publishing.
3. Neither works well. Then fall back to baskets of liquid BEP-20 tokens plus a bStocks watch layer, and say so honestly.

**Do this check first (30 minutes, before any other work).** It decides the whole build.

## Reuse map (from `stock-reels`)

| Piece | Status | Change needed |
|---|---|---|
| Desk UI (feed, chips, basket rail, copy basket) | done | Swap Base for BNB Chain (`bsc`) in wagmi; new token list |
| Basket allocation (`basket.ts`) | done | none |
| Farcaster and X sources (`social.ts`) | done, untested with real keys | needs `NEYNAR_API_KEY` and `X_BEARER_TOKEN` |
| Share links and preview image | done | point at bStock tickers |
| Basket buy (`BasketBuy.tsx`) | done for Base | chain, USDC address (BSC USDC has 18 decimals), router |
| Token list and prices | Coinbase API and GeckoTerminal | replace with bStocks list; GeckoTerminal supports `bsc` |
| Builder Code attribution | Base only | drop on BNB |

Suggested structure: either a `chain` config in the same repo, or a copy in a new app folder. A config is cleaner and keeps one codebase for both hackathons, but only if it does not risk the Base submission, which is due **Dec 5**.

## Red-line checklist (any miss disqualifies)

- [ ] No QR or pairing-code login on our site, and no stored login sessions.
- [ ] No prompts that skip confirmation. Every buy, approval and publish shows a confirm step the user sees.
- [ ] Exact-amount approvals only (no unlimited approvals). No scheduled or automatic transfers, no bundled extra transfers.
- [ ] Contract source verified on BscScan, open source, owner permissions documented (we have none).
- [ ] Names: nothing with "Binance" or "BNB" in the project, token or domain name. (Do **not** call it "BNB Reels".)
- [ ] No collection of seed phrases, keys, API secrets or pairing codes.
- [ ] No promised returns. Avoid "passive income", "auto-profit", "alpha".
- [ ] Risk warning visible on every trading page.
- [ ] Agent ID is used to gate and identify, **not** to look up other people's wallets by name. So: no "search by name.ai", and no leaderboard that resolves names to addresses on request. Show a user only their own Agent ID.

## Eligibility traps

- **Innovation Award needs a live product and at least 30 distinct Agent ID addresses interacting** during the submission window. That means finding 30 real holders by Dec 9. Agent ID can only be claimed in the Binance App by the person themselves, so we cannot create holders. Plan for outreach (X, Telegram, the hackathon community) from day 1.
- **Existing projects only count data from the submission period.** Our Base deploy doesn't count, so the BNB contract must be live early.
- Pioneer ranking counts only the submitted contract addresses, and interacting wallets must hold an Agent ID.
- Do not farm interactions with fake accounts. Abnormal volume or mass registration is a disqualification.
- **We have no Agent ID yet.** You must claim one in the Binance App (Wallet > banner > Agent ID) to test the gate. This is a step only you can do.

## Timeline (today is Dec 1)

| Day | Work |
|---|---|
| Dec 1 | Verify bStocks: addresses, swap-ability, transfer restrictions (see research doc). Claim your Agent ID. Decide the route. |
| Dec 2 | Write and test `AgentBaskets` on BSC testnet. Deploy to mainnet and verify on BscScan by end of day so the data window is running. |
| Dec 3-4 | Port the Desk: BNB Chain config, bStocks list, buy flow, Agent ID gate in the UI (show "Claim your Agent ID" when none). |
| Dec 5 | **Stock Reels (Base) submission deadline.** Finish and submit that one first. Do not let this slip. |
| Dec 6-7 | Agent drafting step, then real-user outreach to reach 30 Agent ID wallets. |
| Dec 8 | Demo video, risk warnings, README, X post with `#BinanceWalletHackathon #AgenticWallet`. |
| Dec 9 (before 08:00 UTC) | Submit: name, website, contract addresses, Agent ID usage description, reward address. |

## Decisions I need from you

1. Do you want to chase this at all given the Base deadline on Dec 5? My view: yes, but only after Base is submitted, and only if step 1 (bStocks swappable) passes.
2. Can you claim an Agent ID in the Binance App today? Everything else depends on it.
3. Do you have a Neynar key, an X token, a BSC wallet with a little BNB for gas, and a BscScan API key (needed to verify the contract)?

## Not in scope

Leverage, shorting, perps, auto-trading without confirmation, any "returns" claims, name lookup tools, and witness encryption (see the earlier discussion: research only).
