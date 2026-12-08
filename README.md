<p align="center">
  <img src="src/app/icon.svg" alt="Sourcefolio logo" width="96" height="96">
</p>

<h1 align="center">Sourcefolio</h1>

<p align="center"><em>Stock baskets with receipts.</em></p>

<p align="center">
  <strong>Turn market discussion on X into sourced, on-chain bStocks allocations<br>that Agent ID holders can publish, share and copy.</strong>
</p>

<p align="center">
  <a href="https://sourcefolio-bnb.vercel.app/"><strong>Live app</strong></a> ·
  <a href="https://bscscan.com/address/0xF0724E914A27F3D5dFEf71476F097Cb10fe4CB41#code"><strong>Contract on BscScan</strong></a>
</p>

<p align="center">BSC mainnet: <code>0xF0724E914A27F3D5dFEf71476F097Cb10fe4CB41</code></p>

<p align="center">
  <a href="#features">Features</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="docs/launch-checklist.md">Launch checklist</a>
</p>

Sourcefolio is a research desk on BNB Chain. A researcher reads a live X feed, has an AI agent draft a basket of tokenized stocks (bStocks) from the posts they pick, adjusts the weights, and publishes the allocation on-chain with the source for every position. Anyone can open a public basket link and see the exact weights, reasons, author and attribution. Other Agent ID holders can record an attributed copy and build their own version from it.

