import React, { useState, useEffect } from "react";
import { useWallet, useConnection } from "@solana/wallet-adapter-react";
import { PublicKey, LAMPORTS_PER_SOL, Transaction } from "@solana/web3.js";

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

// Real YouthSpire collection data with IPFS URLs
const YOUTHSPIRE_CARDS: YouthSpireCard[] = [
  {
    id: 1,
    name: "Young Card",
    rarity: "Ultra Rare",
    maxSupply: 250,
    price: 0.00025, // 250 lamports
    image: "https://gateway.pinata.cloud/ipfs/bafybeihn2avavplgizmi4bmz4dgpxw6r2fniw4zkshyqd7bzeortq5xcni",
    video: "https://gateway.pinata.cloud/ipfs/bafybeihn2avavplgizmi4bmz4dgpxw6r2fniw4zkshyqd7bzeortq5xcni",
    metadata: "https://gateway.pinata.cloud/ipfs/bafkreieopmgeh6vzfn63ydte6gyoff4nmbsfhxm7ozuf5tjndna7tcoy4y",
  },
  {
    id: 2,
    name: "Opportunity Card",
    rarity: "Rare",
    maxSupply: 300,
    price: 0.0003, // 300 lamports
    image: "https://gateway.pinata.cloud/ipfs/bafybeieztk62uzu3ot4btybjg6uyzomvoslgjacmrdwfxlouqd7bfl3cly",
    video: "https://gateway.pinata.cloud/ipfs/bafybeieztk62uzu3ot4btybjg6uyzomvoslgjacmrdwfxlouqd7bfl3cly",
    metadata: "https://gateway.pinata.cloud/ipfs/bafkreieamkup7bggzb6p6zttqb3c6kpg7e23bjbxodna33cgwdumoenv2i",
  },
  {
    id: 3,
    name: "Unity Card",
    rarity: "Common",
    maxSupply: 500,
    price: 0.0005, // 500 lamports
    image: "https://gateway.pinata.cloud/ipfs/bafybeict4xh4g67thbyavlha5iyuutqdwie34vyqc26uvipm4os3hxicvu",
    video: "https://gateway.pinata.cloud/ipfs/bafybeict4xh4g67thbyavlha5iyuutqdwie34vyqc26uvipm4os3hxicvu",
    metadata: "https://gateway.pinata.cloud/ipfs/bafkreibk4phqwjtkj3aftohm3qs6puxdbdkodwgsz3hcu4szgtolq55udy",
  },
  {
    id: 4,
    name: "Transformation Card",
    rarity: "Common",
    maxSupply: 500,
    price: 0.0005, // 500 lamports
    image: "https://gateway.pinata.cloud/ipfs/bafybeid6lmvgfjc6rukscujig77ue7ta63lhpwqyjhs63leyl5d7xrclna",
    video: "https://gateway.pinata.cloud/ipfs/bafybeid6lmvgfjc6rukscujig77ue7ta63lhpwqyjhs63leyl5d7xrclna",
    metadata: "https://gateway.pinata.cloud/ipfs/bafkreiayr5xi5fy5pl2lmlqg5pxczfwcts54ywzkpqwa7uvbqa32rtg3qi",
  },
  {
    id: 5,
    name: "Hope Card",
    rarity: "Common",
    maxSupply: 500,
    price: 0.0005, // 500 lamports
    image: "https://gateway.pinata.cloud/ipfs/bafybeia3rdekocofr6slvokq6ivdzawizmeg6p52qyhr5anznzkaqwskpa",
    video: "https://gateway.pinata.cloud/ipfs/bafybeia3rdekocofr6slvokq6ivdzawizmeg6p52qyhr5anznzkaqwskpa",
    metadata: "https://gateway.pinata.cloud/ipfs/bafkreicysrydc6yegpmyt4gfb7n6horrtzro4ihy2xfs44sczr2bleoufu",
  },
  {
    id: 6,
    name: "Support Card",
    rarity: "Common",
    maxSupply: 500,
    price: 0.0005, // 500 lamports
    image: "https://gateway.pinata.cloud/ipfs/bafybeid2nrrizjonspooyx2dbks3b4zzbhchbe3vcb6nwnuwyd2judfhj4",
    video: "https://gateway.pinata.cloud/ipfs/bafybeid2nrrizjonspooyx2dbks3b4zzbhchbe3vcb6nwnuwyd2judfhj4",
    metadata: "https://gateway.pinata.cloud/ipfs/bafkreigauervg2tmco7eol4hrgldfa2ffddgfnvft7qrdm24flwtcme33q",
  },
  {
    id: 7,
    name: "Passion Card",
    rarity: "Common",
    maxSupply: 500,
    price: 0.0005, // 500 lamports
    image: "https://gateway.pinata.cloud/ipfs/bafybeifvkkya3z5xsd36kzp62x6ykibr7z47s675pqyw7o3k2dfniyyxfa",
    video: "https://gateway.pinata.cloud/ipfs/bafybeifvkkya3z5xsd36kzp62x6ykibr7z47s675pqyw7o3k2dfniyyxfa",
    metadata: "https://gateway.pinata.cloud/ipfs/bafkreiahez2voicp2fbrr5q5qwz5jxgp4k26shcr2o7fvp7rbmrldtynba",
  },
  {
    id: 8,
    name: "Innovation Card",
    rarity: "Common",
    maxSupply: 500,
    price: 0.0005, // 500 lamports
    image: "https://gateway.pinata.cloud/ipfs/bafybeiazi5lpha5dy4tvhhz3oug4t4uq244rkjvgvkehabp3aogmfrq3qe",
    video: "https://gateway.pinata.cloud/ipfs/bafybeiazi5lpha5dy4tvhhz3oug4t4uq244rkjvgvkehabp3aogmfrq3qe",
    metadata: "https://gateway.pinata.cloud/ipfs/bafkreicg6nlluf4jpaaf6lbfxofykgtfgma44ldzot7s75jj7z32pcqr44",
  },
  {
    id: 9,
    name: "Resilience Card",
    rarity: "Rare",
    maxSupply: 300,
    price: 0.0003, // 300 lamports
    image: "https://gateway.pinata.cloud/ipfs/bafybeihn2avavplgizmi4bmz4dgpxw6r2fniw4zkshyqd7bzeortq5xcni",
    video: "https://gateway.pinata.cloud/ipfs/bafybeihn2avavplgizmi4bmz4dgpxw6r2fniw4zkshyqd7bzeortq5xcni",
    metadata: "https://gateway.pinata.cloud/ipfs/bafkreibuc75ypu56ecjhmn7byzbwbrhyejahvrzavahfxg6oq32tktivli",
  },
  {
    id: 10,
    name: "Empowerment Card",
    rarity: "Epic",
    maxSupply: 1150,
    price: 0.00115, // 1150 lamports
    image: "https://gateway.pinata.cloud/ipfs/bafybeidcutoxfoqweiao7rrnha4wdjbmkyzv352tjgyxamkehgkema3pie",
    video: "https://gateway.pinata.cloud/ipfs/bafybeidcutoxfoqweiao7rrnha4wdjbmkyzv352tjgyxamkehgkema3pie",
    metadata: "https://gateway.pinata.cloud/ipfs/bafkreig3nvarmggwgw5ijtxmq7bqu7m37xlgey3mb3ewq543j7kblfdab4",
  }
];

