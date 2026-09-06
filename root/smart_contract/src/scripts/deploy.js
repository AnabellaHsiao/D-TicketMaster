const hre = require("hardhat");
require('dotenv').config();

async function main() {
    const MyToken = await hre.ethers.getContractFactory("TCOIN");
    const myToken = await MyToken.deploy(process.env.PUBLIC_KEY); // 1,000,000 initial supply
    // await myToken.deployed();
    console.log("MyToken deployed to:", myToken.target);

    const MyNFT = await hre.ethers.getContractFactory("WompWompToken");
    const myNFT = await MyNFT.deploy(process.env.PUBLIC_KEY, myToken.target, process.env.PUBLIC_KEY, process.env.PUBLIC_KEY);
    // await myNFT.deployed();
    console.log("MyNFT deployed to:", myNFT.target);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });