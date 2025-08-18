const anchor = require("@project-serum/anchor");
const { PublicKey, SystemProgram, LAMPORTS_PER_SOL } = require("@solana/web3.js");
const { getAssociatedTokenAddress, TOKEN_PROGRAM_ID, ASSOCIATED_TOKEN_PROGRAM_ID } = require("@solana/spl-token");

// Program deployment details
const PROGRAM_ID = new PublicKey("CbqTLRtKWoYGAPcwgaeyMzziomzmuSo6dqrjAE2YytNj");
const PLATFORM_SEED = "platform";
const VAULT_SEED = "vault";

// YouthSpire Card Collection (matching lib.rs)
const YOUTHSPIRE_CARDS = [
    { id: 1, name: "Young Card", maxSupply: 250, rarity: "Ultra Rare", uri: "ipfs://QmYoungCardMetadata1/1.json" },
    { id: 2, name: "Opportunity Card", maxSupply: 300, rarity: "Rare", uri: "ipfs://QmOpportunityCardMetadata2/2.json" },
    { id: 3, name: "Unity Card", maxSupply: 500, rarity: "Common", uri: "ipfs://QmUnityCardMetadata3/3.json" },
    { id: 4, name: "Transformation Card", maxSupply: 500, rarity: "Common", uri: "ipfs://QmTransformationCardMetadata4/4.json" },
    { id: 5, name: "Hope Card", maxSupply: 500, rarity: "Common", uri: "ipfs://QmHopeCardMetadata5/5.json" },
    { id: 6, name: "Support Card", maxSupply: 500, rarity: "Common", uri: "ipfs://QmSupportCardMetadata6/6.json" },
    { id: 7, name: "Growth Card", maxSupply: 500, rarity: "Common", uri: "ipfs://QmGrowthCardMetadata7/7.json" },
    { id: 8, name: "Empowerment Card", maxSupply: 500, rarity: "Common", uri: "ipfs://QmEmpowermentCardMetadata8/8.json" },
    { id: 9, name: "Community Card", maxSupply: 500, rarity: "Common", uri: "ipfs://QmCommunityCardMetadata9/9.json" },
    { id: 10, name: "Innovation Card", maxSupply: 500, rarity: "Common", uri: "ipfs://QmInnovationCardMetadata10/10.json" }
];

async function main() {
    console.log("🚀 YouthSpire Video NFT Platform - Devnet Testing");
    console.log("Program ID:", PROGRAM_ID.toString());
    
    // Set up the connection and wallet
    const connection = new anchor.web3.Connection("https://api.devnet.solana.com", "confirmed");
    const wallet = anchor.Wallet.local();
    
    // Set up the provider
    const provider = new anchor.AnchorProvider(connection, wallet, {
        commitment: "confirmed",
        preflightCommitment: "confirmed",
    });
    anchor.setProvider(provider);
    
    // Load the program
    const idl = require("../target/idl/video_nft_platform.json");
    const program = new anchor.Program(idl, PROGRAM_ID, provider);
    
    console.log("Wallet:", wallet.publicKey.toString());
    
    // Derive platform PDA
    const [platformPDA] = await PublicKey.findProgramAddress(
        [Buffer.from(PLATFORM_SEED)],
        PROGRAM_ID
    );
    
    // Derive vault PDA
    const [vaultPDA] = await PublicKey.findProgramAddress(
        [Buffer.from(VAULT_SEED)],
        PROGRAM_ID
    );
    
    console.log("Platform PDA:", platformPDA.toString());
    console.log("Vault PDA:", vaultPDA.toString());
    
    try {
        // Check if platform is already initialized
        let platformAccount;
        try {
            platformAccount = await program.account.platform.fetch(platformPDA);
            console.log("✅ Platform already initialized!");
            console.log("Total minted:", platformAccount.totalMinted.toString());
            console.log("Vault balance:", platformAccount.vaultBalance.toString(), "lamports");
        } catch (e) {
            // Platform not initialized, let's initialize it
            console.log("🔧 Initializing platform...");
            
            const tx = await program.methods
                .initialize()
                .accounts({
                    platform: platformPDA,
                    owner: wallet.publicKey,
                    vault: vaultPDA,
                    systemProgram: SystemProgram.programId,
                })
                .rpc();
                
            console.log("✅ Platform initialized! Transaction:", tx);
            
            // Fetch the initialized platform
            platformAccount = await program.account.platform.fetch(platformPDA);
            console.log("Platform owner:", platformAccount.owner.toString());
            console.log("Total minted:", platformAccount.totalMinted.toString());
        }
        
        // Test minting a random pack
        console.log("\\n🎲 Testing random pack minting...");
        
        const randomPackTx = await program.methods
            .mintRandomPack()
            .accounts({
                platform: platformPDA,
                user: wallet.publicKey,
                vault: vaultPDA,
                systemProgram: SystemProgram.programId,
            })
            .rpc();
            
        console.log("✅ Random pack minted! Transaction:", randomPackTx);
        
        // Test minting a specific video NFT (Unity Card - ID 3)
        console.log("\\n🎨 Testing specific video NFT minting (Unity Card)...");
        
        const videoId = 3; // Unity Card
        const userKey = wallet.publicKey;
        
        // Derive mint PDA
        const [mintPDA] = await PublicKey.findProgramAddress(
            [Buffer.from("video_nft"), userKey.toBuffer(), Buffer.from([videoId])],
            PROGRAM_ID
        );
        
        // Get associated token account
        const tokenAccount = await getAssociatedTokenAddress(
            mintPDA,
            userKey
        );
        
        console.log("Mint PDA:", mintPDA.toString());
        console.log("Token Account:", tokenAccount.toString());
        
        const videoNftTx = await program.methods
            .mintVideoNft(videoId)
            .accounts({
                platform: platformPDA,
                user: wallet.publicKey,
                mint: mintPDA,
                tokenAccount: tokenAccount,
                vault: vaultPDA,
                tokenProgram: TOKEN_PROGRAM_ID,
                associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
                systemProgram: SystemProgram.programId,
                rent: anchor.web3.SYSVAR_RENT_PUBKEY,
            })
            .rpc();
            
        console.log("✅ Video NFT minted! Transaction:", videoNftTx);
        
        // Final platform state
        const finalPlatform = await program.account.platform.fetch(platformPDA);
        console.log("\\n📊 Final Platform State:");
        console.log("Total minted:", finalPlatform.totalMinted.toString());
        console.log("Vault balance:", finalPlatform.vaultBalance.toString(), "lamports");
        
        console.log("\\n🎉 All tests completed successfully!");
        console.log("Your YouthSpire NFT Platform is working perfectly on devnet!");
        
    } catch (error) {
        console.error("❌ Error during testing:", error);
    }
}

main().catch(console.error);
