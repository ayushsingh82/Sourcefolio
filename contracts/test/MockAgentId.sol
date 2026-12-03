// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {IAgentId} from "../src/IAgentId.sol";

contract MockAgentId is IAgentId {
    mapping(address => uint256) public balanceOf;

    function setHolder(address holder, bool eligible) external {
        balanceOf[holder] = eligible ? 1 : 0;
    }
}
