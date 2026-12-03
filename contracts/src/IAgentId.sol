// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

interface IAgentId {
    function balanceOf(address holder) external view returns (uint256);
}
