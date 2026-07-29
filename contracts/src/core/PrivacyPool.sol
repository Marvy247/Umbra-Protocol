// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import { Ownable } from "openzeppelin-contracts/contracts/access/Ownable.sol";
import { ReentrancyGuard } from "openzeppelin-contracts/contracts/utils/ReentrancyGuard.sol";
import { IERC20 } from "openzeppelin-contracts/contracts/token/ERC20/IERC20.sol";
import { SafeERC20 } from "openzeppelin-contracts/contracts/token/ERC20/utils/SafeERC20.sol";
import { IPrivacyPool } from "../interfaces/IPrivacyPool.sol";
import { BridgeLib } from "../libraries/BridgeLib.sol";

contract PrivacyPool is IPrivacyPool, Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    mapping(address => LPPosition) public positions;
    mapping(address => bool) public isPrivateLP;
    address[] public liquidityProviders;

    mapping(address => uint256) public totalLiquidity;
    mapping(address => uint256) public availableLiquidity;
    uint256 public totalLPShares;
    uint256 public accumulatedFees;

    address public bridge;
    uint256 public lpFeeShare;
    uint256 public minLPAmount;

    mapping(address => uint256) private _lpFeesClaimed;
    mapping(bytes32 => bool) public matchedTransfers;

    modifier onlyBridge() {
        require(msg.sender == bridge, "PrivacyPool: only bridge");
        _;
    }

    constructor() Ownable(msg.sender) {
        lpFeeShare = 500;
        minLPAmount = 10 * 10 ** 18;
    }

    function addLiquidity(
        address token,
        uint256 amount,
        bool isPrivate
    ) external nonReentrant returns (uint256 shares) {
        require(amount >= minLPAmount, "PrivacyPool: below minimum");
        require(token != address(0), "PrivacyPool: invalid token");

        IERC20(token).safeTransferFrom(msg.sender, address(this), amount);

        uint256 totalLiq = totalLiquidity[token];
        shares = BridgeLib.calculateLPShares(amount, totalLiq, totalLPShares);

        if (positions[msg.sender].shares == 0) {
            liquidityProviders.push(msg.sender);
        }

        positions[msg.sender].shares += shares;
        positions[msg.sender].amountDeposited += amount;
        positions[msg.sender].depositTimestamp = block.timestamp;
        positions[msg.sender].isPrivate = isPrivate;

        totalLiquidity[token] += amount;
        availableLiquidity[token] += amount;
        totalLPShares += shares;

        if (isPrivate) {
            isPrivateLP[msg.sender] = true;
        }

        emit LiquidityAdded(msg.sender, token, amount, shares, isPrivate, block.timestamp);
    }

    function removeLiquidity(
        address token,
        uint256 shares
    ) external nonReentrant returns (uint256 amount) {
        LPPosition storage position = positions[msg.sender];
        require(position.shares >= shares, "PrivacyPool: insufficient shares");
        require(totalLiquidity[token] > 0, "PrivacyPool: no liquidity");

        amount = (shares * totalLiquidity[token]) / totalLPShares;

        uint256 fees = calculateClaimableFees(msg.sender);
        uint256 feePortion = (fees * shares) / position.shares;
        amount += feePortion;

        require(availableLiquidity[token] >= amount, "PrivacyPool: insufficient available liquidity");

        position.shares -= shares;
        position.amountDeposited -= (position.amountDeposited * shares) / (position.shares + shares);
        totalLPShares -= shares;
        totalLiquidity[token] -= amount;
        availableLiquidity[token] -= amount;

        IERC20(token).safeTransfer(msg.sender, amount);

        emit LiquidityRemoved(msg.sender, token, amount, shares, feePortion, block.timestamp);
    }

    function matchTransfer(
        bytes32 transferId,
        address token,
        uint256 amount
    ) external onlyBridge nonReentrant returns (address lpProvider) {
        require(!matchedTransfers[transferId], "PrivacyPool: already matched");
        require(availableLiquidity[token] >= amount, "PrivacyPool: insufficient liquidity");

        address[] memory activeLPs = liquidityProviders;
        require(activeLPs.length > 0, "PrivacyPool: no LPs");

        uint256 index = uint256(keccak256(abi.encodePacked(transferId, block.timestamp))) % activeLPs.length;
        lpProvider = activeLPs[index];

        availableLiquidity[token] -= amount;
        matchedTransfers[transferId] = true;

        emit TransferMatched(transferId, lpProvider, amount, block.timestamp);
    }

    function claimFees() external nonReentrant returns (uint256 amount) {
        amount = calculateClaimableFees(msg.sender);
        require(amount > 0, "PrivacyPool: no fees to claim");

        _lpFeesClaimed[msg.sender] += amount;
        positions[msg.sender].feesEarned += amount;

        emit FeesClaimed(msg.sender, amount, block.timestamp);
    }

    function getLPPosition(address provider) external view returns (LPPosition memory) {
        return positions[provider];
    }

    function getAvailableLiquidity(address token) external view returns (uint256) {
        return availableLiquidity[token];
    }

    function getTotalLiquidity(address token) external view returns (uint256) {
        return totalLiquidity[token];
    }

    function calculateShareValue(address token, uint256 shares) public view returns (uint256) {
        if (totalLPShares == 0) return 0;
        return (shares * totalLiquidity[token]) / totalLPShares;
    }

    function calculateClaimableFees(address provider) public view returns (uint256) {
        LPPosition memory position = positions[provider];
        if (position.shares == 0) return 0;
        uint256 totalFeePool = accumulatedFees;
        uint256 providerShare = (totalFeePool * position.shares) / totalLPShares;
        uint256 claimed = _lpFeesClaimed[provider];
        if (providerShare <= claimed) return 0;
        return providerShare - claimed;
    }

    function getAllLPs() external view returns (address[] memory) {
        return liquidityProviders;
    }

    function setLPFeeShare(uint256 newShare) external onlyOwner {
        require(newShare <= 1000, "PrivacyPool: fee too high");
        lpFeeShare = newShare;
    }

    function setMinLPAmount(uint256 newMin) external onlyOwner {
        minLPAmount = newMin;
    }

    function setBridge(address newBridge) external onlyOwner {
        require(newBridge != address(0), "PrivacyPool: invalid bridge");
        bridge = newBridge;
    }

    function emergencyWithdraw(address token, address recipient) external onlyOwner {
        uint256 balance = IERC20(token).balanceOf(address(this));
        require(balance > 0, "PrivacyPool: no balance");
        IERC20(token).safeTransfer(recipient, balance);
    }
}
