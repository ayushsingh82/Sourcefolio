# Agent Baskets project review

**Verdict:** Continue. Build the two-holder research and publication loop first. Keep bStocks as the asset universe and keep execution in the product roadmap. Make the deadline decision on signing, live use and evidence, because those are what the current prototype has yet to demonstrate.

## Where the idea earns its place

The job is to turn scattered market discussion into an allocation a person can explain to somebody else. For example, a holder reads several posts on data-center spending and puts together a 60/40 NVIDIA and Amazon research basket. A second holder should be able to see why each position was included, open the exact cited posts, and copy the weights into the Desk. If the second holder changes the allocation, the new publication can still point back to where it started. That is the part worth using again as a thesis evolves.

The social feed alone is replaceable. Mention frequency also gives no reliable basis for treating an asset as a buy. A post can be bearish, speculative, or simply report news. The useful AI job is extracting what each source says and proposing weights the user can revise. The role of Agent ID is to enforce who can publish or record a copy and to make the authorship and adoption explicit. Describe copy counts as adoption. The product has no basis for treating them as accuracy, suitability or performance.

## What the checkout proves

The reviewed app commit was `b0d088c`. On December 3, lint and a production build passed from its npm lockfile in an isolated copy. I opened the sample Desk in headless Chrome, applied a five-position draft that totalled 100%, and reached the wallet gate. The sample APIs returned expected data and rejected empty or unsupported draft inputs. The current working tree also shows a package-lock deletion and an untracked pnpm lock; the previous build results apply to the reviewed npm snapshot. The replacement install baseline belongs in the release checks.

| Area | Evidence and implication |
|---|---|
| Feed and draft | The code searches X for manually selected handles or supported cashtags. It does not import the user's following graph. Sample posts, prices and rule-based drafts work. The live X and Claude paths remain unverified. [Feed](../src/lib/social.ts), [draft](../src/lib/draft.ts) |
| Mobile and persistence | Chrome measured 459 px of content on a 390 px Desk viewport. A zero-minimum grid track brought it back to 390 px. Reload cleared saved handles and mode because the placeholder state persisted through hydration and wrote defaults back. [Desk](../src/components/Desk.tsx) |
| Wallet and publish UI | The app checks the connected address against the official registry. The publish modal simulates the call, presents gas and watches for a receipt. I verified the registry response and disconnected state. A real holder's signing path was not exercised. The repo has an ABI stub, no project Solidity implementation or deployment record, and placeholder asset addresses. [Chain configuration](../src/lib/chain.ts), [publish UI](../src/components/PublishButton.tsx), [asset catalog](../src/lib/bstocks.ts) |
| Reader and copy | The publish handler links to `/basket/[id]`, which returned 404. `/explore` also returned 404. The reader, copy action and contract readback are missing. [Receipt link](../src/components/PublishButton.tsx#L108) |
| Evidence | Once the user applies a draft, the Desk keeps the allocation and an optional note. It drops the per-position reasons and post IDs. The proposed ABI in the older plan also omits those fields. The main promise disappears at the handoff to the second holder. [Draft handoff](../src/components/Desk.tsx#L137), [ABI stub](../src/lib/chain.ts) |
| Submission | The configured GitHub origin was inaccessible anonymously during review. A separate public source link may exist. No live URL, published project contract or organizer-counted activity was verified. |

## The decisions that matter

| Priority | Feedback | What would change the assessment |
|---|---|---|
| **P0 · Can a holder sign?** | The connected account must actually hold the Agent ID. Binance's Agentic Wallet is separate from its standard MPC wallet. The new finding is that Binance documents a Developer Mode for custom BSC calls. It is a real test path with its own setup and expiry. It does not establish injected browser compatibility or product usability. | A mainnet receipt from the actual holder address, followed by an independent holder completing the documented path. See [wallet acceptance](integrations-and-release.md#prove-the-wallet-path-first). |
| **P0 · Can a second person use the output?** | The reader and copy-to-Desk handoff are the product. Prioritize those above a showcase landing page, profiles or broad discovery. | A signed-out reader sees the exact positions, original source links and a receipt. A second holder copies the basket, reloads, and can reopen the same allocation without another transaction. |
| **P0 · Can the team reach eligible holders?** | The Innovation Award's 30-address threshold is an operational dependency. Thirty browser users or wallet connects provide no evidence of meeting it. Buying adds friction and is unnecessary for the proposed publication loop. | Successful eligible calls against the submitted mainnet contract in the window, deduplicated by address, with time-stamped evidence and an independent review. [Official rules](https://www.binance.com/en/support/announcement/detail/95f5dbe0ea674a48a739b59e046648bf) |
| **P1 · Is the source useful?** | Ticker and post-ID checks catch structural errors. They do not prove the text supports the rationale or that the browser sent genuine X content. Keep the cited source visible and reviewable, and retain it with the exact published version. | Real X → validated draft → a reader can open each source after publication. A bearish post remains clearly labelled. A removed post leaves an understandable historical record. |
| **P1 · Is pricing reliable enough to show?** | Four issuer-listed assets returned matching symbols and decimals on two BSC RPCs and price fields and indexed pools on GeckoTerminal. That supports a research catalog. The existing code can relabel cached data with the current time and infer a pool's base asset by similar prices. | Source timestamps and base/quote address checks are visible in the UI. Research works with stale or missing prices. See [token and quote checks](integrations-and-release.md#asset-catalog-and-prices). |
| **Later · Can users buy what they copy?** | A venue listing and an indicative price are evidence of a market. A basket buy also depends on wallet eligibility, route and size, approvals and the outcome when a leg fails. | Verify a named route with an eligible wallet and reproduce the quote, review and settlement for a single asset before treating multi-leg execution as ready. |

## What I would tell the judges

> Agent Baskets turns market discussion into a sourced allocation. A publisher reviews the draft and signs it from an Agent ID wallet. Anyone can inspect the published record. Another holder can copy it into their Desk with the original attribution intact.

Demonstrate the claim with one real publication, a second holder's copy, and a public link a judge can open without wallet setup. Show the verified contract and actual wallet path. The current landing and older README describe some future capabilities in the present tense. Those claims need to match the release before submission. [Landing copy](../src/components/landing/Sections.tsx) · [Release acceptance](launch-checklist.md#submission-evidence)
