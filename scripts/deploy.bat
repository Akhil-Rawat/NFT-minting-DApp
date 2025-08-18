@echo off
REM Solana Video NFT Platform - Windows Deployment Script

echo 🚀 Starting Solana Video NFT Platform Deployment...
echo =================================================

REM Check if required tools are installed
echo Checking required tools...

where solana >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Solana CLI not found. Please install from https://docs.solana.com/cli/install-solana-cli-tools
    pause
    exit /b 1
)

where anchor >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Anchor not found. Please install from https://www.anchor-lang.com/docs/installation
    pause
    exit /b 1
)

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js not found. Please install from https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ All required tools found

REM Configure Solana for devnet
echo Configuring Solana for devnet...
solana config set --url devnet

REM Check if wallet exists
if not exist "%USERPROFILE%\.config\solana\id.json" (
    echo Creating new Solana keypair...
    solana-keygen new --outfile "%USERPROFILE%\.config\solana\id.json"
)

echo Current Solana configuration:
solana config get

echo Current wallet balance:
solana balance

REM Request airdrop if needed
echo Requesting SOL airdrop...
solana airdrop 2

echo New balance:
solana balance

REM Install dependencies
echo Installing Node.js dependencies...
npm install

REM Check environment file
if not exist ".env.local" (
    if exist ".env.example" (
        echo Creating .env.local from example...
        copy .env.example .env.local
        echo ⚠️  Please edit .env.local with your Pinata API keys
    ) else (
        echo ❌ No environment file found. Please create .env.local
    )
) else (
    echo ✅ Environment file found
)

REM Build the program
echo Building Anchor program...
anchor build
if %errorlevel% neq 0 (
    echo ❌ Build failed
    pause
    exit /b 1
)

echo ✅ Program built successfully

REM Deploy the program
echo Deploying program to devnet...
anchor deploy

echo =================================================
echo 🎉 Deployment completed!
echo =================================================
echo Network: Devnet
echo Frontend: Run 'npm run dev' to start
echo URL: http://localhost:3000
echo =================================================

echo Next steps:
echo 1. Configure your Pinata API keys in .env.local
echo 2. Run 'npm run dev' to start the frontend
echo 3. Connect your wallet (set to devnet)
echo 4. Initialize the platform
echo 5. Start creating video NFTs!

pause
