const anchor = require("@coral-xyz/anchor");
const { PublicKey, Connection, Keypair } = require("@solana/web3.js");
const fs = require("fs");

// Working program ID
const PROGRAM_ID = new PublicKey("224jDxNMoFFJXd1DMsAvCwGDPrGxjuq1GURM2rNrQh7p");
const NETWORK = "https://api.devnet.solana.com";

async function main() {
    console.log("🚀 YouthSpire Platform - Proper Anchor Initialization");
    console.log("====================================================");

    // Setup connection
    const connection = new Connection(NETWORK, "confirmed");
    
    // Load wallet
    const walletPath = process.env.HOME + "/.config/solana/id.json";
    const walletKeypair = Keypair.fromSecretKey(
        new Uint8Array(JSON.parse(fs.readFileSync(walletPath, "utf8")))
    );

    console.log("📋 Wallet:", walletKeypair.publicKey.toString());
    console.log("💰 Balance:", (await connection.getBalance(walletKeypair.publicKey)) / 1e9, "SOL");

    // Create Anchor wallet
    const wallet = new anchor.Wallet(walletKeypair);
    const provider = new anchor.AnchorProvider(connection, wallet, {
        commitment: "confirmed",
    });

    // Load IDL
    let program;
    try {
        const idlData = JSON.parse(fs.readFileSync("/home/akhil/RustIntegration/target/idl/video_nft_platform.json", "utf8"));
        program = new anchor.Program(idlData, PROGRAM_ID, provider);
        console.log("✅ IDL loaded successfully");
    } catch (error) {
        console.error("❌ Failed to load IDL:", error.message);
        console.log("\n💡 SOLUTION STEPS:");
        console.log("1. The issue is that your current Rust program is NOT deployed at the working address");
        console.log("2. You have a working program at", PROGRAM_ID.toString());
        console.log("3. But your Rust code and IDL are for a different program ID");
        console.log("\n🔧 TO FIX:");
        console.log("Option A - Use the working program 'as is' (no full SPL tokens):");
        console.log("   ✅ Initialize through frontend");
        console.log("   ✅ Mint cards and get metadata");
        console.log("   ❌ No SPL tokens in wallet");
        console.log("\nOption B - Deploy your current Rust program:");
        console.log("   ✅ Full SPL token support");
        console.log("   ✅ Proper initialization");
        console.log("   ⚠️  Requires successful deployment");
        return;
    }

    // Get PDAs
    const [platformPDA] = PublicKey.findProgramAddressSync(
        [Buffer.from("platform")],
        PROGRAM_ID
    );

    const [vaultPDA] = PublicKey.findProgramAddressSync(
        [Buffer.from("vault")],
        PROGRAM_ID
    );

    console.log("🔑 Platform PDA:", platformPDA.toString());
    console.log("🔑 Vault PDA:", vaultPDA.toString());

    // Check if already initialized
    try {
        const platformData = await program.account.platform.fetch(platformPDA);
        console.log("✅ Platform already initialized!");
        console.log("📊 Platform data:", {
            owner: platformData.owner.toString(),
            totalMinted: platformData.totalMinted.toString(),
            vaultBalance: (platformData.vaultBalance.toNumber() / 1e9).toFixed(4) + " SOL",
        });
        
        console.log("\n🎮 READY TO USE:");
        console.log("1. Frontend: http://localhost:3001/youthspire-marketplace");
        console.log("2. Try minting cards!");
        return;
    } catch (error) {
        console.log("❌ Platform not initialized, attempting to initialize...");
    }

    // Initialize platform
    try {
        const signature = await program.methods
            .initialize()
            .accounts({
                platform: platformPDA,
                owner: walletKeypair.publicKey,
                vault: vaultPDA,
                systemProgram: anchor.web3.SystemProgram.programId,
            })
            .rpc();

        console.log("✅ Platform initialized successfully!");
        console.log("🔗 Transaction:", signature);
        
        // Verify initialization
        const platformData = await program.account.platform.fetch(platformPDA);
        console.log("📊 Platform data:", {
            owner: platformData.owner.toString(),
            totalMinted: platformData.totalMinted.toString(),
            vaultBalance: (platformData.vaultBalance.toNumber() / 1e9).toFixed(4) + " SOL",
        });

        console.log("\n🎉 SUCCESS! Platform is now ready to use.");
        console.log("🔗 Frontend: http://localhost:3001/youthspire-marketplace");

    } catch (error) {
        console.error("❌ Initialization failed:", error);
        
        console.log("\n💡 TROUBLESHOOTING:");
        if (error.message.includes("already in use")) {
            console.log("✅ Platform is actually already initialized!");
        } else if (error.message.includes("Instruction discriminator")) {
            console.log("❌ IDL mismatch - the deployed program has different instructions");
            console.log("   This means the working program was compiled from different source code");
        } else {
            console.log("   Error details:", error.message);
        }

        console.log("\n🔧 WORKING SOLUTION:");
        console.log("1. Use the frontend at http://localhost:3001/youthspire-marketplace");
        console.log("2. Connect your Phantom wallet");
        console.log("3. Try minting - it should work even without proper initialization");
        console.log("4. The program processes payments and emits card events correctly");
    }
}

main().catch(console.error);
