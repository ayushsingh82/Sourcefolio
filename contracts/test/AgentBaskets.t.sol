// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {AgentBaskets} from "../src/AgentBaskets.sol";
import {IAgentId} from "../src/IAgentId.sol";
import {MockAgentId} from "./MockAgentId.sol";

interface Vm {
    function prank(address caller) external;
    function expectRevert(bytes4 selector) external;
    function expectPartialRevert(bytes4 selector) external;
    function expectEmit(bool topic1, bool topic2, bool topic3, bool data, address emitter) external;
}

contract AgentBasketsTest {
    event BasketPublished(uint256 indexed id, address indexed author, uint256 indexed parentId);
    event BasketCopied(uint256 indexed id, address indexed holder);

    Vm private constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));
    address private constant AUTHOR = address(11);
    address private constant COPIER = address(12);
    address private constant VISITOR = address(13);
    address[4] private tokens = [address(21), address(22), address(23), address(24)];

    AgentBaskets private baskets;
    MockAgentId private identity;

    function setUp() public {
        identity = new MockAgentId();
        identity.setHolder(AUTHOR, true);
        identity.setHolder(COPIER, true);
        baskets = new AgentBaskets(identity, tokens);
    }

    function testConstructorRejectsInvalidRegistryAndCatalog() public {
        vm.expectRevert(AgentBaskets.InvalidConfiguration.selector);
        new AgentBaskets(IAgentId(VISITOR), tokens);

        address[4] memory invalidCatalog = tokens;
        invalidCatalog[1] = address(0);
        vm.expectRevert(AgentBaskets.InvalidConfiguration.selector);
        new AgentBaskets(identity, invalidCatalog);

        invalidCatalog[1] = invalidCatalog[0];
        vm.expectRevert(AgentBaskets.InvalidConfiguration.selector);
        new AgentBaskets(identity, invalidCatalog);
    }

    function testPublishRejectsZeroAndFivePositionsAndOversizedTitle() public {
        vm.expectRevert(AgentBaskets.InvalidPositionCount.selector);
        _send(new AgentBaskets.Position[](0), "Empty basket");

        vm.expectRevert(AgentBaskets.InvalidPositionCount.selector);
        _send(new AgentBaskets.Position[](5), "Too many positions");

        vm.expectRevert(AgentBaskets.InvalidTitle.selector);
        _send(_positions(), string(new bytes(65)));
        require(baskets.nextId() == 1, "Rejected publications must not consume IDs");
    }

    function testFuzzExactWeightsRoundTrip(uint16 input) public {
        uint16 firstWeight = uint16(uint256(input) % 9_999 + 1);
        uint16 secondWeight = 10_000 - firstWeight;
        AgentBaskets.Position[] memory positions = _positions();
        positions[0].weightBps = firstWeight;
        positions[1].weightBps = secondWeight;

        vm.prank(AUTHOR);
        uint256 id = baskets.publish(positions, "Weighted basket", "", 0);
        AgentBaskets.Basket memory record = baskets.getBasket(id);
        require(record.positions[0].weightBps == firstWeight, "First weight changed");
        require(record.positions[1].weightBps == secondWeight, "Second weight changed");

        positions[1].weightBps = secondWeight + 1;
        vm.expectPartialRevert(AgentBaskets.InvalidWeightTotal.selector);
        _send(positions, "Overweight basket");
        require(baskets.nextId() == id + 1, "Rejected allocation must not consume an ID");
    }

    function testPublishCopyAndFork() public {
        vm.expectEmit(true, true, true, true, address(baskets));
        emit BasketPublished(1, AUTHOR, 0);
        uint256 id = _publish(AUTHOR, 0);
        require(id == 1 && baskets.nextId() == 2);
        AgentBaskets.Basket memory record = baskets.getBasket(id);
        require(record.author == AUTHOR && record.createdBlock == block.number && record.createdAt == block.timestamp);
        require(record.positions.length == 2 && record.parentId == 0);
        require(record.positions[0].token == tokens[0] && record.positions[0].weightBps == 6_000);
        require(
            record.positions[0].sourcePostId == 123
                && keccak256(bytes(record.positions[0].reason)) == keccak256("Source")
        );
        require(record.positions[1].weightBps == 4_000);

        vm.expectPartialRevert(AgentBaskets.InvalidParent.selector);
        _publish(COPIER, id);
        vm.expectEmit(true, true, true, true, address(baskets));
        emit BasketCopied(id, COPIER);
        vm.prank(COPIER);
        baskets.copy(id);
        require(baskets.hasCopied(id, COPIER) && baskets.copyCount(id) == 1);

        uint256 forkId = _publish(COPIER, id);
        require(baskets.getBasket(forkId).parentId == id);
        uint256 revisionId = _publish(AUTHOR, id);
        require(baskets.getBasket(revisionId).parentId == id);
        require(keccak256(abi.encode(baskets.getBasket(id))) == keccak256(abi.encode(record)), "Original changed");

        vm.expectRevert(AgentBaskets.AlreadyCopied.selector);
        vm.prank(COPIER);
        baskets.copy(id);
        vm.expectRevert(AgentBaskets.SelfCopy.selector);
        vm.prank(AUTHOR);
        baskets.copy(id);
        require(baskets.copyCount(id) == 1);
    }

    function testAgentIdRequiredForWritesButNotReads() public {
        vm.expectRevert(AgentBaskets.AgentIdRequired.selector);
        _publish(VISITOR, 0);
        uint256 id = _publish(AUTHOR, 0);
        identity.setHolder(COPIER, false);
        vm.expectRevert(AgentBaskets.AgentIdRequired.selector);
        vm.prank(COPIER);
        baskets.copy(id);
        vm.prank(VISITOR);
        require(baskets.getBasket(id).author == AUTHOR);
    }

    function testUnknownBasketCannotBeReadCopiedOrUsedAsParent() public {
        vm.expectPartialRevert(AgentBaskets.UnknownBasket.selector);
        baskets.getBasket(0);
        vm.expectPartialRevert(AgentBaskets.UnknownBasket.selector);
        vm.prank(AUTHOR);
        baskets.copy(1);
        vm.expectPartialRevert(AgentBaskets.UnknownBasket.selector);
        _publish(AUTHOR, 1);
    }

    function testRejectsInvalidAllocationsAndByteLimits() public {
        AgentBaskets.Position[] memory positions = _positions();
        vm.expectRevert(AgentBaskets.InvalidTitle.selector);
        _send(positions, "");
        positions[0].reason = string(new bytes(121));
        vm.expectPartialRevert(AgentBaskets.InvalidPosition.selector);
        _send(positions, "Test");
        positions[0].reason = "";
        vm.expectPartialRevert(AgentBaskets.InvalidPosition.selector);
        _send(positions, "Test");
        positions[0].sourcePostId = 0;
        positions[1].token = tokens[0];
        vm.expectPartialRevert(AgentBaskets.DuplicateToken.selector);
        _send(positions, "Test");
        positions[1].token = VISITOR;
        vm.expectPartialRevert(AgentBaskets.InvalidPosition.selector);
        _send(positions, "Test");
        positions[1].token = tokens[1];
        positions[1].weightBps = 3_999;
        vm.expectPartialRevert(AgentBaskets.InvalidWeightTotal.selector);
        _send(positions, "Test");
        require(baskets.nextId() == 1);
    }

    function testRejectsZeroWeightAndOversizedNote() public {
        AgentBaskets.Position[] memory positions = _positions();
        positions[0].weightBps = 0;
        positions[1].weightBps = 10_000;
        vm.expectPartialRevert(AgentBaskets.InvalidPosition.selector);
        _send(positions, "Zero weight");

        positions[0].weightBps = 6_000;
        positions[1].weightBps = 4_000;
        // 94 three-byte characters cross the 280-byte bound even though their count does not.
        bytes memory note = new bytes(282);
        for (uint256 index; index < note.length; index += 3) {
            note[index] = 0xE2;
            note[index + 1] = 0x82;
            note[index + 2] = 0xAC;
        }
        vm.expectRevert(AgentBaskets.InvalidNote.selector);
        vm.prank(AUTHOR);
        baskets.publish(positions, "Long note", string(note), 0);
    }

    function testMaxPayloadUpToFourPositions() public {
        AgentBaskets.Position[] memory positions = new AgentBaskets.Position[](4);
        for (uint256 i; i < positions.length; ++i) {
            positions[i] = AgentBaskets.Position(tokens[i], 2500, 123, string(new bytes(120)));
        }
        vm.prank(AUTHOR);
        uint256 id = baskets.publish(positions, string(new bytes(64)), string(new bytes(280)), 0);
        require(baskets.getBasket(id).positions.length == 4 && bytes(baskets.getBasket(id).note).length == 280);
    }

    function _positions() private view returns (AgentBaskets.Position[] memory positions) {
        positions = new AgentBaskets.Position[](2);
        positions[0] = AgentBaskets.Position(tokens[0], 6000, 123, "Source");
        positions[1] = AgentBaskets.Position(tokens[1], 4000, 456, "Other source");
    }

    function _publish(address caller, uint256 parentId) private returns (uint256) {
        AgentBaskets.Position[] memory positions = _positions();
        vm.prank(caller);
        return baskets.publish(positions, "Two stocks", "My research", parentId);
    }

    function _send(AgentBaskets.Position[] memory positions, string memory title) private {
        vm.prank(AUTHOR);
        baskets.publish(positions, title, "", 0);
    }
}
