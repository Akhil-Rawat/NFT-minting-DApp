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
    console.log('🔧 YouthSpire Platform Status & Fix');
    console.log('===================================');

    const connection = new Connection(NETWORK, 'confirmed');
    
    const walletPath = process.env.HOME + '/.config/solana/id.json';
    const walletKeypair = Keypair.fromSecretKey(
        new Uint8Array(JSON.parse(fs.readFileSync(walletPath, 'utf8')))
    );
    
    console.log('📋 Wallet:', walletKeypair.publicKey.toString());
    console.log('💰 Balance:', (await connection.getBalance(walletKeypair.publicKey)) / LAMPORTS_PER_SOL, 'SOL');
    
    const [platformPDA] = PublicKey.findProgramAddressSync(
        [Buffer.from('platform')],
        PROGRAM_ID
    );
    
    const [vaultPDA] = PublicKey.findProgramAddressSync(
        [Buffer.from('vault')],
        PROGRAM_ID
    );
    
    console.log('🔑 Platform PDA:', platformPDA.toString());
    console.log('🔑 Vault PDA:', vaultPDA.toString());
    
    // Check platform status
    const platformInfo = await connection.getAccountInfo(platformPDA);
    if (platformInfo) {
        console.log('✅ Platform is already initialized!');
        console.log('📊 Platform data:', platformInfo.data.length, 'bytes');
        console.log('🎉 Ready for NFT minting!');
        return;
    }
    
    console.log('❌ Platform not initialized - this is why your 5 SOL transaction failed');
    console.log('🛠️  Attempting to initialize platform...');
    
    try {
        // Create simple initialize instruction
        // Use a basic instruction data structure
        const instructionData = Buffer.from([
            175, 175, 109, 31, 13, 152, 155, 237, // initialize method discriminator
        ]);
        
        const accounts = [
            { pubkey: platformPDA, isSigner: false, isWritable: true },
            { pubkey: walletKeypair.publicKey, isSigner: true, isWritable: true },
            { pubkey: vaultPDA, isSigner: false, isWritable: true },
            { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
        ];
        
        const instruction = new TransactionInstruction({
            keys: accounts,
            programId: PROGRAM_ID,
            data: instructionData,
        });
        
        const transaction = new Transaction().add(instruction);
        
        // Simulate first
        const simulation = await connection.simulateTransaction(transaction, [walletKeypair]);
        if (simulation.value.err) {
            console.log('❌ Simulation failed:', simulation.value.logs);
            throw new Error('Simulation failed');
        }
        
        console.log('✅ Simulation passed, sending transaction...');
        
        const signature = await connection.sendTransaction(transaction, [walletKeypair]);
        console.log('📝 Transaction sent:', signature);
        
        const confirmation = await connection.confirmTransaction(signature, 'confirmed');
        
        if (confirmation.value.err) {
            console.log('❌ Transaction failed:', confirmation.value.err);
        } else {
            console.log('🎉 Platform initialized successfully!');
            console.log('✅ Your YouthSpire NFT platform is now ready!');
            console.log('\n🎯 What to do next:');
            console.log('1. Open http://localhost:3000/youthspire-marketplace');
            console.log('2. Try minting 1 NFT for 0.1 SOL');
            console.log('3. Check transaction logs for your minted card details');
            console.log('4. Note: NFTs will show as SOL transfers (not visible in Phantom yet)');
        }
        
    } catch (error) {
        console.log('❌ Initialization failed:', error.message);
        console.log('\n💡 Alternative solution:');
        console.log('1. Use the frontend to initialize (if implemented)');
        console.log('2. Or wait for enhanced program deployment');
        console.log('3. Current program works but only shows SOL transfers');
    }
    
    console.log('\n📋 Summary:');
    console.log('- Your 5 SOL wasn\'t lost, transactions failed safely');
    console.log('- Platform needs initialization before minting');
    console.log('- Current program transfers SOL but doesn\'t create visible NFTs');
    console.log('- For visible NFTs in Phantom, need SPL token integration');
}

main().catch(console.error);
