const {
  Connection,
  PublicKey,
  Keypair,
  LAMPORTS_PER_SOL,
} = require('@solana/web3.js');
const fs = require('fs');

// Configuration
const NETWORK = 'https://api.devnet.solana.com';
const PROGRAM_ID = new PublicKey('224jDxNMoFFJXd1DMsAvCwGDPrGxjuq1GURM2rNrQh7p');

async function main() {
  console.log('🔧 Testing Platform Functionality...');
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
  
  // Check if platform is initialized
  try {
    const platformInfo = await connection.getAccountInfo(platformPDA);
    if (platformInfo) {
      console.log('✅ Platform is initialized!');
      console.log('📊 Platform data size:', platformInfo.data.length, 'bytes');
      console.log('� Platform owner:', platformInfo.owner.toString());
      
    } else {
      console.log('❌ Platform not initialized yet');
      console.log('💡 Need to run initialize instruction first');
    }
  } catch (error) {
    console.log('❌ Error checking platform:', error.message);
  }
  
  // Check vault balance
  try {
    const vaultBalance = await connection.getBalance(vaultPDA);
    console.log('🏦 Vault balance:', vaultBalance / LAMPORTS_PER_SOL, 'SOL');
  } catch (error) {
    console.log('❌ Error checking vault:', error.message);
  }
  
  // Check recent transactions
  console.log('\n📜 Recent transaction analysis...');
  try {
    const signatures = await connection.getSignaturesForAddress(
      walletKeypair.publicKey,
      { limit: 5 }
    );
    
    console.log(`📋 Found ${signatures.length} recent transactions:`);
    for (const sig of signatures) {
      console.log(`  - ${sig.signature.substring(0, 20)}... (${sig.confirmationStatus})`);
    }
  } catch (error) {
    console.log('❌ Error fetching transactions:', error.message);
  }
  
  console.log('\n📝 Summary:');
  console.log('- Your previous 5 SOL transaction likely failed due to uninitialized platform');
  console.log('- Current program handles SOL transfers but creates no visible NFTs');
  console.log('- For visible NFTs in Phantom wallet, you need SPL token integration');
  console.log('- Platform initialization is the first required step');
  
  console.log('\n🚀 Next Actions:');
  console.log('1. Get more devnet SOL: solana airdrop 2');
  console.log('2. Initialize platform via frontend or anchor CLI');
  console.log('3. Deploy enhanced program with SPL token support');
  console.log('4. Test mint to see visible NFTs in Phantom');
}

main().catch(console.error);
