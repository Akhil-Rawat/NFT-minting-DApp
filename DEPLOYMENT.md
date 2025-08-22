# 🚀 YouthSpire NFT Platform - GitHub Deployment Guide

## 📦 Deploy to GitHub (For Repository Owner)

### 1. Initialize Git Repository
```bash
git init
git add .
git commit -m "🎉 Initial commit: YouthSpire NFT Platform"
```

### 2. Create GitHub Repository
1. Go to [GitHub](https://github.com) and create a new repository
2. Name it: `YouthSpire-NFT-Platform` or `NFT-MINT`
3. **Don't** initialize with README (we already have one)
4. Copy the repository URL

### 3. Push to GitHub
```bash
# Add GitHub remote
git remote add origin https://github.com/YouthSpire/NFT-MINT.git

# Push to main branch
git branch -M main
git push -u origin main
```

## 🎯 For New Users (Cloning & Running)

### Option 1: Automated Setup (Recommended)
```bash
# Clone the repository
git clone https://github.com/YouthSpire/NFT-MINT.git
cd NFT-MINT

# Linux/macOS: Run automated setup
chmod +x setup.sh
./setup.sh

# Windows: Run automated setup
setup.bat

# Start the application
npm run dev
```

### Option 2: Docker Setup (Easiest)
```bash
# Clone the repository
git clone https://github.com/YouthSpire/NFT-MINT.git
cd NFT-MINT

# Run with Docker (no dependencies needed!)
docker-compose up -d

# Access at http://localhost:3000
```

### Option 3: Manual Setup
```bash
# Prerequisites: Install Node.js, Rust, Solana CLI, Anchor

# Clone and setup
git clone https://github.com/YouthSpire/NFT-MINT.git
cd NFT-MINT
npm install

# Configure Solana
solana config set --url devnet
solana-keygen new --no-bip39-passphrase
solana airdrop 2

# Build and run
anchor build
npm run dev
```

## 🌐 Alternative Deployment Platforms

### Deploy to Vercel
1. Push to GitHub
2. Connect GitHub to Vercel
3. Deploy automatically

### Deploy to Netlify
1. Push to GitHub
2. Connect GitHub to Netlify
3. Deploy automatically

### Deploy to Railway
1. Push to GitHub
2. Connect GitHub to Railway
3. Deploy with Docker support

## 🔧 Environment Variables for Production

Create `.env.local`:
```env
NEXT_PUBLIC_SOLANA_NETWORK=mainnet-beta
NEXT_PUBLIC_SOLANA_RPC_ENDPOINT=https://api.mainnet-beta.solana.com
NEXT_PUBLIC_PROGRAM_ID=your_mainnet_program_id

# Optional: Pinata for IPFS
PINATA_API_KEY=your_pinata_api_key
PINATA_SECRET_API_KEY=your_pinata_secret_key
```

## 📱 What Users Get After Clone

✅ **Complete NFT Platform** with educational card collection  
✅ **Automated dependency installation** (Node.js, Rust, Solana CLI, Anchor)  
✅ **Pre-configured Solana devnet** with airdropped SOL  
✅ **10 Educational NFT Cards** with real IPFS metadata  
✅ **Wallet integration** (Phantom, Solflare, etc.)  
✅ **Whitelist & pricing system**  
✅ **Ready-to-use frontend** at localhost:3000  

## 🎮 User Experience

1. **Clone**: `git clone https://github.com/YouthSpire/NFT-MINT.git`
2. **Setup**: Run `./setup.sh` (or `setup.bat` on Windows)
3. **Launch**: `npm run dev`
4. **Use**: Open http://localhost:3000 and start minting!

**Zero manual configuration required!** 🎉
