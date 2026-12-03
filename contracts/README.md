# Agent Baskets contracts

This Foundry project lives beside the Next.js app. `src/IAgentId.sol` defines the registry read used to check holder eligibility. `src/` is for Solidity, `test/` is for Foundry tests, and `script/` is for deployment scripts as they are added.

From the repository root:

```sh
forge fmt --root contracts --check
forge build --root contracts
```

The basket registry, its ABI handoff, and mainnet verification are planned in the [technical design](../docs/architecture.md) and [feature plan](../docs/features.md#phase-1--research-mvp).
