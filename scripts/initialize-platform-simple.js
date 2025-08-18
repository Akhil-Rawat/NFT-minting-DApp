const {
    Connection,
    PublicKey,
    Keypair,
    Transaction,
    TransactionInstruction,
    SystemProgram,
    LAMPORTS_PER_SOL,
} = require('@solana/web3.js');
const fs = require('fs');

// Configuration
const NETWORK = 'https://api.devnet.solana.com';
const PROGRAM_ID = new PublicKey('224jDxNMoFFJXd1DMsAvCwGDPrGxjuq1GURM2rNrQh7p');

async function main() {
    console.log('🚀 Initializing YouthSpire Platform...');
    console.log('=====================================');

    // Setup connection
    const connection = new Connection(NETWORK, 'confirmed');
    
    // Load wallet
    const walletPath = process.env.HOME + '/.config/solana/id.json';
    const walletKeypair = Keypair.fromSecretKey(
        new Uint8Array(JSON.parse(fs.readFileSync(walletPath, 'utf8')))
    );
    
    console.log('📋 Wallet:', walletKeypair.publicKey.toString());
    
    // Check balance
    const balance = await connection.getBalance(walletKeypair.publicKey);
    console.log('💰 Balance:', balance / LAMPORTS_PER_SOL, 'SOL');
    
    // Calculate platform and vault PDAs
    const [platformPDA, platformBump] = PublicKey.findProgramAddressSync(
        [Buffer.from('platform')],
        PROGRAM_ID
    );
    
    const [vaultPDA, vaultBump] = PublicKey.findProgramAddressSync(
        [Buffer.from('vault')],
        PROGRAM_ID
    );
    
    console.log('🔑 Platform PDA:', platformPDA.toString());
    console.log('🔑 Vault PDA:', vaultPDA.toString());
    
    // Check if platform is already initialized
    try {
        const platformInfo = await connection.getAccountInfo(platformPDA);
        if (platformInfo) {
            console.log('✅ Platform is already initialized!');
            console.log('📊 Platform data size:', platformInfo.data.length, 'bytes');
            return;
        }
    } catch (error) {
        console.log('🔄 Platform not found, proceeding with initialization...');
    }
    
    try {
        // Create initialize instruction
        // For Anchor programs, instruction discriminator is first 8 bytes (sha256 hash of "global:initialize")
        const discriminator = Buffer.from([175, 175, 109, 31, 13, 152, 155, 237]); // initialize discriminator
        const instructionData = discriminator;
        
        const instruction = new TransactionInstruction({
            keys: [
                { pubkey: platformPDA, isSigner: false, isWritable: true },
                { pubkey: walletKeypair.publicKey, isSigner: true, isWritable: true },
                { pubkey: vaultPDA, isSigner: false, isWritable: true },
                { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
            ],
            programId: PROGRAM_ID,
            data: instructionData,
        });
        
        // Create and send transaction
        const transaction = new Transaction().add(instruction);
        const signature = await connection.sendTransaction(transaction, [walletKeypair]);
        
        console.log('📝 Transaction sent:', signature);
        
        // Wait for confirmation
        const confirmation = await connection.confirmTransaction(signature, 'confirmed');
        
        if (confirmation.value.err) {
            console.log('❌ Transaction failed:', confirmation.value.err);
        } else {
            console.log('✅ Platform initialized successfully!');
            console.log('🎉 You can now mint NFTs!');
        }
        
    } catch (error) {
        console.log('❌ Initialization failed:', error.message);
        if (error.message.includes('already in use')) {
            console.log('ℹ️  Platform already initialized');
        }
    }
    
    console.log('\n🎯 Next Steps:');
    console.log('1. Open http://localhost:3000/youthspire-marketplace');
    console.log('2. Try minting 1 NFT for 0.1 SOL');
    console.log('3. Check events in transaction logs for your minted cards');
}

main().catch(console.error);
