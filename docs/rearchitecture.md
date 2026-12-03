# Agent Baskets repository layout

**Decision on December 4, 2026:** keep the Next.js app at the repository root and add a sibling `contracts/` Foundry project. This gives Solidity its own build and test commands and keeps the existing Next.js build root, lockfile and import paths. [Feature scope](features.md) · [Technical design](architecture.md) · [Development phases](phases.md)

## Repository structure

```text
Bnb-agentId/
├── src/
│   ├── app/               # Next.js routes, layouts and API handlers
│   ├── components/        # Desk, wallet, transaction and landing UI
│   └── lib/               # Allocation, provider, identity and chain helpers
├── public/                # Next.js static assets
├── contracts/
│   ├── foundry.toml       # Independent Solidity build configuration
│   ├── src/               # Agent ID interface and future basket registry
│   ├── test/              # Foundry tests and mocks as they are added
│   └── script/            # Local fixture and deployment scripts as they are added
├── docs/                  # Product, architecture, and launch plans
├── package.json
├── pnpm-lock.yaml
├── next.config.ts
└── AGENTS.md
```

Run `pnpm dev`, `pnpm lint` and `pnpm build` at the repository root. Run `forge build --root contracts` for Solidity. Keep compiler output, cache and broadcast records local to the contract project. [Foundry project instructions](../contracts/README.md)

## Where the first feature belongs

| Responsibility | Location | First change when the feature is built |
|---|---|---|
| Draft and evidence editing | `src/components/Desk.tsx`, `DraftPanel.tsx`, `BasketRail.tsx` | Carry the position’s reason and post ID through apply, edit and reload. Reuse the existing allocation rules. |
| Live feed, draft and prices | Existing `src/app/api/` handlers and provider modules in `src/lib/` | Resolve real X post IDs on the server. Keep provider keys and calls on the server. |
| Eligibility and basket state | `contracts/src/` | Add the ownerless `AgentBaskets` registry, using `IAgentId.balanceOf` for the caller check. Confirmed baskets and copy events are authoritative on-chain. |
| Wallet review and ABI handoff | `src/lib/chain.ts`, `src/lib/publish.ts`, `PublishButton.tsx`, `TxStatus.tsx` | Generate the app’s ABI from the compiled contract. Use the confirmed wallet route for publish and copy and check the receipt before linking to the public basket. |
| Public reader and copy handoff | `src/app/basket/[contract]/[id]/` and the current Desk components | Render the exact published record for signed-out visitors. An eligible holder can copy the basket and reopen it with the original source references. |

The smallest useful slice is a verified local `publish → public read → copy → reopen` flow. The contract tests and local fixture belong in `contracts/`. The public route and draft handoff belong in the web app. The fixture lets both pieces progress while an actual holder tests the supported signing route. [First build work packages](implementation-plan.md#phase-1--build-the-research-mvp)

## Build sequence

1. Establish the `contracts/` directories and verify the independent Foundry build. The existing Next.js build is the web baseline.
2. Implement the registry and local fixture in `contracts/`. Test eligibility, allocation bounds, evidence and copy deduplication. Export the compiled ABI for the existing `src/lib/chain.ts` entry point.
3. Build the public reader and wire publish and copy. Exercise the two-holder journey locally, then on a hosted preview with a real holder and independently recorded transaction receipts. [Launch checklist](launch-checklist.md#acceptance-matrix)

## Archived `apps/web` experiment

On December 3, the earlier proposal to move the entire Next.js app to a workspace subdirectory was reviewed with gstack. In a scratch workspace, the app compiled and the sample Desk flow passed after pnpm regenerated the workspace importer. The probe also showed that a full move would require adapting root-anchored ignore rules, tracking a placeholder `.env.example` and testing a new hosted build root. The root-level layout was selected on December 4 to avoid taking on that move during the first contract release. Revisit workspace separation when another web app or runtime has a concrete reason to share project code.
