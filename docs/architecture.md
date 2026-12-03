# Technical design

[Project docs](README.md) · [Product journey](product.md#the-worked-example) · [Wallet and deployment](integrations-and-release.md)

This is the proposed build interface for December 3, 2026. `src/lib/chain.ts` still contains the earlier ABI stub. Generate the web ABI from the implemented contract as a handoff so the two cannot silently diverge.

## Boundaries

```mermaid
flowchart LR
    Person[Publisher or copier] --> Browser[Next.js Desk and transaction review]
    Reader[Signed-out reader] --> Pages[Next.js basket and recent pages]
    Browser <-->|Source settings and unsent draft| Local[(Browser storage)]
    Browser -->|Feed query and selected post IDs| API[Next.js server routes]
    API -->|Recent public posts| X[X API]
    API -->|Structured draft request| Claude[Claude API]
    API -->|Address-keyed indicative prices| GT[GeckoTerminal]
    Browser -->|Reviewed unsigned action| Wallet[Holder's verified wallet route]
    Wallet -->|User-confirmed publish or copy| Contract[AgentBaskets on BSC]
    Contract -->|balanceOf caller| ID[SPACE ID Agent ID registry]
    Pages -->|Read by ID and bounded receipt lookup| RPC[BSC RPC]
    Browser -->|Simulation and receipt readback| RPC
    RPC --> Contract
```

Use the existing Next.js App Router app with wagmi and viem, and Foundry for the Solidity contract. Next.js server routes do short provider calls. BNB Chain holds published allocations and copy records. Browser storage holds only draft state and source preferences. A visitor can read a published basket while X, Claude or price providers are down. Signing occurs through the holder's proven wallet route. The site and server never receive signing keys, agent wallet sessions or browser pairing codes.

## Contract and data model

The first deployment binds to the official BSC registry and a fixed, constructor-initialized list of the four supported token addresses. Bibliographic evidence is compact enough to publish in the same transaction for the proposed pilot. Store human-readable short reasons and X post IDs only. Full post bodies and feed text remain outside the publication. Each position has its own evidence association, so changing or removing a ticker cannot move a citation to the wrong asset.

| Record | Proposed fields | Authority |
|---|---|---|
| Publication | `id` starting at 1, `author`, `createdAt`, `createdBlock`, optional `parentId` (`0` means none), `title`, `note`, ordered `positions[]` | Immutable once published. BSC contract is authoritative. New versions are new publication IDs. |
| Position | Verified token address, integer `weightBps`, `sourcePostId` (`0` for an uncited author entry), `reason` | Exact chain value on the public page. Source links point to X, and rationale comes from the publisher-approved payload. |
| Attributed copy | `hasCopied[basketId][holder]`, `copyCount[basketId]`, copy event | One per holder address per publication. Does not clone state arrays. The copied content is the immutable original and can be opened repeatedly. |
| Unsigned draft | Active positions by token, weights, selected source IDs, draft note, optional parent, edit status | Local browser state. Read back by the same browser after refresh. Never a receipt or public record. |

Proposed interface, using Solidity types for the app/contract handoff:

```text
Position = (address token, uint16 weightBps, uint64 sourcePostId, string reason)
publish(Position[] positions, string title, string note, uint256 parentId) -> uint256 id
copy(uint256 id)
getBasket(uint256 id) -> published record
hasCopied(uint256 id, address holder) -> bool
copyCount(uint256 id) -> uint256
nextId() -> uint256

BasketPublished(uint256 indexed id, address indexed author, uint256 indexed parentId)
BasketCopied(uint256 indexed id, address indexed holder)
```

- `publish` and `copy` are nonpayable and both check `AgentID.balanceOf(msg.sender) > 0`. The caller is taken from the transaction rather than an input field. Reads are public. The contract has no proxy, owner, pause, admin, allowance or fund-handling functions. Public provenance proves what was published from an eligible address. The contract cannot attest that an X post is true or that it agrees with the publisher's note.
- Require 1–4 positions from the fixed catalog, unique nonzero addresses, positive weights totaling 10,000, and a valid earlier `parentId` when present. Proposed byte limits are a 1–64 byte title, 0–280 byte note and 0–120 byte reason per position. Require a nonempty reason for a cited position. Use the same byte bounds and weight rules in the app and contract. Record typical and max payload costs before freezing these limits. Do not store entire posts, current prices or on-chain claims about who generated the prose.
- Reject unknown IDs for publication reads and copies. Reject self-copy and duplicate copy. An edited copy can be published with `parentId` pointing to the copied publication. A publisher can also deliberately link an update to their own earlier publication without copying it. Historic attribution is established by the event and contract check at action time. Later Agent ID status changes affect new writes only.
- Use decimal strings in JSON for X IDs, basket IDs and block numbers, and `bigint` at the chain adapter. Derive public X links from validated numeric IDs via a tested canonical URL format. Render all on-chain text as plain text. A deleted post, a paywalled source or a manually entered rationale must never appear as verified research.

## Read and write paths

1. **Feed.** `GET /api/desk` takes a normalized set of handles or the cashtag mode, fetches recent posts, derives supported cashtags, and joins indicative prices. The response distinguishes live, sample, empty and unavailable. Cache normalized queries and set a provider budget. Handle spelling and case should not fragment caches or create parallel fetches for the same query.
2. **Draft.** Keep the provider key server-side. In the release flow `POST /api/draft-basket` takes a bounded list of selected post IDs and a feed selection. Resolve IDs against the server's cached query result, with a clear refresh path after cache expiry. Do not accept arbitrary browser-supplied post bodies as live X. Ask Claude for only positions, weights, reason and source IDs, and validate against the resolved posts and catalog. Keep the existing one-retry validation policy for semantic shape failures, with request and output ceilings. Validate numeric ranges, weight sum, duplicates and a reason for each cited position. A post that contains a cashtag establishes the citation association only. The publisher reviews its meaning.
3. **Publish.** The UI snapshots the exact reviewed payload, looks up the connected account, simulates and shows gas. A content, chain or account change invalidates the confirmation. Only the holder authorizes the call. Persist a known hash by chain, contract and account, so closing the modal or reloading does not offer a second send as the next action. Treat timeout as unresolved. Detect a reverted or replaced transaction and check the actual receipt for a `BasketPublished` log from the configured contract and signer before linking out.
4. **Readback.** `/basket/[contract]/[id]` serves only configured project contracts. Read `getBasket`, use its `createdBlock` for an exact-range event query, and match contract address and ID before attaching a BscScan link. Distinguish a missing ID from an unavailable RPC. Receipt success can precede reader availability across RPCs. Show a short retry state with the known transaction link. All published content remains readable with prices unavailable. Use a bounded page of recent IDs from `nextId()` and a batched read for recent publication discovery. No ingestion service is needed for this query.
5. **Copy.** Public preview needs no wallet. `copy(id)` records the relationship and increments the count only on success. If an account has already copied or a previous transaction won a race, query `hasCopied` and show **Open in Desk** without a new call. After confirmation the Desk loads the original allocation and sources, records the parent, and asks before replacing an existing unsent draft. Reopening a known copy reads the original from the contract and works even after local storage is cleared.

If the official Developer Mode route is selected, the browser review exports only BSC chain ID, contract target, zero native value and the reviewed calldata. The holder runs the official preview and confirmation in their own tooling and supplies the resulting public hash for tracking. Reconcile the hash with the prepared chain, target, calldata, expected actor and event before reporting success. Keep prepared actions and draft data in the browser. No off-chain signature or account claim is needed to make the public read path work. [Developer Mode acceptance](integrations-and-release.md#prove-the-wallet-path-first)

## Design decisions and when to revisit them

All rows are proposed. Shikhar and Ayush should freeze the contract-facing ones together after measuring the wallet and gas paths.

| Choice | Preferred | Alternatives and trade-off | Revisit when |
|---|---|---|---|
| Evidence persistence | Bounded source IDs and reasons in publication storage | A digest plus immutable object storage would reduce chain payload size and introduce separate availability, write authorization and pinning checks. Event-only evidence also needs a reliable log read path. | A typical or capped publication fails the agreed wallet/fee test, or the product needs longer or replaceable evidence. If changed, keep the original on-chain commitment linked to the retrievable version. |
| Attribution | Direct eligible holder transaction and publish/copy events | A separate application account, typed-data relay or attestation changes the caller and the proof an organizer sees. | Only revisit with organizer confirmation of how the alternate sender is counted and a wallet UX benefit that justifies new trust and replay handling. |
| Discovery | Bounded chain read for recent public baskets | A database and indexer make author histories, filters and search easier and add replay and reconciliation work. | A measured read limit or the validated need to search by author, theme or historical version exceeds bounded reads. |
| Catalog | Freeze the four same-chain bStocks addresses in deployment and UI config | An admin allow-list is easier to update and adds a permission to disclose. An open list permits unrelated assets under the same basket contract. | Prove demand for additional assets and decide versioning or governance before changing what the contract accepts. |
| Execution | Separate from the registry. Prove a single asset and a supported wallet path after launch. | Native multi-leg execution and venue handoff can improve conversion once eligibility and settlement are understood. | A quote and settlement test succeeds and pilot users want to take action from the research record. |

On a later release, pin each public basket URL to its original contract. Keep old deployments readable if the web app changes active contract. A contract defect after deployment is a release decision with a new address and an activity-counting check, because the proposed contract cannot be patched in place. [Deployment and recovery](integrations-and-release.md#environments-and-release-order)
