#!/bin/bash

# 🚀 YouthSpire NFT Platform - Automated Setup Script
# This script installs all dependencies and sets up the project

set -e

echo "🎬 YouthSpire NFT Platform - Automated Setup"
echo "============================================="

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if running on supported OS
check_os() {
    print_status "Checking operating system..."
    
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        OS="linux"
        print_success "Linux detected"
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        OS="macos"
        print_success "macOS detected"
    elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]]; then
        OS="windows"
        print_success "Windows detected"
    else
        print_error "Unsupported operating system: $OSTYPE"
        exit 1
    fi
}

# Install Node.js
install_nodejs() {
    print_status "Checking Node.js installation..."
    
    if command -v node &> /dev/null; then
        NODE_VERSION=$(node --version)
        print_success "Node.js already installed: $NODE_VERSION"
    else
        print_status "Installing Node.js..."
        
        if [[ "$OS" == "linux" ]]; then
            curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
            sudo apt-get install -y nodejs
        elif [[ "$OS" == "macos" ]]; then
            if command -v brew &> /dev/null; then
                brew install node
            else
                print_error "Homebrew not found. Please install Node.js manually from https://nodejs.org/"
                exit 1
            fi
        else
            print_error "Please install Node.js manually from https://nodejs.org/"
            exit 1
        fi
        
        print_success "Node.js installed successfully"
    fi
}

# Install Rust
install_rust() {
    print_status "Checking Rust installation..."
    
    if command -v rustc &> /dev/null; then
        RUST_VERSION=$(rustc --version)
        print_success "Rust already installed: $RUST_VERSION"
    else
        print_status "Installing Rust..."
        curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
        source ~/.cargo/env
        print_success "Rust installed successfully"
    fi
}

# Install Solana CLI
install_solana() {
    print_status "Checking Solana CLI installation..."
    
    if command -v solana &> /dev/null; then
        SOLANA_VERSION=$(solana --version)
        print_success "Solana CLI already installed: $SOLANA_VERSION"
    else
        print_status "Installing Solana CLI..."
        sh -c "$(curl -sSfL https://release.solana.com/v1.18.18/install)"
        export PATH="$HOME/.local/share/solana/install/active_release/bin:$PATH"
        print_success "Solana CLI installed successfully"
    fi
}

# Install Anchor
install_anchor() {
    print_status "Checking Anchor installation..."
    
    if command -v anchor &> /dev/null; then
        ANCHOR_VERSION=$(anchor --version)
        print_success "Anchor already installed: $ANCHOR_VERSION"
    else
        print_status "Installing Anchor..."
        npm install -g @coral-xyz/anchor-cli
        print_success "Anchor installed successfully"
    fi
}

# Setup Solana configuration
setup_solana_config() {
    print_status "Setting up Solana configuration..."
    
    # Set to devnet
    solana config set --url devnet
    
    # Generate keypair if it doesn't exist
    if [ ! -f ~/.config/solana/id.json ]; then
        print_status "Generating new Solana keypair..."
        solana-keygen new --no-bip39-passphrase
    fi
    
    # Request airdrop
    print_status "Requesting devnet SOL airdrop..."
    solana airdrop 2 || print_warning "Airdrop failed - you may need to request manually"
    
    print_success "Solana configuration completed"
}

# Install project dependencies
install_dependencies() {
    print_status "Installing project dependencies..."
    
    # Install npm dependencies
    npm install
    
    # Build the Anchor project
    anchor build
    
    print_success "Project dependencies installed successfully"
}

# Create environment file
create_env_file() {
    print_status "Creating environment configuration..."
    
    cat > .env.local << EOF
# YouthSpire NFT Platform Environment Configuration
NEXT_PUBLIC_SOLANA_NETWORK=devnet
NEXT_PUBLIC_SOLANA_RPC_ENDPOINT=https://api.devnet.solana.com
NEXT_PUBLIC_PROGRAM_ID=B5do8wiuarKGT7SdqRi9m9VrwTaBwwMKqZh2V1FcWBNa

# Pinata IPFS Configuration (Optional - for metadata upload)
# PINATA_API_KEY=your_pinata_api_key
# PINATA_SECRET_API_KEY=your_pinata_secret_key
EOF
    
    print_success "Environment file created"
}

# Main setup function
main() {
    echo ""
    print_status "Starting automated setup process..."
    echo ""
    
    check_os
    install_nodejs
    install_rust
    install_solana
    install_anchor
    setup_solana_config
    install_dependencies
    create_env_file
    
    echo ""
    echo "🎉 Setup completed successfully!"
    echo ""
    print_success "YouthSpire NFT Platform is ready to use!"
    echo ""
    echo "📝 Next steps:"
    echo "   1. Run 'npm run dev' to start the development server"
    echo "   2. Open http://localhost:3000 in your browser"
    echo "   3. Connect your Solana wallet (Phantom recommended)"
    echo "   4. Start minting NFTs!"
    echo ""
    echo "🔧 Useful commands:"
    echo "   - 'anchor test' - Run tests"
    echo "   - 'anchor deploy' - Deploy to devnet"
    echo "   - 'solana balance' - Check your SOL balance"
    echo ""
    print_warning "Make sure to add devnet SOL to your wallet: https://faucet.solana.com/"
}

# Run main function
main
