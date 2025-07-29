'use client';

import { useState } from 'react';

export default function Home() {
  const [isConnected, setIsConnected] = useState(false);
  const [videoData, setVideoData] = useState({
    name: '',
    symbol: '',
    description: '',
    maxSupply: 1,
    royaltyPercentage: 5,
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            Solana Video NFT Platform
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Mint up to 50 NFTs per transaction with custom pricing, whitelist management, and top 100 user tracking
          </p>
        </header>

        {/* Wallet Connection */}
        <div className="flex justify-center mb-8">
          <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
            {!isConnected ? (
              <button 
                onClick={() => setIsConnected(true)}
                className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300"
              >
                Connect Wallet
              </button>
            ) : (
              <div className="text-green-400 font-semibold">
                ✅ Wallet Connected
              </div>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Video Creation Form */}
          <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
            <h2 className="text-2xl font-bold text-white mb-6">Create Video NFT</h2>
            
            <form className="space-y-4">
              <div>
                <label className="block text-gray-300 text-sm font-bold mb-2">
                  Video Name
                </label>
                <input
                  type="text"
                  value={videoData.name}
                  onChange={(e) => setVideoData({...videoData, name: e.target.value})}
                  className="w-full px-3 py-2 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                  placeholder="Enter video name"
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm font-bold mb-2">
                  Symbol
                </label>
                <input
                  type="text"
                  value={videoData.symbol}
                  onChange={(e) => setVideoData({...videoData, symbol: e.target.value})}
                  className="w-full px-3 py-2 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                  placeholder="e.g., VID"
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm font-bold mb-2">
                  Description
                </label>
                <textarea
                  value={videoData.description}
                  onChange={(e) => setVideoData({...videoData, description: e.target.value})}
                  className="w-full px-3 py-2 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                  rows={3}
                  placeholder="Describe your video NFT"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-300 text-sm font-bold mb-2">
                    Max Supply
                  </label>
                  <input
                    type="number"
                    value={videoData.maxSupply}
                    onChange={(e) => setVideoData({...videoData, maxSupply: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                    min="1"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-bold mb-2">
                    Royalty %
                  </label>
                  <input
                    type="number"
                    value={videoData.royaltyPercentage}
                    onChange={(e) => setVideoData({...videoData, royaltyPercentage: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                    min="0"
                    max="10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-300 text-sm font-bold mb-2">
                  Video File
                </label>
                <input
                  type="file"
                  accept="video/*"
                  className="w-full px-3 py-2 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <button
                type="submit"
                disabled={!isConnected}
                className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 disabled:from-gray-600 disabled:to-gray-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300"
              >
                {isConnected ? 'Upload to IPFS & Create NFT' : 'Connect Wallet First'}
              </button>
            </form>
          </div>

          {/* Minting Interface */}
          <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
            <h2 className="text-2xl font-bold text-white mb-6">Mint Video NFTs</h2>
            
            <div className="space-y-4">
              <div className="bg-gray-700 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-white mb-2">Pricing</h3>
                <div className="text-gray-300 space-y-1">
                  <div>💎 Whitelisted Users: $5 worth of SOL</div>
                  <div>👤 Regular Users: $10 worth of SOL</div>
                </div>
              </div>

              <div className="bg-gray-700 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-white mb-2">Batch Minting</h3>
                <p className="text-gray-300 text-sm mb-4">
                  Mint up to 50 different video types in a single transaction
                </p>
                
                <div className="space-y-3">
                  <select className="w-full px-3 py-2 bg-gray-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600">
                    <option>Select Video to Mint</option>
                    <option>Video #1 - Epic Adventure</option>
                    <option>Video #2 - Tech Review</option>
                    <option>Video #3 - Music Video</option>
                  </select>
                  
                  <input
                    type="number"
                    placeholder="Quantity"
                    min="1"
                    className="w-full px-3 py-2 bg-gray-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                  
                  <button className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300">
                    Add to Batch
                  </button>
                </div>
              </div>

              <button
                disabled={!isConnected}
                className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 disabled:from-gray-600 disabled:to-gray-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300"
              >
                {isConnected ? 'Mint Batch' : 'Connect Wallet First'}
              </button>
            </div>
          </div>
        </div>

        {/* Top Users Section */}
        <div className="mt-12">
          <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
            <h2 className="text-2xl font-bold text-white mb-6">Top 100 Users by Highest Mint Price</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {[1, 2, 3, 4, 5].map((rank) => (
                <div key={rank} className="bg-gray-700 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-yellow-400">#{rank}</div>
                  <div className="text-white font-semibold">User {rank}</div>
                  <div className="text-gray-300 text-sm">{(rank * 0.1).toFixed(2)} SOL highest mint</div>
                  <div className="text-gray-400 text-xs">{rank * 25} total mints</div>
                </div>
              ))}
            </div>
            <div className="mt-4 text-center">
              <button className="text-blue-400 hover:text-blue-300">
                View All Top 100 Users →
              </button>
            </div>
          </div>
        </div>

        {/* Admin Panel */}
        <div className="mt-12">
          <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
            <h2 className="text-2xl font-bold text-white mb-6">Admin Panel</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Whitelist Management</h3>
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Enter wallet address"
                    className="w-full px-3 py-2 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                  <div className="flex gap-2">
                    <button className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300">
                      Add to Whitelist
                    </button>
                    <button className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300">
                      Remove
                    </button>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Funds Management</h3>
                <div className="space-y-3">
                  <div className="bg-gray-700 rounded-lg p-3">
                    <div className="text-gray-300 text-sm">Total Vault Balance</div>
                    <div className="text-white text-xl font-bold">1,250.5 SOL</div>
                  </div>
                  <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300">
                    Withdraw Funds
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
