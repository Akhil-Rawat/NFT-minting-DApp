"use client";

import { useState, useCallback } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import PinataService from "../utils/pinata";

interface VideoUpload {
  id: number;
  name: string;
  file: File | null;
  description: string;
  maxSupply: number;
  rarity: string;
  ipfsHash?: string;
  metadataHash?: string;
  uploading: boolean;
}

// YouthSpire video collection template - matching metadata cards
const YOUTHSPIRE_VIDEOS = [
  {
    id: 1,
    name: "Young Card",
    description: "Represents the spirit of youth and new beginnings",
    maxSupply: 250,
    rarity: "Ultra Rare",
  },
  {
    id: 2,
    name: "Opportunity Card",
    description: "Opens doors to new possibilities and chances",
    maxSupply: 300,
    rarity: "Rare",
  },
  {
    id: 3,
    name: "Unity Card",
    description: "Brings people together in harmony and cooperation",
    maxSupply: 500,
    rarity: "Common",
  },
  {
    id: 4,
    name: "Transformation Card",
    description: "Catalyst for positive change and growth",
    maxSupply: 500,
    rarity: "Common",
  },
  {
    id: 5,
    name: "Hope Card",
    description: "Beacon of light in challenging times",
    maxSupply: 500,
    rarity: "Common",
  },
  {
    id: 6,
    name: "Support Card",
    description: "Foundation of strength and encouragement",
    maxSupply: 500,
    rarity: "Common",
  },
  {
    id: 7,
    name: "Passion Card",
    description: "Ignites the fire within to pursue dreams",
    maxSupply: 500,
    rarity: "Common",
  },
  {
    id: 8,
    name: "Innovation Card",
    description: "Sparks creativity and breakthrough thinking",
    maxSupply: 500,
    rarity: "Common",
  },
  {
    id: 9,
    name: "Resilience Card",
    description: "Strength to overcome obstacles and challenges",
    maxSupply: 300,
    rarity: "Rare",
  },
  {
    id: 10,
    name: "Empowerment Card",
    description: "Ultimate source of personal power and influence",
    maxSupply: 1150,
    rarity: "Legendary",
  },
];

