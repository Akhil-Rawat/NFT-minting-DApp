#!/bin/bash

# YouthSpire Platform Initialization Script
echo "🚀 Initializing YouthSpire NFT Platform..."
echo "========================================="

PROGRAM_ID="224jDxNMoFFJXd1DMsAvCwGDPrGxjuq1GURM2rNrQh7p"
WALLET=$(solana address)

echo "📋 Configuration:"
echo "Program ID: $PROGRAM_ID"
echo "Wallet: $WALLET"
echo "Network: $(solana config get | grep 'RPC URL' | awk '{print $3}')"
echo "Balance: $(solana balance)"
echo ""

# Calculate PDAs
PLATFORM_PDA=$(solana find-program-address --program-id $PROGRAM_ID --seed platform | head -1)
VAULT_PDA=$(solana find-program-address --program-id $PROGRAM_ID --seed vault | head -1)

echo "🔑 Platform PDAs:"
echo "Platform: $PLATFORM_PDA"
echo "Vault: $VAULT_PDA"
echo ""

# Check if platform is already initialized
echo "🔍 Checking platform initialization..."
if solana account $PLATFORM_PDA &>/dev/null; then
    echo "✅ Platform already initialized!"
    echo ""
    echo "📊 Platform Account Info:"
    solana account $PLATFORM_PDA
    echo ""
    echo "💰 Vault Account Info:"
    solana account $VAULT_PDA
else
    echo "❌ Platform not initialized yet."
    echo ""
    echo "🛠️  To initialize the platform, you need to:"
    echo "1. Call the initialize instruction from the frontend"
    echo "2. Or use a manual CLI transaction"
    echo ""
    echo "💡 The initialize function should be called first before minting!"
fi

echo ""
echo "🎯 Next Steps:"
echo "1. Make sure platform is initialized (see above)"
echo "2. Open http://localhost:3000/youthspire-marketplace"
echo "3. Connect your wallet and try minting again"
echo ""
echo "🔧 Troubleshooting:"
echo "- If you don't see NFTs, the current program only handles SOL transfers"
echo "- To see actual NFTs in Phantom, we need to deploy the enhanced SPL token version"
echo "- Your 5 SOL payment likely failed due to uninitialized platform"
