const anchor = require("@coral-xyz/anchor");
const {
  PublicKey,
  SystemProgram,
  LAMPORTS_PER_SOL,
} = require("@solana/web3.js");

// YouthSpire Video Collection Setup Script
const CARD_DATA = [
  {
    id: 1,
    name: "Young Card",
    maxSupply: 250,
    rarity: "Ultra Rare",
    videoHash: "bafybeihn2avavplgizmi4bmz4dgpxw6r2fniw4zkshyqd7bzeortq5xcni",
    metadataHash: "bafkreieopmgeh6vzfn63ydte6gyoff4nmbsfhxm7ozuf5tjndna7tcoy4y",
  },
  {
    id: 2,
    name: "Opportunity Card",
    maxSupply: 300,
    rarity: "Rare",
    videoHash: "bafybeieztk62uzu3ot4btybjg6uyzomvoslgjacmrdwfxlouqd7bfl3cly",
    metadataHash: "bafkreieamkup7bggzb6p6zttqb3c6kpg7e23bjbxodna33cgwdumoenv2i",
  },
  {
    id: 3,
    name: "Unity Card",
    maxSupply: 500,
    rarity: "Common",
    videoHash: "bafybeict4xh4g67thbyavlha5iyuutqdwie34vyqc26uvipm4os3hxicvu",
    metadataHash: "bafkreibk4phqwjtkj3aftohm3qs6puxdbdkodwgsz3hcu4szgtolq55udy",
  },
  {
    id: 4,
    name: "Transformation Card",
    maxSupply: 500,
    rarity: "Common",
    videoHash: "bafybeid6lmvgfjc6rukscujig77ue7ta63lhpwqyjhs63leyl5d7xrclna",
    metadataHash: "bafkreiayr5xi5fy5pl2lmlqg5pxczfwcts54ywzkpqwa7uvbqa32rtg3qi",
  },
  {
    id: 5,
    name: "Hope Card",
    maxSupply: 500,
    rarity: "Common",
    videoHash: "bafybeia3rdekocofr6slvokq6ivdzawizmeg6p52qyhr5anznzkaqwskpa",
    metadataHash: "bafkreicysrydc6yegpmyt4gfb7n6horrtzro4ihy2xfs44sczr2bleoufu",
  },
  {
    id: 6,
    name: "Support Card",
    maxSupply: 500,
    rarity: "Common",
    videoHash: "bafybeid2nrrizjonspooyx2dbks3b4zzbhchbe3vcb6nwnuwyd2judfhj4",
    metadataHash: "bafkreigauervg2tmco7eol4hrgldfa2ffddgfnvft7qrdm24flwtcme33q",
  },
  {
    id: 7,
    name: "Passion Card",
    maxSupply: 500,
    rarity: "Common",
    videoHash: "bafybeifvkkya3z5xsd36kzp62x6ykibr7z47s675pqyw7o3k2dfniyyxfa",
    metadataHash: "bafkreiahez2voicp2fbrr5q5qwz5jxgp4k26shcr2o7fvp7rbmrldtynba",
  },
  {
    id: 8,
    name: "Innovation Card",
    maxSupply: 500,
    rarity: "Common",
    videoHash: "bafybeiazi5lpha5dy4tvhhz3oug4t4uq244rkjvgvkehabp3aogmfrq3qe",
    metadataHash: "bafkreicg6nlluf4jpaaf6lbfxofykgtfgma44ldzot7s75jj7z32pcqr44",
  },
  {
    id: 9,
    name: "Resilience Card",
    maxSupply: 300,
    rarity: "Rare",
    videoHash: "bafybeihn2avavplgizmi4bmz4dgpxw6r2fniw4zkshyqd7bzeortq5xcni",
    metadataHash: "bafkreibuc75ypu56ecjhmn7byzbwbrhyejahvrzavahfxg6oq32tktivli",
  },
  {
    id: 10,
    name: "Empowerment Card",
    maxSupply: 1150,
    rarity: "Legendary",
    videoHash: "bafybeidcutoxfoqweiao7rrnha4wdjbmkyzv352tjgyxamkehgkema3pie",
    metadataHash: "bafkreig3nvarmggwgw5ijtxmq7bqu7m37xlgey3mb3ewq543j7kblfdab4",
  },
];

async function setupYouthSpireCollection() {
  // Configure the client to use the local cluster
  anchor.setProvider(anchor.AnchorProvider.env());
  const provider = anchor.getProvider();

  // Load the program
  const program = anchor.workspace.YouthspireNftPlatform;
  const wallet = provider.wallet;

  console.log("🚀 Setting up YouthSpire NFT Collection...");
  console.log("Program ID:", program.programId.toString());
  console.log("Wallet:", wallet.publicKey.toString());

  try {
    // Derive platform PDA
    const [platformPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("platform")],
      program.programId
    );

    console.log("Platform PDA:", platformPda.toString());

    // Initialize platform if needed
    try {
      const platformAccount = await program.account.platform.fetch(platformPda);
      console.log("✅ Platform already initialized");
    } catch (error) {
      console.log("⚙️ Initializing platform...");
      await program.methods
        .initializePlatform()
        .accounts({
          platform: platformPda,
          owner: wallet.publicKey,
          systemProgram: SystemProgram.programId,
        })
        .rpc();
      console.log("✅ Platform initialized successfully");
    }

    // Create all cards
    console.log("📦 Creating cards...");
    for (const cardData of CARD_DATA) {
      const [cardPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("card"), Buffer.from([cardData.id])],
        program.programId
      );

      try {
        // Check if card already exists
        const existingCard = await program.account.card.fetch(cardPda);
        console.log(`✅ Card ${cardData.id} (${cardData.name}) already exists`);
      } catch (error) {
        // Card doesn't exist, create it
        console.log(`⚙️ Creating Card ${cardData.id}: ${cardData.name}...`);

        const metadataUri = `https://gateway.pinata.cloud/ipfs/${cardData.metadataHash}`;

        await program.methods
          .createCard(cardData.id, cardData.videoHash, metadataUri)
          .accounts({
            card: cardPda,
            platform: platformPda,
            creator: wallet.publicKey,
            systemProgram: SystemProgram.programId,
          })
          .rpc();

        console.log(
          `✅ Card ${cardData.id} (${cardData.name}) created successfully`
        );
      }
    }

    console.log("🎉 YouthSpire collection setup complete!");
    console.log("📊 Collection Summary:");
    CARD_DATA.forEach((card) => {
      console.log(
        `  - ${card.name}: ${card.maxSupply} copies (${card.rarity})`
      );
    });

    // Display total supply
    const totalSupply = CARD_DATA.reduce(
      (sum, card) => sum + card.maxSupply,
      0
    );
    console.log(`📈 Total Collection Size: ${totalSupply} NFTs`);
  } catch (error) {
    console.error("❌ Error setting up collection:", error);
    throw error;
  }
}

// Run the setup
setupYouthSpireCollection()
  .then(() => {
    console.log("✅ Setup completed successfully");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Setup failed:", error);
    process.exit(1);
  });
