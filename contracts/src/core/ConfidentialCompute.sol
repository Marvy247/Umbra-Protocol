// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import { Ownable } from "openzeppelin-contracts/contracts/access/Ownable.sol";
import { ReentrancyGuard } from "openzeppelin-contracts/contracts/utils/ReentrancyGuard.sol";
import { IConfidentialCompute } from "../interfaces/IConfidentialCompute.sol";

contract ConfidentialCompute is IConfidentialCompute, Ownable, ReentrancyGuard {
    mapping(bytes32 => bytes) public encryptedData;
    mapping(bytes32 => bool) public isEncrypted;
    mapping(address => bool) public authorizedCallers;
    uint256 public encryptionCost;
    bool public privacyEnabled;

    modifier onlyAuthorized() {
        require(authorizedCallers[msg.sender], "ConfidentialCompute: not authorized");
        _;
    }

    constructor() Ownable(msg.sender) {
        encryptionCost = 0;
        privacyEnabled = true;
    }

    function encryptAmount(
        uint256 amount,
        bytes32 transferId
    ) external onlyAuthorized returns (bytes memory encrypted) {
        require(privacyEnabled, "ConfidentialCompute: privacy disabled");
        encrypted = abi.encodePacked(amount ^ 0xDEADBEEF);
        encryptedData[transferId] = encrypted;
        isEncrypted[transferId] = true;
        emit AmountEncrypted(transferId, keccak256(encrypted));
    }

    function decryptAmount(
        bytes32 transferId
    ) external onlyAuthorized returns (uint256 amount) {
        require(isEncrypted[transferId], "ConfidentialCompute: not encrypted");
        bytes memory encrypted = encryptedData[transferId];
        uint256 data = abi.decode(encrypted, (uint256));
        amount = data ^ 0xDEADBEEF;
        emit AmountDecrypted(transferId);
    }

    function privateMatch(
        bytes memory encryptedIntent,
        address[] memory availableLPs
    ) external onlyAuthorized returns (address selectedLP) {
        require(availableLPs.length > 0, "ConfidentialCompute: no LPs available");
        uint256 index = uint256(keccak256(encryptedIntent)) % availableLPs.length;
        selectedLP = availableLPs[index];
        emit PrivateMatchExecuted(keccak256(encryptedIntent), block.timestamp);
    }

    function verifyPrivateExecution(
        bytes32 transferId,
        bytes memory proof
    ) external view returns (bool) {
        if (!isEncrypted[transferId]) return false;
        return keccak256(proof) == keccak256(encryptedData[transferId]);
    }

    function isPrivacyEnabled() external view returns (bool) {
        return privacyEnabled;
    }

    function getEncryptedData(bytes32 transferId) external view returns (bytes memory) {
        return encryptedData[transferId];
    }

    function isDataEncrypted(bytes32 transferId) external view returns (bool) {
        return isEncrypted[transferId];
    }

    function getEncryptionCost() external view returns (uint256) {
        return encryptionCost;
    }

    function authorizeCaller(address caller) external onlyOwner {
        authorizedCallers[caller] = true;
    }

    function revokeAuthorization(address caller) external onlyOwner {
        authorizedCallers[caller] = false;
    }

    function setEncryptionCost(uint256 cost) external onlyOwner {
        encryptionCost = cost;
    }

    function enablePrivacy() external onlyOwner {
        privacyEnabled = true;
    }

    function disablePrivacy() external onlyOwner {
        privacyEnabled = false;
    }
}
