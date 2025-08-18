import axios from "axios";

interface PinataConfig {
  jwt: string;
  gateway: string;
}

interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

interface PinataResponse {
  IpfsHash: string;
  PinSize: number;
  Timestamp: string;
}

interface VideoMetadata {
  name: string;
  description: string;
  image: string;
  animation_url: string;
  attributes: Array<{
    trait_type: string;
    value: string | number;
  }>;
  properties: {
    category: string;
    creator: string;
  };
}

class PinataService {
  private config: PinataConfig;

  constructor() {
    this.config = {
      jwt: process.env.NEXT_PUBLIC_PINATA_JWT || "",
      gateway:
        process.env.NEXT_PUBLIC_PINATA_GATEWAY ||
        "https://gateway.pinata.cloud",
    };
  }

  /**
   * Test connection to Pinata
   */
  async testConnection(): Promise<boolean> {
    try {
      if (!this.config.jwt) {
        throw new Error("Pinata JWT token not configured");
      }

      const response = await axios.get(
        "https://api.pinata.cloud/data/testAuthentication",
        {
          headers: {
            Authorization: `Bearer ${this.config.jwt}`,
            "Content-Type": "application/json",
          },
        }
      );

      return (
        response.data.message ===
        "Congratulations! You are communicating with the Pinata API!"
      );
    } catch (error) {
      console.error("Pinata connection test failed:", error);
      return false;
    }
  }

  /**
   * Upload video file to IPFS via Pinata
   */
  async uploadVideo(
    file: File,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<PinataResponse> {
    try {
      if (!this.config.jwt) {
        throw new Error(
          "Pinata JWT token not configured. Please set NEXT_PUBLIC_PINATA_JWT in your .env.local file"
        );
      }

      const formData = new FormData();
      formData.append("file", file);

      // Add metadata
      const pinataMetadata = {
        name: `video_${Date.now()}_${file.name}`,
        keyvalues: {
          type: "video",
          originalName: file.name,
          size: file.size.toString(),
          uploadDate: new Date().toISOString(),
        },
      };
      formData.append("pinataMetadata", JSON.stringify(pinataMetadata));

      // Upload options
      const pinataOptions = {
        cidVersion: 1,
      };
      formData.append("pinataOptions", JSON.stringify(pinataOptions));

      const response = await axios.post(
        "https://api.pinata.cloud/pinning/pinFileToIPFS",
        formData,
        {
          headers: {
            Authorization: `Bearer ${this.config.jwt}`,
            "Content-Type": "multipart/form-data",
          },
          onUploadProgress: (progressEvent) => {
            if (onProgress && progressEvent.total) {
              const progress: UploadProgress = {
                loaded: progressEvent.loaded,
                total: progressEvent.total,
                percentage: Math.round(
                  (progressEvent.loaded * 100) / progressEvent.total
                ),
              };
              onProgress(progress);
            }
          },
        }
      );

      return response.data;
    } catch (error: any) {
      console.error("Video upload failed:", error);
      if (error.response?.status === 401) {
        throw new Error(
          "Invalid Pinata JWT token. Please check your credentials."
        );
      } else if (error.response?.status === 429) {
        throw new Error("Rate limit exceeded. Please try again later.");
      } else {
        throw new Error(
          `Upload failed: ${error.response?.data?.error || error.message}`
        );
      }
    }
  }

  /**
   * Upload JSON metadata to IPFS via Pinata
   */
  async uploadMetadata(metadata: VideoMetadata): Promise<PinataResponse> {
    try {
      if (!this.config.jwt) {
        throw new Error("Pinata JWT token not configured");
      }

      const pinataMetadata = {
        name: `metadata_${metadata.name}_${Date.now()}`,
        keyvalues: {
          type: "metadata",
          nftName: metadata.name,
          category: metadata.properties.category,
          uploadDate: new Date().toISOString(),
        },
      };

      const body = {
        pinataContent: metadata,
        pinataMetadata,
        pinataOptions: {
          cidVersion: 1,
        },
      };

      const response = await axios.post(
        "https://api.pinata.cloud/pinning/pinJSONToIPFS",
        body,
        {
          headers: {
            Authorization: `Bearer ${this.config.jwt}`,
            "Content-Type": "application/json",
          },
        }
      );

      return response.data;
    } catch (error: any) {
      console.error("Metadata upload failed:", error);
      throw new Error(
        `Metadata upload failed: ${
          error.response?.data?.error || error.message
        }`
      );
    }
  }

  /**
   * Create complete NFT metadata
   */
  createVideoMetadata({
    name,
    description,
    videoHash,
    category,
    creator,
    price,
    quantity,
  }: {
    name: string;
    description: string;
    videoHash: string;
    category: string;
    creator: string;
    price: number;
    quantity: number;
  }): VideoMetadata {
    const videoUrl = `${this.config.gateway}/ipfs/${videoHash}`;

    return {
      name,
      description,
      image: videoUrl, // Using video as image for preview
      animation_url: videoUrl,
      attributes: [
        {
          trait_type: "Category",
          value: category,
        },
        {
          trait_type: "Price (SOL)",
          value: price,
        },
        {
          trait_type: "Quantity",
          value: quantity,
        },
        {
          trait_type: "Upload Date",
          value: new Date().toISOString().split("T")[0],
        },
      ],
      properties: {
        category,
        creator,
      },
    };
  }

  /**
   * Get IPFS URL for a hash
   */
  getIPFSUrl(hash: string): string {
    return `${this.config.gateway}/ipfs/${hash}`;
  }

  /**
   * Upload complete NFT (video + metadata)
   */
  async uploadCompleteNFT({
    file,
    name,
    description,
    category,
    creator,
    price,
    quantity,
    onProgress,
  }: {
    file: File;
    name: string;
    description: string;
    category: string;
    creator: string;
    price: number;
    quantity: number;
    onProgress?: (stage: string, progress: number) => void;
  }): Promise<{
    videoHash: string;
    metadataHash: string;
    videoUrl: string;
    metadataUrl: string;
  }> {
    try {
      // Stage 1: Upload video
      onProgress?.("Uploading video to IPFS...", 0);
      const videoResponse = await this.uploadVideo(file, (progress) => {
        onProgress?.("Uploading video to IPFS...", progress.percentage * 0.7); // 70% for video upload
      });

      // Stage 2: Create and upload metadata
      onProgress?.("Creating metadata...", 70);
      const metadata = this.createVideoMetadata({
        name,
        description,
        videoHash: videoResponse.IpfsHash,
        category,
        creator,
        price,
        quantity,
      });

      onProgress?.("Uploading metadata to IPFS...", 80);
      const metadataResponse = await this.uploadMetadata(metadata);

      onProgress?.("Upload complete!", 100);

      return {
        videoHash: videoResponse.IpfsHash,
        metadataHash: metadataResponse.IpfsHash,
        videoUrl: this.getIPFSUrl(videoResponse.IpfsHash),
        metadataUrl: this.getIPFSUrl(metadataResponse.IpfsHash),
      };
    } catch (error) {
      console.error("Complete NFT upload failed:", error);
      throw error;
    }
  }
}

export default PinataService;
