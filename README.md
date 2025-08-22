# 🎬 YouthSpire NFT Platform

A comprehensive Solana-based NFT platform built with Anchor framework, featuring educational card minting with tiered pricing, whitelist management, and Metaplex Core integration.

## ✨ Features

- **Educational Card Collection**: 10 unique cards with IPFS metadata and rarity system
- **Tiered Pricing**: $5 USD for whitelisted users, $10 USD for regular users  
- **Whitelist Management**: Admin-controlled user access with add/remove functionality
- **Multiple Minting Options**: Core NFTs, SPL tokens, and batch minting (1-30 NFTs)
- **Royalty System**: Built-in 5% creator royalties
- **Vault System**: Secure SOL collection with admin withdrawal
- **Real IPFS Storage**: Pinata integration for decentralized metadata
- **Production Ready**: Deployed and tested on Solana devnet

## 🚀 One-Click Setup (No Dependencies Required!)

### For Linux/macOS Users:
```bash
# Clone the repository
git clone https://github.com/YouthSpire/NFT-MINT.git
cd NFT-MINT

# Run automated setup (installs everything automatically)
chmod +x setup.sh
./setup.sh

# Start the application
npm run dev
```

### For Windows Users:
```cmd
# Clone the repository
git clone https://github.com/YouthSpire/NFT-MINT.git
cd NFT-MINT

# Run automated setup (installs everything automatically)
setup.bat

# Start the application
npm run dev
```

**That's it!** The setup script automatically installs:
- Node.js (if not present)
- Rust & Cargo
- Solana CLI tools
- Anchor Framework
- Project dependencies
- Solana devnet configuration
- Environment setup

## 🎯 Quick Demo

## 🎯 Quick Demo

After setup completes, you'll have:

1. **Live NFT Platform** running at `http://localhost:3000`
2. **10 Educational Cards** ready to mint:
   - Young Card (Ultra Rare) - 2% chance
   - Opportunity & Resilience Cards (Rare) - 5% each  
   - Empowerment Card (Epic) - 3% chance
   - 6 Common Cards - 85% total chance
3. **Solana Wallet Integration** (Phantom, Solflare, etc.)
4. **Devnet SOL** automatically airdropped to your wallet

## 🎮 How to Use

