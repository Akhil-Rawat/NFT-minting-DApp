@echo off
REM Solana Video NFT Platform - Demo Mode (Frontend Only)

echo 🎬 Starting Solana Video NFT Platform Demo...
echo =================================================
echo Note: This demo runs the frontend without deploying to blockchain
echo =================================================

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js not found. Please install from https://nodejs.org/
    echo This is required to run the demo frontend.
    pause
    exit /b 1
)

echo ✅ Node.js found

REM Install dependencies
echo Installing Node.js dependencies...
npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

REM Check environment file
if not exist ".env.local" (
    if exist ".env.example" (
        echo Creating .env.local from example...
        copy .env.example .env.local
        echo ⚠️  Please edit .env.local with your Pinata API keys for full functionality
    ) else (
        echo ❌ No environment file found. Please create .env.local
    )
) else (
    echo ✅ Environment file found
)

echo =================================================
echo 🎉 Demo Setup Complete!
echo =================================================
echo Starting frontend demo at http://localhost:3000
echo =================================================
echo.
echo DEMO FEATURES:
echo ✅ Wallet connection simulation
echo ✅ Video file selection and mock IPFS upload
echo ✅ NFT creation form with all metadata fields
echo ✅ Interactive demo of all platform features
echo ✅ Complete UI showing 50 NFT batch limit
echo ✅ Top 100 users tracking display
echo ✅ Whitelist pricing configuration
echo.
echo TO GET FULL BLOCKCHAIN FUNCTIONALITY:
echo 1. Install Solana CLI: https://docs.solana.com/cli/install-solana-cli-tools
echo 2. Install Anchor: https://www.anchor-lang.com/docs/installation
echo 3. Run: .\scripts\deploy.bat
echo.
echo Starting demo now...
echo =================================================

REM Start the development server
npm run dev
