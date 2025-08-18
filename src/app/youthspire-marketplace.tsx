import React, { useState, useEffect } from "react";
import { useWallet, useConnection } from "@solana/wallet-adapter-react";
import { PublicKey, LAMPORTS_PER_SOL, Transaction, SystemProgram } from "@solana/web3.js";
import { YouthSpireAnchorClient, YOUTHSPIRE_CARDS } from "../utils/simple-client";

interface YouthSpireCard {
  id: number;
  name: string;
  rarity: string;
  maxSupply: number;
  price: number;
  image: string;
  video: string;
  metadata: string;
}

// Map the imported cards to our frontend format
const mappedCards: YouthSpireCard[] = YOUTHSPIRE_CARDS.map(card => ({
  id: card.id,
  name: card.name,
  rarity: card.rarity,
  maxSupply: card.supply,
  price: 0.001, // Default price for all cards
  image: `https://gateway.pinata.cloud/ipfs/${card.videoHash}`,
  video: `https://gateway.pinata.cloud/ipfs/${card.videoHash}`, 
  metadata: `https://gateway.pinata.cloud/ipfs/${card.metadataHash}`
}));

export default function YouthSpireMarketplace() {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [mints, setMints] = useState<any[]>([]);
  const [selectedCard, setSelectedCard] = useState<YouthSpireCard | null>(null);
  const [anchorClient, setAnchorClient] = useState<YouthSpireAnchorClient | null>(null);

  // Initialize Anchor client when wallet connects
  useEffect(() => {
    if (wallet.publicKey && connection) {
      try {
        const client = new YouthSpireAnchorClient(connection, wallet);
        setAnchorClient(client);
        setMessage("✅ Connected to YouthSpire NFT platform");
      } catch (error) {
        console.error("Failed to create client:", error);
        setMessage("❌ Failed to connect to platform");
      }
    } else {
      setAnchorClient(null);
    }
  }, [wallet.publicKey, connection]);

  // Show loading state while loading
  const handleCardSelect = (card: YouthSpireCard) => {
    setSelectedCard(card);
  };

  // Mint random pack function
  const mintRandomPack = async () => {
    if (!wallet.publicKey || !anchorClient) {
      setMessage("Please connect your wallet first");
      return;
    }

    setIsLoading(true);
    setMessage("Preparing to mint random YouthSpire pack...");
    
    try {
      setMessage("Minting random pack... Please approve the transaction");
      
      // Use the Anchor client to mint a random pack (1 card)
      const result = await anchorClient.mintRandomPack(1);
      
      setMessage(`🎉 Successfully minted random pack! Cost: ${result.cost} SOL`);
      console.log("Transaction signature:", result.signature);
      setIsLoading(false);
      
    } catch (error: any) {
      console.error("Minting failed:", error);
      if (error.message?.includes("User rejected")) {
        setMessage("Transaction cancelled by user");
      } else if (error.message?.includes("insufficient funds")) {
        setMessage("Insufficient SOL balance for minting");
      } else {
        setMessage(`Minting failed: ${error.message || "Please try again"}`);
      }
      setIsLoading(false);
    }
  };

  // Mint specific card function  
  const mintSpecificCard = async (cardId: number) => {
    if (!wallet.publicKey || !anchorClient) {
      setMessage("Please connect your wallet first");
      return;
    }

    const card = mappedCards.find(c => c.id === cardId);
    if (!card) return;

    setIsLoading(true);
    setMessage(`Preparing to mint ${card.name}...`);
    
    try {
      setMessage(`Minting ${card.name}... Please approve the transaction`);
      
      // Use the simplified client to create a card token
      const result = await anchorClient.createCardToken(cardId);
      
      setMessage(`🎉 Successfully minted: ${card.name}! Check your wallet.`);
      console.log("Transaction signature:", result.signature);
      console.log("NFT Mint address:", result.mint.toBase58());
      setIsLoading(false);
      
    } catch (error: any) {
      console.error("Minting failed:", error);
      if (error.message?.includes("User rejected")) {
        setMessage("Transaction cancelled by user");
      } else if (error.message?.includes("insufficient funds")) {
        setMessage("Insufficient SOL balance for minting");
      } else if (error.message?.includes("already minted")) {
        setMessage(`You already own this ${card.name}!`);
      } else {
        setMessage(`Minting failed: ${error.message || "Please try again"}`);
      }
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-xl p-8 border border-white/20">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-white mb-4">
          🎯 YouthSpire Marketplace
        </h2>
        <p className="text-gray-300">
          Mint authentic YouthSpire video cards with real IPFS metadata
        </p>
      </div>

      {/* Random Pack Section */}
      <div className="mb-8 p-6 bg-gradient-to-r from-purple-600/20 to-blue-600/20 rounded-xl border border-purple-500/30">
        <h3 className="text-xl font-bold text-white mb-4">🎲 Random Pack</h3>
        <p className="text-gray-300 mb-4">
          Get a surprise YouthSpire card! Could be Ultra Rare, Rare, or Common.
        </p>
        <button
          onClick={mintRandomPack}
          disabled={isLoading || !wallet.publicKey}
          className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 text-white font-bold py-3 px-6 rounded-lg transition-all duration-200"
        >
          {isLoading ? "Minting..." : "🎲 Mint Random Pack"}
        </button>
      </div>

      {/* Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {mappedCards.map((card) => (
          <div
            key={card.id}
            className="bg-white/5 backdrop-blur-lg rounded-xl p-6 border border-white/10 hover:border-white/30 transition-all duration-200 cursor-pointer"
            onClick={() => handleCardSelect(card)}
          >
            <div className="aspect-video bg-gray-800 rounded-lg mb-4 flex items-center justify-center">
              <video 
                src={card.video}
                poster={card.image}
                className="w-full h-full object-cover rounded-lg"
                controls={false}
                muted
                loop
                onMouseEnter={(e) => e.currentTarget.play()}
                onMouseLeave={(e) => e.currentTarget.pause()}
              />
            </div>
            
            <h3 className="text-lg font-bold text-white mb-2">{card.name}</h3>
            
            <div className="flex justify-between items-center mb-3">
              <span className={`px-2 py-1 rounded text-xs font-semibold ${
                card.rarity === "Ultra Rare" ? "bg-purple-600 text-white" :
                card.rarity === "Epic" ? "bg-yellow-600 text-white" :
                card.rarity === "Rare" ? "bg-blue-600 text-white" :
                "bg-green-600 text-white"
              }`}>
                {card.rarity}
              </span>
              <span className="text-white font-bold">
                {card.price} SOL
              </span>
            </div>
            
            <div className="text-sm text-gray-400 mb-4">
              Max Supply: {card.maxSupply.toLocaleString()}
            </div>
            
            <button
              onClick={(e) => {
                e.stopPropagation();
                mintSpecificCard(card.id);
              }}
              disabled={isLoading || !wallet.publicKey}
              className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 disabled:opacity-50 text-white font-bold py-2 px-4 rounded-lg transition-all duration-200"
            >
              {isLoading ? "Minting..." : `Mint ${card.name}`}
            </button>
          </div>
        ))}
      </div>

      {/* Status Message */}
      {message && (
        <div className="text-center p-4 bg-blue-600/20 border border-blue-500/50 rounded-lg">
          <div className="text-blue-300">{message}</div>
        </div>
      )}

      {/* Card Detail Modal */}
      {selectedCard && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setSelectedCard(null)}>
          <div className="bg-gray-900 rounded-xl p-8 max-w-2xl mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-6">
              <h3 className="text-2xl font-bold text-white">{selectedCard.name}</h3>
              <button
                onClick={() => setSelectedCard(null)}
                className="text-gray-400 hover:text-white text-xl"
              >
                ✕
              </button>
            </div>
            
            <div className="aspect-video bg-gray-800 rounded-lg mb-6">
              <video 
                src={selectedCard.video}
                poster={selectedCard.image}
                className="w-full h-full object-cover rounded-lg"
                controls
                autoPlay
                muted
                loop
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <div className="text-gray-400 text-sm">Rarity</div>
                <div className="text-white font-bold">{selectedCard.rarity}</div>
              </div>
              <div>
                <div className="text-gray-400 text-sm">Price</div>
                <div className="text-white font-bold">{selectedCard.price} SOL</div>
              </div>
              <div>
                <div className="text-gray-400 text-sm">Max Supply</div>
                <div className="text-white font-bold">{selectedCard.maxSupply.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-gray-400 text-sm">Card ID</div>
                <div className="text-white font-bold">#{selectedCard.id}</div>
              </div>
            </div>
            
            <div className="mb-6">
              <div className="text-gray-400 text-sm mb-2">Metadata URL</div>
              <a 
                href={selectedCard.metadata}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-blue-300 text-sm break-all"
              >
                {selectedCard.metadata}
              </a>
            </div>
            
            <button
              onClick={() => mintSpecificCard(selectedCard.id)}
              disabled={isLoading || !wallet.publicKey}
              className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 disabled:opacity-50 text-white font-bold py-3 px-6 rounded-lg transition-all duration-200"
            >
              {isLoading ? "Minting..." : `Mint ${selectedCard.name}`}
            </button>
          </div>
        </div>
      )}

      {/* Collection Info */}
      <div className="mt-8 p-6 bg-white/5 rounded-xl border border-white/10">
        <h3 className="text-xl font-bold text-white mb-4">📊 Collection Stats</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-400">1</div>
            <div className="text-gray-400 text-sm">Ultra Rare</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-400">1</div>
            <div className="text-gray-400 text-sm">Epic</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-400">2</div>
            <div className="text-gray-400 text-sm">Rare</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-400">6</div>
            <div className="text-gray-400 text-sm">Common</div>
          </div>
        </div>
      </div>
    </div>
  );
}
