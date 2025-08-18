import * as anchor from '@coral-xyz/anchor';
import { Program } from '@coral-xyz/anchor';
import { VideoNftPlatform } from '../target/types/video_nft_platform';
import { PublicKey, SystemProgram, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { expect } from 'chai';

describe('YouthSpire Video NFT Platform', () => {
  // Configure the client to use the local cluster.
  anchor.setProvider(anchor.AnchorProvider.env());

  const program = anchor.workspace.VideoNftPlatform as Program<VideoNftPlatform>;
  const provider = anchor.getProvider();

  // Derive PDAs
  const [platformPda] = PublicKey.findProgramAddressSync(
    [Buffer.from("platform")],
    program.programId
  );

  const [vaultPda] = PublicKey.findProgramAddressSync(
    [Buffer.from("vault")],
    program.programId
  );

  it('Initialize Platform', async () => {
    console.log("🚀 Initializing YouthSpire NFT Platform...");
    
    try {
      const tx = await program.methods
        .initialize()
        .accounts({
          platform: platformPda,
          owner: provider.wallet.publicKey,
          vault: vaultPda,
          systemProgram: SystemProgram.programId,
        })
        .rpc();

      console.log("✅ Platform initialized! Tx:", tx);
      
      // Verify platform account
      const platformAccount = await program.account.platform.fetch(platformPda);
      expect(platformAccount.owner.toString()).to.equal(provider.wallet.publicKey.toString());
      expect(platformAccount.totalMinted.toNumber()).to.equal(0);
      
    } catch (error) {
      if (error.message.includes("already in use")) {
        console.log("ℹ️ Platform already initialized");
      } else {
        throw error;
      }
    }
  });

  it('Mint Random Pack', async () => {
    console.log("🎲 Minting random card pack...");
    
    const amount = 5; // Mint 5 random cards
    
    const tx = await program.methods
      .mintRandomPack(amount)
      .accounts({
        platform: platformPda,
        user: provider.wallet.publicKey,
        vault: vaultPda,
        systemProgram: SystemProgram.programId,
      })
      .rpc();

    console.log("✅ Random pack minted! Tx:", tx);
    console.log("🎯 Cards minted:", amount);
    
    // Verify platform state updated
    const platformAccount = await program.account.platform.fetch(platformPda);
    expect(platformAccount.totalMinted.toNumber()).to.be.greaterThan(0);
    
    // Check vault received payment
    const vaultBalance = await provider.connection.getBalance(vaultPda);
    expect(vaultBalance).to.be.greaterThan(0);
    
    console.log("💰 Vault balance:", vaultBalance / LAMPORTS_PER_SOL, "SOL");
    console.log("📊 Total minted:", platformAccount.totalMinted.toString());
  });

  it('Withdraw Funds (Admin)', async () => {
    console.log("💸 Testing fund withdrawal...");
    
    const vaultBalance = await provider.connection.getBalance(vaultPda);
    
    if (vaultBalance > 0) {
      const withdrawAmount = Math.floor(vaultBalance / 2);
      
      const tx = await program.methods
        .withdrawFunds(new anchor.BN(withdrawAmount))
        .accounts({
          platform: platformPda,
          owner: provider.wallet.publicKey,
          vault: vaultPda,
          systemProgram: SystemProgram.programId,
        })
        .rpc();

      console.log("✅ Funds withdrawn! Tx:", tx);
      console.log("💰 Withdrawn amount:", withdrawAmount / LAMPORTS_PER_SOL, "SOL");
      
      // Verify vault balance decreased
      const newVaultBalance = await provider.connection.getBalance(vaultPda);
      expect(newVaultBalance).to.be.lessThan(vaultBalance);
      
    } else {
      console.log("ℹ️ No funds in vault to withdraw");
    }
  });

  it('Test Error Conditions', async () => {
    console.log("🧪 Testing error conditions...");
    
    try {
      // Try to mint with invalid amount
      await program.methods
        .mintRandomPack(0) // Invalid: 0 cards
        .accounts({
          platform: platformPda,
          user: provider.wallet.publicKey,
          vault: vaultPda,
          systemProgram: SystemProgram.programId,
        })
        .rpc();
        
      throw new Error("Should have failed with invalid amount");
    } catch (error) {
      expect(error.message).to.include("Invalid amount");
      console.log("✅ Correctly rejected invalid amount");
    }
  });
});
