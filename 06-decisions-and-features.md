# Decisions, features and conditions check (saved 2026-12-01)

This is the running record of what we decided for the BNB Agent ID Hackathon. Rules are in `01-announcement.md`; the technical plan is in `03-project-plan.md`.

## Decisions so far

1. **Award to target: Agent Application Innovation Award** (judged, 29,000 USDC). BNB has no tracks, only two awards, and a project can win only one. The 30 Agent ID wallets that award requires also count toward the Pioneer ranking.
2. **Social source: X only.** Farcaster is not needed for BNB (the hackathon doesn't ask for it). The X feed already exists in the Stock Reels Desk. It needs an **X API token (paid)**.
3. **Base first.** Stock Reels on Base is due **Dec 5**; BNB is due **Dec 9, 08:00 UTC**. Don't start BNB work until the Base demo is recorded, unless the bStocks check fails fast (then BNB is dropped).

## One-line idea

"Your feed is your basket, and your agent builds it": an Agent ID holder's agent drafts a basket of tokenized stocks from X posts, the holder confirms and buys, and the basket is published onchain under their Agent ID so other holders can copy it.

## Feature list

**Reused from Stock Reels (already built, needs a BNB Chain config)**
- X feed with a `$TICKER` chip on each post, showing live price and 24h move.
- Basket fills as you scroll, weighted by how often each stock comes up.
- Copy basket: rebuild yours from the stocks one account posted about in the last 7 days.
- One-confirmation basket buy: approvals and swaps in one batch, exact amounts only.
- Shareable basket links that open as a mini app, with a preview image.
- Risk warnings and an eligibility checkbox on every buy.

**New for BNB**
- **Agent ID gate:** publish or copy requires an Agent ID, checked with `balanceOf` on `0x60b9262456de011f7d15a54cdd8c48baaa8b022f`. The contract reverts without one.
- **Publish basket onchain** under the holder's Agent ID, with a note.
- **Copy basket onchain** (a contract call, so it counts as an Agent ID interaction).
- **Copied-by counter** on each basket.
- **Agent drafts the basket:** `/api/draft-basket` picks stocks from the feed and gives reasons that cite the posts.
- **Human confirms every action.** The agent never signs for the user.
- **"Claim your Agent ID" prompt** for wallets without one.
- **bStocks token list and prices** for BNB Chain (only if the swap check passes).
- **Ownerless contract:** no admin, no fees, no pause, no custody. Verified and open source on BscScan.

**Optional, only if the core is done**
- Sealed baskets via commit-reveal (see `05-witness-encryption-praxis.md`).
- The draft step exposed as an Agent OS skill or MCP tool.

**Deliberately left out (rule risks)**
- No search by `name.ai` and no name-to-wallet lookup.
- No auto-signing, no unlimited approvals, no scheduled transfers.
- No "passive income" or returns wording.
- No "Binance" or "BNB" in the project, token or domain name.

## Conditions check

| Condition | Status |
|---|---|
| Contract on BNB Chain, verified and open source | Planned, **not written yet** |
| Agent ID actively used | Planned: contract rejects wallets without one |
| No QR or pairing-code login, no stored sessions | Met by design |
| No skipping confirmation | Met: user confirms every buy, approval and publish |
| No unauthorized transfers or unlimited approvals | Met: exact approvals, contract never holds funds |
| Owner permissions disclosed | Met: no owner or admin |
| No Binance or BNB in names | Met if we pick a neutral name |
| No credential collection, no promised returns | Met by design |
| Risk warning on trading pages | Already built |
| Not a wallet-by-name lookup tool | Met only if we don't resolve `name.ai` for other people |
| Live, with at least 30 Agent ID wallets (Innovation) | **Not guaranteed: needs real outreach** |
| Only submission-window data counts | Contract must be live early |

## Three things not yet proven

1. **30 Agent ID wallets.** The idea can't guarantee them. We must recruit real holders. Fake accounts or mass registration disqualify us. Agent ID can only be claimed by the person in the Binance App.
2. **bStocks buyable onchain.** Transfer restrictions may block normal DEX swaps. If so, the app can only publish and copy baskets, and hands the buy off to Binance (Convert or Spot).
3. **Contract live and verified.** Aim for mainnet plus BscScan verification by about Dec 2 so activity counts.

## Two things to tighten

- **Name display:** don't show or search `name.ai` for other people's baskets. Show a truncated address, and show a user only their own Agent ID. This keeps us clear of the "no looking up wallets by name" rule.
- **Agent ID depth (30% of the score):** a gate alone may score modestly. Make Agent ID the author identity on every published basket, have the user's own agent draft the basket, and state clearly in the submission how Agent ID drives the product.

## Base vs BNB at a glance

| Base: Stocks Maxxing (closes Dec 5) | BNB: Agent ID Hackathon (closes Dec 9, 08:00 UTC) |
|---|---|
| **Entries:** two from one codebase: Stock Reels in Meme and Community, the agent-drafted basket in Agentic Stock Finance (described as an extension). | **Entries:** one project only, the agentic basket builder with Agent ID built in. |
| **Identity:** nearest equivalent is the ERC-8004 agent identity (registry address on Base not verified). | **Identity:** the basket contract is gated by Agent ID. |
| **Shared code:** one Desk UI behind a chain setting, plus one `/api/draft-basket`. | **Shared code:** same Desk and endpoint, with a BNB Chain setting. |
| **Partner:** Bankr is on all three tracks; ask what integration they'd count. | **Partner:** none; Agent OS, MCP and Agentic Wallet skills are optional extras. |
| **Competitor:** MAXXAGENT (baskets, agent, one-click buy, index registry, Farcaster mini app). We lead with social feeds as input, Copy basket and shareable links. | **Wins on:** Pioneer counts Agent ID wallets using the contract; Innovation needs 30 wallets and a live product. |
| **Risk:** real Neynar key, a real $1 basket buy, demo video, X post tagging @buildonbase still missing. | **Risk:** bStocks may not be swappable; you must claim your own Agent ID. |

## Open to-do (you)

- [ ] Claim an Agent ID in the Binance App (Wallet > homepage banner > Agent ID).
- [ ] Provide: X API token, a BSC wallet with a little BNB for gas, a BscScan API key.
- [ ] Finish and submit the Base entry first (Neynar key, real $1 buy, demo, X post).

## Open to-do (build, in order)

1. Check bStocks: contract addresses, swap-ability, transfer restrictions.
2. Write and test the basket contract on BSC testnet, then deploy and verify on mainnet.
3. Add a BNB Chain config to the Desk; X feed only.
4. Agent drafting step; Agent ID gate in the UI.
5. Outreach for 30 real Agent ID wallets; demo video; X post with `#BinanceWalletHackathon #AgenticWallet`; submit before Dec 9, 08:00 UTC.
