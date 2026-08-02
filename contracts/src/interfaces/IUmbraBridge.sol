// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IUmbraBridge {
    enum TransferStatus { Pending, Processing, Completed, Cancelled, Refunded }

    struct Transfer {
        bytes32 id;
        address sender;
        address token;
        uint256 amount;
        uint256 destChainId;
        address recipient;
        bool isPrivate;
        TransferStatus status;
        uint256 timestamp;
        bytes encryptedData;
        uint256 fee;
        bytes32 recipientCommitment;
    }

    event BridgeInitiated(
        bytes32 indexed transferId,
        address indexed sender,
        address token,
        uint256 destChainId,
        bool isPrivate,
        uint256 timestamp
    );
    event PrivacyEnabled(bytes32 indexed transferId, bytes encryptedData);
    event TransferCompleted(
        bytes32 indexed transferId,
        address indexed recipient,
        uint256 amount,
        uint256 timestamp
    );
    event TransferCancelled(bytes32 indexed transferId);
    event RefundClaimed(bytes32 indexed transferId);

    function initiateBridge(
        address token,
        uint256 amount,
        uint256 destChainId,
        address recipient,
        bool isPrivate
    ) external payable returns (bytes32 transferId);

    function initiateBridgePrivate(
        address token,
        uint256 amount,
        uint256 destChainId,
        bytes32 recipientCommitment
    ) external payable returns (bytes32 transferId);

    function completeTransfer(bytes32 transferId, bytes memory proof) external;
    function claimTransfer(bytes32 transferId, bytes32 secret, address recipient) external;
    function cancelTransfer(bytes32 transferId) external;
    function claimRefund(bytes32 transferId) external;

    function addSupportedToken(address token) external;
    function removeSupportedToken(address token) external;
    function addSupportedChain(uint256 chainId) external;
    function setBridgeFee(uint256 newFee) external;
    function setPrivacyPool(address newPool) external;
    function setConfidentialCompute(address newCompute) external;
    function pauseContract() external;
    function unpauseContract() external;
    function withdrawFees(address recipient) external;

    function getTransfer(bytes32 transferId) external view returns (Transfer memory);
    function getUserTransfers(address user) external view returns (bytes32[] memory);
    function getActiveTransfers() external view returns (bytes32[] memory);
    function isTokenSupported(address token) external view returns (bool);
    function calculateFee(uint256 amount) external view returns (uint256);
    function getStats() external view returns (uint256 volume, uint256 transfers);
}
