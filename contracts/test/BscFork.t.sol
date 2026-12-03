// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {AgentBaskets} from "../src/AgentBaskets.sol";
import {IAgentId} from "../src/IAgentId.sol";

interface ForkVm {
    function skip(bool skipTest) external;
    function readFile(string calldata path) external view returns (string memory);
    function parseJsonAddress(string calldata json, string calldata key) external pure returns (address);
    function parseJsonString(string calldata json, string calldata key) external pure returns (string memory);
    function parseJsonUint(string calldata json, string calldata key) external pure returns (uint256);
    function toString(uint256 value) external pure returns (string memory);
    function expectRevert(bytes4 selector) external;
}

interface TokenMetadata {
    function symbol() external view returns (string memory);
    function decimals() external view returns (uint8);
}

contract BscForkTest {
    ForkVm private constant VM = ForkVm(address(uint160(uint256(keccak256("hevm cheat code")))));

    function testProductionRegistryAndFourAssets() public {
        VM.skip(block.chainid != 56);
        string memory catalog = VM.readFile("../src/lib/bscCatalog.json");
        IAgentId registry = IAgentId(VM.parseJsonAddress(catalog, ".agentId"));
        require(address(registry).code.length != 0, "Agent ID registry missing");
        require(registry.balanceOf(address(this)) == 0, "Expected an unregistered local caller");

        address[4] memory assets;
        for (uint256 index; index < assets.length; ++index) {
            string memory key = string.concat(".stocks[", VM.toString(index), "]");
            assets[index] = VM.parseJsonAddress(catalog, string.concat(key, ".address"));
            TokenMetadata token = TokenMetadata(assets[index]);
            string memory expected = string.concat(VM.parseJsonString(catalog, string.concat(key, ".ticker")), "B");
            require(keccak256(bytes(token.symbol())) == keccak256(bytes(expected)), "Unexpected bStock symbol");
            require(
                token.decimals() == VM.parseJsonUint(catalog, string.concat(key, ".decimals")), "Unexpected decimals"
            );
        }

        AgentBaskets baskets = new AgentBaskets(registry, assets);
        for (uint256 index; index < assets.length; ++index) {
            require(baskets.supported(assets[index]), "Missing basket asset");
        }

        AgentBaskets.Position[] memory positions = new AgentBaskets.Position[](1);
        positions[0] = AgentBaskets.Position(assets[0], 10_000, 0, "");
        VM.expectRevert(AgentBaskets.AgentIdRequired.selector);
        baskets.publish(positions, "Fork fixture", "", 0);
    }
}
