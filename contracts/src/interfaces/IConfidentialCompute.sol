// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IConfidentialCompute {
    event AmountEncrypted(bytes32 indexed transferId, bytes32 dataHash);
    event AmountDecrypted(bytes32 indexed transferId);
    event PrivateMatchExecuted(bytes32 indexed matchId, uint256 timestamp);

    function encryptAmount(uint256 amount, bytes32 transferId) external returns (bytes memory encrypted);
    function decryptAmount(bytes32 transferId) external returns (uint256 amount);
    function privateMatch(bytes memory encryptedIntent, address[] memory availableLPs) external returns (address selectedLP);
    function verifyPrivateExecution(bytes32 transferId, bytes memory proof) external view returns (bool);

    function isPrivacyEnabled() external view returns (bool);
    function getEncryptedData(bytes32 transferId) external view returns (bytes memory);
    function isDataEncrypted(bytes32 transferId) external view returns (bool);
    function getEncryptionCost() external view returns (uint256);
}