1. **Connect Wallet**: Click "Connect Wallet" and approve connection
2. **Get Devnet SOL**: Visit [Solana Faucet](https://faucet.solana.com/) if needed
3. **Mint NFTs**: Choose quantity (1-10) and click "Mint NFT"
4. **View Collection**: Your NFTs appear in connected wallet

## 🛠️ Manual Setup (If Automated Setup Fails)

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [Rust](https://rustup.rs/)
- [Solana CLI](https://docs.solana.com/cli/install-solana-cli-tools)
- [Anchor Framework](https://www.anchor-lang.com/docs/installation)
- Solana wallet (Phantom, Solflare, etc.)

### 1. Clone & Setup

```bash
git clone https://github.com/YouthSpire/NFT-MINT.git
cd NFT-MINT
git checkout solana-video-nft-platform
npm install
```

### 2. Quick Deploy (Windows)

```bash
# Run the automated deployment script
.\scripts\deploy.bat
```

### 3. Quick Deploy (Linux/Mac)

```bash
# Make script executable
chmod +x scripts/deploy.sh

# Run deployment
./scripts/deploy.sh
```

### 4. Configure Pinata (Required)

1. Create account at [pinata.cloud](https://pinata.cloud)
2. Get API keys from your dashboard
3. Copy `.env.example` to `.env.local`
4. Add your Pinata credentials:

```env
NEXT_PUBLIC_PINATA_API_KEY=your_api_key_here
NEXT_PUBLIC_PINATA_SECRET=your_secret_key_here
```

### 5. Start the Demo

```bash
npm run dev
```

Visit `http://localhost:3000` and:

1. **Connect Wallet** (set to Devnet)
2. **Initialize Platform**
3. **Upload Video** to IPFS
4. **Create Video NFT** with custom pricing
5. **Test Features** like batch minting and pricing tiers

## 📖 Detailed Setup Guide

For complete deployment instructions, see [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)

- **Program Derived Addresses (PDAs)**

### Frontend

- **Next.js 14** with **TypeScript**
- **Tailwind CSS** for styling
- **@solana/wallet-adapter** for wallet integration
- **@coral-xyz/anchor** for program interaction

### Infrastructure

- **Pinata** for IPFS storage
- **Solana Devnet/Mainnet**

## 📋 Prerequisites

1. **Node.js** (v18 or higher)
2. **Rust** (latest stable version)
3. **Solana CLI** (v1.16 or higher)
4. **Anchor CLI** (v0.29 or higher)
5. **Pinata Account** (for IPFS storage)

## 🚀 Quick Setup

### 1. Install Dependencies

```bash
# Install Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Install Solana CLI
sh -c "$(curl -sSfL https://release.solana.com/v1.16.0/install)"

# Install Anchor CLI
npm install -g @coral-xyz/anchor-cli

# Verify installations
solana --version
anchor --version
```

### 2. Clone and Setup Project

```bash
git clone <your-repo>
cd RustIntegration

# Install frontend dependencies (if disk space allows)
npm install

# Or install minimal dependencies
npm install next react react-dom typescript @types/node @types/react
```

### 3. Configure Environment

Create `.env.local` file:

```env
# Pinata Configuration
NEXT_PUBLIC_PINATA_API_KEY=your_pinata_api_key
NEXT_PUBLIC_PINATA_SECRET_API_KEY=your_pinata_secret_key

# Solana Configuration
NEXT_PUBLIC_SOLANA_NETWORK=devnet
NEXT_PUBLIC_RPC_URL=https://api.devnet.solana.com
```

### 4. Deploy Solana Program

```bash
# Set Solana to devnet
solana config set --url devnet

# Create/fund wallet
solana-keygen new --outfile ~/.config/solana/id.json
solana airdrop 2

# Build and deploy
anchor build
anchor deploy

# Run deployment script (Linux/Mac)
chmod +x scripts/deploy.sh
./scripts/deploy.sh
```

### 5. Start Frontend

```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

## 📁 Project Structure

```
RustIntegration/
├── programs/
│   └── video_nft_platform/
│       ├── src/
│       │   └── lib.rs              # Main Solana program
│       └── Cargo.toml
├── src/
│   ├── app/
│   │   ├── layout.tsx              # App layout
│   │   ├── page.tsx                # Main page
│   │   └── globals.css             # Global styles
│   ├── components/
│   │   └── WalletProvider.tsx      # Wallet connection provider
│   └── utils/
│       ├── pinata.ts               # IPFS/Pinata utilities
│       └── solana.ts               # Solana program interaction
├── scripts/
│   └── deploy.sh                   # Deployment script
├── Anchor.toml                     # Anchor configuration
├── package.json                    # Node.js dependencies
└── README.md                       # This file
```

## 🎮 Usage Guide

### For Developers

#### 1. Creating a Video NFT

```typescript
import { solanaService } from "@/utils/solana";
import { uploadVideoToIPFS, createAndUploadMetadata } from "@/utils/pinata";

// Upload video to IPFS
const videoUrl = await uploadVideoToIPFS(videoFile, pinataConfig);

// Create and upload metadata
const metadataUrl = await createAndUploadMetadata(
  {
    name: "Epic Adventure Video",
    description: "An amazing adventure video NFT",
    videoUrl,
    creator: wallet.publicKey.toString(),
    royaltyPercentage: 5,
  },
  pinataConfig
);

// Create video on-chain
const transaction = await solanaService.createVideo(
  wallet,
  videoId,
  maxSupply,
  videoUrl.split("/").pop(), // IPFS hash
  name,
  symbol,
  metadataUrl,
  royaltyPercentage
);

await solanaService.sendAndConfirmTransaction(transaction, wallet);
```

#### 2. Batch Minting

```typescript
// Mint multiple videos in one transaction
const videoIds = [1, 2, 3];
const quantities = [5, 3, 2];

const transaction = await solanaService.mintVideoBatch(
  wallet,
  videoIds,
  quantities
);

await solanaService.sendAndConfirmTransaction(transaction, wallet);
```

#### 3. Whitelist Management (Admin Only)

```typescript
// Add user to whitelist
const transaction = await solanaService.addToWhitelist(wallet, userPublicKey);

await solanaService.sendAndConfirmTransaction(transaction, wallet);
```

### For End Users

1. **Connect Wallet**: Click "Connect Wallet" and select your Solana wallet
2. **Browse Videos**: View available video NFTs and their pricing
3. **Mint NFTs**: Select videos and quantities, confirm transaction
4. **Check Status**: View your minting history and owned NFTs

## 🔧 Configuration

### Pricing Configuration

Update pricing in `programs/video_nft_platform/src/lib.rs`:

```rust
const WHITELIST_PRICE_SOL: u64 = 5_000_000; // $5 worth of SOL
const REGULAR_PRICE_SOL: u64 = 10_000_000;   // $10 worth of SOL
```

### Network Configuration

Switch between networks in `Anchor.toml`:

```toml
[provider]
cluster = "devnet"  # or "mainnet" for production
```

## 🧪 Testing

### Run Anchor Tests

```bash
anchor test
```

### Test Frontend Components

```bash
npm test
```

### Manual Testing Checklist

- [ ] Wallet connection works
- [ ] Video creation with IPFS upload
- [ ] Batch minting (up to 30 videos)
- [ ] Whitelist pricing differential
- [ ] Royalty calculation
- [ ] Admin functions (whitelist, withdraw)
- [ ] Top 10 videos tracking

## 🛡 Security Considerations

1. **Program Authority**: Only program owner can manage whitelist and withdraw funds
2. **Input Validation**: All inputs are validated for length and format
3. **Supply Limits**: Cannot mint beyond defined maximum supply
4. **PDA Security**: All accounts use program-derived addresses
5. **Royalty Limits**: Maximum 10% royalty to prevent abuse

## 📊 Program Accounts

### Platform Account

- Owner public key
- Total videos count
- Vault balance
- Bump seed

### Video Account

- Video ID and metadata
- Supply information
- Creator and royalty data
- Revenue tracking

### Whitelist Account

- Map of whitelisted users
- PDA-based for security

### Top Videos Account

- Array of top 10 videos
- Sorted by total revenue

## 🚨 Common Issues & Solutions

### Deployment Issues

**Issue**: "Error: Account allocation failed"
**Solution**: Ensure wallet has sufficient SOL for deployment

**Issue**: "Program deploy failed"
**Solution**: Check Anchor.toml configuration and program ID

### Frontend Issues

**Issue**: Wallet connection fails
**Solution**: Ensure wallet adapter dependencies are installed

**Issue**: IPFS upload fails
**Solution**: Verify Pinata API keys in environment variables

### Transaction Issues

**Issue**: "Transaction simulation failed"
**Solution**: Check account initialization and program authority

## 📈 Performance Optimizations

1. **Batch Operations**: Use batch minting for gas efficiency
2. **PDA Caching**: Cache frequently used PDAs
3. **Event Filtering**: Use event subscriptions for real-time updates
4. **IPFS Optimization**: Compress videos before upload

## 🔄 Migration from Ethereum

### Key Differences from ERC1155

| Feature          | ERC1155                 | Solana Implementation   |
| ---------------- | ----------------------- | ----------------------- |
| Batch Operations | `safeBatchTransferFrom` | `mint_video_batch`      |
| Metadata         | Token URI               | IPFS hash + metadata    |
| Royalties        | EIP-2981                | Built-in royalty system |
| Gas Fees         | ETH gas                 | SOL transaction fees    |
| Storage          | On-chain expensive      | IPFS + on-chain refs    |

## 🚀 Deployment to Mainnet

1. Update `Anchor.toml` cluster to "mainnet"
2. Fund mainnet wallet with sufficient SOL
3. Update frontend RPC to mainnet
4. Deploy with `anchor deploy --provider.cluster mainnet`
5. Update all references to use mainnet program ID

## 📞 Support

For technical support or questions about the implementation:

1. Check the troubleshooting section above
2. Review Solana and Anchor documentation
3. Create an issue in the project repository

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 🎯 Company Implementation Notes

This implementation provides:

✅ **Complete ERC1155 Replacement**: All multi-token functionality migrated to Solana
✅ **Enhanced Security**: Solana's account model provides better security than Ethereum smart contracts  
✅ **Cost Efficiency**: Significantly lower transaction costs compared to Ethereum
✅ **Scalability**: Solana's high TPS supports large-scale NFT operations
✅ **IPFS Integration**: Proper metadata and file storage with Pinata
✅ **Production Ready**: Comprehensive error handling, validation, and testing

The platform is ready for production deployment with proper monitoring and maintenance procedures.

---

<div align="center">
  
![Profile Views](https://komarev.com/ghpvc/?username=Akhil-Rawat&color=blue&style=flat-square&label=Profile+Views)

</div>

```
