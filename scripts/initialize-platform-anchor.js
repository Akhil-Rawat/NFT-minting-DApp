const anchor = require('@coral-xyz/anchor');
const { Keypair, SystemProgram, PublicKey } = require('@solana/web3.js');
const fs = require('fs');

async function main() {
    console.log("🚀 Initializing YouthSpire Platform...");
    
    // Setup provider
    const provider = anchor.AnchorProvider.env();
    anchor.setProvider(provider);
    
    // Load program
    const programId = new PublicKey('224jDxNMoFFJXd1DMsAvCwGDPrGxjuq1GURM2rNrQh7p');
    
    // Load IDL (we'll create a minimal one)
    const idl = {
        "version": "0.1.0",
        "name": "video_nft_platform",
        "instructions": [
            {
                "name": "initialize",
                "accounts": [
                    { "name": "platform", "isMut": true, "isSigner": false },
                    { "name": "owner", "isMut": true, "isSigner": true },
                    { "name": "vault", "isMut": true, "isSigner": false },
                    { "name": "systemProgram", "isMut": false, "isSigner": false }
                ],
                "args": []
            }
        ],
        "accounts": [
            {
                "name": "Platform",
                "type": {
                    "kind": "struct",
                    "fields": [
                        { "name": "owner", "type": "publicKey" },
                        { "name": "totalMinted", "type": "u64" },
                        { "name": "vaultBalance", "type": "u64" },
                        { "name": "bump", "type": "u8" }
                    ]
                }
            }
        ]
    };
    
    const program = new anchor.Program(idl, programId, provider);
    
    // Calculate PDAs
    const [platformPDA, platformBump] = PublicKey.findProgramAddressSync(
        [Buffer.from('platform')],
        programId
    );
    
    const [vaultPDA, vaultBump] = PublicKey.findProgramAddressSync(
        [Buffer.from('vault')],
        programId
    );
    
    console.log("📍 Platform PDA:", platformPDA.toString());
    console.log("📍 Vault PDA:", vaultPDA.toString());
    console.log("👤 Owner:", provider.wallet.publicKey.toString());
    
    try {
        // Initialize platform
        const tx = await program.methods
            .initialize()
            .accounts({
                platform: platformPDA,
                owner: provider.wallet.publicKey,
                vault: vaultPDA,
                systemProgram: SystemProgram.programId,
            })
            .rpc();
            
        console.log("✅ Platform initialized successfully!");
        console.log("📝 Transaction signature:", tx);
        
    } catch (error) {
        console.error("❌ Initialization failed:", error.message);
        if (error.message.includes('already in use')) {
            console.log("ℹ️  Platform already initialized");
        }
    }
}

main().catch(console.error);
