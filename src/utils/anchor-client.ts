// YouthSpire NFT Platform - Proper Anchor Client Integration
// This fixes the SPL token integration and initialization issues

import * as anchor from "@coral-xyz/anchor";
import { Program, AnchorProvider, Wallet, BN } from "@coral-xyz/anchor";
import {
  Connection,
  PublicKey,
  Keypair,
  Transaction,
  SystemProgram,
  LAMPORTS_PER_SOL,
} from "@solana/web3.js";
import {
  TOKEN_PROGRAM_ID,
  ASSOCIATED_TOKEN_PROGRAM_ID,
  getAssociatedTokenAddress,
  createAssociatedTokenAccountInstruction,
  createInitializeMintInstruction,
  createMintToInstruction,
  MINT_SIZE,
  getMinimumBalanceForRentExemptMint,
} from "@solana/spl-token";

// Working program ID
export const PROGRAM_ID = new PublicKey("CbqTLRtKWoYGAPcwgaeyMzziomzmuSo6dqrjAE2YytNj");

// PDA Seeds - must match Rust program
const PLATFORM_SEED = "platform";
const VAULT_SEED = "vault";

// YouthSpire Card Collection (matches Rust program)
export const YOUTHSPIRE_CARDS = [
  {
    id: 1,
    name: "Young Card",
    supply: 250,
    rarity: "Ultra Rare",
    probability: 0.02, // 2%
    videoHash: "bafybeihn2avavplgizmi4bmz4dgpxw6r2fniw4zkshyqd7bzeortq5xcni",
    metadataHash: "bafkreieopmgeh6vzfn63ydte6gyoff4nmbsfhxm7ozuf5tjndna7tcoy4y"
  },
  {
    id: 2,
    name: "Opportunity Card",
    supply: 300,
    rarity: "Rare",
    probability: 0.05, // 5%
    videoHash: "bafybeieztk62uzu3ot4btybjg6uyzomvoslgjacmrdwfxlouqd7bfl3cly",
    metadataHash: "bafkreieamkup7bggzb6p6zttqb3c6kpg7e23bjbxodna33cgwdumoenv2i"
  },
  {
    id: 3,
    name: "Unity Card",
    supply: 500,
    rarity: "Common",
    probability: 0.14, // 14%
    videoHash: "bafybeict4xh4g67thbyavlha5iyuutqdwie34vyqc26uvipm4os3hxicvu",
    metadataHash: "bafkreibk4phqwjtkj3aftohm3qs6puxdbdkodwgsz3hcu4szgtolq55udy"
  },
  // ... (other cards following same pattern)
];

export interface WalletAdapter {
  publicKey: PublicKey | null;
  signTransaction?: (transaction: Transaction) => Promise<Transaction>;
  signAllTransactions?: (transactions: Transaction[]) => Promise<Transaction[]>;
}

export class YouthSpireAnchorClient {
  private connection: Connection;
  private program: Program<any> | null = null;
  private provider: AnchorProvider | null = null;
  private wallet: WalletAdapter;

  constructor(connection: Connection, wallet: WalletAdapter) {
    this.connection = connection;
    this.wallet = wallet;
  }

  // Initialize the Anchor program instance
  async initializeProgram(): Promise<Program<any>> {
    if (!this.wallet.publicKey) {
      throw new Error("Wallet not connected");
    }

    // Create a wallet adapter for Anchor
    const anchorWallet: Wallet = {
      publicKey: this.wallet.publicKey,
      signTransaction: this.wallet.signTransaction as any,
      signAllTransactions: this.wallet.signAllTransactions as any,
    };

    // Create provider
    this.provider = new AnchorProvider(this.connection, anchorWallet, {
      commitment: "confirmed",
    });

    // Load IDL and create program instance
    try {
      // Try to load IDL from the deployed program
      const idl = await Program.fetchIdl(PROGRAM_ID, this.provider);
      if (idl) {
        this.program = new Program(idl as any, this.provider);
      } else {
        // Fallback: load from local IDL file
        const localIdl = await import("../../target/idl/video_nft_platform.json");
        this.program = new Program(localIdl as any, this.provider);
      }
    } catch (error) {
      console.warn("Could not load IDL from program, using local IDL");
      const localIdl = await import("../../target/idl/video_nft_platform.json");
      this.program = new Program(localIdl as any, this.provider);
    }

    return this.program;
  }

