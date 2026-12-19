// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC1155} from "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import {ERC2981} from "@openzeppelin/contracts/token/common/ERC2981.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

/// @title VERDICT Cards: open-edition archetype verdicts on Base.
/// @notice Token id N = archetype N (1-based, same order as web/src/lib/archetypes.ts).
contract VerdictCards is ERC1155, ERC2981, Ownable {
    using Strings for uint256;

    string public constant name = "VERDICT";
    string public constant symbol = "VRDCT";

    uint256 public price; // per card, in wei
    uint256 public maxId; // highest archetype id that can be minted
    uint256 public constant MAX_PER_TX = 20;
    bool public mintOpen;
    string private baseURI;

    mapping(uint256 => uint256) public totalMinted;

    event Minted(address indexed to, uint256 indexed id, uint256 quantity);

    error MintClosed();
    error InvalidId();
    error InvalidQuantity();
    error WrongPayment();
    error WithdrawFailed();

    constructor(string memory baseURI_, uint256 price_, uint256 maxId_, address royaltyReceiver)
        ERC1155("")
        Ownable(msg.sender)
    {
        baseURI = baseURI_;
        price = price_;
        maxId = maxId_;
        _setDefaultRoyalty(royaltyReceiver, 500); // 5%
    }

    function mint(uint256 id, uint256 quantity) external payable {
        if (!mintOpen) revert MintClosed();
        if (id == 0 || id > maxId) revert InvalidId();
        if (quantity == 0 || quantity > MAX_PER_TX) revert InvalidQuantity();
        if (msg.value != price * quantity) revert WrongPayment();
        totalMinted[id] += quantity;
        _mint(msg.sender, id, quantity, "");
        emit Minted(msg.sender, id, quantity);
    }

    function uri(uint256 id) public view override returns (string memory) {
        return string.concat(baseURI, id.toString());
    }

    // ---------------- owner ----------------
    function setMintOpen(bool open) external onlyOwner {
        mintOpen = open;
    }

    function setPrice(uint256 price_) external onlyOwner {
        price = price_;
    }

    /// @notice Add new archetypes later (the Jury votes on them).
    function setMaxId(uint256 maxId_) external onlyOwner {
        maxId = maxId_;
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

    function supportsInterface(bytes4 interfaceId) public view override(ERC1155, ERC2981) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