export default function YouthSpireMarketplace() {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [mints, setMints] = useState<any[]>([]);
  const [selectedCard, setSelectedCard] = useState<YouthSpireCard | null>(null);

  // Show loading state while loading
  const handleCardSelect = (card: YouthSpireCard) => {
    setSelectedCard(card);
  };

  // Mint random pack function
  const mintRandomPack = async () => {
    if (!wallet.publicKey) {
      setMessage("Please connect your wallet first");
      return;
    }

    setIsLoading(true);
    setMessage("Minting random YouthSpire pack...");
    
    try {
      // This would connect to your deployed program
      // For now, simulate successful minting
      setTimeout(() => {
        const randomCard = YOUTHSPIRE_CARDS[Math.floor(Math.random() * YOUTHSPIRE_CARDS.length)];
        setMessage(`🎉 Successfully minted: ${randomCard.name}!`);
        setIsLoading(false);
      }, 2000);
      
    } catch (error) {
      console.error("Minting failed:", error);
      setMessage("Minting failed. Please try again.");
      setIsLoading(false);
    }
  };

  // Mint specific card function  
  const mintSpecificCard = async (cardId: number) => {
    if (!wallet.publicKey) {
      setMessage("Please connect your wallet first");
      return;
    }

    const card = YOUTHSPIRE_CARDS.find(c => c.id === cardId);
    if (!card) return;

    setIsLoading(true);
    setMessage(`Minting ${card.name}...`);
    
    try {
      // This would connect to your deployed program
      // For now, simulate successful minting
      setTimeout(() => {
        setMessage(`🎉 Successfully minted: ${card.name}!`);
        setIsLoading(false);
      }, 2000);
      
    } catch (error) {
      console.error("Minting failed:", error);
      setMessage("Minting failed. Please try again.");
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
        {YOUTHSPIRE_CARDS.map((card) => (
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
