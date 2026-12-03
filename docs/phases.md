# Agent Baskets development roadmap

[Project docs](README.md) · [Feature plan](features.md) · [Implementation plan](implementation-plan.md) · [Launch checklist](launch-checklist.md)

Agent Baskets starts with a complete publish-and-copy journey for bStocks research. After that, the product grows around following changes to a thesis, discovering credible research, and eventually acting on an allocation through a supported wallet and venue. Each release leaves users with something they can use while the next one is in development. [Product spec](product.md)

**Current branch on December 4, 2026.** The registry, evidence-preserving Desk, public reader, copy and reopen run end to end on Anvil. Release tooling now checks the deployed bytecode, matches a wallet receipt to the approved action and filters the submission tally. The open gates are the mainnet deployment, a hosted real X-to-Claude draft, an independent holder rehearsal and a public source link. [Verification evidence](launch-checklist.md#december-4-verification)

## Phases at a glance

**Through the live pilot, 14 of 24 tracked checks are verified (58%).** Percentages are the verified checks divided by the total checks for that phase, rounded to a whole percent. Local behavior counts for local checks. Mainnet, real wallet and hosted provider checks are tracked separately. Hackathon holder participation is tracked separately. [Scoring and feature checks](features.md)

| Phase | Progress | Features that ship or get proven | Condition to move forward |
|---|---:|---|---|
| **0. Prove the critical path** | **60%** (3/5) | BSC registry and bStocks catalog, clean build, eligible wallet signing, outside-holder onboarding, shared basket fixture | Record a real holder receipt and confirm an outside holder can use the route. [Phase 0 features](features.md#phase-0--chain-and-build-foundations) |
| **1. Build the research MVP** | **79%** (11/14) | Live X feed, quote chips, AI and manual basket drafts, saved Desk, source-preserving editor, Agent ID gate, on-chain publication, public share page, copy and reopen, parent attribution | Complete the contract round trip with fixtures, then verify the hosted live draft and source readback. [Phase 1 features](features.md#phase-1--research-mvp) |
| **2. Launch the pilot** | **0%** (0/5) | Verified BSC contract, hosted app and real example, outside publish-and-copy rehearsal, activity tally and submission evidence | Verify the exact production signing route, public basket page and two-holder journey. [Phase 2 features](features.md#phase-2--live-pilot-and-release) |
| **3. Make research worth returning to** | **0%** (0/4) | Publish a revision, compare allocations, save a watchlist, and review or adopt an update | Pilot creators have a follow-up to publish and their readers want to see what changed. [Phase 3 features](features.md#phase-3--basket-updates-and-following) |
| **4. Add discovery and agent access** | **50%** (2/4) | Explore recent baskets, search or filter, browse publisher history, fetch exact records from a read-only interface | The catalog and observed reader or integration queries justify discovery and structured access. [Phase 4 features](features.md#phase-4--discovery-and-agent-reads) |
| **5. Prove single-asset execution** | **0%** (0/4) | Venue and wallet eligibility, executable quote or handoff, explicit approval and purchase, receipt and failure recovery | Pilot demand and a proven settlement path for the exact token, wallet and venue. [Phase 5 features](features.md#phase-5--execute-one-position) |
| **6. Expand to basket execution** | **0%** (0/5) | Budget-based order sizing, per-leg review, multi-asset execution, resume and retry, holdings and receipts | Single-asset execution is reproducible and users need to act on several positions together. [Phase 6 features](features.md#phase-6--execute-an-allocation) |

## Phase 0 · Prove the critical path

**Owners:** Shikhar for BSC and signing. Ayush for the build baseline and hosted provider access. Both for the product rehearsal.

- Test a same-address BSC write from a real Agent ID holder using the intended browser wallet surface. Test official Developer Mode if the browser path fails. Run a short rehearsal with an outside holder to measure setup and confirmation friction. [Wallet checks](integrations-and-release.md#prove-the-wallet-path-first)
- Agree on the four-asset bStocks catalog, the generated ABI handoff, and the clean install command for the checkout. Line up an outside publisher and reader and walk them through one real research example while the code is being built. [Work sequence](implementation-plan.md#phase-0--wallet-and-build-baseline)

**Exit:** A receipt identifies the BSC target, holder address, transaction sender and explicit approval path. An outside holder can follow the instructions. A clean build and the shared contract fixture let the two builders work independently. If neither signing path passes, retain the useful research preview and treat hackathon write readiness as blocked.

## Phase 1 · Build the research MVP

**Owners:** Shikhar for the contract and deployment-ready artifacts. Ayush for the Desk, reader and hosted provider path. Both for the contract-to-app round trip.

Build the manual publish → public read → attributed copy → reopen journey first against local fixtures. Then exercise the same journey with verified bStocks addresses and an allocation drafted from real X posts. In the worked example, the author edits a NVIDIA/Amazon draft, the reader sees the exact final weights and original source links, and the copier receives an editable allocation with the parent reference. Keep a public reader usable during price, X or model outages. [Worked example](product.md#the-worked-example) · [Phase 1 work packages](implementation-plan.md#phase-1--build-the-research-mvp)

**Exit:** A local end-to-end run proves both contract writes and signed-out readback. A hosted preview proves live sources, draft validation and failure recovery. Weight edits, citations and attribution survive all handoffs. An existing copy reopens without another transaction.

## Phase 2 · Launch the pilot

**Owners:** Shikhar for the verified BSC deployment and event tally. Ayush for the hosted site and mobile QA. Both for participant onboarding and submission.

Move the finished loop to one mainnet contract. Exercise it with outside holders on the wallet surface they will actually use. Recruit while building, with a real basket and a use case for each participant. Keep the resulting transaction evidence and fix onboarding friction before widening the pilot. [Release and eligibility](launch-checklist.md)

**Exit:** The public deployment has verified source, working signed-out URLs, a real publish and copy from eligible holders, and a documented support path. Collect the Innovation Award count separately from product feedback. Thirty qualifying addresses are an eligibility threshold. Return visits, useful copied allocations and follow-up publications are product signals. [Official hackathon rules](https://www.binance.com/en/support/announcement/detail/95f5dbe0ea674a48a739b59e046648bf)

## After submission

### Phase 3 · Make research worth returning to

Let publishers release a new version from the previous allocation with a short explanation of what changed. Let readers save a thesis, see adds/removals and weight changes, decide which version to keep, and open the exact original. Start with a manual refresh and local watchlist. The first validation is a second publishing cycle where outside readers can explain what changed and choose whether to adopt it. Add notification or cross-device sync only when the pilot shows demand. [Phase 3 work packages](implementation-plan.md#phase-3--versions-and-following)

### Phase 4 · Add discovery and agent access

Start with a recent basket list that supports the queries users actually ask for, such as a stock, theme or known publisher. Keep every result linked to the original publication and its evidence. Add a read-only structured interface for an agent to fetch an exact version or compare published versions if an integration can use it. Exit with an outside reader finding a relevant basket without a direct link, and verify that discovery and agent reads resolve to the same source record. [Phase 4 work packages](implementation-plan.md#phase-4--discovery-and-structured-reads)

### Phase 5 · Prove single-asset execution

Offer one path for one verified asset. Explain its venue, eligibility requirements, estimated and minimum amounts received, spend or approval, network cost and confirmation steps. Reconcile a real purchase and show a useful recovery state for unavailable prices, failed quotes and rejected confirmation. A venue handoff is a viable first product surface when the user can complete it and understands where execution happens. [Phase 5 work packages](implementation-plan.md#phase-5--single-asset-execution)

### Phase 6 · Expand to basket execution

Translate weights into a reviewed order plan with explicit per-leg amounts and rounding. Choose an atomic path where supported or give users a clear partial-success outcome with a way to revisit the remaining legs. Prove the receipts match what was reviewed. Keep the publication record and holdings view distinct so an old allocation stays inspectable while balances change. [Phase 6 work packages](implementation-plan.md#phase-6--multi-asset-execution)

## Submission evidence

The detailed deadline, acceptance checks, counting method and submission packet are in the [launch checklist](launch-checklist.md#submission-evidence).
