// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

library PrivacyLib {
    function hashTransferData(
        address sender,
        uint256 amount,
        uint256 destChain
    ) internal pure returns (bytes32) {
        return keccak256(abi.encodePacked(sender, amount, destChain));
    }

    function validateEncryption(
        bytes memory encrypted
    ) internal pure returns (bool) {
        return encrypted.length > 0 && encrypted.length <= 1024;
    }

    function generateTransferId(
        address sender,
        uint256 nonce,
        uint256 timestamp
    ) internal pure returns (bytes32) {
        return keccak256(abi.encodePacked(sender, nonce, timestamp));
    }
}