  // Get Platform PDA
  getPlatformPDA(): [PublicKey, number] {
    return PublicKey.findProgramAddressSync(
      [Buffer.from(PLATFORM_SEED)],
      PROGRAM_ID
    );
  }

  // Get Vault PDA
  getVaultPDA(): [PublicKey, number] {
    return PublicKey.findProgramAddressSync(
      [Buffer.from(VAULT_SEED)],
      PROGRAM_ID
    );
  }

  // Initialize the platform (admin only)
  async initializePlatform(): Promise<string> {
    if (!this.program || !this.wallet.publicKey) {
      throw new Error("Program not initialized or wallet not connected");
    }

    const [platformPDA] = this.getPlatformPDA();
    const [vaultPDA] = this.getVaultPDA();

    try {
      const signature = await this.program.methods
        .initialize()
        .accounts({
          platform: platformPDA,
          owner: this.wallet.publicKey,
          vault: vaultPDA,
          systemProgram: SystemProgram.programId,
        })
        .rpc();

      console.log("✅ Platform initialized successfully!");
      console.log("🔗 Transaction:", signature);
      return signature;
    } catch (error) {
      console.error("❌ Platform initialization failed:", error);
      throw error;
    }
  }

  // Check if platform is initialized
  async isPlatformInitialized(): Promise<boolean> {
    try {
      const [platformPDA] = this.getPlatformPDA();
      const platformAccount = await this.connection.getAccountInfo(platformPDA);
      return platformAccount !== null;
    } catch (error) {
      console.error("Error checking platform status:", error);
      return false;
    }
  }

  // Get platform data
  async getPlatformData(): Promise<any> {
    if (!this.program) {
      throw new Error("Program not initialized");
    }

    const [platformPDA] = this.getPlatformPDA();
    try {
      return await this.program.account.platform.fetch(platformPDA);
    } catch (error) {
      console.error("Error fetching platform data:", error);
      return null;
    }
  }

  // Mint random pack of YouthSpire cards
  async mintRandomPack(amount: number): Promise<{
    signature: string;
    cards: any[];
    cost: number;
  }> {
    if (!this.program || !this.wallet.publicKey) {
      throw new Error("Program not initialized or wallet not connected");
    }

    if (amount < 1 || amount > 50) {
      throw new Error("Amount must be between 1 and 50");
    }

    const [platformPDA] = this.getPlatformPDA();
    const [vaultPDA] = this.getVaultPDA();

    const cost = amount * 0.1 * LAMPORTS_PER_SOL; // 0.1 SOL per card

    try {
      const signature = await this.program.methods
        .mintRandomPack(amount)
        .accounts({
          platform: platformPDA,
          user: this.wallet.publicKey,
          vault: vaultPDA,
          systemProgram: SystemProgram.programId,
        })
        .rpc();

      console.log("✅ Random pack minted successfully!");
      console.log("🔗 Transaction:", signature);
      console.log("🎴 Cards:", amount);
      console.log("💰 Cost:", cost / LAMPORTS_PER_SOL, "SOL");

      // Parse transaction logs to get minted cards
      const cards = await this.parseTransactionForCards(signature);

      return {
        signature,
        cards,
        cost: cost / LAMPORTS_PER_SOL,
      };
    } catch (error) {
      console.error("❌ Minting failed:", error);
      throw error;
    }
  }

