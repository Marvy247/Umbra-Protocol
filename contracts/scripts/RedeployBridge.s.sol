// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import { Script } from "forge-std/Script.sol";
import { console } from "forge-std/console.sol";
import { UmbraBridge } from "../src/core/UmbraBridge.sol";
import { PrivacyPool } from "../src/core/PrivacyPool.sol";
import { ConfidentialCompute } from "../src/core/ConfidentialCompute.sol";

contract RedeployBridge is Script {
    function run() external {
        address pool = vm.envAddress("POOL_ADDRESS");
        address cc = vm.envAddress("CC_ADDRESS");

        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);

        UmbraBridge bridge = new UmbraBridge(pool, cc);
        console.log("UmbraBridge redeployed:", address(bridge));

        PrivacyPool(pool).setBridge(address(bridge));
        ConfidentialCompute(cc).authorizeCaller(address(bridge));

        console.log("Pool re-pointed + CC authorized");

        vm.stopBroadcast();
    }
}
