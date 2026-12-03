# Agent Baskets

Agent Baskets is a research Desk for turning X posts into editable bStocks allocations. Agent ID holders can publish an allocation with its sources and record a copy of another holder’s basket. Anyone can open a public basket link and inspect its original weights, evidence and attribution.

The project targets the Binance Wallet and BNB Chain Agent ID Hackathon. [Official rules](https://www.binance.com/en/support/announcement/detail/95f5dbe0ea674a48a739b59e046648bf) · [Pilot checklist](docs/launch-checklist.md)

## Run locally

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the Desk](http://localhost:3000/desk). Without X credentials, development shows labelled sample posts and a rule-based draft. A manual basket works with the four supported assets and during provider outages.

Run the [Anvil fixture](contracts/README.md#test-the-app-with-anvil) to try publishing and copying with disposable wallets. The fixture uses the release contract and a mock Agent ID registry on a local chain.

## Checks

```sh
pnpm lint
pnpm build
pnpm contracts:test
pnpm release:test
pnpm contracts:abi
node contracts/script/export-abi.mjs --check
```

GitHub Actions runs the offline contract and release checks, lint, and the production build. The [BSC fork check](contracts/README.md#test-against-bsc-state) runs separately against public BSC state.

## Hosted preview

Use [the environment example](.env.example) to configure local `.env.local` or the host. Keep X and Anthropic keys server-side. A real preview uses `X_BEARER_TOKEN` and `ANTHROPIC_API_KEY` and leaves `DEMO_MODE` unset. Set `NEXT_PUBLIC_BASKETS_ADDRESS` to the deployed project registry before building the app. Supply a browser-accessible BSC RPC and a server-only RPC if the default endpoint is unsuitable. Set `BSC_FALLBACK_RPC_URL` for a second server-side read endpoint. A build with `NEXT_PUBLIC_WRITES_PAUSED=1` keeps published pages and existing receipt tracking available while it pauses new wallet actions.

The registry has no owner, upgrade, pause or custody functions. It requires an Agent ID on each publish and copy. For the public pilot, independently verify the deployed source, supported wallet path, provider access, and real publish and copy receipts. [Technical design](docs/architecture.md) · [Release and provider checks](docs/integrations-and-release.md)

## Project docs

[Roadmap and percentages](docs/phases.md) · [Features](docs/features.md) · [Implementation plan](docs/implementation-plan.md) · [Repository layout](docs/rearchitecture.md) · [Docs index](docs/README.md)
