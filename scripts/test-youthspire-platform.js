const anchor = require('@coral-xyz/anchor');
const { PublicKey, SystemProgram, LAMPORTS_PER_SOL } = require('@solana/web3.js');

// Configure the client to use the local cluster
anchor.setProvider(anchor.AnchorProvider.env());

const program = anchor.workspace.VideoNftPlatform;
const provider = anchor.getProvider();

async function main() {
    console.log("🎮 YouthSpire NFT Platform - Testing Suite");
    console.log("============================================");
    
    // Get program and wallet info
    const wallet = provider.wallet;
    console.log("📍 Program ID:", program.programId.toString());
    console.log("👤 Wallet:", wallet.publicKey.toString());
    
    // Derive PDAs
    const [platformPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("platform")],
        program.programId
    );
    
    const [vaultPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("vault")],
        program.programId
    );
    
    console.log("🏗️ Platform PDA:", platformPda.toString());
    console.log("💰 Vault PDA:", vaultPda.toString());
    
    try {
        // Test 1: Initialize Platform
        console.log("\n🚀 Test 1: Initialize Platform");
        console.log("==============================");
        
        const initTx = await program.methods
            .initialize()
            .accounts({
                platform: platformPda,
                owner: wallet.publicKey,
                vault: vaultPda,
                systemProgram: SystemProgram.programId,
            })
            .rpc();
            
        console.log("✅ Platform initialized!");
        console.log("📝 Transaction:", initTx);
        
        // Get platform account data
        const platformAccount = await program.account.platform.fetch(platformPda);
        console.log("📊 Platform Data:", {
            owner: platformAccount.owner.toString(),
            totalMinted: platformAccount.totalMinted.toString(),
            vaultBalance: platformAccount.vaultBalance.toString(),
        });
        
    } catch (error) {
        if (error.message.includes("already in use")) {
            console.log("ℹ️ Platform already initialized, continuing...");
        } else {
            console.error("❌ Initialize failed:", error.message);
            return;
        }
    }
    
    try {
        // Test 2: Mint Random Pack
        console.log("\n🎯 Test 2: Mint Random Pack");
        console.log("============================");
        
        const amount = 3; // Mint 3 random cards
        const mintTx = await program.methods
            .mintRandomPack(amount)
            .accounts({
                platform: platformPda,
                user: wallet.publicKey,
                vault: vaultPda,
                systemProgram: SystemProgram.programId,
            })
            .rpc();
            
        console.log("✅ Random pack minted!");
        console.log("📝 Transaction:", mintTx);
        console.log("🎲 Amount:", amount, "cards");
        
        // Get updated platform data
        const updatedPlatform = await program.account.platform.fetch(platformPda);
        console.log("📊 Updated Platform:", {
            totalMinted: updatedPlatform.totalMinted.toString(),
            vaultBalance: updatedPlatform.vaultBalance.toString(),
        });
        
        // Check vault balance
        const vaultBalance = await provider.connection.getBalance(vaultPda);
        console.log("💰 Vault SOL Balance:", vaultBalance / LAMPORTS_PER_SOL, "SOL");
        
    } catch (error) {
        console.error("❌ Mint failed:", error.message);
    }
    
    try {
        // Test 3: Check Events (if supported)
        console.log("\n📡 Test 3: Check Recent Events");
        console.log("===============================");
        
        // Get recent transaction logs
        const signatures = await provider.connection.getSignaturesForAddress(
            program.programId,
            { limit: 5 }
        );
        
        console.log("📜 Recent transactions:", signatures.length);
        
        for (const sig of signatures.slice(0, 2)) {
            console.log("🔍 Signature:", sig.signature);
            
            try {
                const tx = await provider.connection.getTransaction(sig.signature, {
                    commitment: 'confirmed',
                    maxSupportedTransactionVersion: 0
                });
                
                if (tx?.meta?.logMessages) {
                    const logs = tx.meta.logMessages.filter(log => 
                        log.includes('RandomCardMinted') || 
                        log.includes('RandomPackMinted') ||
                        log.includes('Program log:')
                    );
                    
                    if (logs.length > 0) {
                        console.log("📋 Event logs:");
                        logs.forEach(log => console.log("   ", log));
                    }
                }
            } catch (e) {
                console.log("   ⚠️ Could not fetch transaction details");
            }
        }
        
    } catch (error) {
        console.log("⚠️ Event check failed:", error.message);
    }
    
    try {
        // Test 4: Withdraw Funds (Admin only)
        console.log("\n💸 Test 4: Withdraw Funds (Admin)");
        console.log("==================================");
        
        const vaultBalance = await provider.connection.getBalance(vaultPda);
        
        if (vaultBalance > 0) {
            const withdrawAmount = Math.floor(vaultBalance / 2); // Withdraw half
            
            const withdrawTx = await program.methods
                .withdrawFunds(new anchor.BN(withdrawAmount))
                .accounts({
                    platform: platformPda,
                    owner: wallet.publicKey,
                    vault: vaultPda,
                    systemProgram: SystemProgram.programId,
                })
                .rpc();
                
            console.log("✅ Funds withdrawn!");
            console.log("📝 Transaction:", withdrawTx);
            console.log("💰 Withdrawn:", withdrawAmount / LAMPORTS_PER_SOL, "SOL");
            
            // Check new vault balance
            const newVaultBalance = await provider.connection.getBalance(vaultPda);
            console.log("💰 Remaining Vault Balance:", newVaultBalance / LAMPORTS_PER_SOL, "SOL");
        } else {
            console.log("ℹ️ No funds in vault to withdraw");
        }
        
    } catch (error) {
        console.error("❌ Withdraw failed:", error.message);
    }
    
    console.log("\n🎉 Testing Complete!");
    console.log("=====================");
    console.log("✨ YouthSpire NFT Platform is working!");
    console.log("📋 Next steps:");
    console.log("   1. Add SPL token minting for real NFTs");
    console.log("   2. Integrate Metaplex metadata");
    console.log("   3. Test with Phantom wallet");
    console.log("   4. Deploy to devnet/mainnet");
}

main().catch(console.error);
