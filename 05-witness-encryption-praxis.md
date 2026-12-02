# Witness encryption and Praxis: what it is, and what we can honestly do with it

Written 2026-12-01 from web search. I have **not** read the PDF or reviewed the proofs; numbers below are the authors' claims as reported. Primary source: https://eprint.iacr.org/2026/2971

## What witness encryption is

You encrypt a message to a **statement**, not to a key. Anyone who can supply a valid **witness** (a proof that the statement is true) can decrypt; nobody else can. Example: "lock this secret so it opens only for someone who can prove transaction X happened on chain Y."

It was a theory object for years. Praxis is the first claimed **practical** scheme for general NP statements.

## Praxis, in short

- Authors: David Tse (Stanford, Byzantine Research), Nikhil Vanjani, Psi Vesely. ePrint 2026/2971, posted around Nov 21-23, 2026.
- Starts from the rank-gap template of the recent Hair-Sahai feasibility result and shrinks it a lot.
- Security: proved extractable in the bilinear generic group and random oracle models, under Module-SIS. Needs an **honest trusted setup**; one outlet notes that whoever holds the setup secret could forge proofs and open locked funds.
- Reported numbers (100-bit key, 100-bit security, same Groth16 statement): ciphertext from over 110 billion GiB to **7.88 GiB**, encrypt and decrypt in **seconds on a laptop**, using about **12 GB / 5 GB of memory**. The paper claims over ten orders of magnitude smaller ciphertext and over six orders cheaper decryption than the earlier constructions.
- Pitched use: **trust-minimised Bitcoin bridges and atomic swaps.** A BTC-unlocking secret is locked to a statement proving a withdrawal was handled correctly on another network. That use case is commentary from news coverage, not something the paper itself delivers.
- Early-stage research, not a product. There is a community **Go/BN254 prototype** (`redstar-systems/praxis-demo`, toy tiers plus a 2-of-2 Bitcoin Signet Taproot vault demo) and a Lean 4 formalization mentioned in a GitHub issue. I have not run or audited either.

## Why it does not fit a hackathon app

- A 7.88 GiB ciphertext cannot go in a transaction, a mini app, or a browser session.
- Needs a trusted setup and 5-12 GB of RAM per operation.
- No SDK, no testnet contracts, no audits.
- Neither hackathon asks for it, and claiming to "use witness encryption" without actually shipping it would be false.

## What we can honestly do instead

| Option | Real today? | Fit |
|---|---|---|
| **Sealed baskets with time-lock encryption.** A caller publishes a basket that stays hidden until a chosen time, so followers can't front-run it. Time-lock encryption (drand "tlock", from the League of Entropy beacon) exists and has JS libraries. **Verify the library and its current status before relying on it.** | Yes, but it is time-lock, **not** witness encryption | Good story: "calls are sealed until the market opens, then verifiable." Adds work and a new trust assumption (the beacon). |
| **Sealed baskets, commit-reveal** (hash on chain now, reveal later) | Yes, trivial | Cheaper than tlock; the author has to reveal, so it isn't enforced. |
| **Praxis as a roadmap line** in the README or pitch: "conditional baskets released only against a proof (e.g. an earnings result or a price condition) once practical witness encryption is deployable" | Honest if worded as future work | Shows awareness; costs nothing. |
| **Read the prototype** and write a one-page explainer for the team | Yes | Learning only; no product value this week. |

## Recommendation

1. **Don't build on Praxis for either deadline.** It adds risk and no score.
2. If you want an encryption feature, do **commit-reveal first** (an hour of work), and consider tlock only if the core is done and the library checks out.
3. Put one honest sentence in the roadmap: "Future: conditional baskets via witness encryption, as practical schemes like Praxis mature."
4. Revisit after the hackathons; if you want to explore it for real, the first concrete step is running the prototype and measuring what the toy tiers actually cost.

## Sources

- [Praxis: Practical Witness Encryption for NP (IACR ePrint 2026/2971)](https://eprint.iacr.org/2026/2971)
- [David Tse and Byzantine Research unveil Praxis (Crypto Briefing)](https://cryptobriefing.com/praxis-practical-witness-encryption-np/)
- [praxis-demo: Go/BN254 prototype (GitHub)](https://github.com/redstar-systems/praxis-demo)
- [Lean 4 formalization discussion (terrane issue #44)](https://github.com/brittonr/terrane/issues/44)
- [Stanford Researchers Slash Witness Encryption Storage to 7.88 GiB (BigGo Finance)](https://finance.biggo.com/news/a639fe0d-912f-4d55-93d0-5f3d6e9b6fc7)
- [Can Bitcoin Bridges Work Without a Custodian? (Securities.io)](https://www.securities.io/praxis-witness-encryption-bitcoin-bridges/)
- [Bitcoin Developers Get a Cheaper Path to Trustless Bridges With Stanford's Praxis (Blockonomi)](https://blockonomi.com/bitcoin-developers-get-a-cheaper-path-to-trustless-bridges-with-stanfords-praxis)
- [Researchers Unveil Encryption Breakthrough With Major Implications for Bitcoin (Coinspectator)](https://coinspectator.com/bitcoin-com/2026/11/24/researchers-unveil-encryption-breakthrough-with-major-implications-for-bitcoin/)
