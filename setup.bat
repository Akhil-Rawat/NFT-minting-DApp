@echo off
REM 🚀 YouthSpire NFT Platform - Automated Setup Script for Windows
REM This script installs all dependencies and sets up the project

echo 🎬 YouthSpire NFT Platform - Automated Setup
echo =============================================

REM Enable delayed expansion for variables
setlocal enabledelayedexpansion

REM Function to print colored output (limited on Windows CMD)
echo [INFO] Starting setup for Windows...

REM Check if Node.js is installed
echo [INFO] Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% equ 0 (
    for /f "tokens=*" %%a in ('node --version') do set NODE_VERSION=%%a
    echo [SUCCESS] Node.js already installed: !NODE_VERSION!
) else (
    echo [ERROR] Node.js not found. Please install Node.js from https://nodejs.org/
    echo [INFO] Download and install Node.js v18+ before running this script
    pause
    exit /b 1
)

REM Check if Rust is installed
echo [INFO] Checking Rust installation...
rustc --version >nul 2>&1
if %errorlevel% equ 0 (
    for /f "tokens=*" %%a in ('rustc --version') do set RUST_VERSION=%%a
    echo [SUCCESS] Rust already installed: !RUST_VERSION!
) else (
    echo [ERROR] Rust not found. Please install Rust from https://rustup.rs/
    echo [INFO] Download and install Rust before running this script
    pause
    exit /b 1
)

REM Check if Solana CLI is installed
echo [INFO] Checking Solana CLI installation...
solana --version >nul 2>&1
if %errorlevel% equ 0 (
    for /f "tokens=*" %%a in ('solana --version') do set SOLANA_VERSION=%%a
    echo [SUCCESS] Solana CLI already installed: !SOLANA_VERSION!
) else (
    echo [INFO] Installing Solana CLI...
    echo [INFO] Downloading Solana installer...
    curl -L https://release.solana.com/v1.18.18/solana-install-init-x86_64-pc-windows-msvc.exe -o solana-install-init.exe
    echo [INFO] Running Solana installer...
    solana-install-init.exe
    echo [SUCCESS] Solana CLI installation completed
    
    REM Add Solana to PATH for current session
    set PATH=%USERPROFILE%\.local\share\solana\install\active_release\bin;%PATH%
)

REM Check if Anchor is installed
echo [INFO] Checking Anchor installation...
anchor --version >nul 2>&1
if %errorlevel% equ 0 (
    for /f "tokens=*" %%a in ('anchor --version') do set ANCHOR_VERSION=%%a
    echo [SUCCESS] Anchor already installed: !ANCHOR_VERSION!
) else (
    echo [INFO] Installing Anchor...
    npm install -g @coral-xyz/anchor-cli
    if %errorlevel% equ 0 (
        echo [SUCCESS] Anchor installed successfully
    ) else (
        echo [ERROR] Failed to install Anchor
        pause
        exit /b 1
    )
)

REM Setup Solana configuration
echo [INFO] Setting up Solana configuration...
solana config set --url devnet

REM Generate keypair if it doesn't exist
if not exist "%USERPROFILE%\.config\solana\id.json" (
    echo [INFO] Generating new Solana keypair...
    solana-keygen new --no-bip39-passphrase
)

REM Request airdrop
echo [INFO] Requesting devnet SOL airdrop...
solana airdrop 2
if %errorlevel% neq 0 (
    echo [WARNING] Airdrop failed - you may need to request manually at https://faucet.solana.com/
)

echo [SUCCESS] Solana configuration completed

REM Install project dependencies
echo [INFO] Installing project dependencies...
npm install
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install npm dependencies
    pause
    exit /b 1
)

REM Build the Anchor project
echo [INFO] Building Anchor project...
anchor build
if %errorlevel% neq 0 (
    echo [WARNING] Anchor build failed - this might be okay for first run
)

echo [SUCCESS] Project dependencies installed successfully

REM Create environment file
echo [INFO] Creating environment configuration...
(
echo # YouthSpire NFT Platform Environment Configuration
echo NEXT_PUBLIC_SOLANA_NETWORK=devnet
echo NEXT_PUBLIC_SOLANA_RPC_ENDPOINT=https://api.devnet.solana.com
echo NEXT_PUBLIC_PROGRAM_ID=B5do8wiuarKGT7SdqRi9m9VrwTaBwwMKqZh2V1FcWBNa
echo.
echo # Pinata IPFS Configuration (Optional - for metadata upload^)
echo # PINATA_API_KEY=your_pinata_api_key
echo # PINATA_SECRET_API_KEY=your_pinata_secret_key
) > .env.local

echo [SUCCESS] Environment file created

echo.
echo 🎉 Setup completed successfully!
echo.
echo [SUCCESS] YouthSpire NFT Platform is ready to use!
echo.
echo 📝 Next steps:
echo    1. Run 'npm run dev' to start the development server
echo    2. Open http://localhost:3000 in your browser
echo    3. Connect your Solana wallet (Phantom recommended^)
echo    4. Start minting NFTs!
echo.
echo 🔧 Useful commands:
echo    - 'anchor test' - Run tests
echo    - 'anchor deploy' - Deploy to devnet
echo    - 'solana balance' - Check your SOL balance
echo.
echo [WARNING] Make sure to add devnet SOL to your wallet: https://faucet.solana.com/
echo.
pause
