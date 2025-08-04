# 🚀 Solana Video NFT Platform - Testnet Deployment Guide

This guide will help you deploy and test your Solana Video NFT Platform on testnet.

## 📋 Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- [Rust](https://rustup.rs/) 
- [Solana CLI](https://docs.solana.com/cli/install-solana-cli-tools)
- [Anchor Framework](https://www.anchor-lang.com/docs/installation)
- A Solana wallet (Phantom, Solflare, etc.)

## 🛠️ Environment Setup

### 1. Clone and Install Dependencies

```bash
# Install Node.js dependencies
npm install

# Install Rust dependencies (handled by Anchor)
anchor --version  # Verify Anchor is installed
```

### 2. Configure Solana CLI for Devnet

```bash
# Set CLI to use devnet
solana config set --url devnet

# Create a new keypair if you don't have one
solana-keygen new --outfile ~/.config/solana/id.json

# Check your configuration
solana config get

# Get some SOL for deployment (run multiple times if needed)
solana airdrop 2
solana balance
```

### 3. Set up Pinata IPFS

1. **Create Pinata Account**: Go to [pinata.cloud](https://pinata.cloud) and sign up
2. **Get API Keys**: 
   - Navigate to "API Keys" in your dashboard
   - Click "New Key"
   - Give it a name and grant all permissions
   - Copy both the API Key and Secret
3. **Configure Environment**:
   ```bash
   # Copy the example environment file
   cp .env.example .env.local
   
   # Edit .env.local with your actual Pinata keys
   NEXT_PUBLIC_PINATA_API_KEY=your_actual_api_key
   NEXT_PUBLIC_PINATA_SECRET=your_actual_secret_key
   ```

## 🚀 Deployment Steps

### 1. Build the Solana Program

```bash
# Build the Anchor program
anchor build

# This creates the program binary in target/deploy/
```

### 2. Deploy to Devnet

```bash
# Deploy the program to devnet
anchor deploy

# Note: This will give you a Program ID - save this!
# Example output: Program Id: 7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgHRh
```

### 3. Update Program ID

After deployment, you'll get a new Program ID. Update it in:

1. **lib.rs** (line 13):
   ```rust
   declare_id!("YOUR_NEW_PROGRAM_ID_HERE");
   ```

2. **page.tsx** (line 8):
   ```typescript
   const PROGRAM_ID = new PublicKey("YOUR_NEW_PROGRAM_ID_HERE");
   ```

3. **Anchor.toml** (programs section):
   ```toml
   [programs.devnet]
   video_nft_platform = "YOUR_NEW_PROGRAM_ID_HERE"
   ```

### 4. Rebuild and Redeploy

```bash
# Rebuild with new Program ID
anchor build

# Deploy again
anchor deploy
```

### 5. Start the Frontend

```bash
# Start the Next.js development server
npm run dev

# Your app will be available at http://localhost:3000
```

## 🧪 Testing Your Platform

### 1. Connect Wallet
- Open your browser to `http://localhost:3000`
- Click "Connect Wallet" and connect your Solana wallet
- Make sure your wallet is set to Devnet
- You should see your SOL balance

### 2. Initialize Platform
- Click "Initialize Platform" button
- Approve the transaction in your wallet
- Wait for confirmation

### 3. Upload Video to IPFS
- Select a video file (any format, keep it small for testing)
- Click "Upload to IPFS"
- Wait for the upload progress to complete
- You'll see the IPFS hash displayed

### 4. Create Video NFT
- Fill in the NFT metadata (name, symbol, description)
- Set max supply and royalty percentage
- Set custom prices for whitelist and regular users
- Click "Create Video NFT"
- Approve the transaction

### 5. Test Features
- Try different pricing configurations
- Test with multiple video uploads
- Check the platform features listed on the right panel

## 📊 Platform Features

Your deployed platform includes:

✅ **Batch Minting**: Up to 50 NFTs per transaction  
✅ **Custom Pricing**: Individual whitelist/regular prices  
✅ **Top 100 Users**: Tracked by highest mint price  
✅ **Royalty System**: Up to 10% creator royalties  
✅ **IPFS Storage**: Decentralized video storage via Pinata  
✅ **Whitelist Management**: Admin controls for user access  

## 🔧 Troubleshooting

### Common Issues

**"Program not found" Error**:
- Make sure you updated the Program ID in all files
- Rebuild and redeploy after updating

**Transaction Fails**:
- Check you have enough SOL for gas fees
- Make sure you're on devnet, not mainnet
- Try airdropping more SOL: `solana airdrop 2`

**IPFS Upload Fails**:
- Verify your Pinata API keys in `.env.local`
- Check file size (keep under 100MB for testing)
- Test your Pinata connection at pinata.cloud

**Wallet Connection Issues**:
- Make sure your wallet is set to Devnet
- Try refreshing the page
- Try a different wallet if available

### Useful Commands

```bash
# Check your Solana config
solana config get

# Check program logs
solana logs YOUR_PROGRAM_ID

# Check account info
solana account YOUR_PROGRAM_ID

# Get more SOL
solana airdrop 2

# Check transaction status
solana confirm TRANSACTION_SIGNATURE
```

## 🎯 Next Steps

Once your testnet deployment is working:

1. **Test All Features**: Try batch minting, whitelist management, etc.
2. **Optimize**: Add error handling, loading states, better UX
3. **Security Review**: Audit your program code
4. **Mainnet Prep**: When ready, deploy to mainnet-beta

## 📞 Support

If you encounter issues:

1. Check the browser console for errors
2. Check Solana program logs
3. Verify all environment variables are set
4. Make sure you're using the correct Program ID

## 🎉 Success!

If you can connect wallet, upload videos, and create NFTs, your platform is working! 

The testnet deployment proves your Solana program is functional and ready for production use.

---

**Platform Repository**: https://github.com/YouthSpire/NFT-MINT/tree/solana-video-nft-platform
