require('dotenv').config();
require("@nomicfoundation/hardhat-toolbox");
require("@nomicfoundation/hardhat-ethers");
require("hardhat-contract-sizer");
/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.28",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    buildbear: {
      url: process.env.NETWORK_URL, 
      accounts: [process.env.PRIVATE_KEY], 
    },
  },
  contractSizer: {
    runOnCompile: true, 
    only: ["WompWomp"],
  },
};
