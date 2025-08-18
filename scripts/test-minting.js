const { PublicKey, SystemProgram } = require("@solana/web3.js");
const anchor = require("@coral-xyz/anchor");

// Test minting with actual IPFS data from YouthSpire uploader
async function testYouthSpireMinting() {
  // Configure the client to use the local cluster
  anchor.setProvider(anchor.AnchorProvider.env());
  const provider = anchor.getProvider();

  console.log("🎯 Testing YouthSpire NFT Minting");
  console.log("Wallet:", provider.wallet.publicKey.toString());

  try {
    // Simulated test data (would come from the frontend)
    const testMintData = {
      cardNumbers: [1, 2, 3], // Young, Opportunity, Unity cards
      quantities: [1, 1, 1], // Mint 1 of each
      isWhitelisted: false, // Regular pricing
    };

    const WHITELIST_PRICE = 5_000_000_000; // 5 SOL
    const REGULAR_PRICE = 10_000_000_000; // 10 SOL

    const totalCost = testMintData.isWhitelisted
      ? WHITELIST_PRICE * testMintData.quantities.reduce((a, b) => a + b, 0)
      : REGULAR_PRICE * testMintData.quantities.reduce((a, b) => a + b, 0);

    console.log(`💰 Total Cost: ${totalCost / 1_000_000_000} SOL`);
    console.log(`📦 Minting Cards: ${testMintData.cardNumbers.join(", ")}`);
    console.log(`🔢 Quantities: ${testMintData.quantities.join(", ")}`);

    // Would call the actual Solana program here
    console.log("✅ Test simulation complete");
    console.log("📋 Next steps:");
    console.log("   1. Deploy Solana program");
    console.log("   2. Initialize platform");
    console.log("   3. Create all 10 cards");
    console.log("   4. Test batch minting");
  } catch (error) {
    console.error("❌ Test failed:", error);
  }
}

// Card metadata from IPFS upload
const UPLOADED_CARDS = [
  {
    id: 1,
    name: "Young Card",
    videoUrl:
      "https://gateway.pinata.cloud/ipfs/bafybeihn2avavplgizmi4bmz4dgpxw6r2fniw4zkshyqd7bzeortq5xcni",
    metadataUrl:
      "https://gateway.pinata.cloud/ipfs/bafkreieopmgeh6vzfn63ydte6gyoff4nmbsfhxm7ozuf5tjndna7tcoy4y",
    maxSupply: 250,
    rarity: "Ultra Rare",
  },
  {
    id: 2,
    name: "Opportunity Card",
    videoUrl:
      "https://gateway.pinata.cloud/ipfs/bafybeieztk62uzu3ot4btybjg6uyzomvoslgjacmrdwfxlouqd7bfl3cly",
    metadataUrl:
      "https://gateway.pinata.cloud/ipfs/bafkreieamkup7bggzb6p6zttqb3c6kpg7e23bjbxodna33cgwdumoenv2i",
    maxSupply: 300,
    rarity: "Rare",
  },
  // ... all 10 cards
];

console.log("🔗 YouthSpire Collection Ready:");
console.log(`📊 Total Cards: ${UPLOADED_CARDS.length}`);
console.log("📝 Card Data Available for Solana Program");

testYouthSpireMinting();
