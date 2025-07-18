#!/bin/bash

# Solana Video NFT Platform Deployment Script

echo "🚀 Deploying Solana Video NFT Platform..."

# Check if Solana CLI is installed
if ! command -v solana &> /dev/null; then
    echo "❌ Solana CLI not found. Please install Solana CLI first."
    echo "Install from: https://docs.solana.com/cli/install-solana-cli-tools"
    exit 1
fi

# Check if Anchor CLI is installed
if ! command -v anchor &> /dev/null; then
    echo "❌ Anchor CLI not found. Please install Anchor CLI first."
    echo "Install from: https://book.anchor-lang.com/getting_started/installation.html"
    exit 1
fi

# Set Solana configuration to devnet
echo "🔧 Setting Solana configuration to devnet..."
solana config set --url devnet

# Check Solana wallet
echo "🔑 Checking Solana wallet..."
if ! solana address &> /dev/null; then
    echo "❌ No Solana wallet found. Creating a new one..."
    solana-keygen new --outfile ~/.config/solana/id.json
fi

echo "💰 Current wallet address: $(solana address)"
echo "💰 Current balance: $(solana balance) SOL"

# Request airdrop if balance is low
BALANCE=$(solana balance --lamports)
if [ "$BALANCE" -lt 1000000000 ]; then
    echo "💧 Requesting airdrop..."
    solana airdrop 2
fi

# Build the Anchor project
echo "🔨 Building Anchor project..."
anchor build

# Deploy the program
echo "🚀 Deploying program to devnet..."
anchor deploy

# Get the program ID
PROGRAM_ID=$(solana address -k target/deploy/video_nft_platform-keypair.json)
echo "📝 Program deployed at: $PROGRAM_ID"

# Update Anchor.toml with the deployed program ID
echo "📝 Updating Anchor.toml with program ID..."
sed -i "s/video_nft_platform = \".*\"/video_nft_platform = \"$PROGRAM_ID\"/" Anchor.toml

# Update the frontend with the program ID
echo "📝 Updating frontend configuration..."
sed -i "s/export const PROGRAM_ID = new PublicKey('.*');/export const PROGRAM_ID = new PublicKey('$PROGRAM_ID');/" src/utils/solana.ts

echo "✅ Deployment completed successfully!"
echo "📝 Program ID: $PROGRAM_ID"
echo "🌐 You can now run the frontend with: npm run dev"
