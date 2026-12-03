# Agent Baskets contracts

`AgentBaskets.sol` stores immutable research allocations and records one attributed copy per holder and original. The constructor fixes the Agent ID registry and four assets. It has no owner, upgrade controls, or funds-handling functions.

## Build and test

From the repository root:

```sh
pnpm contracts:abi
pnpm contracts:test
forge fmt --root contracts --check
node contracts/script/export-abi.mjs --check
```

`pnpm contracts:abi` builds the Solidity source and updates the app’s generated ABI. Its check can run after `forge build --root contracts` without changing files.

## Test the app with Anvil

Start `anvil --chain-id 56`. In another terminal from the repository root:

```sh
pnpm contracts:abi
node contracts/script/local-fixture.mjs --seed
```

Copy the printed variables into your local app environment and run `pnpm dev`. `--seed` creates a two-position publication and a copy so you can open `/explore` immediately. Omit it to start with an empty registry. The first two unlocked Anvil wallets are mock holders. Subsequent accounts exercise the ineligible state. Use a test wallet profile with the local RPC and disposable Anvil keys. The fixture refuses non-loopback RPCs.

In the Desk, publish a manually reviewed basket from the first wallet. Open its link signed out, then copy it using the other wallet. Open the copy in the Desk and reload to check the saved allocation and source IDs. The fixture records local transactions with mock eligibility and synthetic research sources.

## Mainnet preflight and activity evidence

```sh
node contracts/script/preflight.mjs
node contracts/script/deployment-plan.mjs > /tmp/agent-baskets-deployment.json
node contracts/script/preflight.mjs "$BASKETS_ADDRESS" "$HOLDER_ADDRESS"
node contracts/script/activity.mjs "$BASKETS_ADDRESS" "$FIRST_BLOCK" "$LAST_BLOCK"
```

`BSC_RPC_URL` optionally selects the RPC. Preflight reads the official registry and token metadata. With a deployment address, it also checks that the contract uses the official registry and accepts all four catalog assets. With a holder address, it checks the holder’s Agent ID balance. The deployment plan creates an unsigned contract creation request with the official registry and exact catalog. Review it in the deployment wallet, authorize deployment there, and verify the source and constructor on BscScan. Retain independent publish and copy receipts.

The activity scan covers an inclusive block range and outputs publication and copy events with their transaction hashes. It deduplicates the holder addresses across both actions. Use confirmed blocks within the submission window on the registered deployment and reconcile the result with the organizer’s count.
