# Agent Baskets

Agent Baskets is a research desk for turning X posts into an editable bStocks allocation. The proposed release lets Agent ID holders publish a basket with its sources and lets other holders copy it into their own Desk. Published basket pages are intended to be readable without a wallet.

This project targets the Binance Wallet and BNB Chain Agent ID Hackathon. The submission deadline is **December 9, 2026 at 1:30 p.m. IST (08:00 UTC)**. [Official rules](https://www.binance.com/en/support/announcement/detail/95f5dbe0ea674a48a739b59e046648bf)

## Current status

The Next.js prototype has a landing page, Desk, sample feed and drafts, editable weights, an injected wallet connector, an Agent ID balance check and a publish confirmation UI. A production build and the sample flow passed at commit `b0d088c`. Live X and Claude configuration, a supported signing path from a real holder's eligible address, the project contract, public basket pages and copying are release milestones. The buy flow is a later milestone.

The proposed registry checks the publisher and copier against the official Agent ID contract, stores research allocations and records attributed copies. The proposed contract design has no owner, admin, upgrade, pause or custody functions. The mainnet deployment and its BscScan link will be recorded after independent verification. [Technical design](docs/architecture.md) · [Release evidence](docs/phases.md#submission-evidence)

## Project documentation

Start with the [development roadmap](docs/phases.md) and [feature plan](docs/features.md). The [implementation plan](docs/implementation-plan.md) sequences the work and ownership, and the [launch checklist](docs/launch-checklist.md) covers the hackathon pilot and submission. The [docs index](docs/README.md) links the product spec, technical design, provider checks and review.

## Run locally

Run `pnpm install --frozen-lockfile` then `pnpm dev` from the repository root. Open `http://localhost:3000`.

The Foundry project lives in [`contracts/`](contracts/README.md). From the repository root, `forge build --root contracts` compiles the Solidity sources. [Repository layout](docs/rearchitecture.md)

`X_BEARER_TOKEN` and `ANTHROPIC_API_KEY` are server-side environment variables. Without them the current prototype uses labelled sample input and rule-based drafts. `NEXT_PUBLIC_BASKETS_ADDRESS` is the public project contract configuration used by the publish UI. Keep credentials in `.env.local` or the deployment environment. Tokenized securities involve risk and access depends on eligibility. [Integration details](docs/integrations-and-release.md)
