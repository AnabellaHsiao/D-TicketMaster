// SPDX-License-Identifier: MIT
pragma solidity ^0.8.22;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract TCOIN is ERC20, Ownable {
    constructor(address initialOwner) ERC20("Test Coin", "TCOIN") Ownable(initialOwner) {
        _mint(initialOwner, 1000000 * 10 ** 18); // Mint to the specified owner
    }
    function mint(uint256 amount) external {
        _mint(msg.sender, amount);
    }
    // function get_amount(address owner) view public returns (uint256) {
    //     return balanceOf(owner);
    // }
}
