// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import { Test } from "forge-std/Test.sol";
import { UmbraBridge } from "../src/core/UmbraBridge.sol";
import { IUmbraBridge } from "../src/interfaces/IUmbraBridge.sol";
import { PrivacyPool } from "../src/core/PrivacyPool.sol";
import { ConfidentialCompute } from "../src/core/ConfidentialCompute.sol";
import { MockToken } from "../src/mock/MockToken.sol";

contract UmbraBridgeTest is Test {
    UmbraBridge public bridge;
    PrivacyPool public pool;
    ConfidentialCompute public cc;
    MockToken public token;

    address public alice = makeAddr("alice");
    address public bob = makeAddr("bob");
    address public eve = makeAddr("eve");
    uint256 public constant BRIDGE_AMOUNT = 100 ether;

    event BridgeInitiated(
        bytes32 indexed transferId,
        address indexed sender,
        address token,
        uint256 destChainId,
        bool isPrivate,
        uint256 timestamp
    );

    event TransferCompleted(
        bytes32 indexed transferId,
        address indexed recipient,
        uint256 amount,
        uint256 timestamp
    );

    event TransferCancelled(bytes32 indexed transferId);
    event RefundClaimed(bytes32 indexed transferId);

    function setUp() public {
        cc = new ConfidentialCompute();
        pool = new PrivacyPool();
        bridge = new UmbraBridge(address(pool), address(cc));
        token = new MockToken();

        pool.setBridge(address(bridge));
        cc.authorizeCaller(address(bridge));

        bridge.addSupportedToken(address(token));
        bridge.addSupportedChain(114);

        token.mint(alice, 1000 ether);
        token.mint(bob, 1000 ether);

        vm.deal(alice, 100 ether);
        vm.deal(bob, 100 ether);
    }

    function testInitiateBridgePublic() public {
        vm.startPrank(alice);
        token.approve(address(bridge), BRIDGE_AMOUNT);

        bytes32 transferId = bridge.initiateBridge{ value: 0.3 ether }(
            address(token),
            BRIDGE_AMOUNT,
            114,
            bob,
            false
        );

        assertTrue(transferId != bytes32(0), "transferId should not be zero");
        vm.stopPrank();
    }

    function testInitiateBridgePrivate() public {
        vm.startPrank(alice);
        token.approve(address(bridge), BRIDGE_AMOUNT);

        bytes32 transferId = bridge.initiateBridge{ value: 0.3 ether }(
            address(token),
            BRIDGE_AMOUNT,
            114,
            bob,
            true
        );

        assertTrue(transferId != bytes32(0), "transferId should not be zero");

        IUmbraBridge.Transfer memory t = bridge.getTransfer(transferId);
        assertTrue(t.isPrivate, "should be private");
        assertTrue(t.encryptedData.length > 0, "should have encrypted data");
        vm.stopPrank();
    }

    function testCompleteTransfer() public {
        vm.startPrank(alice);
        token.approve(address(bridge), BRIDGE_AMOUNT);
        bytes32 transferId = bridge.initiateBridge{ value: 0.3 ether }(
            address(token),
            BRIDGE_AMOUNT,
            114,
            bob,
            false
        );
        vm.stopPrank();

        vm.prank(bridge.owner());
        bridge.completeTransfer(transferId, "");

        IUmbraBridge.Transfer memory t = bridge.getTransfer(transferId);
        assertEq(uint256(t.status), uint256(IUmbraBridge.TransferStatus.Completed), "should be completed");
    }

    function testCompleteTransferPrivate() public {
        vm.startPrank(alice);
        token.approve(address(bridge), BRIDGE_AMOUNT);
        bytes32 transferId = bridge.initiateBridge{ value: 0.3 ether }(
            address(token),
            BRIDGE_AMOUNT,
            114,
            bob,
            true
        );
        vm.stopPrank();

        IUmbraBridge.Transfer memory t1 = bridge.getTransfer(transferId);
        bytes memory proof = t1.encryptedData;

        vm.prank(bridge.owner());
        bridge.completeTransfer(transferId, proof);

        IUmbraBridge.Transfer memory t2 = bridge.getTransfer(transferId);
        assertEq(uint256(t2.status), uint256(IUmbraBridge.TransferStatus.Completed), "should be completed");
    }

    function testInitiateBridgeCommitment() public {
        bytes32 secret = keccak256("test-secret");
        bytes32 commitment = keccak256(abi.encodePacked(secret, bob));

        vm.startPrank(alice);
        token.approve(address(bridge), BRIDGE_AMOUNT);
        bytes32 transferId = bridge.initiateBridgePrivate{ value: 0.3 ether }(
            address(token),
            BRIDGE_AMOUNT,
            114,
            commitment
        );
        vm.stopPrank();

        IUmbraBridge.Transfer memory t = bridge.getTransfer(transferId);
        assertTrue(t.isPrivate, "should be private");
        assertEq(t.recipient, address(0), "recipient must be hidden");
        assertEq(t.recipientCommitment, commitment, "commitment stored");
        assertTrue(t.encryptedData.length > 0, "amount encrypted");
    }

    function testClaimTransferWithSecret() public {
        bytes32 secret = keccak256("test-secret");
        bytes32 commitment = keccak256(abi.encodePacked(secret, bob));

        vm.startPrank(alice);
        token.approve(address(bridge), BRIDGE_AMOUNT);
        bytes32 transferId = bridge.initiateBridgePrivate{ value: 0.3 ether }(
            address(token),
            BRIDGE_AMOUNT,
            114,
            commitment
        );
        vm.stopPrank();

        uint256 balanceBefore = token.balanceOf(bob);
        vm.prank(alice);
        bridge.claimTransfer(transferId, secret, bob);
        uint256 balanceAfter = token.balanceOf(bob);

        assertEq(balanceAfter - balanceBefore, BRIDGE_AMOUNT, "recipient should receive funds");
        IUmbraBridge.Transfer memory t = bridge.getTransfer(transferId);
        assertEq(uint256(t.status), uint256(IUmbraBridge.TransferStatus.Completed), "should be completed");
        assertEq(t.recipient, bob, "recipient revealed at claim");
    }

    function testClaimTransferWrongSecret() public {
        bytes32 secret = keccak256("test-secret");
        bytes32 commitment = keccak256(abi.encodePacked(secret, bob));

        vm.startPrank(alice);
        token.approve(address(bridge), BRIDGE_AMOUNT);
        bytes32 transferId = bridge.initiateBridgePrivate{ value: 0.3 ether }(
            address(token),
            BRIDGE_AMOUNT,
            114,
            commitment
        );
        vm.stopPrank();

        vm.expectRevert("UmbraBridge: invalid secret");
        vm.prank(eve);
        bridge.claimTransfer(transferId, keccak256("wrong-secret"), bob);
    }

    function testOwnerCannotClaimCommitmentTransfer() public {
        bytes32 secret = keccak256("test-secret");
        bytes32 commitment = keccak256(abi.encodePacked(secret, bob));

        vm.startPrank(alice);
        token.approve(address(bridge), BRIDGE_AMOUNT);
        bytes32 transferId = bridge.initiateBridgePrivate{ value: 0.3 ether }(
            address(token),
            BRIDGE_AMOUNT,
            114,
            commitment
        );
        vm.stopPrank();

        address owner = bridge.owner();
        vm.expectRevert("UmbraBridge: commitment transfer");
        vm.prank(owner);
        bridge.completeTransfer(transferId, "");
    }

    function testCancelTransfer() public {
        vm.startPrank(alice);
        token.approve(address(bridge), BRIDGE_AMOUNT);
        bytes32 transferId = bridge.initiateBridge{ value: 0.3 ether }(
            address(token),
            BRIDGE_AMOUNT,
            114,
            bob,
            false
        );
        vm.stopPrank();

        vm.warp(block.timestamp + 2 days);

        vm.prank(alice);
        bridge.cancelTransfer(transferId);

        IUmbraBridge.Transfer memory t = bridge.getTransfer(transferId);
        assertEq(uint256(t.status), uint256(IUmbraBridge.TransferStatus.Cancelled), "should be cancelled");
    }

    function testClaimRefund() public {
        vm.startPrank(alice);
        token.approve(address(bridge), BRIDGE_AMOUNT);
        bytes32 transferId = bridge.initiateBridge{ value: 0.3 ether }(
            address(token),
            BRIDGE_AMOUNT,
            114,
            bob,
            false
        );
        vm.stopPrank();

        vm.warp(block.timestamp + 2 days);

        vm.prank(alice);
        bridge.cancelTransfer(transferId);

        uint256 balanceBefore = token.balanceOf(alice);
        vm.prank(alice);
        bridge.claimRefund(transferId);
        uint256 balanceAfter = token.balanceOf(alice);

        assertEq(balanceAfter - balanceBefore, BRIDGE_AMOUNT, "should refund full amount");
    }

    function testInsufficientFee() public {
        vm.startPrank(alice);
        token.approve(address(bridge), BRIDGE_AMOUNT);

        vm.expectRevert("UmbraBridge: insufficient fee");
        bridge.initiateBridge{ value: 0 }(
            address(token),
            BRIDGE_AMOUNT,
            114,
            bob,
            false
        );
        vm.stopPrank();
    }

    function testUnsupportedToken() public {
        vm.startPrank(alice);
        vm.expectRevert("UmbraBridge: unsupported token");
        bridge.initiateBridge{ value: 0.3 ether }(
            address(0xdead),
            BRIDGE_AMOUNT,
            114,
            bob,
            false
        );
        vm.stopPrank();
    }

    function testPausedContract() public {
        vm.prank(bridge.owner());
        bridge.pauseContract();

        vm.startPrank(alice);
        token.approve(address(bridge), BRIDGE_AMOUNT);

        vm.expectRevert();
        bridge.initiateBridge{ value: 0.3 ether }(
            address(token),
            BRIDGE_AMOUNT,
            114,
            bob,
            false
        );
        vm.stopPrank();
    }

    function testAccessControl() public {
        vm.startPrank(alice);
        token.approve(address(bridge), BRIDGE_AMOUNT);
        bytes32 transferId = bridge.initiateBridge{ value: 0.3 ether }(
            address(token),
            BRIDGE_AMOUNT,
            114,
            bob,
            false
        );
        vm.stopPrank();

        vm.expectRevert();
        vm.prank(alice);
        bridge.completeTransfer(transferId, "");
    }

    function testGetTransfer() public {
        vm.startPrank(alice);
        token.approve(address(bridge), BRIDGE_AMOUNT);
        bytes32 transferId = bridge.initiateBridge{ value: 0.3 ether }(
            address(token),
            BRIDGE_AMOUNT,
            114,
            bob,
            false
        );
        vm.stopPrank();

        IUmbraBridge.Transfer memory t = bridge.getTransfer(transferId);
        assertEq(t.sender, alice);
        assertEq(t.token, address(token));
        assertEq(t.amount, BRIDGE_AMOUNT);
        assertEq(t.destChainId, 114);
        assertEq(t.recipient, bob);
    }

    function testCalculateFee() public view {
        uint256 fee = bridge.calculateFee(1000 ether);
        assertEq(fee, 3 ether);
    }

    function testGetStats() public {
        vm.startPrank(alice);
        token.approve(address(bridge), BRIDGE_AMOUNT * 2);
        bridge.initiateBridge{ value: 0.3 ether }(address(token), BRIDGE_AMOUNT, 114, bob, false);
        bridge.initiateBridge{ value: 0.3 ether }(address(token), BRIDGE_AMOUNT, 114, bob, false);
        vm.stopPrank();

        (uint256 volume, uint256 count) = bridge.getStats();
        assertEq(volume, BRIDGE_AMOUNT * 2);
        assertEq(count, 2);
    }
}
