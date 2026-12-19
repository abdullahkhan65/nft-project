// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {VerdictCards} from "../src/VerdictCards.sol";
import {JuryPass} from "../src/JuryPass.sol";

contract VerdictCardsTest is Test {
    VerdictCards cards;
    address alice = makeAddr("alice");
    uint256 constant PRICE = 0.0008 ether;

    function setUp() public {
        cards = new VerdictCards("https://verdict.example/api/metadata/card/", PRICE, 16, address(this));
        vm.deal(alice, 1 ether);
    }

    function test_mintClosedByDefault() public {
        vm.prank(alice);
        vm.expectRevert(VerdictCards.MintClosed.selector);
        cards.mint{value: PRICE}(1, 1);
    }

    function test_mint() public {
        cards.setMintOpen(true);
        vm.prank(alice);
        cards.mint{value: PRICE * 3}(5, 3);
        assertEq(cards.balanceOf(alice, 5), 3);
        assertEq(cards.totalMinted(5), 3);
        assertEq(cards.uri(5), "https://verdict.example/api/metadata/card/5");
    }

    function test_rejectsBadIdAndPayment() public {
        cards.setMintOpen(true);
        vm.startPrank(alice);
        vm.expectRevert(VerdictCards.InvalidId.selector);
        cards.mint{value: PRICE}(17, 1);
        vm.expectRevert(VerdictCards.InvalidId.selector);
        cards.mint{value: PRICE}(0, 1);
        vm.expectRevert(VerdictCards.WrongPayment.selector);
        cards.mint{value: PRICE - 1}(1, 1);
        vm.expectRevert(VerdictCards.InvalidQuantity.selector);
        cards.mint{value: PRICE * 21}(1, 21);
        vm.stopPrank();
    }

    function test_withdrawAndRoyalty() public {
        cards.setMintOpen(true);
        vm.prank(alice);
        cards.mint{value: PRICE * 2}(1, 2);
        address payable treasury = payable(makeAddr("treasury"));
        cards.withdraw(treasury);
        assertEq(treasury.balance, PRICE * 2);
        (address r, uint256 amt) = cards.royaltyInfo(1, 1 ether);
        assertEq(r, address(this));
        assertEq(amt, 0.05 ether);
    }

    function test_onlyOwner() public {
        vm.prank(alice);
        vm.expectRevert();
        cards.setMintOpen(true);
    }
}

contract JuryPassTest is Test {
    JuryPass pass;
    address alice = makeAddr("alice");
    address bob = makeAddr("bob");
    uint256 constant PRICE = 0.0077 ether;

    function setUp() public {
        pass = new JuryPass("https://verdict.example/api/metadata/pass/", PRICE, address(this));
        vm.deal(alice, 10 ether);
        vm.deal(bob, 10 ether);
    }

    function _leaf(address a) internal pure returns (bytes32) {
        return keccak256(bytes.concat(keccak256(abi.encode(a))));
    }

    function test_foundingMintWithProof() public {
        // Two-leaf tree: root = hash(sorted(leafA, leafB))
        bytes32 la = _leaf(alice);
        bytes32 lb = _leaf(bob);
        bytes32 root = la < lb ? keccak256(abi.encodePacked(la, lb)) : keccak256(abi.encodePacked(lb, la));
        pass.setMerkleRoot(root);
        pass.setPhase(JuryPass.Phase.Founding);

        bytes32[] memory proof = new bytes32[](1);
        proof[0] = lb;
        vm.prank(alice);
        pass.foundingMint{value: PRICE}(1, proof);
        assertEq(pass.ownerOf(1), alice);

        address eve = makeAddr("eve");
        vm.deal(eve, 1 ether);
        vm.prank(eve);
        vm.expectRevert(JuryPass.NotOnList.selector);
        pass.foundingMint{value: PRICE}(1, proof);
    }

    function test_publicMintLimits() public {
        pass.setPhase(JuryPass.Phase.Public);
        vm.startPrank(alice);
        pass.publicMint{value: PRICE * 2}(2);
        vm.expectRevert(JuryPass.WalletLimit.selector);
        pass.publicMint{value: PRICE}(1);
        vm.stopPrank();
        assertEq(pass.totalSupply(), 2);
        assertEq(pass.tokenURI(2), "https://verdict.example/api/metadata/pass/2");
    }

    function test_paidMintsCannotTakeReserve() public {
        pass.setPhase(JuryPass.Phase.Public);
        pass.setMaxPerWallet(1000);
        uint256 paidCap = pass.MAX_SUPPLY() - pass.RESERVE();
        vm.deal(alice, 100 ether);
        vm.prank(alice);
        pass.publicMint{value: PRICE * paidCap}(paidCap);
        vm.prank(bob);
        vm.expectRevert(JuryPass.SoldOut.selector);
        pass.publicMint{value: PRICE}(1);
        // reserve still fully available to the owner
        pass.reserveMint(bob, pass.RESERVE());
        assertEq(pass.totalSupply(), pass.MAX_SUPPLY());
        vm.expectRevert(JuryPass.ReserveExhausted.selector);
        pass.reserveMint(bob, 1);
    }

    function test_wrongPhaseAndPayment() public {
        vm.prank(alice);
        vm.expectRevert(JuryPass.WrongPhase.selector);
        pass.publicMint{value: PRICE}(1);
        pass.setPhase(JuryPass.Phase.Public);
        vm.prank(alice);
        vm.expectRevert(JuryPass.WrongPayment.selector);
        pass.publicMint{value: PRICE - 1}(1);
    }
}