Built for the **Binance Wallet × BNB Chain Agent ID Hackathon**. [Official rules](https://www.binance.com/en/support/announcement/detail/95f5dbe0ea674a48a739b59e046648bf)

> **Status:** The contract is live and verified on BSC mainnet, and the app is hosted at [sourcefolio-bnb.vercel.app](https://sourcefolio-bnb.vercel.app/). A publish and copy by real Agent ID holders on mainnet is still to be recorded. See the [launch checklist](docs/launch-checklist.md).

---

## Table of contents

- [Features](#features)
- [How it works](#how-it-works)
- [Tech stack](#tech-stack)
- [Smart contract](#smart-contract)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Scripts and checks](#scripts-and-checks)
- [Project structure](#project-structure)
- [Deployment](#deployment)
- [Safety and compliance](#safety-and-compliance)
- [Documentation](#documentation)
- [Team](#team)

## Features

| Feature | Description |
|---|---|
| **Research Desk** (`/app`) | A live X feed from accounts you follow or a cashtag search, next to the basket you're building. |
| **AI drafting** | Claude drafts an allocation from the posts you select. The output is checked for supported tokens only, a real cited post for each position, and weights that total 100%. |
| **Basket editor** | Whole-percent weights that always total exactly 100%, up to 4 positions, with live indicative prices. Your draft is saved in the browser across reloads. |
| **Agent ID gate** | Publishing and copying require the connected wallet to hold an Agent ID. The contract checks this on-chain, and the UI checks it before you sign. |
| **On-chain publication** | Each basket is stored on BSC with its positions, X post IDs, reasons, title, note and an optional parent basket. |
| **Public basket page** (`/basket/[contract]/[id]`) | Readable without connecting a wallet: exact weights, sources, author, parent and the BscScan receipt. |
| **Attributed copy** | Holders record one copy per basket. Copies can be reopened and published as attributed adaptations. |
| **Explore** (`/explore`) | Browse recently published baskets. |

## How it works

```mermaid
flowchart LR
    User[Holder] --> Desk[Next.js Desk]
    Desk -->|Selected posts| API[Server routes]
    API --> X[X API]
    API --> Claude[Claude API]
    API --> GT[GeckoTerminal prices]
    Desk -->|Reviewed transaction| Wallet[Holder's wallet]
    Wallet -->|publish / copy| Contract[AgentBaskets on BSC]
    Contract -->|balanceOf| AgentID[Agent ID registry]
    Reader[Any reader] --> Page[Public basket page] --> Contract
```

1. **Research.** Pick X accounts or a cashtag. The Desk shows recent posts.
2. **Draft.** Select posts and ask the agent for a basket. Every position cites one of the posts you selected.
3. **Edit.** Adjust the positions and weights. The sources stay attached to their positions.
4. **Publish.** Review the exact transaction in the confirm screen and sign it with your own wallet. The agent never signs.
5. **Share and copy.** Share the public link. Other holders can copy the basket and publish their own adaptation, which links back to the original.

## Tech stack

| Layer | Technology |
|---|---|
| App | [Next.js 16](https://nextjs.org) (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Wallet and chain | [wagmi](https://wagmi.sh) 3, [viem](https://viem.sh) 2, TanStack Query, BNB Smart Chain (chain ID 56) |
| Contracts | Solidity 0.8.24, [Foundry](https://book.getfoundry.sh) |
| AI | Anthropic Claude (`claude-sonnet-5-5`) with structured output, validated with Zod |
| Data | X API v2 (`tweets/search/recent`), GeckoTerminal for indicative prices |
| CI | GitHub Actions: contract formatting, ABI drift, contract tests, lint and a production build |

## Smart contract

[`contracts/src/AgentBaskets.sol`](contracts/src/AgentBaskets.sol) is an immutable registry. It has **no owner, no upgrade path, no pause and no functions that handle funds**.

```text
publish(Position[] positions, string title, string note, uint256 parentId) -> uint256 id
copy(uint256 id)
getBasket(uint256 id)
hasCopied(uint256 id, address holder) -> bool
copyCount(uint256 id) -> uint256

event BasketPublished(uint256 indexed id, address indexed author, uint256 indexed parentId)
event BasketCopied(uint256 indexed id, address indexed holder)
```

- `publish` and `copy` require `AgentID.balanceOf(msg.sender) > 0`.
- 1–4 positions from a fixed catalog that is set in the constructor. Tokens must be unique, and weights must be positive and total 10,000 bps.
- Byte limits: title 1–64, note 0–280, reason 0–120 per position.
- One copy per holder per basket. You can't copy your own basket.

**Supported bStocks (BSC mainnet)**

| Ticker | Name | Address |
|---|---|---|
| NVDA | NVIDIA | `0x02fca66c1d1afb4e2a7884261eb00f63598a7436` |
| TSLA | Tesla | `0x5b1910eaad6450e50f816082aa078c41f10c292f` |
| AAPL | Apple | `0x431a3bee82e2ca41e49895cbece5bb0f76a89b7a` |
| AMZN | Amazon | `0x1a4b499833a79a09ad7cf1d42d7dacf71e92eb00` |

Agent ID registry: `0x60b9262456de011f7d15a54cdd8c48baaa8b022f`

**Deployed address (BSC mainnet, chain 56):** [`0xF0724E914A27F3D5dFEf71476F097Cb10fe4CB41`](https://bscscan.com/address/0xF0724E914A27F3D5dFEf71476F097Cb10fe4CB41#code), deployed at block `137994709` ([creation transaction](https://bscscan.com/tx/0x918023b4566de5917d2acb6663f00ad463f588f9e35b9a5251c2707505e09048)).

More detail: [contracts README](contracts/README.md) · [technical design](docs/architecture.md)

## Getting started

### Prerequisites

- Node.js 20 or later
- [pnpm](https://pnpm.io) 10
- [Foundry](https://book.getfoundry.sh/getting-started/installation), for the contracts and the local chain

### Run the app

```sh
git clone https://github.com/ayushsingh82/Bnb-agentId.git
cd Bnb-agentId
pnpm install --frozen-lockfile
cp .env.example .env.local   # fill in what you have
pnpm dev
```

Open <http://localhost:3000/app>. Saved X posts have dated summaries and original links. An equal-weight draft works without X or Anthropic credentials. Live search and agent drafting use the configured providers. You can still build a basket by hand.

### Try publishing and copying locally

```sh
anvil --chain-id 56                           # terminal 1
pnpm contracts:abi                            # terminal 2
node contracts/script/local-fixture.mjs --seed
```

Copy the printed variables into `.env.local` and restart `pnpm dev`. The fixture deploys the real contract against a mock Agent ID registry. The first two Anvil accounts are holders, and later accounts let you test the ineligible state. `--seed` publishes and copies a sample basket so `/explore` has content. See [Test the app with Anvil](contracts/README.md#test-the-app-with-anvil).

For **Publish with cogenta.ai**, pair the official Binance CLI on the computer running Sourcefolio and enable Developer Mode in the Binance app. Select **Preview in Binance**, review the basket and Binance simulation, then follow the confirmation route shown. **Review and send…** opens a Sourcefolio desktop dialog on the paired computer. Confirming broadcasts via Binance immediately. **Send to Binance for approval** sends an order for phone approval when Binance requires it. A hosted draft opens on the paired computer at localhost:3000 for review.

## Environment variables

Copy [`.env.example`](.env.example) for provider configuration. The optional deployment and rehearsal overrides are listed below.

| Variable | Scope | Purpose |
|---|---|---|
| `SITE_URL` | Build | Public origin used for social share previews. Set it before the hosted build. |
| `NEXT_PUBLIC_BASKETS_ADDRESS` | Public | Optional contract override for rehearsals. Mainnet builds default to the deployment in [constant.ts](src/lib/constant.ts). |
| `NEXT_PUBLIC_READABLE_BASKETS_ADDRESSES` | Public | Extra registries whose baskets can still be read (comma-separated). |
| `NEXT_PUBLIC_BSC_RPC_URL` | Public | Browser RPC. Anything in this URL is visible to users. |
| `NEXT_PUBLIC_WRITES_PAUSED` | Public | Set to `1` to pause new wallet writes while keeping reads available. |
| `BSC_RPC_URL`, `BSC_FALLBACK_RPC_URL` | Server | RPCs for basket reads and scripts. |
| `X_BEARER_TOKEN` | Server | X API token with `tweets/search/recent` access. |
| `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` | Server | Claude credentials and model for drafting. |
| `DEMO_MODE` | Server | Set to `1` to default to saved X posts outside Vercel. Loopback hosts open Saved X posts automatically. |
| `NEXT_PUBLIC_LOCAL_AGENT_ID_ADDRESS` | Public | Agent ID registry for a loopback Anvil RPC. |

Never commit `.env.local` or paste secrets in issues or chat.

## Scripts and checks

| Command | What it does |
|---|---|
| `pnpm dev` | Start the development server |
| `pnpm build` / `pnpm start` | Production build and serve |
| `pnpm lint` | ESLint |
| `pnpm contracts:abi` | Build the contracts and regenerate `src/lib/agentBasketsAbi.ts` |
| `pnpm contracts:test` | Offline Foundry tests |
| `pnpm release:test` | Local release-flow tests, with gas usage printed |

Fork test against live BSC state:

```sh
pnpm contracts:fork --fork-url "https://bsc-dataseed.bnbchain.org" \
  --fork-block-number 137255103 -vv
```

CI ([`.github/workflows/checks.yml`](.github/workflows/checks.yml)) runs on pushes to `main` and `feat/**` and on pull requests.

## Project structure

```text
.
├── contracts/            # Foundry project
│   ├── src/              # AgentBaskets.sol, IAgentId.sol
│   ├── test/             # Unit, BSC fork and release-tool tests
│   └── script/           # ABI export, local fixture, preflight, holder proof, activity tally
├── src/
│   ├── app/
│   │   ├── desk/         # Research Desk
│   │   ├── explore/      # Recent baskets
│   │   ├── basket/       # Public basket page: /basket/[contract]/[id]
│   │   ├── about/        # Agent ID usage and owner permissions
│   │   └── api/          # desk (X feed), draft-basket (Claude), prices, baskets
│   ├── components/       # Desk, Feed, BasketRail, DraftPanel, WalletAction, ConfirmModal, ...
│   └── lib/              # chain, ABI, bStocks catalog, drafting, prices, social, storage
└── docs/                 # Product, architecture, roadmap and launch docs
```

## Deployment

1. Deploy `AgentBaskets` to BSC with the official Agent ID registry and the four catalog tokens, then verify the source on BscScan.
2. Run the preflight and holder-proof scripts against the deployment ([instructions](contracts/README.md#mainnet-preflight-and-activity-evidence)).
3. Deploy the app to Vercel with the environment variables above. Leave `NEXT_PUBLIC_BASKETS_ADDRESS` empty to use the configured mainnet deployment. Set `NEXT_PUBLIC_WRITES_PAUSED=1` for a read-only preview.
4. Verify the actual public basket URL in a fresh browser and run the signed-out release check.

```sh
node scripts/check-public-release.mjs "$PUBLIC_BASKET_URL"
```

The command checks that the signed-out page and API agree on the requested publication, the allocation totals 100%, the page links to the receipt, and the share image is a readable PNG on the public origin. If the receipt is missing, configure a server RPC that supports `eth_getLogs`. For a loopback rehearsal with a seeded Anvil deployment, set `SITE_URL` to the local app origin and pass `--local`.

See [Integration and release](docs/integrations-and-release.md) for wallet routes, providers and recovery steps.

## Safety and compliance

- **Every on-chain action goes through a confirm screen.** The AI agent never signs. The app never receives private keys, seed phrases or wallet sessions.
- No QR or pairing-code login and no stored sessions.
- Other users appear as truncated addresses. There is no name lookup or search.
- Prices are indicative. **This is research tooling, not investment advice.** No returns are promised.
- The contract has no administrative or custody functions. Published records are immutable and public.

## Documentation

| Doc | Covers |
|---|---|
| [Product](docs/product.md) | Users, journey and screens |
| [Features](docs/features.md) | Feature list per phase and acceptance criteria |
| [Architecture](docs/architecture.md) | Contract, data model and API boundaries |
| [Integration and release](docs/integrations-and-release.md) | Wallet routes, providers and deployment |
| [Roadmap](docs/phases.md) | Phases and progress |
| [Launch checklist](docs/launch-checklist.md) | Hackathon deadline, acceptance matrix and submission evidence |

## Team

| Member | Focus |
|---|---|
| **Ayush** | App, UI, X feed and AI drafting |
| **Shikhar** | Agent ID and BNB Chain integration, smart contract, deployment |
