// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

library BridgeLib {
    function calculateFee(
        uint256 amount,
        uint256 feeBasisPoints
    ) internal pure returns (uint256) {
        return (amount * feeBasisPoints) / 10000;
    }

    function calculateLPShares(
        uint256 depositAmount,
        uint256 totalLiquidity,
        uint256 totalShares
    ) internal pure returns (uint256) {
        if (totalShares == 0) {
            return depositAmount;
        }
        return (depositAmount * totalShares) / totalLiquidity;
    }

    function validateTransferAmount(
        uint256 amount,
        uint256 minAmount,
        uint256 maxAmount
    ) internal pure returns (bool) {
        return amount >= minAmount && amount <= maxAmount;
    }
}
