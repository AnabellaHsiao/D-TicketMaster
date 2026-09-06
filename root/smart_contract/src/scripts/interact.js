require('dotenv').config();
const { ethers } = require("ethers");

const provider = new ethers.JsonRpcProvider(process.env.NETWORK_URL); // Replace with your BuildBear RPC
const contractAddress = process.env.CONTRACT_ADDRESS; // Replace with actual address
const abi = require("../artifacts/contracts/WompWomp.sol/WompWompToken.json").abi; // Load ABI

const contract = new ethers.Contract(contractAddress, abi, provider);

async function main() {
    const owner = await contract.owner();
    console.log("Contract Owner:", owner);
}

main().catch(console.error);
