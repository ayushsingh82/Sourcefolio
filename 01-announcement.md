# Agent ID Hackathon (Binance Wallet x BNB Chain): official announcement

Saved from the Binance announcement "Agent ID Hackathon: Build Decentralized Applications (dApps) Around Agent ID to Win 60,000 USDC Worth of Rewards", published 2026-11-18 13:20. Site navigation and footer boilerplate were left out; everything about the hackathon is kept.

## Key dates (all UTC)

| Stage | Start | End |
|---|---|---|
| Submission | 2026-11-18 08:00 | **2026-12-09 08:00** |
| Internal review | 2026-12-09 08:00 | 2026-12-17 08:00 |
| Public review | 2026-12-17 08:00 | 2026-12-20 08:00 |

Rewards go out within 14 business days after the public announcement period, to the reward address given at submission. No registration is needed; you just submit.

## What it is

Binance Wallet and BNB Chain host the Agent ID Hackathon. Developers explore use cases for **Agent ID** in on-chain apps.

- Agent ID is the on-chain name of an **Agentic Wallet**, in the form `name.ai`.
- Each user can claim **one** Agent ID. It is **non-transferable**.
- Projects must be **deployed on BNB Chain** and **actively use Agent ID**. New and existing projects can submit.

## How to participate

1. Deploy your contract(s) on BNB Chain, **verify the source on BscScan**, and make the code **publicly open-source**.
2. Integrate Agent ID for real use cases such as access control, payments and identity.
3. During the submission period, submit: project name, website, contract address(es), Agent ID usage description, and other required materials.
4. During the submission period, actively guide Agent ID holders to interact with your contract(s).

## Eligibility

- Open to all Binance Wallet users, developers and project teams (individuals or teams).
- New and existing projects. For existing projects, **only data generated during the submission period counts**.
- Must actively use Agent ID.
- Must have smart contracts deployed on BNB Chain with source verified and open-sourced on BscScan.
- Must not violate the safety red lines below.
- Each team may submit **one** project only.

## Rewards: 60,000 USDC total

### I. Project Awards: 58,000 USDC

Each project can receive only one award.

**1. Agent ID Ecosystem Pioneer Award (29,000 USDC)**
Ranked on real on-chain data during the submission period. The Binance Wallet team computes weighted scores from metrics such as the number of Agent ID holder addresses interacting with participating contracts, and the resulting transaction volume or transaction count. Top 10 projects get rewards.

Only contract addresses submitted by participants (including token contracts) are counted, and interacting addresses must hold an Agent ID.

| Place | Per project (USDC) | Total (USDC) |
|---|---|---|
| 1st | 10,000 | 10,000 |
| 2nd | 6,000 | 6,000 |
| 3rd | 4,000 | 4,000 |
| 4th | 3,000 | 3,000 |
| 5th | 2,000 | 2,000 |
| 6th-10th | 800 | 4,000 |
| Total | | 29,000 |

**2. Agent Application Innovation Award (29,000 USDC)**
Ranked by judging-panel scores on feasibility, practicality, innovation and level of completion. Top 10 get rewards (same payout table as above).

**Eligibility: the product must already be live, with at least 30 Agent ID addresses having interacted with the participating contract(s) during the submission period.**

Notes:
- Winners of the two awards (20 projects in total) each also get one eligibility spot to claim a two-digit Agent ID. Higher-ranking projects get priority.
- Exceptionally outstanding winners may be featured on the Binance Wallet Agentic Wallet ecosystem page and included in future Agent ID ecosystem campaigns.

### Innovation Award judging

Panel: representatives from Binance Wallet, BNB Chain and related technical and ecosystem fields. 100-point system:

| Dimension | Weight | Criteria |
|---|---|---|
| Agent ID Application Depth | 30% | Is Agent ID genuinely integrated into the product's core functionality and business flow, with real application value? |
| Practicality & Feasibility | 25% | Does it address a real need, and is the use case reasonable and feasible? |
| Product Completion | 25% | Is it live, with complete core features available to try? |
| Innovation | 20% | Does it explore new Agent ID use cases, with differentiation? |

Process: eligibility review, then project evaluation and scoring, then result confirmation, then announcement. Ties are broken by depth of Agent ID integration, then product completion. Binance Wallet can verify eligibility, materials and results, and the panel has sole discretion over final scores.

### II. Community Promotion Campaign: 2,000 USDC

**Agent Ecosystem Promotion Award.** Post original content on X about participating projects you like (views, analysis, product experience, use-case insights). Include the hashtags **#BinanceWalletHackathon** and **#AgenticWallet**, and submit the X link through the official campaign survey. The team picks 20 winners by post quality, who share the 2,000 USDC equally.

