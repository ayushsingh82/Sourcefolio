# Agent ID Hackathon release checklist

[Development roadmap](phases.md) · [Implementation plan](implementation-plan.md) · [Integration and deployment](integrations-and-release.md)

## Dates and decisions

**Official cutoff: Wednesday, December 9, 2026 at 1:30 p.m. IST (08:00 UTC).** The Innovation Award requires a live product and at least 30 distinct Agent ID addresses interacting with the participating contracts during the submission window, which began November 18 at 08:00 UTC. The event also calls for BNB Chain deployment, active Agent ID use and publicly verified contract source on BscScan. [Official rules](https://www.binance.com/en/support/announcement/detail/95f5dbe0ea674a48a739b59e046648bf)

| Target date | Outcome to check |
|---|---|
| **Dec 3–4** | Wallet proof is underway. Agree on a fixture and clean build baseline. Begin recruiting existing holders in parallel. Confirm who has access to hosting, provider credentials and the submission account. |
| **Dec 4–5** | Aim to finish the publish → read → copy → reopen loop and release the verified contract and hosted site when the checklist passes. Capture one hosted live draft and one end-to-end outside rehearsal. |
| **Dec 5–8** | Run additional independent holder sessions and reconcile eligible activity against the submission contract. Fix failures in signing, mobile use and public readback. |
| **Dec 8** | Aim to submit with time to recover from broken links or verification issues. Confirm the submitted contract, live URL and judge instructions. |

The dates in the table are targets. If signing does not work from a real holder address, the contract journey is blocked for the event. If the mainnet product is working and the count is below 30, the team can check the general and Pioneer participation rules and state the actual count. If live drafting is unavailable, a manual public rehearsal can still test the product idea. The submission description and demo should accurately reflect which features were live.

For a compressed release, protect the public basket link, exact sources and weights, publish receipt, copy and reopen flow. Defer the recent list, version comparison, notifications and trading. Preserve a small set of representative test outputs instead of expanding the feature list late.

## December 4 verification

- A fresh pnpm install, lint and production build passed. The generated ABI matched the Foundry artifact. Six offline Solidity tests cover eligibility, bounds, attribution and duplicate copies. The BSC fork test passed at block 137,255,103 and confirmed the official registry gate and four bStocks contracts. The local rehearsal records gas for deployment, typical and maximum-size publication, and copying. [Contract checks and measured gas](../contracts/README.md#test-against-bsc-state)
- On isolated Anvil, Chrome published a sourced allocation with exact fractional weights, opened it signed out, copied it with a second eligible wallet, reopened it after clearing storage and published an attributed adaptation. It checked replacement consent and an ineligible wallet. The browser retained its draft and the confirmed transaction after reload.
- A read-only BSC preflight returned the official Agent ID registry response and matching symbol and decimals for each configured bStock. The app returned four live GeckoTerminal quotes and showed missing quotes under a simulated outage. X and Claude route checks passed with simulated providers, including invalid-source rejection and a model-output retry.
- The activity scanner produced the same two-holder result across three local writes on rerun. A real deployment, live hosted X and Claude, an independent mobile holder, and the organizer’s participation count are still release checks.

GitHub reports that the repository is private and has no recorded deployment. Verify the published contract source on BscScan and check the contract link signed out. Use an approved public repository if the submission form asks for a separate source link. The connected Vercel account had no project under either the repository name or the product name. [Official participation rules](https://www.binance.com/en-KZ/support/announcement/detail/95f5dbe0ea674a48a739b59e046648bf)

The [holder proof command](../contracts/README.md#rehearse-a-real-holder-action) checks bytecode, exact calldata and a successful receipt. Use the [time-bounded activity scan](../contracts/README.md#mainnet-preflight-and-activity-evidence) on the submitted deployment and keep the timestamped output. The local release test exercises a forwarded call, a write exactly at the cutoff, and a mismatched receipt. Chrome verified keyboard focus and Escape, wallet rejection, a single broadcast across two tabs and readback with app writes paused. Refreshing while a transaction was pending kept the hash visible and the send button unavailable.

## Acceptance matrix

| Check | Pass condition | Evidence owner |
|---|---|---|
| Clean checkout | Install from the agreed committed lockfile, lint and build cleanly. Record the package manager, version and app commit. | Ayush |
| Contract rules | Eligible holders can publish and copy. Cover ineligible caller, invalid ID or parent, repeated or unsupported token, zero weight, wrong total, oversized text including multibyte text, duplicate copy and self-copy. The mainnet fork and local gas measurements passed. Record the actual transaction fee on the signed BSC transactions. | Shikhar |
| Real signer and explicit approval | The actual sender, positive Agent ID balance and event actor match on BSC. Run the approved wallet route from the hosted app with an outside holder. An ineligible wallet, insufficient gas and cancellation preserve the draft. | Shikhar and outside holder |
| Real X and model | A real post and its link resolve in the live feed. After applying and editing a live draft, the final selections still point to the original post IDs. Sample data stays out of the normal published flow. Provider failure leaves manual editing usable. | Ayush |
| Signed-out reader | The public URL opens in a fresh browser and shows exact weights, reason and source per position, author, optional parent, and the BscScan receipt. A deleted source leaves its historical ID and approved reason visible. Unknown ID and RPC or quote outage have distinct states. | Ayush and outside reader |
| Copy and receipt recovery | An independent holder can confirm a copy, reopen it after local storage is cleared, and retain references to the original. Double click, pending transaction timeout, account change and refresh do not lead to a second write prompt for a known outstanding or completed action. | Both |
| Phone and keyboard access | Verify the signed-out reader and wallet path on a real phone. Check 390 px browser width, persistence of sources after reload, focus restore and status text the user can read without relying on color. | Ayush |
| Operations | Record observed X credits, draft latency and retries, quote freshness and RPC failure behavior in preview. Keep provider budgets and a fallback path for reading confirmed baskets. | Ayush |

## Pilot and counting

1. Recruit existing Agent ID holders with a relevant basket to read, publish or reuse. Start with a few outside holders and observe where they get stuck before widening the pilot. Track invitations, attempts, successful writes and reasons for failure. Reader usefulness and willingness to return belong in a separate product note.
2. For the team's count, scan `BasketPublished` and `BasketCopied` logs over bounded block ranges on the intended submission contract. For each log, confirm successful receipt, configured contract, direct-call sender, event actor and in-window block timestamp. Save records keyed by chain, contract, transaction hash and log index. Deduplicate by normalized eligible actor address across both event types. Use an appropriate historical RPC if a registry check is disputed.
3. Keep publication count, copy count and unique qualifying addresses separate. Exclude tests, preview, probe transactions and duplicate actors. Binance determines the official count. Observe the organizer rules on genuine activity and record the date of the team's tally. [Official participation and conduct rules](https://www.binance.com/en/support/announcement/detail/95f5dbe0ea674a48a739b59e046648bf)

## Submission evidence

- [ ] Public product URL and verified contract source on BscScan accessible without an account. Record chain ID, deploy block, deployed source commit and constructor configuration.
- [ ] Owner-permission statement agrees with the deployed source. Product wording and risk notice agree with actual capabilities. Agent ID is described as publishing and copy eligibility and attribution.
- [ ] Preferred wallet route documented and outside-holder rehearsal recorded. If Developer Mode is the working route, record organizer guidance and the out-of-band steps in the tester instructions. Keep wallet approval and sessions with the holder.
- [ ] Public basket link, publish hash and copy hash. Run `node scripts/check-public-release.mjs "$PUBLIC_BASKET_URL"` and keep its output. Demo opens the public page signed out, shows the sources, then takes a second holder through copy and reopen.
- [ ] Dated qualifying-address tally against the submitted contract and a record of counts or criteria that remain incomplete.
- [ ] Named submission owner, organizer form fields checked, submission confirmation saved. Keep readback and supported wallet instructions available during judging.

### Submission wording to review once the deployment is live

Agent Baskets lets researchers publish sourced bStocks allocations and record attributed copies. BNB Chain records the allocation and its sources. The contract checks the connected caller’s Agent ID for each publish and copy, and each holder approves their own transaction. Published records are publicly readable. The registry is immutable, with publishing and copying available to eligible callers and no administrative or custody functions.

Attach the public app URL, verified BscScan address, example basket, publish and copy transaction links, and a dated tally. State which wallet route and live data providers were exercised.

### Shikhar’s release handoff

- **Deployment.** Verify the signed creation receipt with the [deployment commands](../contracts/README.md#mainnet-preflight-and-activity-evidence). Give Ayush the confirmed address, deployment block and hash, source commit, and public BscScan link. The receipt check validates the exact creation input and on-chain runtime. Publish the source through BscScan before recording verification as complete.
- **X credential.** In an ignored local environment file that contains the project token, run `node --env-file=.env.local scripts/check-x.mjs` from the repo root. A successful run prints only recent-search status and the result count. Share the credential with Ayush privately, and record whether the hosted Desk returned real posts. [X recent search](https://docs.x.com/x-api/posts/search/introduction)
- **Holder rehearsal.** Use the [holder preflight](../contracts/README.md#mainnet-preflight-and-activity-evidence) once the public wallet address is available. Record the published basket URL, both public transaction hashes, the wallet surface and what the second holder did after reopening the copy.
- **Outreach and submission.** Keep a shared list of invited holders and completed actions. Record only the public address and transaction hash where needed to reconcile the tally. Agree who will submit and save the confirmation.

**Draft outreach for one holder**

> We’re testing Agent Baskets, a research desk for turning market posts into a sourced bStocks allocation. If you already have an Agent ID, could you try opening [basket link] and copying the allocation into your Desk? The copy is recorded on BNB Smart Chain and requires your wallet confirmation and a network fee. I’d like to know whether the sources were useful and where the flow felt unclear.
