const anchor = require('@coral-xyz/anchor');
const { Connection, PublicKey, Keypair } = require('@solana/web3.js');
const fs = require('fs');

// Program ID
const PROGRAM_ID = new PublicKey("224jDxNMoFFJXd1DMsAvCwGDPrGxjuq1GURM2rNrQh7p");

// Load IDL
const idl = JSON.parse(fs.readFileSync('./target/idl/video_nft_platform.json', 'utf8'));

async function initializePlatform() {
    // Setup connection and wallet
    const connection = new Connection('https://api.devnet.solana.com', 'confirmed');
    
    // Load wallet from file
    const walletKeypair = Keypair.fromSecretKey(
        new Uint8Array(JSON.parse(fs.readFileSync('/home/akhil/.config/solana/id.json')))
    );
    
    const wallet = new anchor.Wallet(walletKeypair);
    const provider = new anchor.AnchorProvider(connection, wallet, {});
    
    // Create program instance
    const program = new anchor.Program(idl, PROGRAM_ID, provider);
    
    console.log("🚀 Initializing YouthSpire NFT Platform...");
    console.log("Program ID:", PROGRAM_ID.toString());
    console.log("Wallet:", wallet.publicKey.toString());
    
    try {
        // Find PDAs
        const [platformPda] = PublicKey.findProgramAddressSync(
            [Buffer.from("platform")],
            PROGRAM_ID
        );
        
        const [vaultPda] = PublicKey.findProgramAddressSync(
            [Buffer.from("vault")],
            PROGRAM_ID
        );
        
        console.log("Platform PDA:", platformPda.toString());
        console.log("Vault PDA:", vaultPda.toString());
        
        // Initialize platform
        const tx = await program.methods
            .initialize()
            .accounts({
                platform: platformPda,
                owner: wallet.publicKey,
                vault: vaultPda,
                systemProgram: anchor.web3.SystemProgram.programId,
            })
            .rpc();
            
        console.log("✅ Platform initialized successfully!");
        console.log("Transaction signature:", tx);
        
        // Check platform account
        const platformAccount = await program.account.platform.fetch(platformPda);
        console.log("Platform state:", {
            owner: platformAccount.owner.toString(),
            totalMinted: platformAccount.totalMinted.toString(),
            vaultBalance: platformAccount.vaultBalance.toString(),
        });
        
    } catch (error) {
        console.error("❌ Error initializing platform:", error);
    }
}

initializePlatform();