## Safety red lines (violation means immediate disqualification)

1. **No web-based QR code login for Agentic Wallet.** No scanning QR codes or entering pairing codes on third-party websites to sign in, and no storing users' login sessions on servers to place orders on their behalf.
2. For any operation involving user assets (transfers, trades, approvals), the project's **skills must not contain prompts that try to bypass user transaction confirmation**. Users must be able to see and confirm such actions themselves.
3. **No unauthorized asset transfers**: no scheduled collection, no automatic transfers to fixed addresses, no bundled extra transfers in transactions, no soliciting unlimited approvals without the user's knowledge.
4. **Contracts must be open-source with disclosed owner permissions.** Permissions such as minting, changing tax rates, pausing trading, freezing assets or withdrawing user funds must be clearly documented.
5. **No impersonation of the Binance brand.** Project, token and domain names must not use "Binance" or "BNB" to impersonate the official brand.
6. **No collection of sensitive credentials**: no seed phrases, private keys, API secrets or pairing codes.
7. **No promised returns.** Terms like "passive income" or "automatic money-making" are prohibited.
8. **Products involving trading must display risk warnings** on the page.
9. **Agent ID must not be packaged as a tool for "looking up other people's wallets by name."**

Also: Binance Wallet can disqualify projects showing abnormal behavior, including malicious volume manipulation, mass account registration for interactions, or other signs of market manipulation.

## Developer resources

### Agent ID

| Resource | Description |
|---|---|
| Agent ID contract (BNB Chain) | `0x60b9262456de011f7d15a54cdd8c48baaa8b022f`. Name: SPACE ID Agent ID, symbol `AI`, ERC-721, non-transferable |
| Check if an address holds an Agent ID | Call `balanceOf(address)` on the contract; a result greater than 0 means it holds one |
| Claim an Agent ID | Only inside the Binance App: Wallet > homepage banner > Agent ID |

### Agentic Wallet

- Product introduction: https://web3.binance.com/en/dev-docs/products/agentic-wallet/introduction
- Installation and login: https://web3.binance.com/en/dev-docs/products/agentic-wallet/install
- Skills: https://github.com/binance/binance-skills-hub/tree/main/skills/binance-web3/binance-agentic-wallet
- Binance Web3 developer docs (market data, trading, on-chain data APIs): https://web3.binance.com/en/dev-docs

### Agent OS

- Homepage: https://www.binance.com/en/agent-os
- Binance MCP integration docs: https://developers.binance.com/en/docs/agent-native/mcp-server/agentic

Agent OS is a developer platform that connects compatible AI apps and agents to Binance-supported features through user-controllable permissions. It combines Binance APIs, Binance Wallet Agentic Hub, Binance x402, Binance Skill Hub and Model Context Protocol (MCP) support.

### BNB Agent Studio

- Docs: https://docs.bnbchain.org/developer-kit/bnbchain-studio/
- Quickstart: https://docs.bnbchain.org/developer-kit/bnbchain-studio/quickstart/

## Terms and conditions (summary)

- Governed by the Activity Terms plus the Binance Terms and Conditions for Prize Promotions, Binance Wallet Terms and Binance Privacy Notice (in that order of precedence after the Activity Terms).
- Only users with an active Binance Account are eligible. Tokens are not distributed to users who delete or deactivate their Binance Wallet or Account.
- Third-party services and dApps are independent; Binance Wallet does not guarantee their security or performance.
- Cheating can be reported to audit@binance.com; verified reports earn a reward.
- Binance has final say on winners and rankings, and can change or cancel the event at any time.
- Binance Wallet can cancel reward eligibility for Terms of Use breaches or tampering with wallet code.

### Agentic Wallet disclaimer (important for design)

The Agentic Wallet is a dedicated **keyless wallet** in which AI agents act on the user's behalf. It uses **Secure Auto Sign**: once authorised, transactions can execute **without individual confirmations**. It is separate from the user's existing Binance MPC Wallet. Users are responsible for permissions, limits and monitoring. AI output can be wrong, and Binance does not guarantee outcomes of agent actions. Digital asset prices are volatile. Not financial advice.

## Other items seen on the page (relevant to RWA / stocks)

Latest articles listed on the page:

- Binance Will Add 3 bStocks Tokenized Securities as Collateral Assets (2026-12-01)
- Binance Exchange Adds New Tencent, Minimax, and Z.AI bStocks Trading Pairs on Spot/Convert and Extends Zero Maker Fee Promotion (2026-12-01)
- Binance Wallet to Discontinue Support for Zeta
- December Affiliate Dual-Star Program and December Referral Tournament (prize pools in USDC)

The top navigation also has a **TradFi** tab (marked New).