export default function YouthSpireUploader() {
  const { connected, publicKey } = useWallet();
  const [videos, setVideos] = useState<VideoUpload[]>(
    YOUTHSPIRE_VIDEOS.map((v) => ({
      ...v,
      file: null,
      uploading: false,
    }))
  );
  const [pinataService] = useState(() => new PinataService());
  const [uploadProgress, setUploadProgress] = useState<{
    [key: number]: number;
  }>({});
  const [message, setMessage] = useState("");

  const handleFileChange = useCallback((videoId: number, file: File) => {
    setVideos((prev) =>
      prev.map((v) => (v.id === videoId ? { ...v, file } : v))
    );
  }, []);

  const uploadSingleVideo = async (video: VideoUpload) => {
    if (!video.file) return;

    try {
      setVideos((prev) =>
        prev.map((v) => (v.id === video.id ? { ...v, uploading: true } : v))
      );

      // Test Pinata connection
      const isConnected = await pinataService.testConnection();
      if (!isConnected) {
        throw new Error("Failed to connect to Pinata. Check your JWT token.");
      }

      const result = await pinataService.uploadCompleteNFT({
        file: video.file,
        name: video.name,
        description: video.description,
        category: "YouthSpire Video",
        creator: publicKey?.toString() || "YouthSpire",
        price: 0.01, // Default price
        quantity: video.maxSupply,
        onProgress: (stage, progress) => {
          setUploadProgress((prev) => ({ ...prev, [video.id]: progress }));
        },
      });

      setVideos((prev) =>
        prev.map((v) =>
          v.id === video.id
            ? {
                ...v,
                uploading: false,
                ipfsHash: result.videoHash,
                metadataHash: result.metadataHash,
              }
            : v
        )
      );

      setMessage(`✅ Video ${video.id} uploaded successfully!`);
    } catch (error: any) {
      console.error("Upload error:", error);
      setMessage(`❌ Upload failed for video ${video.id}: ${error.message}`);
      setVideos((prev) =>
        prev.map((v) => (v.id === video.id ? { ...v, uploading: false } : v))
      );
    }
  };

  const uploadAllVideos = async () => {
    const videosToUpload = videos.filter((v) => v.file && !v.ipfsHash);

    for (const video of videosToUpload) {
      await uploadSingleVideo(video);
      // Wait a bit between uploads to avoid rate limits
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  };

  const generateRustCode = () => {
    const uploadedVideos = videos.filter((v) => v.ipfsHash);
    if (uploadedVideos.length === 0) return "";

    const videoData = uploadedVideos
      .map(
        (v) => `
    // Video ${v.id}: ${v.name}
    create_video(
        video_id: ${v.id},
        max_supply: ${v.maxSupply},
        ipfs_hash: "${v.ipfsHash}",
        name: "${v.name}",
        symbol: "YSV",
        uri: "https://gateway.pinata.cloud/ipfs/${v.metadataHash}",
        royalty_percentage: 500, // 5%
        whitelist_price: Some(5_000_000), // 0.005 SOL
        regular_price: Some(10_000_000),  // 0.01 SOL
    )`
      )
      .join("\n");

    return `// YouthSpire Video Collection - Rust Integration Code
// Copy this into your Anchor program test or client

${videoData}

// Batch mint example:
mint_video_batch(
    video_ids: vec![${uploadedVideos.map((v) => v.id).join(", ")}],
    quantities: vec![${uploadedVideos
      .map((v) => "1")
      .join(", ")}], // Mint 1 of each
)`;
  };

  const exportMetadata = () => {
    const uploadedVideos = videos.filter((v) => v.ipfsHash);
    const metadata = {
      collection: "YouthSpire Videos",
      videos: uploadedVideos.map((v) => ({
        video_id: v.id,
        name: v.name,
        description: v.description,
        max_supply: v.maxSupply,
        ipfs_hash: v.ipfsHash,
        metadata_hash: v.metadataHash,
        video_url: `https://gateway.pinata.cloud/ipfs/${v.ipfsHash}`,
        metadata_url: `https://gateway.pinata.cloud/ipfs/${v.metadataHash}`,
      })),
    };

    const blob = new Blob([JSON.stringify(metadata, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "youthspire_videos_metadata.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            YouthSpire Video NFT Collection
          </h1>
          <p className="text-xl text-gray-300 mb-8">
            Upload 10 videos to create your NFT collection
          </p>
          <WalletMultiButton className="!bg-gradient-to-r !from-blue-600 !to-purple-600 hover:!from-blue-700 hover:!to-purple-700" />
        </div>

        {connected ? (
          <div className="space-y-8">
            {/* Upload Controls */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">
                  Video Collection
                </h2>
                <div className="flex gap-4">
                  <button
                    onClick={uploadAllVideos}
                    disabled={
                      videos.some((v) => v.uploading) ||
                      !videos.some((v) => v.file && !v.ipfsHash)
                    }
                    className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 disabled:from-gray-600 disabled:to-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-all duration-200 disabled:cursor-not-allowed"
                  >
                    Upload All Videos
                  </button>
                  <button
                    onClick={exportMetadata}
                    disabled={!videos.some((v) => v.ipfsHash)}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-gray-600 disabled:to-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-all duration-200 disabled:cursor-not-allowed"
                  >
                    Export Metadata
                  </button>
                </div>
              </div>

              {/* Video Grid */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {videos.map((video) => (
                  <div
                    key={video.id}
                    className="bg-white/20 rounded-lg p-4 border border-white/30"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-lg font-semibold text-white">
                        #{video.id} {video.name}
                      </h3>
                      {video.ipfsHash && (
                        <span className="text-green-400 text-sm">
                          ✅ Uploaded
                        </span>
                      )}
                    </div>

                    <div className="flex justify-between items-center mb-3">
                      <span
                        className={`px-2 py-1 rounded text-xs font-semibold ${
                          video.rarity === "Legendary"
                            ? "bg-yellow-600 text-yellow-100"
                            : video.rarity === "Ultra Rare"
                            ? "bg-purple-600 text-purple-100"
                            : video.rarity === "Rare"
                            ? "bg-blue-600 text-blue-100"
                            : "bg-gray-600 text-gray-100"
                        }`}
                      >
                        {video.rarity}
                      </span>
                      <span className="text-gray-400 text-xs">
                        Supply: {video.maxSupply}
                      </span>
                    </div>

                    <p className="text-gray-300 text-sm mb-3">
                      {video.description}
                    </p>

                    {!video.ipfsHash && (
                      <div className="space-y-3">
                        <input
                          type="file"
                          accept="video/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleFileChange(video.id, file);
                          }}
                          className="w-full text-sm text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                        />

                        {video.file && (
                          <button
                            onClick={() => uploadSingleVideo(video)}
                            disabled={video.uploading}
                            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-600 disabled:to-gray-700 text-white font-bold py-2 px-4 rounded transition-all duration-200 disabled:cursor-not-allowed"
                          >
                            {video.uploading ? "Uploading..." : "Upload Video"}
                          </button>
                        )}

                        {video.uploading && (
                          <div className="w-full bg-white/20 rounded-full h-2">
                            <div
                              className="bg-gradient-to-r from-blue-600 to-purple-600 h-2 rounded-full transition-all duration-300"
                              style={{
                                width: `${uploadProgress[video.id] || 0}%`,
                              }}
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {video.ipfsHash && (
                      <div className="space-y-2">
                        <div className="text-xs">
                          <p className="text-green-400">Video Hash:</p>
                          <p className="text-gray-300 break-all font-mono">
                            {video.ipfsHash}
                          </p>
                        </div>
                        <div className="text-xs">
                          <p className="text-blue-400">Metadata Hash:</p>
                          <p className="text-gray-300 break-all font-mono">
                            {video.metadataHash}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Generated Code */}
            {videos.some((v) => v.ipfsHash) && (
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
                <h3 className="text-xl font-bold text-white mb-4">
                  Generated Rust Integration Code
                </h3>
                <pre className="bg-black/30 p-4 rounded-lg text-green-400 text-sm overflow-x-auto">
                  {generateRustCode()}
                </pre>
                <button
                  onClick={() =>
                    navigator.clipboard.writeText(generateRustCode())
                  }
                  className="mt-4 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white font-bold py-2 px-4 rounded transition-all duration-200"
                >
                  Copy to Clipboard
                </button>
              </div>
            )}

            {/* Status */}
            {message && (
              <div className="bg-white/20 rounded-lg p-4">
                <p className="text-white">{message}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center bg-white/10 backdrop-blur-lg rounded-2xl p-12 border border-white/20">
            <h2 className="text-3xl font-bold text-white mb-4">
              Connect Your Wallet
            </h2>
            <p className="text-gray-300 mb-8">
              Connect your Solana wallet to start uploading YouthSpire videos
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
