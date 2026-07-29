// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract MockConfidentialCompute {
    function encrypt(uint256 data) external pure returns (bytes memory) {
        return abi.encodePacked(data ^ 0xDEADBEEF);
    }

    function decrypt(bytes memory encrypted) external pure returns (uint256) {
        uint256 data = abi.decode(encrypted, (uint256));
        return data ^ 0xDEADBEEF;
    }

    function privateSelect(address[] memory options) external view returns (address) {
        return options[block.timestamp % options.length];
    }
}
