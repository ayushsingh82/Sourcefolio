// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {AgentBaskets} from "../src/AgentBaskets.sol";
import {MockAgentId} from "../test/MockAgentId.sol";

interface TestnetDeployVm {
    function startBroadcast() external;
    function stopBroadcast() external;
}

contract DeployTestnet {
    TestnetDeployVm private constant VM = TestnetDeployVm(address(uint160(uint256(keccak256("hevm cheat code")))));

    function run(address[4] calldata rehearsalAssets) external returns (MockAgentId registry, AgentBaskets baskets) {
        require(block.chainid == 97, "Use BSC testnet (97)");

        VM.startBroadcast();
        registry = new MockAgentId();
        baskets = new AgentBaskets(registry, rehearsalAssets);
        VM.stopBroadcast();
    }
}
