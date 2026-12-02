# Aligning the Base hackathon with the BNB one

Written 2026-12-01. Base "Stocks Maxxing" closes **Dec 5 (UTC)**; the BNB Agent ID Hackathon closes **Dec 9, 08:00 UTC**. Source for Base details: `../stocks-maxxing.md` and `../final-ideas.md`.

Goal: one codebase and one story that can be submitted to both, without risking the earlier deadline.

## What each hackathon rewards

| | Base Stocks Maxxing | BNB Agent ID Hackathon |
|---|---|---|
| Closes | Dec 5 | Dec 9 |
| Needs | Public X post with demo video tagging @buildonbase, plus the submission form | Verified open-source contracts on BNB Chain, Agent ID in the product, 30 Agent ID wallets for the Innovation Award |
| Tracks | Meme and Community; **Agentic Stock Finance**; Programmable Stock Markets (one submission per track, one win per project) | Pioneer (on-chain activity) and Innovation (judged) |
| Our fit | Meme and Community (Stock Reels), plus a second entry in Agentic | Agentic basket builder gated by Agent ID |

## Interactions we can add on Base that mirror the BNB design

1. **A second Base submission in the Agentic Stock Finance track.** Rules allow one submission per track. We already target Meme and Community with Stock Reels / the Desk. The "agent drafts your basket from your feed, you confirm" angle is a different framing in a different track, from the same code. It must be described honestly as an extension, with what is new built between Nov 5 and Dec 5.
2. **The same `AgentBaskets` contract on Base.** On BNB, `publish` and `copy` require an Agent ID. On Base, the equivalent identity is an agent identity (the Base partner list mentions ERC-8004 agents, e.g. Panda Financial) or a Basename. Options: leave it open on Base, or gate on an ERC-8004 registry. **Verify the ERC-8004 registry address on Base before using it**; I have not checked it.
3. **One Desk, two chains.** A chain config (Base: Coinbase tokenized stocks and USDC; BNB: bStocks and BSC USDC) behind the same UI, basket allocation, social feeds and share links.
4. **Attribution on both.** Base: Builder Code suffix on every swap (already done). BNB: no Builder Code; the metric is Agent ID wallets interacting with the contract.
5. **Agent-friendly surface.** Several Base builders ship MCP servers or x402 endpoints (BunnBase, Panda Financial). A small `POST /api/draft-basket` that returns a basket plus reasons from feed posts is cheap, can later be wrapped as an MCP tool or a BNB Agent OS skill, and is the one piece that serves both agentic tracks.
6. **Bankr is a partner on all three Base tracks.** Ask in the Bankr partner chat what integration they would count (the other builders are asking the same). Treat it as unconfirmed until answered.

## Competitor check (be honest in the pitch)

**MAXXAGENT** (maxxagent.xyz) is already close to our agentic angle: baskets of Coinbase tokenized stocks, a rule-based agent that proposes them from Chainlink NAV and DEX prices, one-click non-custodial buy, an onchain index registry, a Farcaster mini app, open source.

What we have that they don't list: **social feeds as the input** (Farcaster and X, with `$TICKER` chips), **Copy basket** from any account's last 7 days, **shareable basket links** as mini apps, and the "Your feed is your basket" scroll-to-fill behavior. Lead with those; do not claim to be the first basket product.

## What I would do before Dec 5 (4 days)

| Day | Work |
|---|---|
| Dec 1-2 | Real-data test (needs `NEYNAR_API_KEY`), real $1 basket buy on Base, deploy to Vercel, set `NEXT_PUBLIC_APP_URL` |
| Dec 3 | Sign the manifest, record the demo, X post tagging @buildonbase |
| Dec 4 | Submit Meme and Community. Submit the Agentic entry only if the draft-basket step is real and shown in the demo |
| Dec 5 | Slack day. Nothing new. |
| Dec 6-9 | BNB port (see `03-project-plan.md`) |

Do **not** start the BNB contract or port work until the Base demo is recorded, unless the bStocks check in `02-bstocks-research.md` fails fast (then BNB is off the table and the time stays on Base).

## Risks of doing both

- Splitting time can leave both half-done. The Base submission is worth finishing first because most of it already exists.
- Judges on each side may see the other submission. Describe each one accurately; the shared codebase is fine, but don't present the same demo as two different products.
- Compliance differs: Coinbase tokens are for eligible non-US users; bStocks have their own eligibility and transfer restrictions. Keep risk warnings on every trading page for both.
