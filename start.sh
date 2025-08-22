#!/bin/bash

# Quick start script for YouthSpire NFT Platform
echo "🎬 YouthSpire NFT Platform - Quick Start"
echo "========================================"

# Check if dependencies are installed
if ! command -v node &> /dev/null || ! command -v anchor &> /dev/null; then
    echo "🔧 Dependencies not found. Running automated setup..."
    ./setup.sh
else
    echo "✅ Dependencies found. Starting application..."
fi

# Start the development server
echo "🚀 Starting development server..."
npm run dev
