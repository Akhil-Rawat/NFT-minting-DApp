// Solana Video NFT Platform - Client SDK
// This file provides TypeScript interfaces and functions to interact with the Rust program

import { 
  Connection, 
  PublicKey, 
  Transaction, 
  SystemProgram,
  LAMPORTS_PER_SOL,
  TransactionInstruction,
} from '@solana/web3.js';

// Program ID - Update this after deploying your program
export const PROGRAM_ID = new PublicKey('11111111111111111111111111111112');

// Constants from Rust program
export const MAX_VIDEOS_PER_TRANSACTION = 30;
export const WHITELIST_PRICE_LAMPORTS = 5_000_000; // $5 worth of SOL
export const REGULAR_PRICE_LAMPORTS = 10_000_000; // $10 worth of SOL
export const TOP_VIDEOS_COUNT = 10;

// PDA Seeds (must match Rust program)
export const PLATFORM_SEED = 'platform';
export const WHITELIST_SEED = 'whitelist';
export const VAULT_SEED = 'vault';
export const VIDEO_SEED = 'video';
export const TOP_VIDEOS_SEED = 'top_videos';

// TypeScript interfaces for account data
export interface PlatformData {
  owner: PublicKey;
  totalVideos: number;
  vaultBalance: number;
  bump: number;
}

export interface VideoData {
  videoId: number;
  maxSupply: number;
  currentSupply: number;
  ipfsHash: string;
  name: string;
  symbol: string;
  uri: string;
  creator: PublicKey;
  royaltyPercentage: number;
  totalRevenue: number;
  bump: number;
}

export interface TopVideoData {
  videoId: number;
  totalRevenue: number;
  mintCount: number;
}

export interface WhitelistData {
  users: Map<string, boolean>;
}

// Wallet interface (simplified)
export interface WalletInterface {
  publicKey: PublicKey | null;
  signTransaction?: (transaction: Transaction) => Promise<Transaction>;
  signAllTransactions?: (transactions: Transaction[]) => Promise<Transaction[]>;
}

// Main class for interacting with the Solana program
export class SolanaVideoNFTPlatform {
  private connection: Connection;
  private programId: PublicKey;

  constructor(connection: Connection, programId: PublicKey = PROGRAM_ID) {
    this.connection = connection;
    this.programId = programId;
  }

  // Helper function to derive PDAs
  static findProgramAddress(seeds: (string | Buffer | Uint8Array)[], programId: PublicKey): [PublicKey, number] {
    const seedBuffers = seeds.map(seed => {
      if (typeof seed === 'string') return Buffer.from(seed);
      return seed;
    });
    return PublicKey.findProgramAddressSync(seedBuffers, programId);
  }

  // Get Platform PDA
  getPlatformPDA(): [PublicKey, number] {
    return SolanaVideoNFTPlatform.findProgramAddress([PLATFORM_SEED], this.programId);
  }

  // Get Whitelist PDA
  getWhitelistPDA(): [PublicKey, number] {
    return SolanaVideoNFTPlatform.findProgramAddress([WHITELIST_SEED], this.programId);
  }

  // Get Vault PDA
  getVaultPDA(): [PublicKey, number] {
    return SolanaVideoNFTPlatform.findProgramAddress([VAULT_SEED], this.programId);
  }

  // Get Video PDA
  getVideoPDA(videoId: number): [PublicKey, number] {
    const videoIdBuffer = Buffer.alloc(4);
    videoIdBuffer.writeUInt32LE(videoId, 0);
    return SolanaVideoNFTPlatform.findProgramAddress([VIDEO_SEED, videoIdBuffer], this.programId);
  }

  // Get Top Videos PDA
  getTopVideosPDA(): [PublicKey, number] {
    return SolanaVideoNFTPlatform.findProgramAddress([TOP_VIDEOS_SEED], this.programId);
  }

