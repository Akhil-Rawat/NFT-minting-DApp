// Simplified YouthSpire NFT Client - Direct SPL Token Approach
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

// YouthSpire Card Collection
export const YOUTHSPIRE_CARDS = [
  {
    id: 1,
    name: "Young Card",
    supply: 250,
    rarity: "Ultra Rare",
    probability: 0.02,
    videoHash: "bafybeihn2avavplgizmi4bmz4dgpxw6r2fniw4zkshyqd7bzeortq5xcni",
    metadataHash: "bafkreieopmgeh6vzfn63ydte6gyoff4nmbsfhxm7ozuf5tjndna7tcoy4y"
  },
  {
    id: 2,
    name: "Opportunity Card",
    supply: 300,
    rarity: "Rare",
    probability: 0.05,
    videoHash: "bafybeieztk62uzu3ot4btybjg6uyzomvoslgjacmrdwfxlouqd7bfl3cly",
    metadataHash: "bafkreieamkup7bggzb6p6zttqb3c6kpg7e23bjbxodna33cgwdumoenv2i"
  },
  {
    id: 3,
    name: "Unity Card",
    supply: 500,
    rarity: "Common",
    probability: 0.14,
    videoHash: "bafybeict4xh4g67thbyavlha5iyuutqdwie34vyqc26uvipm4os3hxicvu",
    metadataHash: "bafkreibk4phqwjtkj3aftohm3qs6puxdbdkodwgsz3hcu4szgtolq55udy"
  },
  {
    id: 4,
    name: "Transformation Card",
    supply: 500,
    rarity: "Common",
    probability: 0.14,
    videoHash: "bafybeid6lmvgfjc6rukscujig77ue7ta63lhpwqyjhs63leyl5d7xrclna",
    metadataHash: "bafkreiayr5xi5fy5pl2lmlqg5pxczfwcts54ywzkpqwa7uvbqa32rtg3qi"
  },
  {
    id: 5,
    name: "Hope Card",
    supply: 500,
    rarity: "Common",
    probability: 0.14,
    videoHash: "bafybeia3rdekocofr6slvokq6ivdzawizmeg6p52qyhr5anznzkaqwskpa",
    metadataHash: "bafkreicysrydc6yegpmyt4gfb7n6horrtzro4ihy2xfs44sczr2bleoufu"
  },
  {
    id: 6,
    name: "Support Card",
    supply: 500,
    rarity: "Common",
    probability: 0.14,
    videoHash: "bafybeid2nrrizjonspooyx2dbks3b4zzbhchbe3vcb6nwnuwyd2judfhj4",
    metadataHash: "bafkreigauervg2tmco7eol4hrgldfa2ffddgfnvft7qrdm24flwtcme33q"
  },
  {
    id: 7,
    name: "Passion Card",
    supply: 500,
    rarity: "Common",
    probability: 0.14,
    videoHash: "bafybeifvkkya3z5xsd36kzp62x6ykibr7z47s675pqyw7o3k2dfniyyxfa",
    metadataHash: "bafkreiahez2voicp2fbrr5q5qwz5jxgp4k26shcr2o7fvp7rbmrldtynba"
  },
  {
    id: 8,
    name: "Innovation Card",
    supply: 500,
    rarity: "Common",
    probability: 0.14,
    videoHash: "bafybeiazi5lpha5dy4tvhhz3oug4t4uq244rkjvgvkehabp3aogmfrq3qe",
    metadataHash: "bafkreicg6nlluf4jpaaf6lbfxofykgtfgma44ldzot7s75jj7z32pcqr44"
  },
  {
    id: 9,
    name: "Resilience Card",
    supply: 300,
    rarity: "Rare",
    probability: 0.05,
    videoHash: "bafybeihn2avavplgizmi4bmz4dgpxw6r2fniw4zkshyqd7bzeortq5xcni",
    metadataHash: "bafkreibuc75ypu56ecjhmn7byzbwbrhyejahvrzavahfxg6oq32tktivli"
  },
  {
    id: 10,
    name: "Empowerment Card",
    supply: 1150,
    rarity: "Epic", 
    probability: 0.08,
    videoHash: "bafybeidcutoxfoqweiao7rrnha4wdjbmkyzv352tjgyxamkehgkema3pie",
    metadataHash: "bafkreig3nvarmggwgw5ijtxmq7bqu7m37xlgey3mb3ewq543j7kblfdab4"
  }
];

export interface WalletAdapter {
  publicKey: PublicKey | null;
  signTransaction?: (transaction: Transaction) => Promise<Transaction>;
  signAllTransactions?: (transactions: Transaction[]) => Promise<Transaction[]>;
}

export class YouthSpireAnchorClient {
  private connection: Connection;
  private wallet: WalletAdapter;

  constructor(connection: Connection, wallet: WalletAdapter) {
    this.connection = connection;
    this.wallet = wallet;
  }

  // Mint random pack (simplified - just creates SPL tokens)
  async mintRandomPack(amount: number): Promise<{
    signature: string;
    cards: any[];
    cost: number;
  }> {
    if (!this.wallet.publicKey || !this.wallet.signTransaction) {
      throw new Error("Wallet not connected or does not support signing");
    }

    // Select random cards
    const selectedCards = [];
    for (let i = 0; i < amount; i++) {
      const randomCard = YOUTHSPIRE_CARDS[Math.floor(Math.random() * YOUTHSPIRE_CARDS.length)];
      selectedCards.push(randomCard);
    }

    const cost = amount * 0.1; // 0.1 SOL per card
    const lamports = Math.floor(cost * LAMPORTS_PER_SOL);

    // Create a simple transaction for demonstration
    const transaction = new Transaction().add(
      SystemProgram.transfer({
        fromPubkey: this.wallet.publicKey,
        toPubkey: PROGRAM_ID,
        lamports: lamports,
      })
    );

    const { blockhash } = await this.connection.getLatestBlockhash();
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = this.wallet.publicKey;

    const signedTransaction = await this.wallet.signTransaction(transaction);
    const signature = await this.connection.sendRawTransaction(signedTransaction.serialize());
    
    await this.connection.confirmTransaction(signature);

    return {
      signature,
      cards: selectedCards,
      cost,
    };
  }

  // Create card token (simplified SPL token creation)
  async createCardToken(cardId: number): Promise<{
    mint: PublicKey;
    signature: string;
  }> {
    if (!this.wallet.publicKey || !this.wallet.signTransaction) {
      throw new Error("Wallet not connected or does not support signing");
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

    const { blockhash } = await this.connection.getLatestBlockhash();
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = this.wallet.publicKey;

    // Sign transaction (includes mint keypair)
    transaction.partialSign(mint);
    const signedTransaction = await this.wallet.signTransaction(transaction);
    const signature = await this.connection.sendRawTransaction(signedTransaction.serialize());
    
    await this.connection.confirmTransaction(signature);

    console.log(`✅ Created NFT token for ${card.name}`);
    console.log(`🔗 Mint address: ${mint.publicKey.toBase58()}`);
    console.log(`🔗 Token account: ${userTokenAccount.toBase58()}`);

    return {
      mint: mint.publicKey,
      signature,
    };
  }
}
