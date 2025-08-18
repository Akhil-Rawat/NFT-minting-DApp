import React, { useState, useEffect } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { 
  createCandyMachine,
  mplCandyMachine,
  CandyMachine,
  safeFetchCandyMachine,
  mintV2
} from '@metaplex-foundation/mpl-candy-machine';
import { 
  walletAdapterIdentity,
  publicKey as umiPublicKey 
} from '@metaplex-foundation/umi';
import { 
  mplCore,
  create,
  createCollection
} from '@metaplex-foundation/mpl-core';

interface YouthSpireCard {
  id: number;
  name: string;
  rarity: string;
  maxSupply: number;
  dropRate: number;
  image: string;
  animation_url: string;
}

const YOUTHSPIRE_COLLECTION: YouthSpireCard[] = [
  {
    id: 1,
    name: "Young Card",
    rarity: "Ultra Rare",
    maxSupply: 81, // 2% of 4050
    dropRate: 2,
    image: "https://gateway.pinata.cloud/ipfs/QmYoungCardThumbnail",
    animation_url: "https://gateway.pinata.cloud/ipfs/QmYoungCardVideo"
  },
  {
    id: 2,
    name: "Opportunity Card", 
    rarity: "Rare",
    maxSupply: 203, // 5% of 4050
    dropRate: 5,
    image: "https://gateway.pinata.cloud/ipfs/QmOpportunityCardThumbnail",
    animation_url: "https://gateway.pinata.cloud/ipfs/QmOpportunityCardVideo"
  },
  // Common cards (93% total = ~470 each for 8 cards)
  ...Array.from({ length: 8 }, (_, i) => ({
    id: i + 3,
    name: ["Unity", "Transformation", "Hope", "Support", "Growth", "Empowerment", "Community", "Innovation"][i] + " Card",
    rarity: "Common",
    maxSupply: 470,
    dropRate: 11.625, // 93% / 8 cards
    image: `https://gateway.pinata.cloud/ipfs/Qm${["Unity", "Transformation", "Hope", "Support", "Growth", "Empowerment", "Community", "Innovation"][i]}CardThumbnail`,
    animation_url: `https://gateway.pinata.cloud/ipfs/Qm${["Unity", "Transformation", "Hope", "Support", "Growth", "Empowerment", "Community", "Innovation"][i]}CardVideo`
  }))
];

