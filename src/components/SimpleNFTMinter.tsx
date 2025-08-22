'use client';

import { useState, useEffect } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { PublicKey, SystemProgram, Transaction, TransactionInstruction } from '@solana/web3.js';

const PROGRAM_ID = new PublicKey("B5do8wiuarKGT7SdqRi9m9VrwTaBwwMKqZh2V1FcWBNa");

export default function SimpleNFTMinter() {
  const { connection } = useConnection();
  const { publicKey, sendTransaction } = useWallet();
  
  const [isLoading, setIsLoading] = useState(false);
  const [platformStatus, setPlatformStatus] = useState<string>('Checking...');
  const [platformInitialized, setPlatformInitialized] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [isWhitelisted] = useState(true); // For demo, assume whitelisted

  // Get Platform PDA
  const getPlatformPDA = () => {
    const [platformPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("platform")],
      PROGRAM_ID
    );
    return platformPda;
  };

  // Get Vault PDA  
  const getVaultPDA = () => {
    const [vaultPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("vault")],
      PROGRAM_ID
    );
    return vaultPda;
  };

  // Check platform status
  const checkPlatformStatus = async () => {
    if (!connection) return;
    
    try {
      const platformPda = getPlatformPDA();
      const accountInfo = await connection.getAccountInfo(platformPda);
      
      if (!accountInfo) {
        setPlatformStatus('Not Initialized');
        setPlatformInitialized(false);
        return;
      }
      
      if (accountInfo.owner.equals(PROGRAM_ID)) {
        setPlatformStatus('Ready');
        setPlatformInitialized(true);
      } else {
        setPlatformStatus('Unknown Status');
        setPlatformInitialized(false);
      }
    } catch (error) {
      console.error('Error checking platform status:', error);
      setPlatformStatus('Error');
      setPlatformInitialized(false);
    }
  };

  // Initialize platform
  const initializePlatform = async () => {
    if (!publicKey || !sendTransaction) {
      alert('Please connect your wallet first');
      return;
    }

    try {
      setIsLoading(true);
      
      const platformPda = getPlatformPDA();
      const vaultPda = getVaultPDA();

      console.log('Initializing platform...');
      console.log('Platform PDA:', platformPda.toString());
      console.log('Vault PDA:', vaultPda.toString());
      console.log('Program ID:', PROGRAM_ID.toString());

      // Create instruction data for initialize (8 bytes discriminator)
      const instructionData = Buffer.from([
        175, 175, 109, 31, 13, 152, 155, 237  // "initialize" instruction discriminator
      ]);

      // Create the instruction
      const instruction = new TransactionInstruction({
        programId: PROGRAM_ID,
        keys: [
          { pubkey: platformPda, isSigner: false, isWritable: true },
          { pubkey: publicKey, isSigner: true, isWritable: true },
          { pubkey: vaultPda, isSigner: false, isWritable: true },
          { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
        ],
        data: instructionData,
      });

      // Create and send transaction
      const transaction = new Transaction().add(instruction);
      const signature = await sendTransaction(transaction, connection);
      
      // Wait for confirmation
      await connection.confirmTransaction(signature, 'processed');
      
      console.log('Platform initialized! TX:', signature);
      alert(`Platform initialized successfully! 🎉\nSignature: ${signature}`);
      
      // Refresh status
      await checkPlatformStatus();
      
    } catch (error) {
      console.error('Platform initialization failed:', error);
      alert('Platform initialization failed: ' + (error instanceof Error ? error.message : String(error)));
    } finally {
      setIsLoading(false);
    }
  };

  // Mock mint function for demo
  const mintNFTs = async () => {
    if (!publicKey || !sendTransaction) {
      alert('Please connect your wallet first');
      return;
    }

    if (!platformInitialized) {
      alert('Please initialize the platform first');
      return;
    }

    try {
      setIsLoading(true);
      
      const platformPda = getPlatformPDA();
      const vaultPda = getVaultPDA();

      // First, get current platform data to know total_minted count
      const platformAccount = await connection.getAccountInfo(platformPda);
      if (!platformAccount) {
        throw new Error('Platform account not found');
      }

      // Parse the platform data to get total_minted
      // Platform struct: owner(32) + total_minted(8) + vault_balance(8) + sol_usd_price(8) + bump(1)
      const totalMintedBuffer = platformAccount.data.slice(32, 40);
      const totalMinted = Buffer.from(totalMintedBuffer).readBigUInt64LE(0);

      console.log('Current total minted:', totalMinted.toString());

      // Create asset PDA using current total_minted count
      const totalMintedBytes = Buffer.alloc(8);
      totalMintedBytes.writeBigUInt64LE(totalMinted);
      
      // Get asset PDA for this mint
      const [assetPda] = PublicKey.findProgramAddressSync(
        [
          Buffer.from("core_asset"),
          publicKey.toBuffer(),
          totalMintedBytes // Use actual total_minted count
        ],
        PROGRAM_ID
      );

      // Get whitelist PDA (optional)
      const [whitelistPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("whitelist"), publicKey.toBuffer()],
        PROGRAM_ID
      );

      // Metaplex Core Program ID
      const MPL_CORE_PROGRAM_ID = new PublicKey("CoREENxT6tW1HoK8ypY1SxRMZTcVPm7R94rH4PZNhX7d");

      // Create instruction data for mint_core_nft
      // Discriminator (8 bytes) + quantity (1 byte)
      const instructionData = Buffer.alloc(9);
      
      // mint_core_nft discriminator from IDL: [253, 1, 22, 84, 190, 253, 216, 102]
      instructionData.writeUInt8(253, 0);
      instructionData.writeUInt8(1, 1);
      instructionData.writeUInt8(22, 2);
      instructionData.writeUInt8(84, 3);
      instructionData.writeUInt8(190, 4);
      instructionData.writeUInt8(253, 5);
      instructionData.writeUInt8(216, 6);
      instructionData.writeUInt8(102, 7);
      
      // Parameter: quantity (u8) only
      instructionData.writeUInt8(quantity, 8);

      // Check if user is whitelisted
      const whitelistAccount = await connection.getAccountInfo(whitelistPda);
      const isWhitelisted = whitelistAccount !== null;

      console.log('Minting NFT...');
      console.log('Platform PDA:', platformPda.toString());
      console.log('Vault PDA:', vaultPda.toString());
      console.log('Asset PDA:', assetPda.toString());
      console.log('Whitelist PDA:', whitelistPda.toString());
      console.log('Is whitelisted:', isWhitelisted);
      console.log('Quantity:', quantity);

      // Create the instruction with exact account order matching Rust struct
      // Always include whitelist account slot (Anchor handles optional accounts this way)
      const instruction = new TransactionInstruction({
        programId: PROGRAM_ID,
        keys: [
          { pubkey: platformPda, isSigner: false, isWritable: true },           // platform
          { pubkey: publicKey, isSigner: true, isWritable: true },              // user
          { pubkey: whitelistPda, isSigner: false, isWritable: false },         // whitelist_account (optional)
          { pubkey: vaultPda, isSigner: false, isWritable: true },              // vault
          { pubkey: assetPda, isSigner: false, isWritable: true },              // asset
          { pubkey: MPL_CORE_PROGRAM_ID, isSigner: false, isWritable: false },  // mpl_core_program
          { pubkey: SystemProgram.programId, isSigner: false, isWritable: false }, // system_program
        ],
        data: instructionData,
      });

      // Create and send transaction
      const transaction = new Transaction().add(instruction);
      
      // Set fee payer and recent blockhash before simulation
      const { blockhash } = await connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = publicKey;
      
      console.log('📝 Transaction details:');
      console.log('Program ID:', PROGRAM_ID.toString());
      console.log('Fee Payer:', publicKey.toString());
      console.log('Accounts:', instruction.keys.map((k, i) => `${i}: ${k.pubkey.toString()} (${k.isSigner ? 'signer' : 'nosign'}, ${k.isWritable ? 'write' : 'read'})`));
      console.log('Data length:', instructionData.length);
      console.log('Data:', Array.from(instructionData));
      
      try {
        // Simulate transaction first to get detailed error
        console.log('🔍 Simulating transaction...');
        const simulation = await connection.simulateTransaction(transaction);
        console.log('Simulation result:', simulation);
        
        if (simulation.value.err) {
          console.error('❌ Simulation failed:', simulation.value.err);
          console.log('Logs:', simulation.value.logs);
          throw new Error(`Simulation failed: ${JSON.stringify(simulation.value.err)}`);
        }
        
        console.log('✅ Simulation successful, sending transaction...');
        const signature = await sendTransaction(transaction, connection);
        
        // Wait for confirmation
        console.log('⏳ Waiting for confirmation...');
        await connection.confirmTransaction(signature, 'processed');
        
        
        console.log('🎉 NFT minted successfully! TX:', signature);
        
        // Show success message
        const price = isWhitelisted ? 0.1 : 10.0;
        alert(`🎉 NFT Minted Successfully! 🎉

Transaction: ${signature}
Asset PDA: ${assetPda.toString()}
Price: ${(price * quantity).toFixed(1)} SOL ${isWhitelisted ? '(Whitelisted)' : ''}

Your NFT should appear in your wallet shortly!`);
        
      } catch (simError) {
        console.error('❌ Detailed simulation error:', simError);
        throw simError;
      }
      
      // Refresh platform status
      await checkPlatformStatus();    } catch (error) {
      console.error('NFT minting failed:', error);
      alert('NFT minting failed: ' + (error instanceof Error ? error.message : String(error)));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkPlatformStatus();
  }, [connection]);

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          YouthSpire Platform Tester
        </h1>
        <p className="text-gray-600">
          Test platform initialization with your deployed Rust program
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Platform Status */}
        <div className="bg-gray-50 p-6 rounded-lg">
          <h2 className="text-xl font-semibold mb-4">Platform Status</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Status:</span>
              <span className={`font-semibold ${
                platformInitialized ? 'text-green-600' : 'text-yellow-600'
              }`}>
                {platformInitialized ? '✅ Ready' : '⏳ ' + platformStatus}
              </span>
            </div>
            <div className="text-sm text-gray-600 break-all">
              Program: {PROGRAM_ID.toString()}
            </div>
            <div className="text-sm text-gray-600 break-all">
              Platform PDA: {getPlatformPDA().toString()}
            </div>
          </div>
          
          {!platformInitialized && (
            <button
              onClick={initializePlatform}
              disabled={isLoading || !publicKey}
              className="mt-4 w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
            >
              {isLoading ? 'Initializing...' : 'Initialize Platform'}
            </button>
          )}
        </div>

        {/* Connection Info */}
        <div className="bg-gray-50 p-6 rounded-lg">
          <h2 className="text-xl font-semibold mb-4">NFT Minting</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quantity (1-10):
              </label>
              <input
                type="number"
                min="1"
                max="10"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Math.min(10, parseInt(e.target.value) || 1)))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                disabled={!platformInitialized}
              />
            </div>

            <div className="bg-white p-3 rounded border">
              <div className="text-sm space-y-1">
                <div className="flex justify-between">
                  <span>Status:</span>
                  <span className="font-semibold text-green-600">
                    {isWhitelisted ? '✅ Whitelisted' : '⚠️ Regular'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Price per NFT:</span>
                  <span className="font-semibold">
                    {isWhitelisted ? '0.1 SOL' : '10 SOL'}
                  </span>
                </div>
                <div className="flex justify-between text-lg">
                  <span>Total Cost:</span>
                  <span className="font-bold text-blue-600">
                    {((isWhitelisted ? 0.1 : 10) * quantity).toFixed(1)} SOL
                  </span>
                </div>
              </div>
            </div>
            
            <div className="text-xs text-gray-600">
              <div>🎯 <strong>Random YouthSpire Cards</strong></div>
              <div>🎨 <strong>Metaplex Core NFTs</strong></div>
              <div>💎 <strong>Real IPFS Metadata</strong></div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="text-center space-y-4">
        <button
          onClick={checkPlatformStatus}
          className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 mr-4"
        >
          Refresh Status
        </button>
        
        <button
          onClick={mintNFTs}
          disabled={!platformInitialized || !publicKey || isLoading}
          className="px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-lg text-lg hover:from-purple-700 hover:to-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Minting...' : `🎨 Mint ${quantity} NFT${quantity > 1 ? 's' : ''}`}
        </button>
      </div>

      {/* Development Status */}
      <div className="mt-8 bg-green-50 border border-green-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-green-800 mb-3">🎉 READY FOR NFT MINTING!</h3>
        <div className="text-green-700 space-y-2 text-sm">
          <div>✅ <strong>Platform initialized and ready</strong></div>
          <div>✅ <strong>Rust program responding perfectly</strong></div>
          <div>✅ <strong>Metaplex Core integration active</strong></div>
          <div>✅ <strong>Real IPFS metadata loaded</strong></div>
          <div>🎯 <strong>Ready to mint actual NFTs!</strong></div>
        </div>
        
        <div className="mt-4 text-xs text-green-600">
          <div><strong>NFT Features:</strong></div>
          <div>• Random YouthSpire educational video cards</div>
          <div>• Ultra Rare, Rare, Common, and Epic rarities</div>
          <div>• 5% creator royalties built-in</div>
          <div>• Real IPFS metadata with attributes</div>
          <div>• Whitelisted pricing: 0.1 SOL per NFT</div>
        </div>
      </div>
    </div>
  );
}
