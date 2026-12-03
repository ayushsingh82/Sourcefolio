// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {IAgentId} from "./IAgentId.sol";

/// @notice Immutable research allocations published and copied by Agent ID holders.
contract AgentBaskets {
    struct Position {
        address token;
        uint16 weightBps;
        uint64 sourcePostId;
        string reason;
    }

    struct Basket {
        address author;
        uint64 createdAt;
        uint64 createdBlock;
        uint256 parentId;
        string title;
        string note;
        Position[] positions;
    }

    error InvalidConfiguration();
    error AgentIdRequired();
    error UnknownBasket(uint256 id);
    error InvalidParent(uint256 id);
    error InvalidPositionCount();
    error InvalidTitle();
    error InvalidNote();
    error InvalidPosition(uint256 index);
    error DuplicateToken(address token);
    error InvalidWeightTotal(uint256 total);
    error SelfCopy();
    error AlreadyCopied();

    event BasketPublished(uint256 indexed id, address indexed author, uint256 indexed parentId);
    event BasketCopied(uint256 indexed id, address indexed holder);

    IAgentId public immutable agentId;
    uint256 public nextId = 1;
    mapping(address token => bool) public supported;
    mapping(uint256 id => Basket) private baskets;
    mapping(uint256 id => mapping(address holder => bool)) public hasCopied;
    mapping(uint256 id => uint256) public copyCount;

    constructor(IAgentId registry, address[4] memory tokens) {
        if (address(registry).code.length == 0) revert InvalidConfiguration();
        agentId = registry;
        for (uint256 i; i < tokens.length; ++i) {
            address token = tokens[i];
            if (token == address(0) || supported[token]) revert InvalidConfiguration();
            supported[token] = true;
        }
    }

    modifier onlyHolder() {
        if (agentId.balanceOf(msg.sender) == 0) revert AgentIdRequired();
        _;
    }

    function publish(Position[] calldata positions, string calldata title, string calldata note, uint256 parentId)
        external
        onlyHolder
        returns (uint256 id)
    {
        if (bytes(title).length == 0 || bytes(title).length > 64) revert InvalidTitle();
        if (bytes(note).length > 280) revert InvalidNote();
        if (positions.length == 0 || positions.length > 4) revert InvalidPositionCount();
        if (parentId != 0 && _getBasket(parentId).author != msg.sender && !hasCopied[parentId][msg.sender]) {
            revert InvalidParent(parentId);
        }

        uint256 total;
        for (uint256 i; i < positions.length; ++i) {
            Position calldata position = positions[i];
            uint256 reasonLength = bytes(position.reason).length;
            if (
                !supported[position.token] || position.weightBps == 0 || reasonLength > 120
                    || (position.sourcePostId != 0 && reasonLength == 0)
            ) revert InvalidPosition(i);
            for (uint256 j; j < i; ++j) {
                if (positions[j].token == position.token) revert DuplicateToken(position.token);
            }
            total += position.weightBps;
        }
        if (total != 10_000) revert InvalidWeightTotal(total);

        id = nextId++;
        Basket storage basket = baskets[id];
        basket.author = msg.sender;
        basket.createdAt = uint64(block.timestamp);
        basket.createdBlock = uint64(block.number);
        basket.parentId = parentId;
        basket.title = title;
        basket.note = note;
        for (uint256 i; i < positions.length; ++i) {
            basket.positions.push(positions[i]);
        }
        emit BasketPublished(id, msg.sender, parentId);
    }

    function copy(uint256 id) external onlyHolder {
        if (_getBasket(id).author == msg.sender) revert SelfCopy();
        if (hasCopied[id][msg.sender]) revert AlreadyCopied();
        hasCopied[id][msg.sender] = true;
        ++copyCount[id];
        emit BasketCopied(id, msg.sender);
    }

    function getBasket(uint256 id) external view returns (Basket memory) {
        return _getBasket(id);
    }

    function _getBasket(uint256 id) private view returns (Basket storage) {
        if (id == 0 || id >= nextId) revert UnknownBasket(id);
        return baskets[id];
    }
}