export default function YouthSpireCandyMachine() {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [candyMachine, setCandyMachine] = useState<CandyMachine | null>(null);
  const [loading, setLoading] = useState(false);
  const [minting, setMinting] = useState(false);
  const [mintedNft, setMintedNft] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  // Initialize UMI
  const umi = createUmi(connection.rpcEndpoint)
    .use(mplCandyMachine())
    .use(mplCore());

  useEffect(() => {
    if (wallet.publicKey) {
      umi.use(walletAdapterIdentity(wallet));
    }
  }, [wallet.publicKey, umi]);

  // Create YouthSpire Collection (one-time setup)
  const createYouthSpireCollection = async () => {
    if (!wallet.publicKey) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const collectionMint = umiPublicKey(PublicKey.unique());
      
      const collectionMetadata = {
        name: "YouthSpire Video Cards",
        symbol: "YSVID",
        description: "Empowering youth through digital video collectibles on Solana",
        image: "https://gateway.pinata.cloud/ipfs/QmYouthSpireCollectionImage",
        animation_url: "https://gateway.pinata.cloud/ipfs/QmYouthSpireCollectionVideo",
        external_url: "https://youthspire.com",
        attributes: [
          { trait_type: "Collection", value: "YouthSpire" },
          { trait_type: "Series", value: "1" },
          { trait_type: "Total Supply", value: "4050" },
          { trait_type: "Network", value: "Solana" }
        ]
      };

      // Create the collection
      const collectionTx = createCollection(umi, {
        collection: collectionMint,
        name: collectionMetadata.name,
        uri: "https://gateway.pinata.cloud/ipfs/QmYouthSpireCollectionMetadata"
      });

      await collectionTx.sendAndConfirm(umi);
      
      console.log("✅ YouthSpire Collection created:", collectionMint);
      return collectionMint;
      
    } catch (err) {
      console.error("❌ Collection creation failed:", err);
      setError("Failed to create collection: " + err);
    } finally {
      setLoading(false);
    }
  };

  // Create Candy Machine for YouthSpire
  const createYouthSpireCandyMachine = async (collectionMint: any) => {
    if (!wallet.publicKey) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const candyMachineMint = umiPublicKey(PublicKey.unique());
      
      const candyMachineConfig = {
        candyMachine: candyMachineMint,
        collectionMint: collectionMint,
        collectionUpdateAuthority: umi.identity,
        tokenStandard: 0, // Core NFTs
        maxSupply: 4050,
        isMutable: true,
        creators: [
          {
            address: umi.identity.publicKey,
            verified: true,
            percentageShare: 100
          }
        ],
        configLineSettings: {
          prefixName: "YouthSpire Card #",
          nameLength: 20,
          prefixUri: "https://gateway.pinata.cloud/ipfs/",
          uriLength: 50,
          isSequential: false
        },
        hiddenSettings: {
          name: "YouthSpire Card",
          uri: "https://gateway.pinata.cloud/ipfs/QmYouthSpireHiddenMetadata",
          hash: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31]
        },
        guards: {
          solPayment: {
            lamports: 0.1 * LAMPORTS_PER_SOL, // 0.1 SOL per mint
            destination: umi.identity.publicKey
          },
          startDate: {
            date: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours from now
          }
        }
      };

      const createCmTx = createCandyMachine(umi, candyMachineConfig);
      const signature = await createCmTx.sendAndConfirm(umi);
      
      console.log("✅ YouthSpire Candy Machine created:", candyMachineMint);
      console.log("📝 Transaction:", signature);
      
      return candyMachineMint;
      
    } catch (err) {
      console.error("❌ Candy Machine creation failed:", err);
      setError("Failed to create candy machine: " + err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch existing Candy Machine
  const fetchCandyMachine = async (candyMachineAddress: string) => {
    try {
      const cmPublicKey = umiPublicKey(candyMachineAddress);
      const fetchedCm = await safeFetchCandyMachine(umi, cmPublicKey);
      
      if (fetchedCm) {
        setCandyMachine(fetchedCm);
      }
    } catch (err) {
      console.error("Failed to fetch candy machine:", err);
    }
  };

  // Mint YouthSpire NFT
  const mintYouthSpireNft = async () => {
    if (!candyMachine || !wallet.publicKey) return;
    
    setMinting(true);
    setError(null);
    
    try {
      const nftMint = umiPublicKey(PublicKey.unique());
      
      const mintTx = mintV2(umi, {
        candyMachine: candyMachine.publicKey,
        nftMint,
        collectionMint: candyMachine.collectionMint,
        collectionUpdateAuthority: candyMachine.authority
      });

      const signature = await mintTx.sendAndConfirm(umi);
      
      setMintedNft({
        mint: nftMint,
        signature: signature,
        explorer: `https://explorer.solana.com/address/${nftMint}?cluster=devnet`
      });
      
      console.log("🎉 YouthSpire NFT minted:", nftMint);
      
    } catch (err) {
      console.error("❌ Minting failed:", err);
      setError("Minting failed: " + err);
    } finally {
      setMinting(false);
    }
  };

  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-xl p-8 border border-white/20">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-white mb-4">
          🍭 YouthSpire Candy Machine
        </h2>
        <p className="text-gray-300">
          Professional NFT drops with Metaplex Candy Machine
        </p>
      </div>

      {/* Collection Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white/5 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-white">4,050</div>
          <div className="text-gray-400">Total Supply</div>
        </div>
        <div className="bg-white/5 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-green-400">0.1 SOL</div>
          <div className="text-gray-400">Mint Price</div>
        </div>
        <div className="bg-white/5 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-blue-400">10</div>
          <div className="text-gray-400">Card Types</div>
        </div>
      </div>

      {/* Rarity Breakdown */}
      <div className="mb-8">
        <h3 className="text-xl font-bold text-white mb-4">🎯 Rarity Distribution</h3>
        <div className="space-y-2">
          <div className="flex justify-between items-center bg-white/5 rounded-lg p-3">
            <span className="text-purple-400 font-semibold">✨ Ultra Rare (2%)</span>
            <span className="text-white">Young Card - 81 NFTs</span>
          </div>
          <div className="flex justify-between items-center bg-white/5 rounded-lg p-3">
            <span className="text-blue-400 font-semibold">💎 Rare (5%)</span>
            <span className="text-white">Opportunity Card - 203 NFTs</span>
          </div>
          <div className="flex justify-between items-center bg-white/5 rounded-lg p-3">
            <span className="text-green-400 font-semibold">🌟 Common (93%)</span>
            <span className="text-white">8 Card Types - 3,766 NFTs</span>
          </div>
        </div>
      </div>

      {/* Setup Buttons */}
      {!candyMachine && (
        <div className="space-y-4 mb-8">
          <button
            onClick={createYouthSpireCollection}
            disabled={loading || !wallet.publicKey}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 text-white font-bold py-3 px-6 rounded-lg transition-all duration-200"
          >
            {loading ? "Creating Collection..." : "🎨 Create YouthSpire Collection"}
          </button>
          
          <button
            onClick={() => createYouthSpireCandyMachine(null)} // Would need collection mint
            disabled={loading || !wallet.publicKey}
            className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 disabled:opacity-50 text-white font-bold py-3 px-6 rounded-lg transition-all duration-200"
          >
            {loading ? "Creating Candy Machine..." : "🍭 Create Candy Machine"}
          </button>
        </div>
      )}

      {/* Minting Interface */}
      {candyMachine && (
        <div className="text-center">
          <div className="mb-6">
            <div className="text-lg text-gray-300 mb-2">
              Available: {candyMachine.itemsRedeemed} / {Number(candyMachine.maxSupply)}
            </div>
            <div className="text-sm text-gray-400">
              Price: 0.1 SOL per mint
            </div>
          </div>
          
          <button
            onClick={mintYouthSpireNft}
            disabled={minting || !wallet.publicKey}
            className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 disabled:opacity-50 text-white font-bold py-4 px-8 rounded-lg text-xl transition-all duration-200"
          >
            {minting ? "🎲 Minting..." : "🎉 Mint YouthSpire Card"}
          </button>
        </div>
      )}

      {/* Minted NFT Display */}
      {mintedNft && (
        <div className="mt-8 p-6 bg-green-500/20 border border-green-500/50 rounded-lg">
          <h3 className="text-xl font-bold text-green-400 mb-4">🎉 Successfully Minted!</h3>
          <div className="space-y-2 text-sm">
            <div>
              <span className="text-gray-400">NFT Address: </span>
              <span className="text-white font-mono">{mintedNft.mint.toString()}</span>
            </div>
            <div>
              <a 
                href={mintedNft.explorer}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-blue-300 underline"
              >
                🔗 View on Solana Explorer
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="mt-8 p-4 bg-red-500/20 border border-red-500/50 rounded-lg">
          <div className="text-red-400">❌ {error}</div>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-8 text-sm text-gray-400">
        <p className="mb-2">🔧 <strong>Setup Required:</strong></p>
        <ol className="list-decimal list-inside space-y-1 ml-4">
          <li>Create YouthSpire Collection (one-time)</li>
          <li>Deploy Candy Machine with 4,050 NFTs</li>
          <li>Upload metadata for all card rarities</li>
          <li>Set drop schedule and pricing</li>
          <li>Launch your professional NFT drop!</li>
        </ol>
      </div>
    </div>
  );
}
