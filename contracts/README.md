# Agent Baskets contracts

`AgentBaskets.sol` stores immutable research allocations and records one attributed copy per holder and original. The constructor fixes the Agent ID registry and four assets. It has no owner, upgrade controls, or funds-handling functions.

## Build and test

From the repository root:

```sh
pnpm contracts:abi
pnpm contracts:test
pnpm release:test
forge fmt --root contracts --check
node contracts/script/export-abi.mjs --check
```

`pnpm contracts:abi` builds the Solidity source and updates the app’s generated ABI. Its check can run after `forge build --root contracts` without changing files.

## Test against BSC state

```sh
forge test --root contracts --fork-url "https://bsc-dataseed.bnbchain.org" \
  --fork-block-number 137255103 --match-contract BscForkTest -vv
```

The fork test reads the official registry and four catalog tokens, deploys the project contract within the local fork, and confirms that the real registry rejects an unregistered caller. Use an RPC with historical state for the pinned block. A regular `pnpm contracts:test` run skips this fork test. [BNB Chain RPC endpoints](https://docs.bnbchain.org/bnb-smart-chain/developers/json_rpc/json-rpc-endpoint/)

`pnpm release:test` prints gas from local receipts. In the December 4 run, deployment used 1,890,811 gas, a two-position publication used 239,439, the maximum four-position publication used 981,485, and the first copy used 78,622. The fixture uses a mock registry. Estimate live gas and the network fee in the intended wallet before signing.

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
node contracts/script/preflight.mjs --holder "$HOLDER_ADDRESS"
node contracts/script/deployment-plan.mjs > /tmp/agent-baskets-deployment.json
node contracts/script/deployment-plan.mjs --receipt "$DEPLOY_TX_HASH" > /tmp/agent-baskets-handoff.json
node contracts/script/preflight.mjs "$BASKETS_ADDRESS" --holder "$HOLDER_ADDRESS"
node contracts/script/activity.mjs "$BASKETS_ADDRESS" "$FIRST_BLOCK" "$LAST_BLOCK" \
  2026-11-18T08:00:00Z 2026-12-09T08:00:00Z
```

`BSC_RPC_URL` optionally selects the RPC. Preflight reads the official registry and token metadata. With a deployment address, it compares the deployed runtime against the compiled artifact with the official registry, then checks all four catalog assets. The `--holder` check reads the public Agent ID balance and can run before the basket registry is deployed. The deployment plan creates an unsigned contract creation request with the official registry and exact catalog. Review it in the deployment wallet, authorize deployment there, and verify the source and constructor on BscScan. After deployment, `--receipt` checks the exact creation input, the mined address and the deployed runtime and catalog. Share the handoff JSON with Ayush. It includes the deployment block, timestamp and actual network fee in wei. Retain independent publish and copy receipts.

Use a logs-capable `BSC_RPC_URL` for the activity scan. The scanner reads an inclusive range of confirmed blocks. Add the UTC opening and closing times to include only activity at or after opening and before closing. It checks the successful receipt, exact direct caller and matching contract event, then reports publish, copy and unique-holder counts separately. It records the final block hash so a scan can be reproduced. Reconcile the team's count with the organizer's tally. [Hackathon announcement](https://www.binance.com/en-KZ/support/announcement/detail/95f5dbe0ea674a48a739b59e046648bf)

For manual BscScan verification, export the compiler input from the same checkout that generated the deployment transaction:

```sh
forge verify-contract --root contracts --chain 56 --show-standard-json-input \
  "$BASKETS_ADDRESS" src/AgentBaskets.sol:AgentBaskets > /tmp/agent-baskets-standard-input.json
```

The unsigned deployment plan includes the compiler version, EVM version, fully qualified contract name, and constructor arguments. Use its settings with the exported input. [Foundry verification reference](https://foundry-rs.github.io/foundry/forge_verify/verify/struct.VerifyArgs.html)

## Rehearse a real holder action

Use the verified deployment and a holder's own BSC address. Create a local action file with reviewed content:

```json
{
  "kind": "publish",
  "title": "My research basket",
  "note": "My public thesis.",
  "positions": [
    { "ticker": "NVDA", "weightBps": 6000 },
    { "ticker": "AMZN", "weightBps": 4000 }
  ]
}
```

Each position can include a decimal string `sourcePostId` and a short cited `reason`. For a copy, use `{"kind":"copy","id":"1"}`. Prepare the reviewed call, then validate the exact action against a submitted transaction:

```sh
node contracts/script/holder-proof.mjs "$BASKETS_ADDRESS" "$HOLDER_ADDRESS" action.json
node contracts/script/holder-proof.mjs "$BASKETS_ADDRESS" "$HOLDER_ADDRESS" action.json "$TX_HASH"
```

The first command checks eligibility, simulates the call and returns the target, zero native value, calldata and gas estimate. If the browser route is unavailable, pass those same fields into the official Agentic Wallet Developer Mode preview. Review the wallet's decoded call and fee, approve from the holder's device, then use the second command with the public hash. Record the wallet surface, app version and explicit approval separately. Keep keys, session tokens, pairing codes and preview request IDs with the holder. [Binance Developer Mode](https://web3.binance.com/en/dev-docs/products/agentic-wallet/use-cases/developer-mode#contract-calls)
