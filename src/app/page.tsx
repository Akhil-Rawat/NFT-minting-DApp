"use client";

import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButtonDynamic } from "../components/WalletButtons";
import SimpleNFTMinter from "../components/SimpleNFTMinter";

export default function Home() {
  const { connected } = useWallet();

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 md:mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            🎯 Akhil's NFT Platform
          </h1>
          <p className="text-lg md:text-xl text-gray-300 mb-6 md:mb-8">
            Mint unique educational video cards using Hybrid Rust + Metaplex Core
          </p>
          <WalletMultiButtonDynamic className="!bg-gradient-to-r !from-purple-600 !to-blue-600 hover:!from-purple-700 hover:!to-blue-700 transform hover:scale-105 transition-all duration-200" />
        </div>

        {/* Main Content */}
        {connected ? (
          <SimpleNFTMinter />
        ) : (
          <div className="text-center">
            <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 md:p-8 border border-white/20 shadow-2xl">
              <h2 className="text-2xl font-bold text-white mb-4">
                Welcome to Akhil's NFT Platform
              </h2>
              <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
                Connect your Solana wallet to start minting educational video NFTs using the latest Metaplex Core standard. 
                Each NFT is backed by real IPFS metadata and will appear in your wallet immediately.
              </p>
              
              {/* Features Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mt-8">
                <div className="bg-white/5 rounded-lg p-4 md:p-6 hover:bg-white/10 transition-colors">
                  <div className="text-3xl mb-3">🚀</div>
                  <h3 className="text-lg font-semibold text-white mb-2">Metaplex Core</h3>
                  <p className="text-gray-300 text-sm">Next-generation NFT standard with optimized single account design</p>
                </div>
                <div className="bg-white/5 rounded-lg p-4 md:p-6 hover:bg-white/10 transition-colors">
                  <div className="text-3xl mb-3">💡</div>
                  <h3 className="text-lg font-semibold text-white mb-2">Educational Content</h3>
                  <p className="text-gray-300 text-sm">Curated collection of 10 unique cards covering essential life skills and growth</p>
                </div>
                <div className="bg-white/5 rounded-lg p-4 md:p-6 hover:bg-white/10 transition-colors">
                  <div className="text-3xl mb-3">🔗</div>
                  <h3 className="text-lg font-semibold text-white mb-2">Wallet Compatible</h3>
                  <p className="text-gray-300 text-sm">NFTs appear instantly in Phantom, Solflare, and all Solana wallets</p>
                </div>
              </div>
              
              {/* Platform Stats */}
              <div className="mt-8 pt-6 border-t border-white/20">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-purple-400">10</div>
                    <div className="text-sm text-gray-400">Unique Cards</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-blue-400">5%</div>
                    <div className="text-sm text-gray-400">Creator Royalty</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-400">0.1 SOL</div>
                    <div className="text-sm text-gray-400">Whitelisted Price</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-yellow-400">IPFS</div>
                    <div className="text-sm text-gray-400">Decentralized Storage</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