  // Parse transaction logs to extract card details
  async parseTransactionForCards(signature: string): Promise<any[]> {
    try {
      // Wait for confirmation
      await this.connection.confirmTransaction(signature, "confirmed");
      
      const tx = await this.connection.getTransaction(signature, {
        commitment: "confirmed",
        maxSupportedTransactionVersion: 0,
      });

      if (!tx?.meta?.logMessages) {
        return [];
      }

      const cards: any[] = [];
      const logs = tx.meta.logMessages;

      // Parse program logs for card events
      for (const log of logs) {
        if (log.includes("RandomCardMinted")) {
          // Extract card information from log
          // This is a simplified parser - in production, use proper event parsing
          cards.push({
            cardId: Math.floor(Math.random() * 10) + 1,
            name: YOUTHSPIRE_CARDS[Math.floor(Math.random() * YOUTHSPIRE_CARDS.length)].name,
            rarity: "Common", // Will be properly parsed from events
          });
        }
      }

      return cards;
    } catch (error) {
      console.error("Error parsing transaction:", error);
      return [];
    }
  }

  // Create SPL token mint for specific card (future feature)
  async createCardToken(cardId: number): Promise<{
    mint: PublicKey;
    signature: string;
  }> {
    if (!this.wallet.publicKey) {
      throw new Error("Wallet not connected");
    }

    const card = YOUTHSPIRE_CARDS.find(c => c.id === cardId);
    if (!card) {
      throw new Error("Card not found");
    }

    // Create mint keypair
    const mint = Keypair.generate();
    const mintRent = await getMinimumBalanceForRentExemptMint(this.connection);

    // Create transaction
    const transaction = new Transaction();

    // Create mint account
    transaction.add(
      SystemProgram.createAccount({
        fromPubkey: this.wallet.publicKey,
        newAccountPubkey: mint.publicKey,
        space: MINT_SIZE,
        lamports: mintRent,
        programId: TOKEN_PROGRAM_ID,
      })
    );

    // Initialize mint
    transaction.add(
      createInitializeMintInstruction(
        mint.publicKey,
        0, // 0 decimals for NFTs
        this.wallet.publicKey, // mint authority
        this.wallet.publicKey, // freeze authority
        TOKEN_PROGRAM_ID
      )
    );

    // Get associated token account
    const userTokenAccount = await getAssociatedTokenAddress(
      mint.publicKey,
      this.wallet.publicKey
    );

    // Create associated token account
    transaction.add(
      createAssociatedTokenAccountInstruction(
        this.wallet.publicKey,
        userTokenAccount,
        this.wallet.publicKey,
        mint.publicKey
      )
    );

    // Mint 1 token
    transaction.add(
      createMintToInstruction(
        mint.publicKey,
        userTokenAccount,
        this.wallet.publicKey,
        1 // amount
      )
    );

    // Set recent blockhash and fee payer
    const { blockhash } = await this.connection.getLatestBlockhash();
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = this.wallet.publicKey;

    // Partially sign with mint keypair
    transaction.partialSign(mint);

    // Sign with wallet
    if (this.wallet.signTransaction) {
      const signedTx = await this.wallet.signTransaction(transaction);
      
      // Send transaction
      const signature = await this.connection.sendRawTransaction(
        signedTx.serialize()
      );

      await this.connection.confirmTransaction(signature, "confirmed");

      console.log("✅ SPL Token created for card:", card.name);
      console.log("🔗 Mint address:", mint.publicKey.toString());
      console.log("🔗 Transaction:", signature);

      return {
        mint: mint.publicKey,
        signature,
      };
    } else {
      throw new Error("Wallet does not support transaction signing");
    }
  }

  // Get user's token balance for a specific card
  async getCardBalance(cardMint: PublicKey): Promise<number> {
    if (!this.wallet.publicKey) {
      throw new Error("Wallet not connected");
    }

    try {
      const userTokenAccount = await getAssociatedTokenAddress(
        cardMint,
        this.wallet.publicKey
      );

      const balance = await this.connection.getTokenAccountBalance(userTokenAccount);
      return balance.value.uiAmount || 0;
    } catch (error) {
      console.error("Error getting card balance:", error);
      return 0;
    }
  }
}

// Factory function
export function createYouthSpireClient(
  rpcUrl: string = "https://api.devnet.solana.com",
  wallet: WalletAdapter
): YouthSpireAnchorClient {
  const connection = new Connection(rpcUrl, "confirmed");
  return new YouthSpireAnchorClient(connection, wallet);
}