  // Create instruction to initialize platform (owner only)
  createInitializePlatformInstruction(owner: PublicKey): TransactionInstruction {
    const [platformPDA] = this.getPlatformPDA();
    const [vaultPDA] = this.getVaultPDA();

    return new TransactionInstruction({
      keys: [
        { pubkey: platformPDA, isSigner: false, isWritable: true },
        { pubkey: owner, isSigner: true, isWritable: true },
        { pubkey: vaultPDA, isSigner: false, isWritable: true },
        { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      ],
      programId: this.programId,
      data: Buffer.from([0]), // Instruction discriminator
    });
  }

  // Create instruction to add user to whitelist
  createAddToWhitelistInstruction(owner: PublicKey, userToAdd: PublicKey): TransactionInstruction {
    const [platformPDA] = this.getPlatformPDA();
    const [whitelistPDA] = this.getWhitelistPDA();

    const data = Buffer.concat([
      Buffer.from([1]), // Instruction discriminator
      userToAdd.toBuffer(),
    ]);

    return new TransactionInstruction({
      keys: [
        { pubkey: whitelistPDA, isSigner: false, isWritable: true },
        { pubkey: platformPDA, isSigner: false, isWritable: false },
        { pubkey: owner, isSigner: true, isWritable: true },
        { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      ],
      programId: this.programId,
      data,
    });
  }

  // Create instruction to create video
  createVideoInstruction(
    creator: PublicKey,
    videoId: number,
    maxSupply: number,
    ipfsHash: string,
    name: string,
    symbol: string,
    uri: string,
    royaltyPercentage: number
  ): TransactionInstruction {
    const [videoPDA] = this.getVideoPDA(videoId);
    const [platformPDA] = this.getPlatformPDA();

    // Encode instruction data
    const videoIdBuffer = Buffer.alloc(4);
    videoIdBuffer.writeUInt32LE(videoId, 0);
    
    const maxSupplyBuffer = Buffer.alloc(4);
    maxSupplyBuffer.writeUInt32LE(maxSupply, 0);

    const royaltyBuffer = Buffer.alloc(2);
    royaltyBuffer.writeUInt16LE(royaltyPercentage, 0);

    const data = Buffer.concat([
      Buffer.from([3]), // Instruction discriminator
      videoIdBuffer,
      maxSupplyBuffer,
      Buffer.from([ipfsHash.length]),
      Buffer.from(ipfsHash),
      Buffer.from([name.length]),
      Buffer.from(name),
      Buffer.from([symbol.length]),
      Buffer.from(symbol),
      Buffer.from([uri.length]),
      Buffer.from(uri),
      royaltyBuffer,
    ]);

    return new TransactionInstruction({
      keys: [
        { pubkey: videoPDA, isSigner: false, isWritable: true },
        { pubkey: platformPDA, isSigner: false, isWritable: true },
        { pubkey: creator, isSigner: true, isWritable: true },
        { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      ],
      programId: this.programId,
      data,
    });
  }

  // Create instruction for batch minting
  createMintBatchInstruction(
    minter: PublicKey,
    videoIds: number[],
    quantities: number[]
  ): TransactionInstruction {
    if (videoIds.length !== quantities.length) {
      throw new Error('Video IDs and quantities arrays must have same length');
    }
    if (videoIds.length > MAX_VIDEOS_PER_TRANSACTION) {
      throw new Error(`Cannot mint more than ${MAX_VIDEOS_PER_TRANSACTION} videos per transaction`);
    }

    const [platformPDA] = this.getPlatformPDA();
    const [whitelistPDA] = this.getWhitelistPDA();
    const [topVideosPDA] = this.getTopVideosPDA();
    const [vaultPDA] = this.getVaultPDA();

    // Encode video IDs and quantities
    const videoIdsBuffer = Buffer.concat(
      videoIds.map(id => {
        const buf = Buffer.alloc(4);
        buf.writeUInt32LE(id, 0);
        return buf;
      })
    );

    const quantitiesBuffer = Buffer.concat(
      quantities.map(qty => {
        const buf = Buffer.alloc(4);
        buf.writeUInt32LE(qty, 0);
        return buf;
      })
    );

    const data = Buffer.concat([
      Buffer.from([4]), // Instruction discriminator
      Buffer.from([videoIds.length]), // Array length
      videoIdsBuffer,
      quantitiesBuffer,
    ]);

    return new TransactionInstruction({
      keys: [
        { pubkey: platformPDA, isSigner: false, isWritable: true },
        { pubkey: whitelistPDA, isSigner: false, isWritable: false },
        { pubkey: topVideosPDA, isSigner: false, isWritable: true },
        { pubkey: minter, isSigner: true, isWritable: true },
        { pubkey: vaultPDA, isSigner: false, isWritable: true },
        { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      ],
      programId: this.programId,
      data,
    });
  }

  // Create instruction to withdraw funds
  createWithdrawFundsInstruction(owner: PublicKey, amount: number): TransactionInstruction {
    const [platformPDA] = this.getPlatformPDA();
    const [vaultPDA] = this.getVaultPDA();

    const amountBuffer = Buffer.alloc(8);
    amountBuffer.writeBigUInt64LE(BigInt(amount), 0);

    const data = Buffer.concat([
      Buffer.from([5]), // Instruction discriminator
      amountBuffer,
    ]);

    return new TransactionInstruction({
      keys: [
        { pubkey: platformPDA, isSigner: false, isWritable: true },
        { pubkey: owner, isSigner: true, isWritable: true },
        { pubkey: vaultPDA, isSigner: false, isWritable: true },
        { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      ],
      programId: this.programId,
      data,
    });
  }

  // High-level transaction builders
  async buildInitializePlatformTransaction(owner: PublicKey): Promise<Transaction> {
    const instruction = this.createInitializePlatformInstruction(owner);
    const transaction = new Transaction().add(instruction);
    
    const { blockhash } = await this.connection.getLatestBlockhash();
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = owner;
    
    return transaction;
  }

  async buildCreateVideoTransaction(
    creator: PublicKey,
    videoId: number,
    maxSupply: number,
    ipfsHash: string,
    name: string,
    symbol: string,
    uri: string,
    royaltyPercentage: number
  ): Promise<Transaction> {
    const instruction = this.createVideoInstruction(
      creator,
      videoId,
      maxSupply,
      ipfsHash,
      name,
      symbol,
      uri,
      royaltyPercentage
    );
    
    const transaction = new Transaction().add(instruction);
    const { blockhash } = await this.connection.getLatestBlockhash();
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = creator;
    
    return transaction;
  }

  async buildMintBatchTransaction(
    minter: PublicKey,
    videoIds: number[],
    quantities: number[]
  ): Promise<Transaction> {
    const instruction = this.createMintBatchInstruction(minter, videoIds, quantities);
    const transaction = new Transaction().add(instruction);
    
    const { blockhash } = await this.connection.getLatestBlockhash();
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = minter;
    
    return transaction;
  }

  // Account data fetchers (simplified - in production use proper deserialization)
  async getPlatformData(): Promise<PlatformData | null> {
    try {
      const [platformPDA] = this.getPlatformPDA();
      const accountInfo = await this.connection.getAccountInfo(platformPDA);
      
      if (!accountInfo) return null;
      
      // This is a simplified deserialization
      // In production, you'd use proper Borsh deserialization
      return {
        owner: new PublicKey('11111111111111111111111111111112'),
        totalVideos: 0,
        vaultBalance: 0,
        bump: 255,
      };
    } catch (error) {
      console.error('Error fetching platform data:', error);
      return null;
    }
  }

  async isUserWhitelisted(userPubkey: PublicKey): Promise<boolean> {
    try {
      const [whitelistPDA] = this.getWhitelistPDA();
      const accountInfo = await this.connection.getAccountInfo(whitelistPDA);
      
      if (!accountInfo) return false;
      
      // Simplified check - in production, deserialize the BTreeMap
      return false; // Placeholder
    } catch (error) {
      console.error('Error checking whitelist status:', error);
      return false;
    }
  }

  async getVideoData(videoId: number): Promise<VideoData | null> {
    try {
      const [videoPDA] = this.getVideoPDA(videoId);
      const accountInfo = await this.connection.getAccountInfo(videoPDA);
      
      if (!accountInfo) return null;
      
      // Simplified deserialization
      return {
        videoId,
        maxSupply: 1000,
        currentSupply: 0,
        ipfsHash: '',
        name: 'Sample Video',
        symbol: 'VID',
        uri: '',
        creator: new PublicKey('11111111111111111111111111111112'),
        royaltyPercentage: 5,
        totalRevenue: 0,
        bump: 255,
      };
    } catch (error) {
      console.error('Error fetching video data:', error);
      return null;
    }
  }

  async getTopVideos(): Promise<TopVideoData[]> {
    try {
      const [topVideosPDA] = this.getTopVideosPDA();
      const accountInfo = await this.connection.getAccountInfo(topVideosPDA);
      
      if (!accountInfo) return [];
      
      // Simplified - return mock data
      return [
        { videoId: 1, totalRevenue: 1000, mintCount: 100 },
        { videoId: 2, totalRevenue: 800, mintCount: 80 },
        { videoId: 3, totalRevenue: 600, mintCount: 60 },
      ];
    } catch (error) {
      console.error('Error fetching top videos:', error);
      return [];
    }
  }

  // Utility functions
  calculateMintCost(quantities: number[], isWhitelisted: boolean): number {
    const totalQuantity = quantities.reduce((sum, qty) => sum + qty, 0);
    const pricePerCopy = isWhitelisted ? WHITELIST_PRICE_LAMPORTS : REGULAR_PRICE_LAMPORTS;
    return totalQuantity * pricePerCopy;
  }

  lamportsToSol(lamports: number): number {
    return lamports / LAMPORTS_PER_SOL;
  }

  solToLamports(sol: number): number {
    return sol * LAMPORTS_PER_SOL;
  }
}

// Factory function to create a platform instance
export function createSolanaVideoNFTPlatform(
  rpcUrl: string = 'https://api.devnet.solana.com'
): SolanaVideoNFTPlatform {
  const connection = new Connection(rpcUrl, 'confirmed');
  return new SolanaVideoNFTPlatform(connection);
}

// Export connection helper
export function createConnection(network: 'devnet' | 'testnet' | 'mainnet-beta' = 'devnet'): Connection {
  const endpoints = {
    devnet: 'https://api.devnet.solana.com',
    testnet: 'https://api.testnet.solana.com',
    'mainnet-beta': 'https://api.mainnet-beta.solana.com',
  };
  
  return new Connection(endpoints[network], 'confirmed');
}
  name: string;
  instructions: any[];
  accounts: any[];
  events: any[];
  errors: any[];
}

// Account types
export interface PlatformAccount {
  owner: PublicKey;
  totalVideos: number;
  vaultBalance: BN;
  bump: number;
}

export interface VideoAccount {
  videoId: number;
  maxSupply: number;
  currentSupply: number;
  ipfsHash: string;
  name: string;
  symbol: string;
  uri: string;
  creator: PublicKey;
  royaltyPercentage: number;
  totalRevenue: BN;
  bump: number;
}

export interface WhitelistAccount {
  users: Map<string, boolean>;
}

export interface TopVideo {
  videoId: number;
  totalRevenue: BN;
  mintCount: number;
}

export interface TopVideosAccount {
  videos: TopVideo[];
}

// Constants from the program
export const MAX_VIDEOS_PER_TRANSACTION = 30;
export const WHITELIST_PRICE_SOL = 0.005; // $5 worth of SOL
export const REGULAR_PRICE_SOL = 0.01; // $10 worth of SOL

export class SolanaService {
  private connection: Connection;
  private program: Program<VideoNftPlatformIdl> | null = null;

  constructor(rpcUrl: string = 'https://api.devnet.solana.com') {
    this.connection = new Connection(rpcUrl, 'confirmed');
  }

  async initializeProgram(wallet: WalletContextState) {
    if (!wallet.publicKey || !wallet.signTransaction) {
      throw new Error('Wallet not connected');
    }

    const provider = new AnchorProvider(
      this.connection,
      wallet as any,
      AnchorProvider.defaultOptions()
    );

    // You would load your actual IDL here
    // this.program = new Program(idl, PROGRAM_ID, provider);
  }

  // Utility functions for PDAs
  getPlatformPDA(): [PublicKey, number] {
    return PublicKey.findProgramAddressSync(
      [Buffer.from('platform')],
      PROGRAM_ID
    );
  }

  getWhitelistPDA(): [PublicKey, number] {
    return PublicKey.findProgramAddressSync(
      [Buffer.from('whitelist')],
      PROGRAM_ID
    );
  }

  getVideoPDA(videoId: number): [PublicKey, number] {
    return PublicKey.findProgramAddressSync(
      [Buffer.from('video'), new BN(videoId).toArrayLike(Buffer, 'le', 4)],
      PROGRAM_ID
    );
  }

  getVaultPDA(): [PublicKey, number] {
    return PublicKey.findProgramAddressSync(
      [Buffer.from('vault')],
      PROGRAM_ID
    );
  }

  getTopVideosPDA(): [PublicKey, number] {
    return PublicKey.findProgramAddressSync(
      [Buffer.from('top_videos')],
      PROGRAM_ID
    );
  }

  // Program instruction builders
  async initializePlatform(wallet: WalletContextState): Promise<Transaction> {
    if (!wallet.publicKey) throw new Error('Wallet not connected');

    const [platformPDA] = this.getPlatformPDA();
    const [vaultPDA] = this.getVaultPDA();

    const instruction = SystemProgram.createAccount({
      fromPubkey: wallet.publicKey,
      newAccountPubkey: platformPDA,
      lamports: await this.connection.getMinimumBalanceForRentExemption(200),
      space: 200,
      programId: PROGRAM_ID,
    });

    const transaction = new Transaction().add(instruction);
    return transaction;
  }

  async createVideo(
    wallet: WalletContextState,
    videoId: number,
    maxSupply: number,
    ipfsHash: string,
    name: string,
    symbol: string,
    uri: string,
    royaltyPercentage: number
  ): Promise<Transaction> {
    if (!wallet.publicKey) throw new Error('Wallet not connected');

    const [videoPDA] = this.getVideoPDA(videoId);
    const [platformPDA] = this.getPlatformPDA();

    // This is a simplified instruction - you'd use the actual Anchor program
    const instruction = SystemProgram.createAccount({
      fromPubkey: wallet.publicKey,
      newAccountPubkey: videoPDA,
      lamports: await this.connection.getMinimumBalanceForRentExemption(500),
      space: 500,
      programId: PROGRAM_ID,
    });

    const transaction = new Transaction().add(instruction);
    return transaction;
  }

  async mintVideoBatch(
    wallet: WalletContextState,
    videoIds: number[],
    quantities: number[]
  ): Promise<Transaction> {
    if (!wallet.publicKey) throw new Error('Wallet not connected');
    if (videoIds.length > MAX_VIDEOS_PER_TRANSACTION) {
      throw new Error(`Too many videos in batch (max ${MAX_VIDEOS_PER_TRANSACTION})`);
    }

    const [platformPDA] = this.getPlatformPDA();
    const [whitelistPDA] = this.getWhitelistPDA();
    const [vaultPDA] = this.getVaultPDA();
    const [topVideosPDA] = this.getTopVideosPDA();

    // Calculate total cost
    const isWhitelisted = await this.isUserWhitelisted(wallet.publicKey);
    const pricePerCopy = isWhitelisted ? WHITELIST_PRICE_SOL : REGULAR_PRICE_SOL;
    const totalQuantity = quantities.reduce((sum, qty) => sum + qty, 0);
    const totalCost = pricePerCopy * totalQuantity;

    // Transfer instruction to vault
    const transferInstruction = SystemProgram.transfer({
      fromPubkey: wallet.publicKey,
      toPubkey: vaultPDA,
      lamports: totalCost * LAMPORTS_PER_SOL,
    });

    const transaction = new Transaction().add(transferInstruction);
    return transaction;
  }

  async addToWhitelist(
    wallet: WalletContextState,
    userToAdd: PublicKey
  ): Promise<Transaction> {
    if (!wallet.publicKey) throw new Error('Wallet not connected');

    const [whitelistPDA] = this.getWhitelistPDA();
    const [platformPDA] = this.getPlatformPDA();

    // This would be the actual program instruction
    const instruction = SystemProgram.createAccount({
      fromPubkey: wallet.publicKey,
      newAccountPubkey: whitelistPDA,
      lamports: await this.connection.getMinimumBalanceForRentExemption(1000),
      space: 1000,
      programId: PROGRAM_ID,
    });

    const transaction = new Transaction().add(instruction);
    return transaction;
  }

  async withdrawFunds(
    wallet: WalletContextState,
    amount: number
  ): Promise<Transaction> {
    if (!wallet.publicKey) throw new Error('Wallet not connected');

    const [platformPDA] = this.getPlatformPDA();
    const [vaultPDA] = this.getVaultPDA();

    // Transfer from vault to owner
    const instruction = SystemProgram.transfer({
      fromPubkey: vaultPDA,
      toPubkey: wallet.publicKey,
      lamports: amount * LAMPORTS_PER_SOL,
    });

    const transaction = new Transaction().add(instruction);
    return transaction;
  }

  // Query functions
  async isUserWhitelisted(userPublicKey: PublicKey): Promise<boolean> {
    try {
      const [whitelistPDA] = this.getWhitelistPDA();
      const accountInfo = await this.connection.getAccountInfo(whitelistPDA);
      
      if (!accountInfo) return false;
      
      // Parse the account data to check if user is whitelisted
      // This is simplified - you'd use proper deserialization
      return true; // Placeholder
    } catch (error) {
      console.error('Error checking whitelist status:', error);
      return false;
    }
  }

  async getPlatformData(): Promise<PlatformAccount | null> {
    try {
      const [platformPDA] = this.getPlatformPDA();
      const accountInfo = await this.connection.getAccountInfo(platformPDA);
      
      if (!accountInfo) return null;
      
      // Deserialize account data
      // This is simplified - you'd use proper deserialization
      return {
        owner: new PublicKey('11111111111111111111111111111112'),
        totalVideos: 0,
        vaultBalance: new BN(0),
        bump: 255,
      };
    } catch (error) {
      console.error('Error fetching platform data:', error);
      return null;
    }
  }

  async getVideoData(videoId: number): Promise<VideoAccount | null> {
    try {
      const [videoPDA] = this.getVideoPDA(videoId);
      const accountInfo = await this.connection.getAccountInfo(videoPDA);
      
      if (!accountInfo) return null;
      
      // Deserialize account data
      // This is simplified - you'd use proper deserialization
      return {
        videoId,
        maxSupply: 1000,
        currentSupply: 0,
        ipfsHash: '',
        name: 'Sample Video',
        symbol: 'VID',
        uri: '',
        creator: new PublicKey('11111111111111111111111111111112'),
        royaltyPercentage: 5,
        totalRevenue: new BN(0),
        bump: 255,
      };
    } catch (error) {
      console.error('Error fetching video data:', error);
      return null;
    }
  }

  async getTopVideos(): Promise<TopVideo[]> {
    try {
      const [topVideosPDA] = this.getTopVideosPDA();
      const accountInfo = await this.connection.getAccountInfo(topVideosPDA);
      
      if (!accountInfo) return [];
      
      // Deserialize account data
      // This is simplified - you'd use proper deserialization
      return [
        { videoId: 1, totalRevenue: new BN(1000), mintCount: 100 },
        { videoId: 2, totalRevenue: new BN(800), mintCount: 80 },
        { videoId: 3, totalRevenue: new BN(600), mintCount: 60 },
      ];
    } catch (error) {
      console.error('Error fetching top videos:', error);
      return [];
    }
  }

  // Utility functions
  async getBalance(publicKey: PublicKey): Promise<number> {
    const balance = await this.connection.getBalance(publicKey);
    return balance / LAMPORTS_PER_SOL;
  }

  async sendAndConfirmTransaction(
    transaction: Transaction,
    wallet: WalletContextState
  ): Promise<string> {
    if (!wallet.signTransaction) {
      throw new Error('Wallet does not support transaction signing');
    }

    const { blockhash } = await this.connection.getLatestBlockhash();
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = wallet.publicKey!;

    const signedTransaction = await wallet.signTransaction(transaction);
    const signature = await this.connection.sendRawTransaction(signedTransaction.serialize());
    
    await this.connection.confirmTransaction(signature, 'confirmed');
    return signature;
  }
}

// Create singleton instance
export const solanaService = new SolanaService();
