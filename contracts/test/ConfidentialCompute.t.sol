// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import { Test } from "forge-std/Test.sol";
import { ConfidentialCompute } from "../src/core/ConfidentialCompute.sol";

contract ConfidentialComputeTest is Test {
    ConfidentialCompute public cc;
    address public authorized = makeAddr("authorized");
    address public unauthorized = makeAddr("unauthorized");

    event AmountEncrypted(bytes32 indexed transferId, bytes32 dataHash);
    event AmountDecrypted(bytes32 indexed transferId);
    event PrivateMatchExecuted(bytes32 indexed matchId, uint256 timestamp);

    function setUp() public {
        cc = new ConfidentialCompute();
        cc.authorizeCaller(authorized);
    }

    function testEncryptAmount() public {
        uint256 amount = 1000 ether;
        bytes32 transferId = keccak256("test");

        vm.prank(authorized);
        bytes memory encrypted = cc.encryptAmount(amount, transferId);

        assertTrue(encrypted.length > 0, "encrypted data should not be empty");
        assertTrue(cc.isDataEncrypted(transferId), "should be marked as encrypted");
    }

    function testDecryptAmount() public {
        uint256 amount = 1000 ether;
        bytes32 transferId = keccak256("test");

        vm.prank(authorized);
        cc.encryptAmount(amount, transferId);

        vm.prank(authorized);
        uint256 decrypted = cc.decryptAmount(transferId);

        assertEq(decrypted, amount, "decrypted amount should match original");
    }

    function testPrivateMatch() public {
        address[] memory lps = new address[](3);
        lps[0] = makeAddr("lp1");
        lps[1] = makeAddr("lp2");
        lps[2] = makeAddr("lp3");

        vm.prank(authorized);
        address selected = cc.privateMatch(abi.encodePacked(uint256(42)), lps);

        bool isValid = false;
        for (uint256 i = 0; i < lps.length; i++) {
            if (lps[i] == selected) isValid = true;
        }
        assertTrue(isValid, "selected LP should be in the list");
    }

    function testVerifyExecution() public view {
        bytes32 transferId = keccak256("test");

        bytes memory fakeProof = abi.encodePacked(uint256(123));
        bool result = cc.verifyPrivateExecution(transferId, fakeProof);
        assertFalse(result, "should fail for non-existent data");
    }

    function testUnauthorizedAccess() public {
        bytes32 transferId = keccak256("test");

        vm.prank(unauthorized);
        vm.expectRevert("ConfidentialCompute: not authorized");
        cc.encryptAmount(100 ether, transferId);

        vm.prank(unauthorized);
        vm.expectRevert("ConfidentialCompute: not authorized");
        cc.decryptAmount(transferId);

        vm.prank(unauthorized);
        vm.expectRevert("ConfidentialCompute: not authorized");
        address[] memory lps = new address[](1);
        lps[0] = makeAddr("lp1");
        cc.privateMatch("", lps);
    }

    function testEncryptDecryptRoundTrip() public {
        uint256[] memory amounts = new uint256[](5);
        amounts[0] = 0;
        amounts[1] = 1;
        amounts[2] = 100 ether;
        amounts[3] = 1_000_000 ether;
        amounts[4] = type(uint256).max;

        for (uint256 i = 0; i < amounts.length; i++) {
            bytes32 tid = keccak256(abi.encodePacked(i));
            vm.prank(authorized);
            cc.encryptAmount(amounts[i], tid);

            vm.prank(authorized);
            uint256 result = cc.decryptAmount(tid);
            assertEq(result, amounts[i], "round trip failed");
        }
    }

    function testNoLPsReverts() public {
        address[] memory lps = new address[](0);
        vm.prank(authorized);
        vm.expectRevert("ConfidentialCompute: no LPs available");
        cc.privateMatch("", lps);
    }

    function testPrivacyToggle() public {
        assertTrue(cc.isPrivacyEnabled(), "privacy should start enabled");

        vm.prank(cc.owner());
        cc.disablePrivacy();
        assertFalse(cc.isPrivacyEnabled(), "privacy should be disabled");

        vm.prank(authorized);
        vm.expectRevert("ConfidentialCompute: privacy disabled");
        cc.encryptAmount(100 ether, keccak256("test"));

        vm.prank(cc.owner());
        cc.enablePrivacy();
        assertTrue(cc.isPrivacyEnabled(), "privacy should be re-enabled");
    }

    function testGetEncryptedData() public {
        bytes32 tid = keccak256("test-data");
        vm.prank(authorized);
        cc.encryptAmount(500 ether, tid);

        bytes memory data = cc.getEncryptedData(tid);
        assertTrue(data.length > 0, "should return encrypted data");
    }

    function testGetEncryptionCost() public {
        assertEq(cc.getEncryptionCost(), 0, "default cost should be 0");

        vm.prank(cc.owner());
        cc.setEncryptionCost(0.001 ether);

        assertEq(cc.getEncryptionCost(), 0.001 ether, "cost should be updated");
    }
}
