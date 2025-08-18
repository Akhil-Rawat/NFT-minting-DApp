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

// Configuration with correct program ID
const NETWORK = 'https://api.devnet.solana.com';
const PROGRAM_ID = new PublicKey('AXdP13bz3bex58ApMbUhwBtXgNE4fL3kLRdHinie1V7N');

async function main() {
    console.log('🚀 Initializing YouthSpire Platform (Correct Program ID)');
    console.log('======================================================');

    const connection = new Connection(NETWORK, 'confirmed');
    
    const walletPath = process.env.HOME + '/.config/solana/id.json';
    const walletKeypair = Keypair.fromSecretKey(
        new Uint8Array(JSON.parse(fs.readFileSync(walletPath, 'utf8')))
    );
    
    console.log('📋 Wallet:', walletKeypair.publicKey.toString());
    console.log('💰 Balance:', (await connection.getBalance(walletKeypair.publicKey)) / LAMPORTS_PER_SOL, 'SOL');
    console.log('🔗 Program ID:', PROGRAM_ID.toString());
    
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
            console.log('🎉 Ready for NFT minting!');
            
            // Test minting instruction
            console.log('\n🎮 Testing Mint Functionality...');
            await testMint(connection, walletKeypair, platformPDA, vaultPDA);
            return;
        }
    } catch (error) {
        console.log('🔄 Platform not found, proceeding with initialization...');
    }
    
    try {
        console.log('🛠️  Creating initialize instruction...');
        
        // Create initialize instruction with discriminator
        const discriminator = Buffer.from([175, 175, 109, 31, 13, 152, 155, 237]); // "global:initialize"
        
        const accounts = [
            { pubkey: platformPDA, isSigner: false, isWritable: true },
            { pubkey: walletKeypair.publicKey, isSigner: true, isWritable: true },
            { pubkey: vaultPDA, isSigner: false, isWritable: true },
            { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
        ];
        
        const instruction = new TransactionInstruction({
            keys: accounts,
            programId: PROGRAM_ID,
            data: discriminator,
        });
        
        const transaction = new Transaction().add(instruction);
        
        // Get recent blockhash
        const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();
        transaction.recentBlockhash = blockhash;
        transaction.feePayer = walletKeypair.publicKey;
        
        console.log('📋 Simulating transaction...');
        const simulation = await connection.simulateTransaction(transaction, [walletKeypair]);
        
        if (simulation.value.err) {
            console.log('❌ Simulation failed:');
            console.log(simulation.value.logs);
            throw new Error('Simulation failed');
        }
        
        console.log('✅ Simulation passed! Sending transaction...');
        
        const signature = await connection.sendTransaction(transaction, [walletKeypair], {
            skipPreflight: false,
            preflightCommitment: 'confirmed',
        });
        
        console.log('📝 Transaction sent:', signature);
        console.log('⏳ Waiting for confirmation...');
        
        const confirmation = await connection.confirmTransaction({
            signature,
            blockhash,
            lastValidBlockHeight,
        }, 'confirmed');
        
        if (confirmation.value.err) {
            console.log('❌ Transaction failed:', confirmation.value.err);
            throw new Error('Transaction failed');
        }
        
        console.log('🎉 Platform initialized successfully!');
        console.log('✅ YouthSpire NFT Platform is now ready!');
        
        // Test minting after initialization
        console.log('\n🎮 Testing Mint Functionality...');
        await testMint(connection, walletKeypair, platformPDA, vaultPDA);
        
    } catch (error) {
        console.log('❌ Initialization failed:', error.message);
        if (error.logs) {
            console.log('📋 Error logs:', error.logs);
        }
    }
}

async function testMint(connection, walletKeypair, platformPDA, vaultPDA) {
    try {
        console.log('🎯 Testing mint 1 NFT for 0.1 SOL...');
        
        // Create mint instruction
        const mintDiscriminator = Buffer.from([51, 57, 225, 47, 182, 146, 137, 166]); // "mint_random_pack"
        const amount = Buffer.from([1]); // 1 NFT
        const mintData = Buffer.concat([mintDiscriminator, amount]);
        
        const mintAccounts = [
            { pubkey: platformPDA, isSigner: false, isWritable: true },
            { pubkey: walletKeypair.publicKey, isSigner: true, isWritable: true },
            { pubkey: vaultPDA, isSigner: false, isWritable: true },
            { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
        ];
        
        const mintInstruction = new TransactionInstruction({
            keys: mintAccounts,
            programId: PROGRAM_ID,
            data: mintData,
        });
        
        const mintTransaction = new Transaction().add(mintInstruction);
        
        // Get recent blockhash
        const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();
        mintTransaction.recentBlockhash = blockhash;
        mintTransaction.feePayer = walletKeypair.publicKey;
        
        console.log('📋 Simulating mint transaction...');
        const mintSimulation = await connection.simulateTransaction(mintTransaction, [walletKeypair]);
        
        if (mintSimulation.value.err) {
            console.log('❌ Mint simulation failed:');
            console.log(mintSimulation.value.logs);
            return;
        }
        
        console.log('✅ Mint simulation passed! Sending mint transaction...');
        
        const mintSignature = await connection.sendTransaction(mintTransaction, [walletKeypair], {
            skipPreflight: false,
            preflightCommitment: 'confirmed',
        });
        
        console.log('📝 Mint transaction sent:', mintSignature);
        console.log('⏳ Waiting for mint confirmation...');
        
        const mintConfirmation = await connection.confirmTransaction({
            signature: mintSignature,
            blockhash,
            lastValidBlockHeight,
        }, 'confirmed');
        
        if (mintConfirmation.value.err) {
            console.log('❌ Mint transaction failed:', mintConfirmation.value.err);
            return;
        }
        
        console.log('🎉 Mint successful! Check your transaction logs for card details.');
        console.log('📋 Transaction URL:', `https://explorer.solana.com/tx/${mintSignature}?cluster=devnet`);
        
    } catch (error) {
        console.log('❌ Mint test failed:', error.message);
    }
}

console.log('\n🎯 Next Steps After Initialization:');
console.log('1. Open http://localhost:3001/youthspire-marketplace');
console.log('2. Connect your Phantom wallet');
console.log('3. Try minting NFTs (they will transfer SOL and emit events)');
console.log('4. Check transaction logs for your YouthSpire card details');
console.log('5. Note: For visible NFTs in Phantom, need SPL token integration');

main().catch(console.error);
