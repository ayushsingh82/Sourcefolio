# Sourcefolio feature plan

[Roadmap and percentages](phases.md) · [Screen flows](product.md) · [Implementation plan](implementation-plan.md)

The first release lets a user turn X posts into a sourced bStocks research allocation, publish it under an Agent ID, and share a link another holder can inspect and copy. Later releases let people follow revisions, discover research and, once an execution path is proven, place orders based on an allocation.

**How progress is scored.** A phase is the number of **Verified** rows divided by all rows in that phase, rounded to the nearest whole percent. Each row counts once. **Partial** means the checkout has related work but has yet to pass the stated check. **Planned** means implementation or external proof is still ahead. These percentages measure feature acceptance against the stated checks. Local prototype checks and mainnet checks have separate rows. Optional extensions below the tables are outside the percentages until brought into scope. Updated December 4, 2026. Local verification uses the Foundry registry and Anvil with mock eligibility. Hosted provider and real holder checks retain their own status. [Verification evidence](launch-checklist.md#december-4-verification)

## Phase 0 · Chain and build foundations

| ID | Capability | Acceptance check | Status |
|---|---|---|---|
| **0.1** | Agent ID registry and initial bStocks catalog | BSC responds at the official Agent ID address. The four issuer-listed contracts for NVIDIA, Tesla, Apple and Amazon return matching symbols and decimals. The catalog is recorded for app and contract use. [Chain and asset checks](integrations-and-release.md#asset-catalog-and-prices) | Verified |
| **0.2** | Reproducible app build | A clean install, lint and build succeed from the agreed dependency lockfile. Verified from a fresh pnpm install. | Verified |
| **0.3** | Real Agent ID signing | A holder approves a BSC contract call through the intended wallet, and the receipt sender matches the address with an Agent ID. A probe can establish wallet compatibility before the final contract is deployed. [Wallet acceptance](integrations-and-release.md#prove-the-wallet-path-first) | Planned |
| **0.4** | Outside-holder onboarding | An outside holder follows the instructions and reaches the same eligible signer and confirmation flow. Capture device, wallet route and any setup friction. | Planned |
| **0.5** | Shared basket fixture | Both builders can use one runnable fixture with a two-position publication, source IDs, weights, author, copy state and expected public read. The Anvil seed creates the expected publication and recorded copy. | Verified |

## Phase 1 · Research MVP

Four bStocks, one Desk, one canonical basket page and two on-chain actions. The reader can inspect a shared basket with no wallet. A holder can publish and copy after reviewing the action.

| ID | Feature | Acceptance check | Status |
|---|---|---|---|
| **1.1** | Open the Desk | The landing page gets a new visitor into `/app`, where the feed and allocation editor are visible. The public mainnet example link is checked in 2.2. | Verified |
| **1.2** | Saved X posts and draft | A local or preview user can read dated public X summaries, generate an equal-weight draft with the original post IDs, and apply it. Production must keep synthetic sources out of the live publish path under 1.6. | Verified |
| **1.3** | Manual allocation editor | Add a ticker, change a weight, remove a position, split evenly and clear. Nonempty allocations total 100%, and conversion to basis points totals 10,000. [Basket controls](../src/components/BasketRail.tsx) · [Allocation logic](../src/lib/basket.ts) | Verified |
| **1.4** | Live X source feed | Read recent posts from manually selected handles or a starter cashtag query. Show working source links and states for empty results, stale data and a provider outage. The route exists and still needs a live preview check. | Partial |
| **1.5** | bStocks quote chips | Show the symbol, indicative price and source freshness for the four catalog assets. Missing or stale quotes leave the basket usable. The app returned live quotes for all four. The provider simulation exercised original timestamps, base-token attribution and missing quotes. | Verified |
| **1.6** | AI draft with cited posts | Select real posts, request a draft, and receive allowed assets, proposed weights, reasons and source links. The server resolves source IDs and rejects unsupported or fabricated references. The user can fall back to manual editing. Server-side lookup and output validation passed with simulated providers. The hosted key and real provider response still need proof. | Partial |
| **1.7** | Saved Desk and phone layout | Saved handles, feed mode and the unsent basket come back after reload. A phone user can view sources and edit the basket without horizontal scrolling. Chrome passed the phone-width and reload checks. | Verified |
| **1.8** | Evidence editor | Edit a draft title, note, weights and per-position reasons. Applying a draft, editing it and reopening it preserve the right citation for each position. Removing a position removes its evidence. Manual and copied evidence associations are editable. Source IDs and weights survived local publication, copy and reload. | Verified |
| **1.9** | Agent ID connection and eligibility states | The app guides disconnected, wrong-network and ineligible wallets through the next step, and offers writes to the proven eligible signer. The contract independently enforces eligibility. Anvil covered signed-out, holder and ineligible states. The live holder wallet path is pending. | Partial |
| **1.10** | On-chain publication and copy registry | Eligible holders can publish a 100% allocation with evidence and record one attributed copy per publication. The contract rejects invalid inputs and ineligible callers. Foundry tests and Anvil verify the registry and generated ABI. See 2.1 for the live deployment. | Verified |
| **1.11** | Wallet review and receipt recovery | Review exact positions, public evidence, network and estimated fee, then explicitly confirm. A rejected or unresolved transaction preserves the draft. A confirmed receipt matches the signer, contract and event before the app shows success. Chrome checked explicit review, cancellation and verified receipt recovery after reload. | Verified |
| **1.12** | Public basket page and share link | Anyone with the contract-pinned URL can see the author's address, published allocation, reasons, sources, date, copy count and transaction link. A signed-out reader opened the local publication with exact weights, sources and receipt. Source providers are independent of this page. | Verified |
| **1.13** | Copy to Desk and reopen | A second holder reviews and confirms one copy, then gets an editable allocation with its original evidence. They can reopen it after clearing local storage without another write. Chrome proved reopening after clearing browser storage and replacement consent for an existing draft. | Verified |
| **1.14** | Publish an adaptation with attribution | A holder can edit a copied allocation and publish it as a new basket. The new public page links to the exact parent. The original note stays on the parent. A second holder published an adaptation and its page linked to the original. | Verified |

## Phase 2 · Live pilot and release

| ID | Capability | Acceptance check | Status |
|---|---|---|---|
| **2.1** | Verified mainnet registry | The reviewed contract is deployed to BSC. BscScan shows matching public source and constructor settings. The app uses the exact reviewed address and generated ABI. | Planned |
| **2.2** | Hosted product and real example | An anonymous visitor opens the public site and can follow a link to a real basket. Hosted X, model and quote behavior match the public claims. Signing instructions match the wallet route that passed. | Planned |
| **2.3** | Independent publish-and-copy rehearsal | Outside holders complete the live journey from the actual supported phone wallet path. Save a publish receipt, public link, copy receipt and reopen result. | Planned |
| **2.4** | Eligible activity tally | Re-running the event scan produces the same deduplicated count from successful eligible writes on the submitted contract for the date range. The local scanner verifies receipts, rejects forwarded calls, filters by the UTC cutoff and reproduces the same result. The live address and count remain pending. | Partial |
| **2.5** | Launch and submission evidence | A reviewer can open the verified source, public example and demo. The team records its supported wallet path, accurate release claims and submission confirmation. [Release checklist](launch-checklist.md#submission-evidence) | Planned |

## Phase 3 · Basket updates and following

| ID | Feature | Acceptance check | Status |
|---|---|---|---|
| **3.1** | Publish a thesis update | The original publisher creates a new version from an earlier basket, adds a change note and can open the exact prior version. The MVP can link to an earlier record. A distinct thesis-update workflow follows the pilot. | Partial |
| **3.2** | Compare versions | A reader sees added and removed positions, old and new weights, and changes to the cited reasons across two selected versions. | Planned |
| **3.3** | Watchlist for baskets | A reader saves and removes baskets and can return to the exact saved version after a refresh. Start with a local watchlist. | Planned |
| **3.4** | Review and adopt a newer version | A reader can see an available author update, compare it to their saved basket, and choose which version to use in the Desk. The old version remains available. | Planned |

Validate this phase with a second publishing cycle. Add notifications or cross-device sync when returning readers demonstrate the need. [Versions implementation](implementation-plan.md#phase-3--versions-and-following)

## Phase 4 · Discovery and agent reads

| ID | Feature | Acceptance check | Status |
|---|---|---|---|
| **4.1** | Explore recent baskets | A reader can find real recent publications, see a preview with timestamp and allocation, and open the canonical page. The bounded recent list links to on-chain records in the local fixture and provides empty and unavailable states. | Verified |
| **4.2** | Search and filter baskets | A reader can find a basket by one of the validated use cases, such as ticker, theme or known public author address. Results explain why they matched and link to the original. | Planned |
| **4.3** | Publisher history | Opening an author from an existing publication shows that author's public baskets and links to their versions. | Planned |
| **4.4** | Structured public research read | An external reader or agent can retrieve an exact basket version, evidence and parent through a read-only interface. Local API readback matched the public page and transaction receipt. | Verified |

Choose the first filter from observed reader questions. Introduce an index when the required queries or measured RPC limits justify it. [Discovery implementation](implementation-plan.md#phase-4--discovery-and-structured-reads)

## Phase 5 · Execute one position

| ID | Feature | Acceptance check | Status |
|---|---|---|---|
| **5.1** | Supported venue and eligibility | From a verified asset, the user can tell whether their wallet and region support the chosen venue. An unavailable route has a clear state. | Planned |
| **5.2** | Executable quote or verified venue handoff | An eligible user reaches a live quote with the exact asset, amount, fee, minimum output and expiration in the supported flow. A handoff shows where price and final execution are reviewed. | Planned |
| **5.3** | Review and confirm one purchase | A holder explicitly approves the operation in the supported wallet or venue. Any approval needed in the in-app path is for the displayed amount. A small real purchase settles as expected. | Planned |
| **5.4** | Trade receipt and recovery | The supported path surfaces confirmed, failed and unresolved outcomes, with a receipt for settled activity. Rejection or quote expiry gives a safe way to review or retry. | Planned |

## Phase 6 · Execute an allocation

| ID | Feature | Acceptance check | Status |
|---|---|---|---|
| **6.1** | Basket funding and sizing | Convert a chosen budget and weights into per-asset amounts with explicit rounding and minimum-size handling. The total stays within the reviewed budget. | Planned |
| **6.2** | Per-leg order review | The user sees the assets, amounts, quoted outputs, costs and required approvals, with unavailable legs called out before confirmation. | Planned |
| **6.3** | Multi-asset execution | The user confirms the agreed atomic or sequential flow. Test a complete purchase and the defined outcome when one leg fails. | Planned |
| **6.4** | Resume after interruption | After a timeout or refresh, the user can see which legs settled, which are unresolved and which need a fresh quote. Settled and unresolved legs are protected against duplicate submission. | Planned |
| **6.5** | Wallet and order reconciliation | Match individual trade receipts and wallet balances to the reviewed plan. Keep the original research allocation separately accessible for later comparison. | Planned |
