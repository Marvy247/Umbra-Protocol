// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import { Script } from "forge-std/Script.sol";
import { console } from "forge-std/console.sol";
import { UmbraBridge } from "../src/core/UmbraBridge.sol";
import { PrivacyPool } from "../src/core/PrivacyPool.sol";
import { ConfidentialCompute } from "../src/core/ConfidentialCompute.sol";
import { MockToken } from "../src/mock/MockToken.sol";
import { MockConfidentialCompute } from "../src/mock/MockConfidentialCompute.sol";

contract DeployUmbra is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);

        MockConfidentialCompute mockCC = new MockConfidentialCompute();
        console.log("MockConfidentialCompute deployed:", address(mockCC));

        ConfidentialCompute cc = new ConfidentialCompute();
        console.log("ConfidentialCompute deployed:", address(cc));

        PrivacyPool pool = new PrivacyPool();
        console.log("PrivacyPool deployed:", address(pool));

        UmbraBridge bridge = new UmbraBridge(address(pool), address(cc));
        console.log("UmbraBridge deployed:", address(bridge));

        pool.setBridge(address(bridge));
        cc.authorizeCaller(address(bridge));
        cc.authorizeCaller(address(pool));

        MockToken usdc = new MockToken();
        console.log("MockUSDC deployed:", address(usdc));

        bridge.addSupportedToken(address(usdc));
        bridge.addSupportedToken(0xC1A5B41512496B80903D1f32d6dEa3a73212E71F); // USDT0 (Coston2)
        bridge.addSupportedToken(0x0b6A3645c240605887a5532109323A3E12273dc7); // FXRP (Coston2)
        bridge.addSupportedChain(114);
        bridge.addSupportedChain(16);

        console.log("Deployment complete!");
        console.log("---");
        console.log("Save these addresses:");
        console.log("UmbraBridge:", address(bridge));
        console.log("PrivacyPool:", address(pool));
        console.log("ConfidentialCompute:", address(cc));
        console.log("MockUSDC:", address(usdc));

        vm.stopBroadcast();
    }
}
