import {
  Connection,
  PublicKey,
  Transaction,
  SystemProgram,
  LAMPORTS_PER_SOL,
  TransactionInstruction,
} from "@solana/web3.js";

export const PROGRAM_ID = new PublicKey("B5do8wiuarKGT7SdqRi9m9VrwTaBwwMKqZh2V1FcWBNa");

export const MAX_VIDEOS_PER_TRANSACTION = 50;
export const WHITELIST_PRICE_LAMPORTS = 5_000_000;
export const REGULAR_PRICE_LAMPORTS = 10_000_000;
export const TOP_USERS_COUNT = 100;

export const PLATFORM_SEED = "platform";
export const WHITELIST_SEED = "whitelist";
export const VAULT_SEED = "vault";
export const VIDEO_SEED = "video";
export const TOP_USERS_SEED = "top_users";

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

export interface TopUserData {
  user: PublicKey;
  highestMintPrice: number;
  totalMinted: number;
}

export interface WhitelistData {
  users: Map<string, boolean>;
}

export interface WalletInterface {
  publicKey: PublicKey | null;
  signTransaction?: (transaction: Transaction) => Promise<Transaction>;
  signAllTransactions?: (transactions: Transaction[]) => Promise<Transaction[]>;
}

export class SolanaVideoNFTPlatform {
  private connection: Connection;
  private programId: PublicKey;

  constructor(connection: Connection, programId: PublicKey = PROGRAM_ID) {
    this.connection = connection;
    this.programId = programId;
  }

  static findProgramAddress(
    seeds: (string | Buffer | Uint8Array)[],
    programId: PublicKey
  ): [PublicKey, number] {
    const seedBuffers = seeds.map((seed) => {
      if (typeof seed === "string") return Buffer.from(seed);
      return seed;
    });
    return PublicKey.findProgramAddressSync(seedBuffers, programId);
  }

  getPlatformPDA(): [PublicKey, number] {
    return SolanaVideoNFTPlatform.findProgramAddress(
      [PLATFORM_SEED],
      this.programId
    );
  }

  getWhitelistPDA(): [PublicKey, number] {
    return SolanaVideoNFTPlatform.findProgramAddress(
      [WHITELIST_SEED],
      this.programId
    );
  }

  getVaultPDA(): [PublicKey, number] {
    return SolanaVideoNFTPlatform.findProgramAddress(
      [VAULT_SEED],
      this.programId
    );
  }

  getVideoPDA(videoId: number): [PublicKey, number] {
    const videoIdBuffer = Buffer.alloc(4);
    videoIdBuffer.writeUInt32LE(videoId, 0);
    return SolanaVideoNFTPlatform.findProgramAddress(
      [VIDEO_SEED, videoIdBuffer],
      this.programId
    );
  }

  getTopUsersPDA(): [PublicKey, number] {
    return SolanaVideoNFTPlatform.findProgramAddress(
      [TOP_USERS_SEED],
      this.programId
    );
  }

