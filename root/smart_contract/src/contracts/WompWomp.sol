// SPDX-License-Identifier: MIT
// Compatible with OpenZeppelin Contracts ^5.0.0
pragma solidity ^0.8.22;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {ERC721Enumerable} from "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import {ERC721Pausable} from "@openzeppelin/contracts/token/ERC721/extensions/ERC721Pausable.sol";
import {ERC721URIStorage} from "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ERC721Royalty} from "@openzeppelin/contracts/token/ERC721/extensions/ERC721Royalty.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "hardhat/console.sol";

contract WompWompToken is
    ERC721,
    ERC721Enumerable,
    ERC721URIStorage,
    ERC721Pausable,
    Ownable,
    ERC721Royalty
{
    struct EventInfo {
        // string name;
        uint256 firstTicketId;
        uint256 supply;
        string location;
        string date;
        string time;
        address owner; // Organizer
    }

    struct TicketInfo {
        uint256 eventId;
        uint256 price;
        bool sell;
        uint seat;
    }

    /*setting up prices, since each token has unique price, we need to use mapping*/
    mapping(uint256 eventId => EventInfo) private _eventTokenIds;
    // mapping(address owner => uint256[]) private _userTokens;
    mapping(uint256 tokenId => TicketInfo) private _ticketInfo;
    IERC20 public tcoin; // Declare ERC-20 Token

    // string private _name;
    uint96 public platformFee = 500; // 5% platform fee (in basis points)
    uint96 public royaltyFee = 500; // 5% royalty fee (in basis points)
    address public treasuryWallet; //we need to set it to our address, treasury address
    address public admin;

    uint256 private _nextTokenId;
    uint256 private _nextEventId;

    constructor(
        address initialOwner,
        address _tcoin,
        address admin_,
        address treasuryWallet_
    ) ERC721("WompWompToken", "WWT") Ownable(initialOwner) {
        // _setDefaultRoyalty(initialOwner, 500); // 5% default royalty (500 basis points)
        admin = admin_;
        treasuryWallet = treasuryWallet_;
        tcoin = IERC20(_tcoin);
    }

    modifier onlyAdmin() {
        //contract owner or admin
        require(msg.sender == owner() || msg.sender == admin, "Not authorized");
        _;
    }

    function pause() public onlyAdmin {
        _pause();
    }

    function unpause() public onlyAdmin {
        _unpause();
    }

    function safeMintEvent(
        // address to,
        // string memory name,
        string[] memory uris,
        uint256[] memory prices,
        string memory location,
        string memory date,
        string memory time
    ) external whenNotPaused returns (uint256) {
        uint256 length = uris.length;
        require(length == prices.length, "Array length mismatch");
        require(length > 0, "Empty array");

        uint256 tokenId = _nextTokenId++;
        uint256 eventId = _nextEventId++;
        _eventTokenIds[eventId] = EventInfo(
            // name,
            tokenId,
            length,
            location,
            date,
            time,
            msg.sender
        );

        for (uint256 i = 0; i < uris.length; i++) {
            _safeMint(msg.sender, tokenId + i);
            approve(address(this), tokenId + i);
            _setTokenURI(tokenId + i, uris[i]);
            _ticketInfo[tokenId + i] = TicketInfo(eventId, prices[i], true, i);
        }
        _nextTokenId += uris.length - 1;

        return eventId;
    }

    function getUsersTokens(address user)
        external
        view
        returns (uint256[] memory)
    {
        uint256 balance = balanceOf(user);
        uint256[] memory tokens = new uint256[](balance);
        for (uint i = 0; i < balance; i++) {
            tokens[i] = tokenOfOwnerByIndex(user, i);
        }
        return tokens;
    }

    function getTicketUrl(
        uint256[] memory tokenId
    ) external view returns (string[] memory) {
        string[] memory token_url = new string[](tokenId.length);
        for (uint256 i = 0; i < tokenId.length; i++) {
            token_url[i] = tokenURI(tokenId[i]);
        }
        return token_url;
    }
     function getAllTicketUrl()
      external view returns (string[] memory) {
        string[] memory token_url = new string[](_nextTokenId);
        for (uint256 i = 0; i < _nextTokenId; i++) {
             token_url[i] = tokenURI(i);
        }
       
        return token_url;
    }
    

    //getter function for events
    function getEventList() external view returns (EventInfo[] memory) {
        EventInfo[] memory events = new EventInfo[](_nextEventId);
        for (uint256 i = 0; i < _nextEventId; i++) {
            events[i] = _eventTokenIds[i];
        }
        return events;
    }

    function getEventsInfo(
        uint256[] memory eventIds
    ) external view returns (EventInfo[] memory) {
        EventInfo[] memory events = new EventInfo[](eventIds.length);
        for (uint256 i = 0; i < eventIds.length; i++) {
            events[i] = _eventTokenIds[eventIds[i]];
        }
        return events;
    }

    function getTicketsInfo(
        uint256[] memory tokenIds
    ) external view returns (TicketInfo[] memory) {
        TicketInfo[] memory tickets = new TicketInfo[](tokenIds.length);
        for (uint256 i = 0; i < tokenIds.length; i++) {
            tickets[i] = _ticketInfo[tokenIds[i]];
        }
        return tickets;
    }
      function getTicketInfoList() external view returns (TicketInfo[] memory) {
        TicketInfo[] memory tickets = new TicketInfo[](_nextTokenId);
        for (uint256 i = 0; i < _nextTokenId; i++) {
            tickets[i] = _ticketInfo[i];
        }

        return tickets;
    }

    function editEventInfo(
        uint256 eventId,
        string memory location,
        string memory date,
        string memory time
    ) external whenNotPaused {
        EventInfo memory eventInfo = _eventTokenIds[eventId];
        require(msg.sender == eventInfo.owner, "Not authorized");
        eventInfo.location = location;
        eventInfo.date = date;
        eventInfo.time = time;
        _eventTokenIds[eventId] = eventInfo;
    }

    function getEventTickets(
        uint256 eventId
    ) external view returns (uint256[] memory) {
        EventInfo memory eventInfo = _eventTokenIds[eventId];
        uint256[] memory tickets = new uint256[](eventInfo.supply);
        for (uint256 i = 0; i < eventInfo.supply; i++) {
            tickets[i] = eventInfo.firstTicketId + i;
        }
        return tickets;
    }

    //purchase tickets
    function buyTicket(
        uint256 tokenId
    ) external whenNotPaused returns (uint256) {
        TicketInfo memory info = _ticketInfo[tokenId];
        require(info.sell, "Not for sale");
        require(treasuryWallet != address(0), "Zero treasury wallet");

        uint256 cost = info.price;

        require(
            tcoin.transferFrom(msg.sender, address(this), cost),
            "Not enough TCOIN"
        );

        uint256 feeAmount = (cost * platformFee) / 10000;
        address royaltyReceiver = _eventTokenIds[info.eventId].owner;
        uint256 royaltyAmount = (cost * royaltyFee) / 10000;

        uint256 sellerAmount = cost - feeAmount - royaltyAmount;

        _ticketInfo[tokenId].sell = false;

        bool transferSuccess = tcoin.transfer(treasuryWallet, feeAmount);

        address seller = _ownerOf(tokenId);
        if (seller == royaltyReceiver) {
            transferSuccess =
                transferSuccess &&
                tcoin.transfer(seller, sellerAmount + royaltyAmount);
        } else {
            transferSuccess =
                transferSuccess &&
                tcoin.transfer(royaltyReceiver, royaltyAmount);
            transferSuccess =
                transferSuccess &&
                tcoin.transfer(seller, sellerAmount);
        }

        require(transferSuccess, "Transfer failed");

        this.transferFrom(seller, msg.sender, tokenId);

        return info.price;
    }

    // function getUserTokens(
    //     address user
    // ) public view returns (uint256[] memory) {
    //     return _userTokens[user];
    // }

    function sellToken(uint256 tokenId, uint256 newPrice) public whenNotPaused {
        require(msg.sender == _ownerOf(tokenId));
        TicketInfo memory info = _ticketInfo[tokenId];
        info.price = newPrice;
        info.sell = true;
        _ticketInfo[tokenId] = info;
        approve(address(this), tokenId);
    }

    function unlistTokens(uint256[] memory tokenIds) public whenNotPaused {
        for (uint256 i = 0; i < tokenIds.length; i++) {
            uint256 tokenId = tokenIds[i];
            require(msg.sender == _ownerOf(tokenId));
            TicketInfo memory info = _ticketInfo[tokenId];
            info.sell = false;
            _ticketInfo[tokenId] = info;
        }
    }

    /*for admin to set and update royalty */
    // TODO: Set all tokens to have the same royalty?
    function setRoyalty(uint96 feeNumerator) public onlyAdmin {
        require(feeNumerator <= 1000, "Royalty > 10%"); // Safety check

        royaltyFee = feeNumerator;
        royaltyFee = feeNumerator;
    }

    /*for admin to set and update platform */
    //onlyOwner makes only the contract owner can call it
    function setPlatform(uint96 fee) public onlyAdmin {
        require(fee <= 1000, "Fee > 10%"); // Safety check
        platformFee = fee;
    }

    // Set treasury address
    function setTreasuryWallet(address newTreasury) public onlyAdmin {
        require(newTreasury != address(0), "Invalid treasury wallet");
        treasuryWallet = newTreasury;
    }

    function getTreasuryAddress() public view returns (address) {
        return treasuryWallet;
    }

    // set admin address
    function setAdminAddress(address newAddress) public onlyAdmin {
        require(newAddress != address(0), "Invalid admin wallet");
        admin = newAddress;
    }

    // get admin address
    function getAdminAddress() public view returns (address) {
        return admin;
    }

    // The following functions are overrides required by Solidity.

    function _update(
        address to,
        uint256 tokenId,
        address auth
    )
        internal
        override(ERC721, ERC721Enumerable, ERC721Pausable)
        returns (address)
    {
        return super._update(to, tokenId, auth);
    }

    function _increaseBalance(
        address account,
        uint128 value
    ) internal override(ERC721, ERC721Enumerable) {
        super._increaseBalance(account, value);
    }

    function tokenURI(
        uint256 tokenId
    ) public view override(ERC721, ERC721URIStorage) returns (string memory) {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(
        bytes4 interfaceId
    )
        public
        view
        override(ERC721, ERC721Enumerable, ERC721URIStorage, ERC721Royalty)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
