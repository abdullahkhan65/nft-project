// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {ERC2981} from "@openzeppelin/contracts/token/common/ERC2981.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {MerkleProof} from "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

/// @title VERDICT Jury Pass: 777 membership seats on Base.
/// @notice Phases: Closed -> Founding (Merkle allowlist from the waitlist) -> Public.
///         The Pass grants access to tools and community. It is not an investment.
contract JuryPass is ERC721, ERC2981, Ownable {
    using Strings for uint256;

    enum Phase {
        Closed,
        Founding,
        Public
    }

    uint256 public constant MAX_SUPPLY = 777;
    uint256 public constant RESERVE = 50; // giveaways, creators, team

    Phase public phase;
    uint256 public price;
    uint256 public maxPerWallet = 2;
    bytes32 public merkleRoot;
    uint256 public totalSupply;
    uint256 public reserveMinted;
    string private baseURI;

    mapping(address => uint256) public mintedBy;

    error WrongPhase();
    error NotOnList();
    error SoldOut();
    error WalletLimit();
    error WrongPayment();
    error ReserveExhausted();
    error WithdrawFailed();

    constructor(string memory baseURI_, uint256 price_, address royaltyReceiver)
        ERC721("VERDICT Jury Pass", "JURY")
        Ownable(msg.sender)
    {
        baseURI = baseURI_;
        price = price_;
        _setDefaultRoyalty(royaltyReceiver, 500); // 5%
    }

    function foundingMint(uint256 quantity, bytes32[] calldata proof) external payable {
        if (phase != Phase.Founding) revert WrongPhase();
        bytes32 leaf = keccak256(bytes.concat(keccak256(abi.encode(msg.sender))));
        if (!MerkleProof.verifyCalldata(proof, merkleRoot, leaf)) revert NotOnList();
        _paidMint(quantity);
    }

    function publicMint(uint256 quantity) external payable {
        if (phase != Phase.Public) revert WrongPhase();
        _paidMint(quantity);
    }

    function _paidMint(uint256 quantity) internal {
        if (quantity == 0 || mintedBy[msg.sender] + quantity > maxPerWallet) revert WalletLimit();
        if (msg.value != price * quantity) revert WrongPayment();
        // Paid seats can never eat into the unminted reserve.
        if (totalSupply + quantity > MAX_SUPPLY - (RESERVE - reserveMinted)) revert SoldOut();
        mintedBy[msg.sender] += quantity;
        _mintMany(msg.sender, quantity);
    }

    function _mintMany(address to, uint256 quantity) internal {
        uint256 start = totalSupply;
        totalSupply = start + quantity;
        for (uint256 i = 1; i <= quantity; i++) {
            _safeMint(to, start + i); // token ids 1..777
        }
    }

    function tokenURI(uint256 id) public view override returns (string memory) {
        _requireOwned(id);
        return string.concat(baseURI, id.toString());
    }

    // ---------------- owner ----------------
    function reserveMint(address to, uint256 quantity) external onlyOwner {
        if (reserveMinted + quantity > RESERVE) revert ReserveExhausted();
        if (totalSupply + quantity > MAX_SUPPLY) revert SoldOut();
        reserveMinted += quantity;
        _mintMany(to, quantity);
    }

    function setPhase(Phase p) external onlyOwner {
        phase = p;
    }

    function setPrice(uint256 price_) external onlyOwner {
        price = price_;
    }

    function setMaxPerWallet(uint256 n) external onlyOwner {
        maxPerWallet = n;
    }

    function setMerkleRoot(bytes32 root) external onlyOwner {
        merkleRoot = root;
    }

    function setBaseURI(string calldata baseURI_) external onlyOwner {
        baseURI = baseURI_;
    }

    function setRoyalty(address receiver, uint96 bps) external onlyOwner {
        _setDefaultRoyalty(receiver, bps);
    }

    function withdraw(address payable to) external onlyOwner {
        (bool ok,) = to.call{value: address(this).balance}("");
        if (!ok) revert WithdrawFailed();
    }

    function supportsInterface(bytes4 interfaceId) public view override(ERC721, ERC2981) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
