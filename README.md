# Agent Baskets

**Your feed is your basket, and your agent builds it.**

Built for the Binance Wallet x BNB Chain **Agent ID Hackathon** (60,000 USDC). Submission closes **2026-12-09 08:00 UTC**.

## What we are building

A Next.js app on BNB Chain where an **Agent ID** holder:

1. Follows X accounts and sees `$TICKER` chips with live prices on each post.
2. Lets their agent draft a basket of tokenized stocks (bStocks) from those posts, with a reason and a source link for every pick.
3. Reviews the basket and **confirms it in their own wallet**. The agent never signs.
4. **Publishes** the basket onchain under their Agent ID, so other Agent ID holders can **copy** it.
5. Buys the basket, with exact-amount approvals only.

## How Agent ID is used

- **Access control:** the `AgentBaskets` contract reverts unless the caller holds an Agent ID (`balanceOf` on `0x60b9262456de011f7d15a54cdd8c48baaa8b022f`).
- **Identity:** every published basket is authored by an Agent ID holder, and every copy is attributed to the copier's Agent ID.
- **Agent flow:** the holder's own agent drafts, and the holder confirms.
- **Signal:** "copied by N Agent IDs" shows which baskets people trust.

## Contract: no owner permissions

`AgentBaskets` has no owner, no admin, no upgrade, no pause, no fees and no custody of funds. It stores baskets and emits events. Source is verified and open on BscScan (address added after deploy).

## Stack

Next.js (App Router, TypeScript, Tailwind), wagmi and viem on BNB Smart Chain, Foundry for the contract, Anthropic API for drafting, X API for the feed. No database; baskets live in contract events.

## Safety

- No QR or pairing-code login, no stored sessions, no collected keys.
- Every publish, copy, approval and buy shows a confirm screen.
- No unlimited approvals and no bundled extra transfers.
- Risk warning on every page that can trade.
- Not financial advice. Tokenized stocks can lose value, and availability depends on your region.

## Docs

| File | What's in it |
|---|---|
| `01-announcement.md` | The official announcement: dates, rewards, judging, safety red lines, developer links |
| `02-bstocks-research.md` | Binance's tokenized stocks (bStocks) on BNB Chain, what's known and what is still unverified |
| `03-project-plan.md` | The idea, design, reuse map, red-line checklist, timeline |
| `06-decisions-and-features.md` | Decisions, feature list, conditions check, to-dos |
| `07-nextjs-architecture.md` | Build blueprint: stack, contract, repo layout, flows, API, phases |
| `08-task-split.md` | Who builds what: Shikhar (Agent ID and BNB) vs the app, UI and agent work |

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Status

App side: wallet connect and Agent ID gate, X feed, bStocks prices, basket rail and agent drafting are built (see the Progress section in `08-task-split.md`). Not built yet: the `AgentBaskets` contract, publish/copy, explore and basket pages, and the buy flow. bStocks addresses are placeholders until verified.

Env (`.env.local`, never committed): `X_BEARER_TOKEN`, `ANTHROPIC_API_KEY`, `NEXT_PUBLIC_BASKETS_ADDRESS`. Without the first two the app shows clearly labelled sample posts and sample drafts.
