// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {VerdictCards} from "../src/VerdictCards.sol";
import {JuryPass} from "../src/JuryPass.sol";

/// forge script script/Deploy.s.sol --rpc-url base_sepolia --account deployer --broadcast --verify
/// Env: SITE_URL (e.g. https://verdict.xyz), ROYALTY_RECEIVER, CARD_PRICE_WEI, PASS_PRICE_WEI
contract Deploy is Script {
    function run() external {
        string memory site = vm.envString("SITE_URL");
        address royalty = vm.envAddress("ROYALTY_RECEIVER");
        uint256 cardPrice = vm.envOr("CARD_PRICE_WEI", uint256(0.0008 ether)); // about $2-3
        uint256 passPrice = vm.envOr("PASS_PRICE_WEI", uint256(0.0077 ether));

        vm.startBroadcast();
        VerdictCards cards = new VerdictCards(string.concat(site, "/api/metadata/card/"), cardPrice, 16, royalty);
        JuryPass pass = new JuryPass(string.concat(site, "/api/metadata/pass/"), passPrice, royalty);
        vm.stopBroadcast();

        console.log("VerdictCards:", address(cards));
        console.log("JuryPass:    ", address(pass));
    }
}
