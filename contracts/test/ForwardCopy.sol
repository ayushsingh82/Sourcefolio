// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {AgentBaskets} from "../src/AgentBaskets.sol";

contract ForwardCopy {
    function copy(AgentBaskets baskets, uint256 id) external {
        baskets.copy(id);
    }
}
