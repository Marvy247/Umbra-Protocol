// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IPrivacyPool {
    struct LPPosition {
        uint256 shares;
        uint256 amountDeposited;
        uint256 feesEarned;
        uint256 depositTimestamp;
        bool isPrivate;
    }

    event LiquidityAdded(
        address indexed provider,
        address indexed token,
        uint256 amount,
        uint256 shares,
        bool isPrivate,
        uint256 timestamp
    );
    event LiquidityRemoved(
        address indexed provider,
        address indexed token,
        uint256 amount,
        uint256 shares,
        uint256 feesEarned,
        uint256 timestamp
    );
    event TransferMatched(
        bytes32 indexed transferId,
        address indexed lpProvider,
        uint256 amount,
        uint256 timestamp
    );
    event FeesClaimed(address indexed provider, uint256 amount, uint256 timestamp);

    function addLiquidity(address token, uint256 amount, bool isPrivate) external returns (uint256 shares);
    function removeLiquidity(address token, uint256 shares) external returns (uint256 amount);
    function matchTransfer(bytes32 transferId, address token, uint256 amount) external returns (address lpProvider);
    function claimFees() external returns (uint256 amount);

    function getLPPosition(address provider) external view returns (LPPosition memory);
    function getAvailableLiquidity(address token) external view returns (uint256);
    function getTotalLiquidity(address token) external view returns (uint256);
    function calculateShareValue(address token, uint256 shares) external view returns (uint256);
    function calculateClaimableFees(address provider) external view returns (uint256);
    function getAllLPs() external view returns (address[] memory);
}
