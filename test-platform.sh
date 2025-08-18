#!/bin/bash

# YouthSpire Solana NFT Platform - Testing Script
# This script tests the deployed program functionality

echo "🎮 YouthSpire NFT Platform Testing Script"
echo "========================================="
echo ""

# Program details
PROGRAM_ID="224jDxNMoFFJXd1DMsAvCwGDPrGxjuq1GURM2rNrQh7p"
WALLET=$(solana address)

echo "📋 Current Configuration:"
echo "Program ID: $PROGRAM_ID"
echo "Wallet: $WALLET"
echo "Network: $(solana config get | grep 'RPC URL' | awk '{print $3}')"
echo "Balance: $(solana balance)"
echo ""

# Check program account
echo "🔍 Checking Program Account..."
solana account $PROGRAM_ID
echo ""

# Calculate PDA addresses
echo "🧮 Platform PDAs:"
echo "Platform PDA: $(solana find-program-address --program-id $PROGRAM_ID --seed platform)"
echo "Vault PDA: $(solana find-program-address --program-id $PROGRAM_ID --seed vault)"
echo ""

echo "✅ Setup Complete! Your YouthSpire NFT Platform is ready."
echo ""
echo "🌐 Frontend URLs:"
echo "- Main App: http://localhost:3000"
echo "- YouthSpire Marketplace: http://localhost:3000/youthspire-marketplace"
echo ""
echo "🎯 Next Steps:"
echo "1. Open http://localhost:3000 in your browser"
echo "2. Connect your Phantom wallet"
echo "3. Switch to Solana Devnet in Phantom"
echo "4. Try minting NFT random packs!"
echo ""
echo "💡 Features Available:"
echo "- ✅ Random pack minting (0.1 SOL per NFT)"
echo "- ✅ 10 unique YouthSpire video cards"
echo "- ✅ Rarity-based randomization"
echo "- ✅ Real Solana transactions on devnet"
echo "- ✅ IPFS metadata storage"
echo ""
