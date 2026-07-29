// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import { Test } from "forge-std/Test.sol";
import { PrivacyPool } from "../src/core/PrivacyPool.sol";
import { IPrivacyPool } from "../src/interfaces/IPrivacyPool.sol";
import { MockToken } from "../src/mock/MockToken.sol";

contract PrivacyPoolTest is Test {
    PrivacyPool public pool;
    MockToken public token;

    address public alice = makeAddr("alice");
    address public bob = makeAddr("bob");
    uint256 public constant LIQ_AMOUNT = 1000 ether;

    event LiquidityAdded(
        address indexed provider,
        address indexed token,
        uint256 amount,
        uint256 shares,
        bool isPrivate,
        uint256 timestamp
    );

    function setUp() public {
        pool = new PrivacyPool();
        token = new MockToken();

        token.mint(alice, 10000 ether);
        token.mint(bob, 10000 ether);
    }

    function testAddLiquidity() public {
        vm.startPrank(alice);
        token.approve(address(pool), LIQ_AMOUNT);

        uint256 shares = pool.addLiquidity(address(token), LIQ_AMOUNT, false);
        assertEq(shares, LIQ_AMOUNT, "shares should equal deposit for first LP");

        IPrivacyPool.LPPosition memory pos = pool.getLPPosition(alice);
        assertEq(pos.shares, LIQ_AMOUNT);
        assertEq(pos.amountDeposited, LIQ_AMOUNT);
        vm.stopPrank();
    }

    function testAddPrivateLiquidity() public {
        vm.startPrank(alice);
        token.approve(address(pool), LIQ_AMOUNT);
        uint256 shares = pool.addLiquidity(address(token), LIQ_AMOUNT, true);
        assertTrue(shares > 0, "should get shares");

        IPrivacyPool.LPPosition memory pos = pool.getLPPosition(alice);
        assertTrue(pos.isPrivate, "should be private LP");
        vm.stopPrank();
    }

    function testRemoveLiquidity() public {
        vm.startPrank(alice);
        token.approve(address(pool), LIQ_AMOUNT);
        uint256 shares = pool.addLiquidity(address(token), LIQ_AMOUNT, false);
        vm.stopPrank();

        uint256 balanceBefore = token.balanceOf(alice);
        vm.prank(alice);
        uint256 amount = pool.removeLiquidity(address(token), shares);

        assertEq(amount, LIQ_AMOUNT, "should get back deposit");
        assertEq(token.balanceOf(alice) - balanceBefore, LIQ_AMOUNT, "balance should increase");
    }

    function testMatchTransfer() public {
        vm.startPrank(alice);
        token.approve(address(pool), LIQ_AMOUNT);
        pool.addLiquidity(address(token), LIQ_AMOUNT, false);
        vm.stopPrank();

        vm.prank(pool.owner());
        pool.setBridge(address(this));

        address matched = pool.matchTransfer(keccak256("test"), address(token), 100 ether);
        assertTrue(matched != address(0), "should match an LP");

        uint256 available = pool.getAvailableLiquidity(address(token));
        assertEq(available, LIQ_AMOUNT - 100 ether, "available should decrease");
    }

    function testClaimFees() public {
        vm.startPrank(alice);
        token.approve(address(pool), LIQ_AMOUNT);
        pool.addLiquidity(address(token), LIQ_AMOUNT, false);
        vm.stopPrank();

        vm.prank(pool.owner());
        pool.setBridge(address(this));
        pool.matchTransfer(keccak256("test"), address(token), 100 ether);

        uint256 fees = pool.calculateClaimableFees(alice);
        assertEq(fees, 0, "fees should be 0 without external fee distribution");
    }

    function testInsufficientLiquidity() public {
        vm.startPrank(alice);
        token.approve(address(pool), LIQ_AMOUNT);
        pool.addLiquidity(address(token), LIQ_AMOUNT, false);
        vm.stopPrank();

        vm.prank(pool.owner());
        pool.setBridge(address(this));

        vm.expectRevert("PrivacyPool: insufficient liquidity");
        pool.matchTransfer(keccak256("test"), address(token), LIQ_AMOUNT + 1 ether);
    }

    function testShareCalculation() public {
        vm.startPrank(alice);
        token.approve(address(pool), LIQ_AMOUNT);
        uint256 aliceShares = pool.addLiquidity(address(token), LIQ_AMOUNT, false);
        vm.stopPrank();

        vm.startPrank(bob);
        token.approve(address(pool), LIQ_AMOUNT);
        uint256 bobShares = pool.addLiquidity(address(token), LIQ_AMOUNT, false);
        vm.stopPrank();

        assertEq(aliceShares, LIQ_AMOUNT, "alice first LP gets full shares");
        IPrivacyPool.LPPosition memory pos = pool.getLPPosition(bob);
        assertApproxEqAbs(pos.shares, bobShares, 1, "bob shares should be calculated");
    }

    function testBelowMinLPAmount() public {
        vm.startPrank(alice);
        token.approve(address(pool), 1 ether);
        vm.expectRevert("PrivacyPool: below minimum");
        pool.addLiquidity(address(token), 1 ether, false);
        vm.stopPrank();
    }

    function testGetAllLPs() public {
        vm.startPrank(alice);
        token.approve(address(pool), LIQ_AMOUNT);
        pool.addLiquidity(address(token), LIQ_AMOUNT, false);
        vm.stopPrank();

        address[] memory lps = pool.getAllLPs();
        assertEq(lps.length, 1);
        assertEq(lps[0], alice);
    }
}
