"use client";

import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButtonDynamic } from "../components/WalletButtons";
import YouthSpireUploader from "./youthspire-uploader";
import YouthSpireMarketplace from "./youthspire-marketplace";
import YouthSpireCandyMachine from "../components/YouthSpireCandyMachine";

export default function Home() {
  const { connected } = useWallet();
  const [activeTab, setActiveTab] = useState<
    "general" | "youthspire" | "marketplace" | "candymachine"
  >("marketplace");

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            Solana NFT Platform
          </h1>
          <p className="text-xl text-gray-300 mb-8">
            Create and mint NFT collections on Solana blockchain
          </p>
          <WalletMultiButtonDynamic className="!bg-gradient-to-r !from-purple-600 !to-blue-600 hover:!from-purple-700 hover:!to-blue-700" />
        </div>

        {connected && (
          <>
            {/* Tab Navigation */}
            <div className="flex justify-center mb-8">
              <div className="bg-white/10 backdrop-blur-lg rounded-lg p-1 border border-white/20">
                <button
                  onClick={() => setActiveTab("marketplace")}
                  className={`px-6 py-3 rounded-md font-semibold transition-all duration-200 ${
                    activeTab === "marketplace"
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white"
                      : "text-gray-300 hover:text-white"
                  }`}
                >
                  🛒 NFT Marketplace
                </button>
                <button
                  onClick={() => setActiveTab("candymachine")}
                  className={`px-6 py-3 rounded-md font-semibold transition-all duration-200 ${
                    activeTab === "candymachine"
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white"
                      : "text-gray-300 hover:text-white"
                  }`}
                >
                  🍭 Candy Machine
                </button>
                <button
                  onClick={() => setActiveTab("youthspire")}
                  className={`px-6 py-3 rounded-md font-semibold transition-all duration-200 ${
                    activeTab === "youthspire"
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white"
                      : "text-gray-300 hover:text-white"
                  }`}
                >
                  📤 YouthSpire Upload
                </button>
                <button
                  onClick={() => setActiveTab("general")}
                  className={`px-6 py-3 rounded-md font-semibold transition-all duration-200 ${
                    activeTab === "general"
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white"
                      : "text-gray-300 hover:text-white"
                  }`}
                >
                  General Upload
                </button>
              </div>
            </div>

            {/* Tab Content */}
            {activeTab === "marketplace" ? (
              <YouthSpireMarketplace />
            ) : activeTab === "candymachine" ? (
              <YouthSpireCandyMachine />
            ) : activeTab === "youthspire" ? (
              <YouthSpireUploader />
            ) : (
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
                <h2 className="text-2xl font-bold text-white mb-6">
                  General NFT Upload
                </h2>
                <p className="text-gray-300 mb-4">
                  This is the general upload interface for custom NFT
                  collections.
                </p>
                <p className="text-gray-400 text-sm">
                  Switch to "YouthSpire Collection" to upload your 10 videos for
                  the collection.
                </p>
              </div>
            )}
          </>
        )}

        {!connected && (
          <div className="text-center bg-white/10 backdrop-blur-lg rounded-2xl p-12 border border-white/20">
            <h2 className="text-3xl font-bold text-white mb-4">
              Connect Your Wallet
            </h2>
            <p className="text-gray-300 mb-8">
              Connect your Solana wallet to start creating NFT collections
            </p>
            <div className="text-gray-400">
              <p>Supported wallets: Phantom, Backpack, Solflare, and more...</p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
