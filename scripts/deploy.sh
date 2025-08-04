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

#!/bin/bash

# Solana Video NFT Platform - Deployment Script
# This script automates the deployment process to Solana devnet

set -e

echo "🚀 Starting Solana Video NFT Platform Deployment..."
echo "================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if required tools are installed
check_tools() {
    echo -e "${BLUE}Checking required tools...${NC}"
    
    if ! command -v solana &> /dev/null; then
        echo -e "${RED}❌ Solana CLI not found. Please install from https://docs.solana.com/cli/install-solana-cli-tools${NC}"
        exit 1
    fi
    
    if ! command -v anchor &> /dev/null; then
        echo -e "${RED}❌ Anchor not found. Please install from https://www.anchor-lang.com/docs/installation${NC}"
        exit 1
    fi
    
    if ! command -v node &> /dev/null; then
        echo -e "${RED}❌ Node.js not found. Please install from https://nodejs.org/${NC}"
        exit 1
    fi
    
    echo -e "${GREEN}✅ All required tools found${NC}"
}

# Configure Solana for devnet
configure_solana() {
    echo -e "${BLUE}Configuring Solana for devnet...${NC}"
    
    solana config set --url devnet
    
    # Check if wallet exists
    if [ ! -f ~/.config/solana/id.json ]; then
        echo -e "${YELLOW}Creating new Solana keypair...${NC}"
        solana-keygen new --outfile ~/.config/solana/id.json
    fi
    
    echo -e "${BLUE}Current Solana configuration:${NC}"
    solana config get
    
    echo -e "${BLUE}Current wallet balance:${NC}"
    solana balance
    
    # Airdrop SOL if balance is low
    BALANCE=$(solana balance | grep -o '[0-9.]*' | head -1)
    if (( $(echo "$BALANCE < 2" | bc -l) )); then
        echo -e "${YELLOW}Balance is low. Requesting airdrop...${NC}"
        solana airdrop 2
        echo -e "${GREEN}New balance: $(solana balance)${NC}"
    fi
}

# Build the Anchor program
build_program() {
    echo -e "${BLUE}Building Anchor program...${NC}"
    anchor build
    echo -e "${GREEN}✅ Program built successfully${NC}"
}

# Deploy the program
deploy_program() {
    echo -e "${BLUE}Deploying program to devnet...${NC}"
    
    # Deploy and capture the program ID
    DEPLOY_OUTPUT=$(anchor deploy 2>&1)
    echo "$DEPLOY_OUTPUT"
    
    # Extract program ID from output
    PROGRAM_ID=$(echo "$DEPLOY_OUTPUT" | grep -o 'Program Id: [A-Za-z0-9]*' | cut -d' ' -f3)
    
    if [ -z "$PROGRAM_ID" ]; then
        echo -e "${RED}❌ Failed to extract Program ID from deployment output${NC}"
        exit 1
    fi
    
    echo -e "${GREEN}✅ Program deployed successfully!${NC}"
    echo -e "${GREEN}Program ID: ${PROGRAM_ID}${NC}"
    
    # Save program ID to file for reference
    echo "$PROGRAM_ID" > .program_id
    
    return 0
}

# Update program ID in source files
update_program_id() {
    local PROGRAM_ID=$1
    echo -e "${BLUE}Updating Program ID in source files...${NC}"
    
    # Update lib.rs
    if [ -f "programs/video_nft_platform/src/lib.rs" ]; then
        sed -i "s/declare_id!(".*")/declare_id!("$PROGRAM_ID")/" programs/video_nft_platform/src/lib.rs
        echo -e "${GREEN}✅ Updated lib.rs${NC}"
    fi
    
    # Update page.tsx
    if [ -f "src/app/page.tsx" ]; then
        sed -i "s/const PROGRAM_ID = new PublicKey(".*")/const PROGRAM_ID = new PublicKey("$PROGRAM_ID")/" src/app/page.tsx
        echo -e "${GREEN}✅ Updated page.tsx${NC}"
    fi
    
    # Update Anchor.toml
    if [ -f "Anchor.toml" ]; then
        sed -i "s/video_nft_platform = ".*"/video_nft_platform = "$PROGRAM_ID"/" Anchor.toml
        echo -e "${GREEN}✅ Updated Anchor.toml${NC}"
    fi
}

# Install dependencies
install_dependencies() {
    echo -e "${BLUE}Installing Node.js dependencies...${NC}"
    npm install
    echo -e "${GREEN}✅ Dependencies installed${NC}"
}

# Check environment variables
check_environment() {
    echo -e "${BLUE}Checking environment configuration...${NC}"
    
    if [ ! -f ".env.local" ]; then
        if [ -f ".env.example" ]; then
            echo -e "${YELLOW}Creating .env.local from example...${NC}"
            cp .env.example .env.local
            echo -e "${RED}⚠️  Please edit .env.local with your Pinata API keys${NC}"
        else
            echo -e "${RED}❌ No environment file found. Please create .env.local${NC}"
        fi
    else
        echo -e "${GREEN}✅ Environment file found${NC}"
    fi
}

# Main deployment function
main() {
    echo -e "${BLUE}Starting deployment process...${NC}"
    
    # Run all checks and setup
    check_tools
    configure_solana
    install_dependencies
    check_environment
    
    # Build and deploy
    build_program
    
    # First deployment to get Program ID
    echo -e "${YELLOW}Performing initial deployment...${NC}"
    deploy_program
    PROGRAM_ID=$(cat .program_id)
    
    # Update source files with new Program ID
    update_program_id "$PROGRAM_ID"
    
    # Rebuild and redeploy with correct Program ID
    echo -e "${YELLOW}Rebuilding with correct Program ID...${NC}"
    build_program
    deploy_program
    
    echo -e "${GREEN}=================================================${NC}"
    echo -e "${GREEN}🎉 Deployment completed successfully!${NC}"
    echo -e "${GREEN}=================================================${NC}"
    echo -e "${GREEN}Program ID: ${PROGRAM_ID}${NC}"
    echo -e "${GREEN}Network: Devnet${NC}"
    echo -e "${GREEN}Frontend: Run 'npm run dev' to start${NC}"
    echo -e "${GREEN}URL: http://localhost:3000${NC}"
    echo -e "${GREEN}=================================================${NC}"
    
    echo -e "${BLUE}Next steps:${NC}"
    echo -e "1. Configure your Pinata API keys in .env.local"
    echo -e "2. Run 'npm run dev' to start the frontend"
    echo -e "3. Connect your wallet (set to devnet)"
    echo -e "4. Initialize the platform"
    echo -e "5. Start creating video NFTs!"
    
    echo -e "${YELLOW}Program ID saved to .program_id file${NC}"
}

# Run main function
main "$@"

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
