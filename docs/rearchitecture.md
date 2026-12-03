# Agent Baskets rearchitecture

**Status:** Proposed on December 3, 2026, from app commit `b0d088c`. This is the folder and migration plan for `docs/rearchitecture`. [Feature scope](features.md) · [Contracts and behavior](architecture.md) · [Development phases](phases.md)

## The decision

Use **one repository with one Next.js application in `apps/web/` and one Foundry project in `contracts/`**. Inside the application, put the Desk, published baskets, and wallet behavior in named feature folders. Next.js serves the UI and the existing API routes. The registry contract is authoritative for published baskets, attribution and confirmed copies. Keep the product docs and the hackathon references at repository level.

The current checkout places the web app at the repository root. `src/lib` contains allocation rules, X and Claude calls, browser hooks and a hand-maintained ABI for a contract that is still planned. The draft editor currently applies weights and a note and drops reasons and citations. The publish UI points to a public page the app does not yet serve. Give those paths explicit ownership now, before the actual contract and basket reader turn the temporary interfaces into release dependencies. [Current Desk](../src/components/Desk.tsx) · [Current chain config](../src/lib/chain.ts) · [Review evidence](feedback.md#what-the-checkout-proves)

| Option | What it gives us | Decision |
|---|---|---|
| Keep the web app at repo root and group files by feature | Smallest move and a simple build root. Foundry could still sit beside it in `contracts/`. | Reasonable if the app move causes deployment friction while the hackathon deadline is close. The feature and chain boundaries still work in this shape. |
| Move to `apps/web/` with sibling `contracts/` | A visible boundary between the web deployment and independently built contract. One root dependency lockfile and contributor entry point. | **Recommended.** It costs one move and preview build, with no build orchestrator or shared package required. |
| Split out an API service, indexer and shared packages | Useful if multiple apps need the same public API or reads can no longer be served efficiently from the contract. | Revisit when discovery needs search across many publications, measured RPC limits become a problem, or a second runtime needs the same modules. |

## Repository layout

The first folder to create is **`apps/web/`**. Move the complete current app there before sorting its internal files. In the tree below, feature folders and `contracts/` appear when their first work package needs them.

```text
Bnb-agentId/
├── apps/
│   └── web/
│       ├── package.json                # @agent-baskets/web and app dependencies
│       ├── next.config.ts
│       ├── tsconfig.json                # @/* resolves to this app's src/*
│       ├── eslint.config.mjs
│       ├── .env.example                # template with names and placeholder values
│       ├── public/                     # assets served by Next.js
│       └── src/
│           ├── app/                    # routes, layouts, metadata and global styles
│           │   ├── layout.tsx
│           │   ├── globals.css
│           │   ├── page.tsx            # /
│           │   ├── desk/page.tsx
│           │   ├── basket/[contract]/[id]/page.tsx
│           │   └── api/
│           │       ├── desk/route.ts
│           │       ├── draft-basket/route.ts
│           │       └── prices/route.ts
│           ├── features/
│           │   ├── landing/            # landing presentation and entry links
│           │   ├── desk/               # feed, source selection, draft and editor UI
│           │   ├── baskets/            # allocation rules, public reader, publish and copy
│           │   └── wallet/             # connection, eligibility and receipt UI
│           ├── components/             # reused UI and the app's providers
│           ├── chain/                  # public config, types and contract bindings
│           │   ├── config.ts           # selects the configured chain and deployment
│           │   └── generated.ts        # checked-in ABI and public chain config
│           └── server/                 # server-only provider calls and public reads
│               ├── x.ts
│               ├── draft.ts
│               ├── prices.ts
│               └── baskets.ts
├── contracts/
│   ├── foundry.toml
│   ├── src/AgentBaskets.sol
│   ├── test/                           # registry mocks and contract tests
│   ├── script/                         # local fixture, deployment and web export
│   ├── config/bsc.json                # official registry and approved bStocks catalog
│   └── deployments/bsc.json           # reviewed public deployment records
├── docs/                               # product, engineering, delivery and this proposal
├── package.json                        # root package-manager pin and web command shortcuts
├── pnpm-workspace.yaml                 # apps/web is the JS workspace member
├── pnpm-lock.yaml                      # one lock at repo root, after migration is resolved
├── .gitignore
└── README.md
```

The existing numbered planning documents and rules are root-level references. The tree above lists the implementation entry points and the new locations developers will work in. Use a pnpm workspace for the root lockfile and commands. Foundry uses its own build and test tooling under `contracts/`. Configure the web project on Vercel to build from `apps/web` and verify that preview picks up the root lockfile. [Next.js project structure](https://nextjs.org/docs/app/getting-started/project-structure) · [pnpm workspaces](https://pnpm.io/workspaces) · [Vercel monorepos](https://vercel.com/docs/monorepos) · [Foundry](https://www.getfoundry.sh/)

## Where the existing code goes

| Current file or area | Target owner | What belongs there |
|---|---|---|
| `src/app`, `public`, `next.config.ts`, `tsconfig.json`, ESLint config | `apps/web/` at the corresponding path | Move together. Public URL paths and app-relative aliases are checked in the first smoke test. |
| `src/components/landing/*` | `features/landing/` | Landing UI and links into the real Desk and a public basket example. |
| `Desk`, `Feed`, `SourcePicker`, `DraftButton`, `DraftPanel`, `BasketRail` | `features/desk/` | Source selection, draft interactions, weight editing, local persistence and the unsent draft. |
| `src/lib/basket.ts`, `src/lib/publish.ts`, `PublishButton` | `features/baskets/` | Pure allocation rules, public basket types, publication review and payload construction. Add the reader and Copy to Desk here when implementing them. |
| Wallet hooks, `wagmi.ts`, `AgentIdGate`, `AgentIdBadge`, `ConnectButton`, `TxStatus` | `features/wallet/` | Wallet provider configuration, connection and chain selection, eligible-account status and reusable receipt display. Chain addresses and ABIs come from `chain/`. |
| `ConfirmModal`, `RiskNotice`, `Logo`, app providers and reusable presentation | `components/` | Components used by multiple features. Feature-specific presentation stays beside the screen that owns it. |
| `social.ts`, model call in `draft.ts`, `prices.ts` | `server/` | X, Claude and GeckoTerminal access, validation, cache and failure handling. Export only types or pure transformations into feature modules where there is a browser caller. |
| `src/lib/chain.ts` and `bstocks.ts` | `chain/` plus `contracts/config/bsc.json` | Public chain configuration, the verified catalog and the generated ABI. Keep temporary fixture data beside the part of the app that uses it, with an explicit demo state. |

`app/` handles route parameters, loading, error and response boundaries. Server-rendered pages can call `server/baskets.ts` directly for a public record. Feature UI calls the existing routes for live draft/feed requests. The browser uses the same `chain/` bindings as the public reader, and holds account selection and wallet confirmation. Server modules that carry credentials stay behind a server-only import boundary. `chain/` contains public data, so both browser and server can import it safely.

### Where later features fit

| Feature | Home when it is built |
|---|---|
| Basket revisions, comparison and watchlist | `features/baskets/` for history and comparisons, with saved browser preferences owned by the feature that displays them. All versions keep the contract-pinned publication URL. |
| Discovery and agent reads | `app/explore/` and the existing public basket read code in `server/`. Start with bounded chain reads. Add a derived index when measured read limits or historical filters warrant it. |
| Quotes, trading and settlement | A new `features/trading/` when a supported single-asset route is proven. Put venue API calls behind the server boundary and keep transaction approval with the wallet. The basket reader continues to read the published allocation while trade history describes execution. |

## The first flow through the new structure

```mermaid
flowchart LR
    Desk[Desk editor] -->|Selected X source IDs| API[Next.js draft route]
    API --> Providers[X and Claude adapters]
    Providers -->|Validated positions and citations| Desk
    Desk -->|Reviewed allocation| Wallet[Holder wallet]
    Wallet -->|Confirmed publish or copy| Registry[AgentBaskets on BSC]
    Registry -->|Checks writer| AgentID[Official Agent ID registry]
    PublicPage[Signed-out basket page] -->|Contract address and basket ID| ChainReader[Server basket reader]
    ChainReader -->|Reads record and receipt| Registry
    PublicPage -->|Copy to Desk review| Wallet
```

1. **`/` opens the experience.** Show **Open Desk** and, once a real basket exists, **View a published basket**. Browsing requires only the public link.
2. **`/desk` creates an editable draft.** Send selected post IDs and the source query to the draft endpoint. Server code resolves those IDs against the X response, validates Claude's result and returns proposal data. The user reviews each reason, source and weight. The Desk keeps the rationale with its token through edits, reload and review. Local storage holds source preferences, the unsent draft and known pending transaction references.
3. **The wallet publishes the reviewed payload.** `features/baskets` prepares positions, weights, source IDs, reasons and optional parent. `features/wallet` handles the proven holder path and confirmation. The contract checks the actual caller and records the approved data. The receipt identifies the published basket before the app offers its canonical URL.
4. **`/basket/[contract]/[id]` reads it.** The server resolves a recognized deployment and reads the exact record and receipt on BSC. The page shows the published weights, sources, original author and parent if present. A missing X post or quote leaves the public evidence and allocation readable.
5. **A second holder copies and reopens it.** The wallet confirms the copy. The Desk loads the original allocation and citation associations from the immutable publication. A saved copy can be reopened by checking the recorded relationship. The editor keeps its own unsent changes until the user chooses to replace them. [Worked example](product.md#the-worked-example)

### The contract-to-web handoff

- `contracts/config/bsc.json` is the reviewed input for the registry address and token catalog. A deploy script validates the chain and uses this input for the constructor. `contracts/deployments/bsc.json` records the endorsed contract addresses, active address, deploy blocks, ABI version and source revision once those are known. Keep old verified records addressable so old URLs remain readable after a new deployment.
- Generate `apps/web/src/chain/generated.ts` from the compiled ABI and reviewed public manifests. The script should produce a deterministic diff. CI rebuilds and compares the export to the checked-in file. The Vercel build consumes that public export and can run without Solidity tooling or deployment credentials. Keep a compatible ABI for any older deployed contract that still backs a public URL.
- Use the real contract as the source for confirmed weights, author, sources and copy state. Use token addresses to associate positions and decimals, `bigint` in chain calls, and decimal strings at JSON and URL boundaries. Browser state is a draft or review snapshot. Provider caches are conveniences that never decide whether a transaction confirmed.
- Keep `X_BEARER_TOKEN`, `ANTHROPIC_API_KEY` and the private RPC credential in server configuration. Deployment credentials are confined to the release tooling. Use the current publish-address environment setting for the move's parity check and switch to the reviewed manifest when the signed publication flow is wired. Use an explicit local fixture configuration for the mock registry and chain, separate from the verified BSC deployment records. [Integration and release notes](integrations-and-release.md#environments-and-release-order)

## Migration order

Keep the folder move, boundary changes, contract and launch wiring in separate reviewable changes on the implementation branch. That lets the team isolate a failing preview, contract test or wallet flow to the relevant change.

| Step | Change | Acceptance before proceeding |
|---|---|---|
| **1. Put the app in `apps/web/`** | Move current web code, config and assets as a unit. Create the root workspace, move app dependencies to its manifest, and regenerate/import the agreed lock so `apps/web` is the lockfile importer. Pin the package-manager version used for the clean build. Adjust ignore rules for nested dependencies and build output. Account for `.env.local` now living with the app and keep its example separate. | Fresh checkout installs with the frozen lockfile. Root dev, lint and build commands reach the web app. Smoke `/`, `/desk` and all three API routes with labelled samples, then verify a preview using the new build root. |
| **2. Group the existing code by feature** | Move the UI and provider functions using the file map above. Start with the Desk and its allocation editor. Move server provider access behind its import boundary and connect existing callers. Keep the two existing feed storage keys readable when adding a versioned saved draft. | The same route smoke tests pass. A returning browser can restore its source settings. Adding and editing positions still totals 100%. The client build does not include provider credentials or server-only modules. |
| **3. Add the Foundry project and runnable fixture** | Build the minimal registry and tests, publish/copy demo fixture, deterministic ABI export and a single local deployment record. Pair the same-wallet Agent ID check with this work. The public reader can be built with the fixture while the real signing path is being proven. | A mock holder can publish and copy in the local test chain. A non-holder and invalid payload are rejected. Generated ABI matches the contract. Shikhar hands Ayush a runnable two-position fixture, expected public read and copy receipt. |
| **4. Wire the first complete journey** | Preserve evidence from apply and edit through publish. Render the canonical signed-out page, connect Copy to Desk and reuse the confirmed relationship on reload. Then prove the X and Claude path on hosted preview. | One allocation goes from Desk to publish, signed-out read, copy and reopen. A rejected or pending call preserves work. Sources, weights and parent match across the receipt and reader. [Phase 1 acceptance](launch-checklist.md#acceptance-matrix) |
| **5. Release and migrate public config** | Verify the real mainnet contract and constructor inputs, record the deployment and regenerate bindings, then release the app against that address. Test the real wallet and a public basket URL with an outside holder. | The two-holder rehearsal passes against the exact submitted address. A web rollback can keep the published read path available, and existing contract URLs still resolve. [Pilot and release](launch-checklist.md) |

**First implementation change:** create `apps/web/`, move the current app intact and obtain a passing clean build and preview. The folder names in the target tree become real with their first caller. If the move threatens the verified hackathon demo, ship the same feature boundaries in the working app location and schedule the mechanical move after the pilot. [Feature order](phases.md)

## Pre-implementation engineering check

Reviewed with the repo-local gstack `plan-eng-review` workflow on December 3, 2026. The checks below apply to the current checkout and an isolated candidate workspace.

| Area | Finding | Implication for the implementation |
|---|---|---|
| Dependency lock | On pnpm 10.17.1 the current root lock passed a frozen lockfile check. Using it after moving the app manifest to `apps/web` returned `ERR_PNPM_OUTDATED_LOCKFILE`. Running `pnpm install --lockfile-only --offline --ignore-scripts --no-frozen-lockfile` on the scratch workspace moved the importer to `apps/web`, left the resolution entries intact, and passed the next frozen lockfile check. [pnpm lockfile format](https://pnpm.io/lockfile-format) | Review the lockfile diff with the folder move and make a frozen install part of the first build check. |
| Build and local journey | After regenerating the lockfile, the scratch `apps/web` workspace passed a clean frozen install, lint and a production build on Node 26.8.1 and pnpm 10.17.1. `/`, `/desk`, `/api/desk`, `/api/prices` and a valid `POST /api/draft-basket` returned HTTP 200. Chrome opened the Desk, applied a labelled sample draft and confirmed that its weights totalled 100%. | This establishes local parity for the mechanical move. The hosted Vercel preview remains the next deployment check. |
| Build output and env template | `git check-ignore` matched the nested `.env.local` and `.env.example`, while the root-anchored `/.next/` and `/node_modules` rules missed `apps/web` build artifacts. [Current ignore rules](../.gitignore) | Add app-scoped ignores for generated directories and a narrow exception for the placeholder-only `apps/web/.env.example`. Verify the four paths with `git check-ignore` before committing the move. |
| Secret-bearing modules | The draft route already runs on the server. When grouping the existing modules, the new `server/` path should enforce its boundary with `import 'server-only'`. Browser callers can use shared pure types and the existing HTTP routes. [Current draft route](../src/app/api/draft-basket/route.ts) · [Next.js server-only boundary](https://nextjs.org/docs/app/getting-started/server-and-client-components#preventing-environment-poisoning) | Test a production build after moving the provider modules. That catches an accidental client import at build time. |
| Signing and deployment | The existing wagmi config exposes a standard injected connector. Availability of a wallet in the UI gives no evidence that it can send from the real Agent ID address. [Wallet config](../src/lib/wagmi.ts) · [Holder signing check](integrations-and-release.md#prove-the-wallet-path-first) | Run the holder-signing probe and agree on the contract fixture alongside the web move. Require the outside-holder receipt and the hosted preview before treating the migration as ready for release. |

Run the web move and contract fixture as parallel work. They meet when the web app consumes the generated ABI and fixture. Keep the first web smoke checks focused on `/`, `/desk`, and the three current API routes. The first public reader, publish receipt and copy/reopen checks belong to the integration step, when the contract interface exists.
