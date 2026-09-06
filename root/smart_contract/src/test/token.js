const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("WompWompToken - ERC721 Ticketing with ERC20 Payments", function () {
  let TicketContract, ticketContract;
  let TCoin, tcoin;
  let owner, admin, admin2, buyer, seller, treasury, treasury2;
  const decimals = 18n;
  const oneToken = 1n * 10n ** decimals;

  before(async function () {
    [owner, admin, admin2, buyer, seller, treasury, treasury2] =
      await ethers.getSigners();

    // Deploy ERC20 Token (TCOIN)
    TCoin = await ethers.getContractFactory("TCOIN");
    tcoin = await TCoin.deploy(buyer.address);
    await tcoin.waitForDeployment();

    await tcoin.connect(seller).mint(10n * 10n ** decimals);

    // Deploy Ticket Contract (WompWompToken)
    TicketContract = await ethers.getContractFactory("WompWompToken");
    // FIX: changed .address to .target
    ticketContract = await TicketContract.deploy(owner.address, tcoin.target, admin.address, ethers.ZeroAddress); // Pass the TCOIN token address
    // console.log("Owner address:", owner.address);
    // console.log("treasury.address");
    // console.log(treasury.address);
    await ticketContract.waitForDeployment();
  });

  it("Womp Womp Token Should have correct name and symbol", async function () {
    expect(await ticketContract.name()).to.equal("WompWompToken");
    expect(await ticketContract.symbol()).to.equal("WWT");
  });

  it("TCOIN Token Should have correct name and symbol", async function () {
    expect(await tcoin.name()).to.equal("Test Coin");
    expect(await tcoin.symbol()).to.equal("TCOIN");
  });

  it("Should allow admin to set platform fee", async function () {
    await ticketContract.connect(admin).setPlatform(500); // 5%
    expect(await ticketContract.platformFee()).to.equal(500);
  });

  it("Should allow owner to set platform fee", async function () {
    await ticketContract.connect(owner).setPlatform(700); // 7%
    expect(await ticketContract.platformFee()).to.equal(700);
  });

  it("User should not be able to set platform fee", async function () {
    await expect(ticketContract.connect(buyer).setPlatform(500)).to.be.revertedWith("Not authorized");
  });

  it("Owner should be able to mint an NFT", async function () {
    const tokenURI = [
      "ipfs://bafkreigb6gd6na5ll6osltwxdcu2qckbormycvc4753xutgmi3qcp2o6zm",
    ];
    const prices = [oneToken];
    await ticketContract
      .connect(seller)
      .safeMintEvent(tokenURI, prices, "", "", "");

    // The first token minted has tokenId 0
    expect(await ticketContract.tokenURI(0)).to.equal(tokenURI[0]);
    expect(await ticketContract.ownerOf(0)).to.equal(seller.address);
  });

  it("admin should be able to set royalty fee", async function () {
    await ticketContract.connect(admin).setRoyalty(800); // 8%
    const storedRoyalty = await ticketContract.royaltyFee();
    // console.log("Stored Royalty Fee:", storedRoyalty);
    expect(storedRoyalty).to.equal(800);
  });

  it("owner should be able to set royalty fee", async function () {
    await ticketContract.connect(owner).setRoyalty(900); // 9%
    const storedRoyalty = await ticketContract.royaltyFee();
    // console.log("Stored Royalty Fee:", storedRoyalty);
    expect(storedRoyalty).to.equal(900);
  });

  it("User should not be able to set royalty fee", async function () {
    await expect(ticketContract.connect(buyer).setRoyalty(800)).to.be.revertedWith("Not authorized");
  });

  it("Owner should be able to mint many NFT", async function () {
    const tokenURI2 = [
      "ipfsbafkreiahhxcsnrydgxhmyy2jwrajjdn4oquv5hjocsppnnp734kvwl3w6e",
      "ipfsbafkreian2rmqyiymy4rviepavarwn76pr7et6mkt26fn77ofxb64wzbfn4",
      "ipfsbafkreibjs3d2ymnzc63prn5o4xduqhhu7gzmh2ewcrav2liha2odkzwwve",
      "ipfsbafkreih55qv74k434iv6vfoxr6zixukk2oog33bwrh6was3csjrolhgame",
      "ipfsbafkreiahtihrv7pjc5eemv3dny4iqcg5u7sf2gxi5gvvqzyzf7wcouwh3i",
    ];
    const prices2 = [999n * oneToken, 2n * oneToken, 3n * oneToken, 4n * oneToken, 5n * oneToken];
    await ticketContract
      .connect(seller)
      .safeMintEvent(tokenURI2, prices2, "Toronto", "March 10th 2025", "5pm");

    let event = await ticketContract.getEventList();
    expect(event.length).to.equal(2);

    let ticketIdList = await ticketContract.getEventTickets(1);

    // The first token minted has tokenId 0
    for (let i = 0; i < 5; i++) {
      expect(await ticketContract.tokenURI(i + 1)).to.equal(tokenURI2[i]);
      expect(await ticketContract.ownerOf(i + 1)).to.equal(seller.address);
      expect(ticketIdList[i]).to.equal(i + 1);
    }
  });

  it("User should be able to get the URI of the tokens", async function () {
    let tokenURIs = await ticketContract.getTicketUrl([1n, 2n, 3n, 4n, 5n]);
    const tokenURI2 = [
      "ipfsbafkreiahhxcsnrydgxhmyy2jwrajjdn4oquv5hjocsppnnp734kvwl3w6e",
      "ipfsbafkreian2rmqyiymy4rviepavarwn76pr7et6mkt26fn77ofxb64wzbfn4",
      "ipfsbafkreibjs3d2ymnzc63prn5o4xduqhhu7gzmh2ewcrav2liha2odkzwwve",
      "ipfsbafkreih55qv74k434iv6vfoxr6zixukk2oog33bwrh6was3csjrolhgame",
      "ipfsbafkreiahtihrv7pjc5eemv3dny4iqcg5u7sf2gxi5gvvqzyzf7wcouwh3i",
    ];
    for (let i = 0; i < 5; i++) {
      expect(tokenURIs[i]).to.equal(tokenURI2[i]);
    }

    let tokenURIs2 = await ticketContract.getAllTicketUrl();
    for (let i = 1; i < 6; i++) {
      expect(tokenURIs2[i]).to.equal(tokenURI2[i-1]);
    }
  });

  it("User should be able to get the price of the tokens", async function () {
    let prices = await ticketContract.getTicketInfoList();
    const prices2 = [999n * oneToken, 2n * oneToken, 3n * oneToken, 4n * oneToken, 5n * oneToken];
    for (let i = 0; i < 5; i++) {
      expect(prices[i+1].price).to.equal(prices2[i]);
    }
  });

  it("User should be able to see their tokens", async function () {
    let ticketIdList = await ticketContract.getUsersTokens(seller.address);
    for (let i = 0; i < 6; i++) {
      expect(ticketIdList[i]).to.equal(i);
    }
  });

  it("Should be able to find information about an event", async function () {
    let eventInfo = await ticketContract.getEventsInfo([1]);
    expect(eventInfo[0].location).to.equal("Toronto");
    expect(eventInfo[0].date).to.equal("March 10th 2025");
    expect(eventInfo[0].time).to.equal("5pm");
    expect(eventInfo[0].owner).to.equal(seller.address);
  });

  it("User should be able to edit the info of the event", async function () {
    await ticketContract.connect(seller).editEventInfo(1, "New York", "March 10th 2025", "5pm");
    let eventInfo = await ticketContract.getEventsInfo([1]);
    expect(eventInfo[0].location).to.equal("New York");
  });

  it("User should not be able to edit the location of an event that is not theirs", async function () {
    await expect(ticketContract.connect(buyer).editEventInfo(1, "Texas", "March 10th 2025", "5pm")).to.be.reverted;

    let eventInfo = await ticketContract.getEventsInfo([1]);
    expect(eventInfo[0].location).to.equal("New York");
  });

  it("User should not be able to buy if treasury address is not set", async function () {
    await tcoin
      .connect(buyer)
      .approve(ticketContract.target, oneToken);
    let ticketId = 0;

    await ticketContract.connect(seller).approve(ticketContract.target, ticketId);
    let approvedAddress = await ticketContract.getApproved(ticketId);

    await expect(ticketContract.connect(buyer).buyTicket(ticketId))
      .to.be.revertedWith("Zero treasury wallet");
  });

  it("Owner should not be able to mint non matching arrays", async function () {
    const tokenURI3 = ["test1", "test2"];
    const prices3 = [1n * oneToken];
    
    await expect(ticketContract.connect(seller).safeMintEvent(tokenURI3, prices3, "", "", ""))
      .to.be.revertedWith("Array length mismatch");
  });

  it("Owner should not be able to zero length arrays", async function () {
    await expect(ticketContract.connect(seller).safeMintEvent([], [], "", "", ""))
      .to.be.revertedWith("Empty array");
  });

  it("admin should be able to set new admin", async function () {
    await ticketContract.connect(admin).setAdminAddress(admin2.address)
    expect(await ticketContract.getAdminAddress()).to.equal(admin2.address);
  });

  it("owner should be able to set new admin", async function () {
    await ticketContract.connect(owner).setAdminAddress(admin.address);
    expect(await ticketContract.getAdminAddress()).to.equal(admin.address);
  });

  it("New admin can not be set to the zero address", async function () {
    await expect(ticketContract.connect(owner).setAdminAddress(ethers.ZeroAddress))
      .to.be.revertedWith("Invalid admin wallet");
  });

  it("User should not be able to set new admin", async function () {
    await expect(ticketContract.connect(buyer).setAdminAddress(admin2.address))
      .to.be.revertedWith("Not authorized");
  });

  it("admin should be able to set new treasury address", async function () {
    await ticketContract.connect(admin).setTreasuryWallet(treasury2.address);
    expect(await ticketContract.getTreasuryAddress()).to.equal(treasury2.address);
  });

  it("Owner should not be able to set treasury to the zero address", async function () {
    await expect(ticketContract.connect(owner).setTreasuryWallet(ethers.ZeroAddress))
      .to.be.revertedWith("Invalid treasury wallet");
  });

  it("User should not be able to set new treasury address", async function () {
    await expect(ticketContract.connect(buyer).setTreasuryWallet(treasury.address))
      .to.be.revertedWith("Not authorized");
  });

  it("Owner should be able to buy an NFT", async function () {
    // Buyer approves WompWompToken contract to spend TCOIN on their behalf
    await tcoin
      .connect(buyer)
      .approve(ticketContract.target, oneToken);
    let ticketId = 0;

    await ticketContract.connect(seller).approve(ticketContract.target, ticketId);
    let approvedAddress = await ticketContract.getApproved(ticketId);

    let info_price = await ticketContract.connect(buyer).buyTicket(ticketId);
    expect(await ticketContract.ownerOf(ticketId)).to.equal(buyer.address);
  });

  it("Treasury should receive royalty fee", async function () {
    let treasuryBalance = await tcoin.balanceOf(treasury2.address);
    expect(treasuryBalance).to.equal(1n * oneToken * 7n / 100n);

    let buyerBalance = await tcoin.balanceOf(buyer.address);
    expect(buyerBalance).to.equal(999_999n * oneToken);

    let sellerBalance = await tcoin.balanceOf(seller.address);
    expect(sellerBalance).to.equal(11n * oneToken - 1n * treasuryBalance);
  });

  it("Owner should not be able to buy an NFT with insufficient balance", async function () {
    await tcoin
      .connect(buyer)
      .approve(ticketContract.target, oneToken);
    let ticketId = 1;

    await ticketContract.connect(seller).approve(ticketContract.target, ticketId);
    let approvedAddress = await ticketContract.getApproved(ticketId);

    try {
      await expect(ticketContract.connect(buyer).buyTicket(ticketId)).to.be.reverted;
    }
    finally {
      expect(await ticketContract.ownerOf(ticketId)).to.equal(seller.address);
    }
  });

  it("Owner should not be able to buy an NFT that is not listed", async function () {
    let user;
    [user] = await ethers.getSigners();
    await tcoin.connect(user).mint(1000);
    let ticketId = 0;

    await tcoin.connect(user).approve(ticketContract.target, 1000n);

    try {
      await expect(ticketContract.connect(user).buyTicket(ticketId))
        .to.be.reverted;
    }
    finally {
      expect(await ticketContract.ownerOf(ticketId)).to.equal(buyer.address);
    }
  });

  it("TIcket owner should be able to list their ticket for sale", async function () {
    let ticketId = 0;
    let newPrice = 2;
    await ticketContract.connect(buyer).sellToken(ticketId, newPrice);
    expect((await ticketContract.getTicketsInfo([ticketId]))[0].price).to.equal(newPrice);
  });

  it("User should be able to secondary buy and NFT", async function () {
    let ticketId = 0;
    await tcoin.connect(seller).approve(ticketContract.target, 2n * oneToken);
    await ticketContract.connect(buyer).approve(ticketContract.target, ticketId);
    await ticketContract.connect(seller).buyTicket(ticketId);
    expect(await ticketContract.ownerOf(ticketId)).to.equal(seller.address);
  });

  it("User should not be able to pause the contract", async function () {
    await expect(ticketContract.connect(buyer).pause()).to.be.revertedWith("Not authorized");
  });

  it("Owner should not be able to transfer during a paused state", async function () {
    let ticketId = 0;
    await ticketContract.connect(owner).pause();
    try {
      await expect(ticketContract.connect(seller).transferFrom(seller.address, buyer.address, ticketId))
        .to.be.reverted;
    }
    finally {
      expect(await ticketContract.ownerOf(ticketId)).to.equal(seller.address);
    }
  });

  it("Should not be able to mint an NFT during a paused state", async function () {
    let tokenURI = ["testURI"];
    expect(ticketContract.connect(buyer).safeMintEvent(tokenURI, [oneToken], "", "", "")).to.be.reverted;
  });

  it("Should not be able to buy an NFT during a paused state", async function () {
    let ticketId = 2;
    await tcoin.connect(buyer).approve(ticketContract.target, 2n * oneToken);
    await ticketContract.connect(seller).approve(ticketContract.target, ticketId);
    expect(ticketContract.connect(buyer).buyTicket(ticketId)).to.be.reverted;
  });

  it("Should not be able to edit event info during a paused state", async function () {
    await expect(ticketContract.connect(seller).editEventInfo(1, "Texas", "March 10th 2025", "5pm")).to.be.reverted;
    let eventInfo = await ticketContract.getEventsInfo([1]);
    expect(eventInfo[0].location).to.equal("New York");
  });

  it("Should not be able to set ticket price during a paused state", async function () {
    let ticketId = 0;
    let newPrice = 3;
    expect(ticketContract.connect(seller).sellToken(ticketId, newPrice)).to.be.reverted;
  });

  it("User should not be able to unpause the contract", async function () {
    await expect(ticketContract.connect(buyer).unpause()).to.be.revertedWith("Not authorized");
  });

  it("Owner should be able to unpause the contract", async function () {
    await ticketContract.connect(owner).unpause();
    expect(await ticketContract.paused()).to.be.false;
  });

  it("Non-owner should not be able to set ticket price", async function () {
    let ticketId = 0;
    let newPrice = 3;
    await expect(ticketContract.connect(buyer).sellToken(ticketId, newPrice)).to.be.reverted;
  });

  it("Ticket owner should be able to set ticket price", async function () {
    let ticketId = 0;
    let newPrice = 3;
    await ticketContract.connect(seller).sellToken(ticketId, newPrice);
    expect((await ticketContract.getTicketsInfo([ticketId]))[0].price).to.equal(newPrice);
  });

  it("User should be able to unlist their ticket from sale", async function () {
    let ticketId = 0;
    await ticketContract.connect(seller).unlistTokens([ticketId]);
    expect((await ticketContract.getTicketsInfo([ticketId]))[0].sell).to.equal(false);
  });

  it("User should not be able to unlist a ticket that is not theirs", async function () {
    let ticketId = 0;
    await expect(ticketContract.connect(buyer).unlistTokens([ticketId])).to.be.reverted;
  });

  it("Owner should not be able to set fee to more than 10%", async function () {
    await expect(ticketContract.connect(owner).setPlatform(1001)).to.be.reverted;
  });

  it("Owner should not be able to set royalty to more than 10%", async function () {
    await expect(ticketContract.connect(owner).setRoyalty(1001)).to.be.reverted;
  });

  it("Should support the ERC-721 interface", async function () {
    expect(await ticketContract.supportsInterface("0x80ac58cd")).to.be.true;
  });


  //     it("Should allow primary purchase using TCOIN", async function () {
  //       const uri = "ipfs://someTokenURI";
  //       const price = ethers.parseUnits("10", 18);

  // //   Mint a ticket
  //   await ticketContract
  //     .connect(owner)
  //     .safeMintEvent(seller.address, [uri], [price]);

  //   // Approve contract to spend TCOIN
  //   await tcoin.connect(buyer).approve(ticketContract.address, price);

  //   // Buyer purchases the ticket
  //   await ticketContract.connect(buyer).primaryPurchase(0);

  //   // Check if the buyer owns the ticket
  //   expect(await ticketContract.ownerOf(0)).to.equal(buyer.address);
  //     });

  // More tests for royalty payments, secondary sales, pausing, etc.
});