  createInitializePlatformInstruction(
    owner: PublicKey
  ): TransactionInstruction {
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
      data: Buffer.from([0]),
    });
  }

  createAddToWhitelistInstruction(
    owner: PublicKey,
    userToAdd: PublicKey
  ): TransactionInstruction {
    const [platformPDA] = this.getPlatformPDA();
    const [whitelistPDA] = this.getWhitelistPDA();

    const data = Buffer.concat([Buffer.from([1]), userToAdd.toBuffer()]);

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

  createRemoveFromWhitelistInstruction(
    owner: PublicKey,
    userToRemove: PublicKey
  ): TransactionInstruction {
    const [platformPDA] = this.getPlatformPDA();
    const [whitelistPDA] = this.getWhitelistPDA();

    const data = Buffer.concat([Buffer.from([2]), userToRemove.toBuffer()]);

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

  createVideoInstruction(
    creator: PublicKey,
    videoId: number,
    maxSupply: number,
    ipfsHash: string,
    name: string,
    symbol: string,
    uri: string,
    royaltyPercentage: number,
    whitelistPrice?: number,
    regularPrice?: number
  ): TransactionInstruction {
    const [videoPDA] = this.getVideoPDA(videoId);
    const [platformPDA] = this.getPlatformPDA();

    const videoIdBuffer = Buffer.alloc(4);
    videoIdBuffer.writeUInt32LE(videoId, 0);

    const maxSupplyBuffer = Buffer.alloc(4);
    maxSupplyBuffer.writeUInt32LE(maxSupply, 0);

    const royaltyBuffer = Buffer.alloc(2);
    royaltyBuffer.writeUInt16LE(royaltyPercentage, 0);

    const data = Buffer.concat([
      Buffer.from([3]),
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

  createMintBatchInstruction(
    minter: PublicKey,
    videoIds: number[],
    quantities: number[]
  ): TransactionInstruction {
    if (videoIds.length !== quantities.length) {
      throw new Error("Video IDs and quantities arrays must have same length");
    }
    if (videoIds.length > MAX_VIDEOS_PER_TRANSACTION) {
      throw new Error(
        `Cannot mint more than ${MAX_VIDEOS_PER_TRANSACTION} videos per transaction`
      );
    }

    const [platformPDA] = this.getPlatformPDA();
    const [whitelistPDA] = this.getWhitelistPDA();
    const [topUsersPDA] = this.getTopUsersPDA();
    const [vaultPDA] = this.getVaultPDA();

    const videoIdsBuffer = Buffer.concat(
      videoIds.map((id) => {
        const buf = Buffer.alloc(4);
        buf.writeUInt32LE(id, 0);
        return buf;
      })
    );

    const quantitiesBuffer = Buffer.concat(
      quantities.map((qty) => {
        const buf = Buffer.alloc(4);
        buf.writeUInt32LE(qty, 0);
        return buf;
      })
    );

    const data = Buffer.concat([
      Buffer.from([4]),
      Buffer.from([videoIds.length]),
      videoIdsBuffer,
      quantitiesBuffer,
    ]);

    return new TransactionInstruction({
      keys: [
        { pubkey: platformPDA, isSigner: false, isWritable: true },
        { pubkey: whitelistPDA, isSigner: false, isWritable: false },
        { pubkey: topUsersPDA, isSigner: false, isWritable: true },
        { pubkey: minter, isSigner: true, isWritable: true },
        { pubkey: vaultPDA, isSigner: false, isWritable: true },
        { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      ],
      programId: this.programId,
      data,
    });
  }

  createWithdrawFundsInstruction(
    owner: PublicKey,
    amount: number
  ): TransactionInstruction {
    const [platformPDA] = this.getPlatformPDA();
    const [vaultPDA] = this.getVaultPDA();

    const amountBuffer = Buffer.alloc(8);
    amountBuffer.writeBigUInt64LE(BigInt(amount), 0);

    const data = Buffer.concat([Buffer.from([5]), amountBuffer]);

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

  async buildInitializePlatformTransaction(
    owner: PublicKey
  ): Promise<Transaction> {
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
    const instruction = this.createMintBatchInstruction(
      minter,
      videoIds,
      quantities
    );
    const transaction = new Transaction().add(instruction);

    const { blockhash } = await this.connection.getLatestBlockhash();
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = minter;

    return transaction;
  }

  async getPlatformData(): Promise<PlatformData | null> {
    try {
      const [platformPDA] = this.getPlatformPDA();
      const accountInfo = await this.connection.getAccountInfo(platformPDA);

      if (!accountInfo) return null;

      return {
        owner: new PublicKey("11111111111111111111111111111112"),
        totalVideos: 0,
        vaultBalance: 0,
        bump: 255,
      };
    } catch (error) {
      console.error("Error fetching platform data:", error);
      return null;
    }
  }

  async isUserWhitelisted(userPubkey: PublicKey): Promise<boolean> {
    try {
      const [whitelistPDA] = this.getWhitelistPDA();
      const accountInfo = await this.connection.getAccountInfo(whitelistPDA);

      if (!accountInfo) return false;

      return false;
    } catch (error) {
      console.error("Error checking whitelist status:", error);
      return false;
    }
  }

  async getVideoData(videoId: number): Promise<VideoData | null> {
    try {
      const [videoPDA] = this.getVideoPDA(videoId);
      const accountInfo = await this.connection.getAccountInfo(videoPDA);

      if (!accountInfo) return null;

      return {
        videoId,
        maxSupply: 1000,
        currentSupply: 0,
        ipfsHash: "",
        name: "Sample Video",
        symbol: "VID",
        uri: "",
        creator: new PublicKey("11111111111111111111111111111112"),
        royaltyPercentage: 5,
        totalRevenue: 0,
        bump: 255,
      };
    } catch (error) {
      console.error("Error fetching video data:", error);
      return null;
    }
  }

  async getTopUsers(): Promise<TopUserData[]> {
    try {
      const [topUsersPDA] = this.getTopUsersPDA();
      const accountInfo = await this.connection.getAccountInfo(topUsersPDA);

      if (!accountInfo) return [];

      return [
        {
          user: new PublicKey("11111111111111111111111111111112"),
          highestMintPrice: 10000000,
          totalMinted: 100,
        },
        {
          user: new PublicKey("11111111111111111111111111111113"),
          highestMintPrice: 8000000,
          totalMinted: 80,
        },
        {
          user: new PublicKey("11111111111111111111111111111114"),
          highestMintPrice: 6000000,
          totalMinted: 60,
        },
      ];
    } catch (error) {
      console.error("Error fetching top users:", error);
      return [];
    }
  }

  calculateMintCost(quantities: number[], isWhitelisted: boolean): number {
    const totalQuantity = quantities.reduce((sum, qty) => sum + qty, 0);
    const pricePerCopy = isWhitelisted
      ? WHITELIST_PRICE_LAMPORTS
      : REGULAR_PRICE_LAMPORTS;
    return totalQuantity * pricePerCopy;
  }

  lamportsToSol(lamports: number): number {
    return lamports / LAMPORTS_PER_SOL;
  }

  solToLamports(sol: number): number {
    return sol * LAMPORTS_PER_SOL;
  }
}

export function createSolanaVideoNFTPlatform(
  rpcUrl: string = "http://localhost:8899"
): SolanaVideoNFTPlatform {
  const connection = new Connection(rpcUrl, "confirmed");
  return new SolanaVideoNFTPlatform(connection);
}

export function createConnection(
  network: "localhost" | "devnet" | "testnet" | "mainnet-beta" = "localhost"
): Connection {
  const endpoints = {
    localhost: "http://localhost:8899",
    devnet: "https://api.devnet.solana.com",
    testnet: "https://api.testnet.solana.com",
    "mainnet-beta": "https://api.mainnet-beta.solana.com",
  };

  return new Connection(endpoints[network], "confirmed");
}
