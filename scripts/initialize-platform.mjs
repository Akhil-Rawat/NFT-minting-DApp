import {
  Connection,
  PublicKey,
  Keypair,
  Transaction,
  SystemProgram,
  sendAndConfirmTransaction,
} from '@solana/web3.js';
import * as anchor from '@coral-xyz/anchor';
import fs from 'fs';
import path from 'path';

// Configuration
const PROGRAM_ID = new PublicKey("224jDxNMoFFJXd1DMsAvCwGDPrGxjuq1GURM2rNrQh7p");
const SOLANA_RPC = "https://api.devnet.solana.com";

async function initializePlatform() {
  console.log("🚀 Initializing YouthSpire NFT Platform...");
  console.log("==========================================");

  // Setup connection
  const connection = new Connection(SOLANA_RPC, 'confirmed');
  
  // Load wallet from Solana CLI config
  const homeDir = process.env.HOME || process.env.USERPROFILE;
  const keypairPath = path.join(homeDir, '.config', 'solana', 'id.json');
  
  if (!fs.existsSync(keypairPath)) {
    throw new Error(`Wallet not found at ${keypairPath}`);
  }
  
  const secretKey = JSON.parse(fs.readFileSync(keypairPath, 'utf8'));
  const wallet = Keypair.fromSecretKey(new Uint8Array(secretKey));
  
  console.log(`📋 Wallet: ${wallet.publicKey.toString()}`);
  
  const balance = await connection.getBalance(wallet.publicKey);
  console.log(`💰 Balance: ${balance / 1e9} SOL`);
  
  // Calculate PDAs
  const [platformPDA] = PublicKey.findProgramAddressSync(
    [Buffer.from("platform")],
    PROGRAM_ID
  );
  
  const [vaultPDA] = PublicKey.findProgramAddressSync(
    [Buffer.from("vault")],
    PROGRAM_ID
  );
  
  console.log(`🔑 Platform PDA: ${platformPDA.toString()}`);
  console.log(`🔑 Vault PDA: ${vaultPDA.toString()}`);
  
  // Check if platform is already initialized
  try {
    const platformAccount = await connection.getAccountInfo(platformPDA);
    if (platformAccount) {
      console.log("✅ Platform already initialized!");
      console.log(`📊 Platform account data length: ${platformAccount.data.length} bytes`);
      return;
    }
  } catch (error) {
    console.log("❌ Platform not initialized yet, proceeding with initialization...");
  }
  
  // Create initialize instruction
  console.log("🛠️  Creating initialize transaction...");
  
  // This is a simplified version - you'll need to use anchor for the full instruction
  // For now, let's create the basic accounts
  
  const transaction = new Transaction();
  
  // Create platform account (simplified)
  const createPlatformIx = SystemProgram.createAccount({
    fromPubkey: wallet.publicKey,
    newAccountPubkey: platformPDA,
    lamports: await connection.getMinimumBalanceForRentExemption(1000), // Estimate
    space: 1000,
    programId: PROGRAM_ID,
  });
  
  // Note: This is a simplified version. The real initialization needs anchor instruction
  console.log("⚠️  This is a simplified script. For full initialization, use the frontend or anchor CLI.");
  console.log("");
  console.log("🎯 Next Steps:");
  console.log("1. Open http://localhost:3000/youthspire-marketplace");
  console.log("2. Click 'Initialize Platform' button (if available)");
  console.log("3. Or wait for the enhanced NFT program deployment");
  console.log("");
  console.log("💡 Current Issue:");
  console.log("- Your 5 SOL transaction failed because platform wasn't initialized");
  console.log("- The current program only handles SOL transfers, not NFT creation");
  console.log("- To see NFTs in Phantom, we need the SPL token version");
}

// Run the script
initializePlatform().catch(console.error);
