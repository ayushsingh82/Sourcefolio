# Integrations and release

[Project docs](README.md) · [Technical design](architecture.md) · [Milestones](phases.md)

## Prove the wallet path first

The official BSC registry address is `0x60b9262456de011f7d15a54cdd8c48baaa8b022f`. BSC mainnet reads confirmed chain ID 56, code at the registry and a responding `balanceOf`. That proves the read target. The app still needs to prove approval and execution from the holder address. The existing injected connector selects the first available connector, and a Binance standard-wallet address may differ from the Agentic Wallet address. [Hackathon rules](https://www.binance.com/en/support/announcement/detail/95f5dbe0ea674a48a739b59e046648bf) · [Agentic Wallet capabilities](https://web3.binance.com/en/dev-docs/products/agentic-wallet/introduction)

| Candidate | Test | What ships if it passes |
|---|---|---|
| Browser wallet, preferred | Open the hosted URL from the wallet surface the audience will use. Verify the selected account is the claimed address, `balanceOf > 0`, BSC is selected and a confirmed project write originates from that address. Test at least one independent holder and the actual mobile surface. | The Desk uses that wallet route. Prefer explicit provider choice if several injected wallets are present. Document device, wallet and fallback for an unsupported wallet. |
| Official Developer Mode, fallback | Have a holder who already controls their Agentic Wallet enable Developer Mode in Binance App. In their own official wallet tooling, preview the project-specific BSC call with `value = 0`, inspect target, decoded inputs and gas, then explicitly confirm. Check whether it broadcasts or needs app approval and wait for the receipt. Test expiry, insufficient gas and a rejected preview. | If an outside holder can complete it and the team confirms it is allowed for the event, the product can hand off the unsigned action and read the resulting transaction. Sourcefolio does not host wallet authentication or handle the session. Treat this as a separate onboarding experience, with its setup cost measured. |
| No qualifying signing route | Registry balance differs from the transaction sender, wallet tooling blocks the call, or independent holders cannot repeat the flow | The signed pilot is blocked. Keep the public research preview available, record the missing capability and avoid claiming Innovation Award readiness. |

For Developer Mode, follow the documented preview and execute flow. Enabling the mode is done in Binance App, it expires, and Binance can intercept calls assessed as high risk. Use a disposable probe contract with a test event for the earliest compatibility check if the final contract is still in development. Record **chain, target, eligible address check, sender, transaction hash, observed confirmation prompts, app/wallet version, device and time**. Never record a pairing code or token in the shared evidence. Probe interactions are excluded from the project count unless the organizers explicitly accept that contract. Repeat on the submitted deployment with a successful publish and copy. [Binance Developer Mode](https://web3.binance.com/en/dev-docs/products/agentic-wallet/use-cases/developer-mode)

## Asset catalog and prices

Cross-check completed December 3, 2026. The announced BSC addresses returned the matching `symbol()` and `decimals()` values on Binance's BSC RPC and PublicNode. The GeckoTerminal multi-token endpoint returned a price field and an indexed pool for each address at the time of the check. The app and local contract fixture now share the [catalog configuration](../src/lib/constant.ts). The read-only [preflight script](../contracts/README.md#mainnet-preflight-and-activity-evidence) checks the deployed settings before release.

| X cashtag | BSC token symbol | BSC token address | Decimals |
|---|---|---|---:|
| `$NVDA` | `NVDAB` | `0x02fca66c1d1afb4e2a7884261eb00f63598a7436` | 18 |
| `$TSLA` | `TSLAB` | `0x5b1910eaad6450e50f816082aa078c41f10c292f` | 18 |
| `$AAPL` | `AAPLB` | `0x431a3bee82e2ca41e49895cbece5bb0f76a89b7a` | 18 |
| `$AMZN` | `AMZNB` | `0x1a4b499833a79a09ad7cf1d42d7dacf71e92eb00` | 18 |

[Binance NVIDIA and Tesla listing](https://www.binance.com/en/square/post/332986647950738) · [Binance Apple and Amazon listing](https://www.binance.com/en/support/announcement/detail/fd3c0f17a7504eb5be1cb1911c6da0cd)

Use token address for the quote key and authoritative pool base/quote addresses to identify which change value belongs to a position. Skip the 24h change if it cannot be attributed reliably. Stamp data when received from the upstream service and preserve that timestamp on cache hits. Label it “fetched at” when the provider has no market timestamp. Distinguish fresh, last known, missing and sample states. Keep the allocation readable and publishable during a quote outage. Keep the reference quote separate from the underlying stock's regular-market price and from an executable quote. The Binance FAQ documents eligibility and transfer restrictions even though bStocks are BEP-20 assets. [Binance transfer and eligibility FAQ](https://www.binance.com/en-UZ/support/faq/detail/f0d41139fadc4790bf9a4c0c7bce2e88)

## Provider checks and limits

| Dependency | Status and actual release check | Failure behavior |
|---|---|---|
| X recent search | A saved collection of public X posts supports credential-free drafting. In hosted preview run both a selected-source query and the curated cashtag query with a funded project credential. Check that returned posts have real IDs and links. Normalize handle sets, bound returned posts, cache shared queries. [Search docs](https://docs.x.com/x-api/posts/search/introduction) | Show unavailable or stale cached data with its age. Keep manual editing. The Saved X posts tab is available independently of live search. |
| Claude | Structured request and validation present. Use the deployment account for a real draft, record latency and output validation, and run a single-ticker and irrelevant-post case. Limit concurrency and budget across the deployment. A per-process IP map alone does not give a shared quota across instances. | Keep the latest valid draft and its source context. Show a retry for transient errors and manual editing for an outage. |
| GeckoTerminal | Provider lookup worked for four published addresses. Exercise the real app with those addresses, verify timestamp reuse across two requests and simulate an upstream outage on preview. | Keep last fetched value with its age or show price unavailable. Quotes are optional to read, draft and publish. |
| BSC RPC and contract | Registry read proven. Hosted app must read the verified project bytecode, simulate both writes and fetch receipts and basket data from a fresh session. Test a second RPC for recovery. | Keep user drafts and known transaction hashes. Show provider failure distinctly from an ineligible account or nonexistent basket. |
| BscScan and public source | No verified project contract in the reviewed checkout. Check that a signed-out reviewer can see matching Solidity, constructor arguments and the live contract address. | Submission is blocked until the deployed source and links are independently accessible. |

Budget scenario for planning, December 3. If one uncached search returns 50 posts and 12 expanded user resources and all are billed at the listed rates, that response models `$0.37`. One hundred such fully billable responses model `$37` before provider deduplication. These are scenarios, not measured usage. Test the real console charges with a curated default feed before broad signups, set a spend cap and avoid polling every custom query each minute unless freshness data justifies it. For Claude, record average input/output tokens and actual calls per successful draft, including retries. [X usage and pricing](https://docs.x.com/x-api/getting-started/pricing) · [Claude Sonnet 5.5 reference](https://platform.claude.com/docs/en/models/sonnet-5-5/overview)

## Environments and release order

| Environment | Intended setup | Proof |
|---|---|---|
| Local and CI | One agreed package manager and checked-in lockfile. Foundry tests with a mock registry and a BSC fork read test. Use an isolated local node with the mock registry for browser checks. | Type/build and lint, contract tests, browser flow, recorded contract ABI. Mock holder tests exercise the app and contract behavior. |
| Hosted preview | Proposed Next.js deployment on Vercel, real provider keys and an explicit preview contract configuration. It can exercise connection and reads separately from the public URL. | Fresh browser, a real feed-to-Claude draft, pending/failed receipt recovery, phone-width reader and copy UX. |
| Public mainnet | BSC chain 56, exactly the verified address and constructor inputs agreed for the event. Separate deployer tooling and hosted config. | Independent publish, copy and readback plus reproduced public links. Any fallback used by real holders must have documented steps and be covered here. |

Keep current `X_BEARER_TOKEN` and `ANTHROPIC_API_KEY` server-only. Proposed server settings are `BSC_RPC_URL` for reads and an optional secondary RPC, with provider restrictions and limits. Public build configuration includes `NEXT_PUBLIC_BASKETS_ADDRESS`, chain ID 56 and the canonical app origin for share links. Save the deployment block with the deployed address and its generated ABI. A public browser RPC setting must never embed the same private credential used by the server. Maintain one list of recognized current and historical contract addresses. The deployer key and BscScan verification credential belong to release tooling only. Preview and production use separate environment values. [Existing config](../src/lib/chain.ts) · [Existing provider envs](../README.md#run-locally)

Deploy contract → verify source and constructor args → set web config and build → run outside-holder acceptance → broaden the pilot. Recruiting can begin during development. Publish the public URL, source, BscScan address and supported wallet instructions together. If the app fails, roll back the web deployment or disable new writes in the app while keeping known basket pages available. On-chain writes already submitted still need receipt handling. If the deployed contract itself is defective, capture the impact, keep old URLs readable and confirm with the organizers how earlier qualifying activity and any replacement address are treated before changing the submission. [Release gates](launch-checklist.md#submission-evidence)
