# Product and experience

[Project docs](README.md) · [Feature plan](features.md) · [Technical design](architecture.md) · [Delivery phases](phases.md)

## The people and the job

| Actor | What they bring | What they leave with | Why they return |
|---|---|---|---|
| Publisher | A set of X sources, a market theme or a thesis, and an Agent ID wallet | A dated, public allocation with reasons, source links, a transaction and a URL they can share | A new source changes the thesis and they want to publish an update linked to the earlier allocation |
| Reader | A shared basket link | The allocation, what influenced it, when it was published and the transaction behind it | The author publishes a new version or the reader wants to see which sources still hold up |
| Copier | A basket they want to work from and an Agent ID wallet | An attributed copy recorded on-chain and an editable allocation in the Desk | They track the thesis, adapt it, or publish their own version with the parent attached |

Primary user for the pilot is a holder who already follows public equity or tokenized equity discussion. Recruit independent holders who can give specific feedback on that workflow. The reader has a meaningful experience before connecting a wallet.

## First release

**Product promise:** turn recent X discussion into a bStocks research allocation, review the sources, publish under an Agent ID, and give someone else a copy they can use. The first release covers four known assets. It includes live drafting with manual editing, a public basket reader, and copy and reopen. The landing page gives visitors an entry point to a real basket. A small recent list can follow. Every write requires a user review and the verified signing route. Buying, portfolio balances, public author profiles, notifications and cross-issuer routing belong to later phases.

| Route | Job and main action | Required states |
|---|---|---|
| `/` | Explain the product, link to **Open Desk** and an actual **View a published basket** | If a mainnet example is unavailable, show a clearly labelled example and its status. Include the project contract link once verified. |
| `/desk` | Switch between selected X accounts and cashtag search, draft or build manually, edit, review, publish | Empty sources, empty results, selected sources restored on reload, provider failure, working manual edit, invalid allocation, sample mode, network and wallet eligibility, review and receipt |
| `/basket/[contract]/[id]` | Read a canonical publication, open evidence, share, or **Copy to Desk** | Public signed-out read, missing/deleted X post, unknown ID, chain read failure, insufficient gas, successful copy, already copied, open existing copy |
| `/explore` or a small recent list on `/`, after the direct-link flow works | Show recent published allocations with date and links | Limit to recent IDs. Show explicit empty and read failure states. Add pagination when there are more published records than the first page. |

## The worked example

Mira reads two posts about cloud infrastructure, one mentioning `$NVDA` and one mentioning `$AMZN`. The app proposes 55% NVIDIA and 45% Amazon. She inspects each citation and changes it to 60/40 before publishing. Dev opens her link signed out, inspects the exact reasons and sources, then connects a holder wallet to copy it. The Desk loads 60/40 and the original source references. If he publishes an edited 50/50 allocation, its public page identifies Mira's publication as the parent. These weights illustrate the workflow. The submitted demo should use real source posts with live IDs.

```mermaid
flowchart TD
    A[Pick sources and draft in Desk] --> B[Inspect reasons and adjust allocation]
    B --> C[Review public fields and network fee]
    C --> D{Eligible wallet and confirmation}
    D -->|Blocked or cancelled| E[Retain the draft and show the next action]
    E --> C
    D -->|Confirmed with receipt| F[Open and share the public basket]
    F --> G[Second holder opens the exact sources]
    G --> H[Review and confirm copy]
    H --> I[Load an editable copy with the original link]
    I -->|Publisher chooses to publish edits| B
```

## Screen detail

### Desk and draft

- Put the current sources, freshness and feed mode near the feed heading. Show a curated starter query when a new visitor has zero handles, with an option to choose their own. Keep the working basket reachable on phones with an action labelled **Review basket** and the number of positions.
- Each proposed position shows the source, one sentence of rationale and proposed weight. Tell the user when a post reports news, presents a thesis, or disagrees with the basket theme. Keep unsure or opposing context visible. The model proposes allocation weights, and the editor shows and accepts the final weights.
- Removing a position removes its evidence association. A manually added position can have an explicitly selected source or be labelled **Author entry**. When editing a copy, keep the source association for positions that still use it. Show when the publisher has edited the draft, and let them revise the reason.
- Store source settings and the current unsent allocation locally so a reload or rejected signature is recoverable. Loading a copy over a different local draft requires a replace confirmation. The reader stays usable without enabling browser storage.
- Reserve clearly labelled sample mode for preview or development. The production write path must never silently promote placeholder prices, fictional posts or synthetic post IDs as live inputs. If X or Claude is unavailable, explain the affected action and keep manual drafting usable.

### Publish and copy review

- Show the action, connected address, network, immutable public content, original basket for a copy, and an estimated network fee. The publish review includes positions, weights, rationale and links. State that it creates a public research record and spends gas. No token is being bought or approved. If no estimate is available, show the failure and let the user retry.
- Account, chain, or content changes after review invalidate the preview. When the wallet is waiting, show whether the action is awaiting approval or has a transaction hash. Support rejection, receipt timeout and confirmed revert. After a hash exists, offer **Check status** before presenting a new submission.
- On publish success, show **Open published basket** and **Copy link**. On copy success, show **Open in Desk**. A confirmed copy can be reopened with the original allocation after refresh without another transaction. The original author's note stays attributed to the original and is never silently turned into the copier's note.

### Public basket reader

- First screen shows the thesis or basket title, date, author address and verification at publication, followed by the allocation. Under each asset show its reason and source link. Include the parent link when present and the BscScan receipt. The page is readable with just the URL.
- If displayed, a copy count is the number of distinct holder addresses that recorded a copy of that publication. Do not infer endorsement quality from that number. A price chip shows the token symbol, venue or provider and freshness. The allocation remains visible when there is no price.
- A parent link opens the exact earlier record. Put a dedicated version comparison in a later release. Keep the current yellow accent, neutral backgrounds and existing typography. Use a single bounded column on phones, wrap long URLs and handles, restore focus after dialogs, and make weights and statuses usable through labels and text as well as color.

## After the first release

Build a repeat research loop around following selected baskets, thesis updates, comparing versions and using a stable watchlist. Start with users who opened or copied baskets and can explain which updates would make them return. Explore an opt-in venue handoff or first-party execution only after real willingness to trade through this workflow and a verified execution path. A later agent tool can consume the same public publication and source data to draft an update while the holder retains signing control. [Scope and release gates](phases.md#after-submission)
