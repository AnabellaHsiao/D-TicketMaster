let myNFT = await ethers.getContractAt(
  "WompWompToken",
  "0x7aB0Fb29Ce18AD15E427419863De50a3D326B3F7"
);

await myNFT.safeMintEvent(
  uris,
  [1, 2, 3, 4, 5],
  "location 1",
  "date 1",
  "time1"
);



// ipfs://bafkreidvu7rpgh43xzhakpu7up5p4vno2c5owvtgr6vv3n6vka7r5djng4