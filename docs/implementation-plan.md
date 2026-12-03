# Agent Baskets implementation plan

[Development roadmap](phases.md) · [Feature plan](features.md) · [Product spec](product.md) · [Technical design](architecture.md) · [Launch checklist](launch-checklist.md)

## Phase 0 · Wallet and build baseline

| Work | Owner | Done when |
|---|---|---|
| Test the real wallet route | Shikhar | Capture the wallet surface and version, chain, registry balance for the account, explicit review, and a successful BSC receipt whose sender is that account. Repeat with an outside holder. A probe can establish compatibility before the final contract ships. [Signing protocol](integrations-and-release.md#prove-the-wallet-path-first) |
| Establish a reproducible checkout | Ayush | A clean install, lint and production build succeed using the package manager and committed lockfile agreed by the team. Resolve the npm-to-pnpm transition on its own so the two tracks use the same baseline. |
| Agree on the shared example and interface | Both | Hand off a two-position fixture with final weights, source references, author, parent and expected readback. Include one mock publication and one copy. Freeze deployed types and bounds only after measuring realistic and capped payloads. [Contract and data model](architecture.md#contract-and-data-model) |
| Test interest with real readers | Both | Walk one prospective outside publisher and at least one reader through a real research example. Record whether they would share or reuse it and which part helps them do that. Use the findings to choose the first real basket. |

**Handoff:** Shikhar supplies compiled ABI, registry and catalog addresses, local chain config and fixtures. The hosted and mainnet handoffs add the project address, chain ID, deployment block and source commit. Ayush supplies the preview URL and browser acceptance results. These handoffs let the reader and Desk proceed while wallet compatibility is being tested.

## Phase 1 · Build the research MVP

Do the contract-to-reader round trip with a manually reviewed two-position fixture first. Run live provider work in parallel. The MVP demonstration uses real posts once their origin and the draft route are proven.

| Order | Work package | Owner | Feature IDs | Work and acceptance |
|---|---|---|---|---|
| **1A** | Implement `AgentBaskets` | Shikhar | 1.10, 1.14 | Add the Foundry project and implement publish, read, copy and deduplicated counts with the Agent ID gate. Store the approved allocation, evidence and optional parent. Test eligible and ineligible callers, bad inputs, duplicate/self copies and maximum payloads. Export the ABI from the same build. |
| **1B** | Make one draft survive editing and reload | Ayush | 1.3, 1.7, 1.8 | Reuse the existing allocator and edit controls. Carry per-position reason and source IDs through apply, remove, edit, review, persist and publish. Index the evidence association by token, so reordering cannot move a citation to a different position. Restore saved source settings without writing placeholder defaults over them. Fix the verified phone-width overflow. |
| **1C** | Connect the public reader to the contract | Ayush | 1.1, 1.12, 1.14 | Build `/basket/[contract]/[id]` against the fixture, then use the generated ABI for signed-out reads. Show exact positions, reasons, sources, parent, author and receipt for known contracts. Distinguish pending, missing and unavailable states. Provide a link to a real published basket, plus a bounded recent list if time permits. |
| **1D** | Complete both real wallet actions | Both | 1.9, 1.11, 1.13, 1.14 | Replace the ABI stub and use the verified route from Phase 0. Freeze the reviewed account, data, chain and fee context. Check receipt actor and event address before showing success. A second holder copies the original and can reopen it after reload. If the user has an unsent draft, ask before replacing it. |
| **1E** | Wire and verify live sources | Ayush | 1.2, 1.4–1.6 | Configure X, Claude and the four-asset catalog in preview. Resolve selected X IDs against the server-side results, validate model output and preserve the original source references. Label sample and stale data, keep manual work usable during quote or model failure, and prevent sample data from entering the normal publish flow. |
| **1F** | Rehearse the whole journey | Both | Phase 1 | Start with X posts that a human has reviewed, draft and edit weights, publish, open the exact public URL with no wallet, copy as a second holder, reload and reopen. Record the browser, contract and provider evidence. Run the negative paths before the mainnet pilot. [Acceptance matrix](launch-checklist.md#acceptance-matrix) |

### Repository changes to make during the relevant work

Keep the current Next.js app. Add `contracts/` for Solidity source and Foundry tests. Keep `src/lib/chain.ts` as the existing chain entry point and replace its hand-maintained basket ABI with an artifact generated from the contract. Keep readback close to the new basket route and share the canonical published-basket type between that reader and the Desk. The shared draft model should stay separate from the chain record so browser-only state and model output cannot masquerade as a published basket.

| Current surface | Change and reason |
|---|---|
| `src/components/Desk.tsx`, `DraftPanel.tsx`, `src/lib/basket.ts` | Preserve reasons and source IDs while reusing existing allocation rules. Keep wallet preferences and unsent draft persistence independent of publication. |
| `src/lib/chain.ts`, `src/lib/publish.ts`, `PublishButton.tsx`, `TxStatus.tsx` | Use the generated ABI and new reviewed payload. Confirm the correct chain, verified contract and account. Track the hash across modal close, timeout and refresh. Update the success link to the contract-pinned reader URL. |
| `src/app/api/desk/route.ts`, `src/app/api/draft-basket/route.ts`, `src/lib/social.ts`, `src/lib/draft.ts` | Reuse the source and model code. Give the live draft route stable source identifiers resolved by the server. Keep fixtures in a labelled preview path. |
| `src/lib/bstocks.ts`, `src/lib/prices.ts` | Introduce the checked first catalog and preserve source freshness across cache hits. A price failure should affect the quote display only. |
| `src/app/basket/[contract]/[id]/page.tsx` | Add the first public route and derive its data from the exact chain record. Direct ID reads suffice for Phase 1. |

## Phase 2 · Public release and outside pilot

1. **Shikhar** deploys and verifies the stable contract from the reviewed source. Check constructor args, known catalog addresses, event logs and public visibility before handing off production config.
2. **Ayush** ships the public build with an exact release configuration, correct product copy and one real public basket. Exercise signing on the intended phone wallet surface and keep a signed-out read test in the checklist.
3. **Both** watch an outside holder complete the journey using the public instructions. Record the publish and copy receipts with addresses and block timestamps. Reconcile unique actors for the event, and record reader feedback and signing friction separately.
4. **The designated submission owner** checks the form, public links and eligibility count, submits by the official cutoff, and saves the confirmation. Keep the address and public links available through review. [Pilot details and submission evidence](launch-checklist.md)

## Phase 3 · Versions and following

- Let an author make an update from a prior basket and publish a new immutable record. An author update and another holder's fork can both link to a parent, so surface them with distinct labels. Treat branching updates as separate versions until the author intentionally identifies one as current.
- Show a simple comparison based on verified token addresses and basis points. Include additions, removals, weight changes and changes in cited reasons. A saved copy stays pinned to the version the reader chose, with an explicit action to load a later one.
- Run a second publishing cycle with pilot creators and their readers. Collect how many readers returned for an update, which changes they inspected, and whether they adopted or kept their prior allocation. Base watchlist sync and notification work on those observations.

## Phase 4 · Discovery and structured reads

- Test a recent list plus the first filter users ask for before designing a broader catalog. Use contract-pinned links, source citations and visible publication dates. A copy count reports adoption and should not be used as a performance badge.
- If bounded chain reads stop meeting the target or the app needs historical filtering, introduce a derived event index with a persisted cursor, idempotent event keys, replay from deployment block and reorg recovery. Verify a sample of index results against the canonical contract before routing public discovery through it.
- If an external agent has a real read use case, start with public structured records and exact-version lookup. Add drafting access after proving the use case. Preserve the publisher's approval boundary for any later write.

## Phase 5 · Single-asset execution

- Pick one of the existing assets and one named venue to test with an eligible holder. Document the quote currency, asset contract and decimals, restrictions, expiration, fee and minimum received. Check an unavailable route and a wallet that cannot trade the asset.
- Decide between a clear venue handoff and an in-app flow based on observed completion and confirmation friction. In-app execution requires route validation, exact-amount approval when applicable, wallet confirmation and settlement readback. Keep an actionable state when the quote expires, a signature is rejected or the approval succeeds but the trade fails.
- Exit with independently reproduced transactions on the selected path and visible fee, approval and settlement evidence. A trade receipt belongs to execution history. The published research record retains its original weights and timestamp.

## Phase 6 · Multi-asset execution

- Translate weights and user-selected spend into bounded amounts per leg. Define rounding, minimum order sizes and what happens when a leg cannot be quoted. Show the full reviewed plan, including network and venue fees and each expected output.
- Test whether the selected wallet and router can execute the reviewed plan atomically. For a sequential path, track each submitted leg and resume from settlement evidence. Requote remaining legs before a fresh confirmation and avoid resubmitting succeeded or unresolved legs.
- Demonstrate all legs succeeding, a rejected or failed middle leg, and recovery after reload. Verify the holdings and receipts against the actual wallet. Expand the catalog once the new assets pass token and venue checks.
