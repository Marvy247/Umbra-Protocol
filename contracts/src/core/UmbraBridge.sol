// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import { Ownable } from "openzeppelin-contracts/contracts/access/Ownable.sol";
import { ReentrancyGuard } from "openzeppelin-contracts/contracts/utils/ReentrancyGuard.sol";
import { Pausable } from "openzeppelin-contracts/contracts/utils/Pausable.sol";
import { IERC20 } from "openzeppelin-contracts/contracts/token/ERC20/IERC20.sol";
import { SafeERC20 } from "openzeppelin-contracts/contracts/token/ERC20/utils/SafeERC20.sol";
import { IUmbraBridge } from "../interfaces/IUmbraBridge.sol";
import { IPrivacyPool } from "../interfaces/IPrivacyPool.sol";
import { IConfidentialCompute } from "../interfaces/IConfidentialCompute.sol";
import { BridgeLib } from "../libraries/BridgeLib.sol";
import { PrivacyLib } from "../libraries/PrivacyLib.sol";

contract UmbraBridge is IUmbraBridge, Ownable, ReentrancyGuard, Pausable {
    using SafeERC20 for IERC20;

    mapping(bytes32 => Transfer) public transfers;
    mapping(address => bool) public supportedTokens;
    mapping(uint256 => bool) public supportedChains;
    IPrivacyPool public privacyPool;
    IConfidentialCompute public confidentialCompute;
    uint256 public bridgeFee;
    uint256 public minTransferAmount;
    uint256 public maxTransferAmount;
    bytes32[] public activeTransfers;
    mapping(address => bytes32[]) public userTransfers;
    uint256 public totalVolume;
    uint256 public totalTransfers;

    uint256 private _nonce;

    modifier validTransfer(bytes32 transferId) {
        require(transfers[transferId].id != bytes32(0), "UmbraBridge: transfer not found");
        _;
    }

    constructor(
        address _privacyPool,
        address _confidentialCompute
    ) Ownable(msg.sender) {
        require(_privacyPool != address(0), "UmbraBridge: invalid privacy pool");
        require(_confidentialCompute != address(0), "UmbraBridge: invalid confidential compute");
        privacyPool = IPrivacyPool(_privacyPool);
        confidentialCompute = IConfidentialCompute(_confidentialCompute);
        bridgeFee = 30;
        minTransferAmount = 1 * 10 ** 6;
        maxTransferAmount = 1_000_000 * 10 ** 18;
    }

    function initiateBridge(
        address token,
        uint256 amount,
        uint256 destChainId,
        address recipient,
        bool isPrivate
    ) external payable whenNotPaused nonReentrant returns (bytes32 transferId) {
        require(supportedTokens[token], "UmbraBridge: unsupported token");
        require(supportedChains[destChainId], "UmbraBridge: unsupported chain");
        require(recipient != address(0), "UmbraBridge: invalid recipient");
        require(BridgeLib.validateTransferAmount(amount, minTransferAmount, maxTransferAmount), "UmbraBridge: invalid amount");

        uint256 fee = BridgeLib.calculateFee(amount, bridgeFee);
        require(msg.value >= fee, "UmbraBridge: insufficient fee");

        _nonce++;
        transferId = PrivacyLib.generateTransferId(msg.sender, _nonce, block.timestamp);

        IERC20(token).safeTransferFrom(msg.sender, address(this), amount);

        Transfer storage t = transfers[transferId];
        t.id = transferId;
        t.sender = msg.sender;
        t.token = token;
        t.amount = amount;
        t.destChainId = destChainId;
        t.recipient = recipient;
        t.isPrivate = isPrivate;
        t.status = TransferStatus.Pending;
        t.timestamp = block.timestamp;
        t.fee = fee;

        activeTransfers.push(transferId);
        userTransfers[msg.sender].push(transferId);
        totalVolume += amount;
        totalTransfers++;

        if (isPrivate) {
            bytes memory encrypted = confidentialCompute.encryptAmount(amount, transferId);
            t.encryptedData = encrypted;
            emit PrivacyEnabled(transferId, encrypted);
        }

        emit BridgeInitiated(transferId, msg.sender, token, destChainId, isPrivate, block.timestamp);
    }

    function completeTransfer(
        bytes32 transferId,
        bytes memory proof
    ) external onlyOwner validTransfer(transferId) nonReentrant {
        Transfer storage t = transfers[transferId];
        require(t.status == TransferStatus.Pending, "UmbraBridge: invalid status");

        t.status = TransferStatus.Processing;

        address recipient = t.recipient;
        uint256 amount = t.amount;

        if (t.isPrivate) {
            require(confidentialCompute.verifyPrivateExecution(transferId, proof), "UmbraBridge: invalid proof");
            amount = confidentialCompute.decryptAmount(transferId);
        }

        IERC20(t.token).safeTransfer(recipient, amount);
        t.status = TransferStatus.Completed;

        _removeActiveTransfer(transferId);

        emit TransferCompleted(transferId, recipient, amount, block.timestamp);
    }

    function cancelTransfer(bytes32 transferId) external validTransfer(transferId) {
        Transfer storage t = transfers[transferId];
        require(t.status == TransferStatus.Pending, "UmbraBridge: cannot cancel");
        require(t.sender == msg.sender || msg.sender == owner(), "UmbraBridge: not authorized");
        require(block.timestamp >= t.timestamp + 1 days, "UmbraBridge: too early to cancel");

        t.status = TransferStatus.Cancelled;
        _removeActiveTransfer(transferId);

        emit TransferCancelled(transferId);
    }

    function claimRefund(bytes32 transferId) external validTransfer(transferId) nonReentrant {
        Transfer storage t = transfers[transferId];
        require(t.status == TransferStatus.Cancelled, "UmbraBridge: not cancelled");
        require(t.sender == msg.sender, "UmbraBridge: not sender");

        t.status = TransferStatus.Refunded;
        IERC20(t.token).safeTransfer(msg.sender, t.amount);

        emit RefundClaimed(transferId);
    }

    function addSupportedToken(address token) external onlyOwner {
        require(token != address(0), "UmbraBridge: invalid token");
        supportedTokens[token] = true;
    }

    function removeSupportedToken(address token) external onlyOwner {
        supportedTokens[token] = false;
    }

    function addSupportedChain(uint256 chainId) external onlyOwner {
        supportedChains[chainId] = true;
    }

    function setBridgeFee(uint256 newFee) external onlyOwner {
        require(newFee <= 1000, "UmbraBridge: fee too high");
        bridgeFee = newFee;
    }

    function setMinTransferAmount(uint256 newMin) external onlyOwner {
        require(newMin > 0 && newMin < maxTransferAmount, "UmbraBridge: invalid min");
        minTransferAmount = newMin;
    }

    function setMaxTransferAmount(uint256 newMax) external onlyOwner {
        require(newMax > minTransferAmount, "UmbraBridge: invalid max");
        maxTransferAmount = newMax;
    }

    function setPrivacyPool(address newPool) external onlyOwner {
        require(newPool != address(0), "UmbraBridge: invalid pool");
        privacyPool = IPrivacyPool(newPool);
    }

    function setConfidentialCompute(address newCompute) external onlyOwner {
        require(newCompute != address(0), "UmbraBridge: invalid compute");
        confidentialCompute = IConfidentialCompute(newCompute);
    }

    function pauseContract() external onlyOwner {
        _pause();
    }

    function unpauseContract() external onlyOwner {
        _unpause();
    }

    function withdrawFees(address recipient) external onlyOwner {
        require(recipient != address(0), "UmbraBridge: invalid recipient");
        uint256 balance = address(this).balance;
        require(balance > 0, "UmbraBridge: no fees");
        (bool success, ) = recipient.call{ value: balance }("");
        require(success, "UmbraBridge: transfer failed");
    }

    function getTransfer(bytes32 transferId) external view returns (Transfer memory) {
        return transfers[transferId];
    }

    function getUserTransfers(address user) external view returns (bytes32[] memory) {
        return userTransfers[user];
    }

    function getActiveTransfers() external view returns (bytes32[] memory) {
        return activeTransfers;
    }

    function isTokenSupported(address token) external view returns (bool) {
        return supportedTokens[token];
    }

    function calculateFee(uint256 amount) public view returns (uint256) {
        return BridgeLib.calculateFee(amount, bridgeFee);
    }

    function getStats() external view returns (uint256 volume, uint256 count) {
        return (totalVolume, totalTransfers);
    }

    function _removeActiveTransfer(bytes32 transferId) internal {
        uint256 length = activeTransfers.length;
        for (uint256 i = 0; i < length; i++) {
            if (activeTransfers[i] == transferId) {
                activeTransfers[i] = activeTransfers[length - 1];
                activeTransfers.pop();
                break;
            }
        }
    }
}
