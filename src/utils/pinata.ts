// Utility functions for Pinata IPFS integration
export interface PinataConfig {
  apiKey: string;
  secretApiKey: string;
}

export interface VideoMetadata {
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
    creators: Array<{
      address: string;
      share: number;
    }>;
  };
}

export class PinataService {
  private config: PinataConfig;

  constructor(config: PinataConfig) {
    this.config = config;
  }

  async uploadFile(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);

    const metadata = JSON.stringify({
      name: file.name,
      keyvalues: {
        type: 'video',
        uploadedAt: new Date().toISOString(),
      },
    });
    formData.append('pinataMetadata', metadata);

    const options = JSON.stringify({
      cidVersion: 0,
    });
    formData.append('pinataOptions', options);

    try {
      const response = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
        method: 'POST',
        headers: {
          'pinata_api_key': this.config.apiKey,
          'pinata_secret_api_key': this.config.secretApiKey,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return `https://gateway.pinata.cloud/ipfs/${result.IpfsHash}`;
    } catch (error) {
      console.error('Error uploading file to Pinata:', error);
      throw error;
    }
  }

  async uploadMetadata(metadata: VideoMetadata): Promise<string> {
    try {
      const response = await fetch('https://api.pinata.cloud/pinning/pinJSONToIPFS', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'pinata_api_key': this.config.apiKey,
          'pinata_secret_api_key': this.config.secretApiKey,
        },
        body: JSON.stringify({
          pinataContent: metadata,
          pinataMetadata: {
            name: `${metadata.name}_metadata`,
            keyvalues: {
              type: 'metadata',
              uploadedAt: new Date().toISOString(),
            },
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return `https://gateway.pinata.cloud/ipfs/${result.IpfsHash}`;
    } catch (error) {
      console.error('Error uploading metadata to Pinata:', error);
      throw error;
    }
  }

  async createVideoNFTMetadata(
    name: string,
    description: string,
    videoUrl: string,
    thumbnailUrl?: string,
    creator?: string,
    royaltyPercentage?: number
  ): Promise<VideoMetadata> {
    return {
      name,
      description,
      image: thumbnailUrl || videoUrl, // Use thumbnail if available, otherwise video
      animation_url: videoUrl,
      attributes: [
        {
          trait_type: 'Type',
          value: 'Video NFT',
        },
        {
          trait_type: 'Creator',
          value: creator || 'Unknown',
        },
        {
          trait_type: 'Royalty',
          value: royaltyPercentage || 0,
        },
      ],
      properties: {
        category: 'video',
        creators: creator
          ? [
              {
                address: creator,
                share: 100 - (royaltyPercentage || 0),
              },
            ]
          : [],
      },
    };
  }
}

// Example usage functions
export const uploadVideoToIPFS = async (
  file: File,
  pinataConfig: PinataConfig
): Promise<string> => {
  const pinataService = new PinataService(pinataConfig);
  return await pinataService.uploadFile(file);
};

export const createAndUploadMetadata = async (
  videoData: {
    name: string;
    description: string;
    videoUrl: string;
    creator?: string;
    royaltyPercentage?: number;
  },
  pinataConfig: PinataConfig
): Promise<string> => {
  const pinataService = new PinataService(pinataConfig);
  
  const metadata = await pinataService.createVideoNFTMetadata(
    videoData.name,
    videoData.description,
    videoData.videoUrl,
    undefined, // thumbnail
    videoData.creator,
    videoData.royaltyPercentage
  );
  
  return await pinataService.uploadMetadata(metadata);
};

// Environment configuration
export const getPinataConfig = (): PinataConfig => {
  const apiKey = process.env.NEXT_PUBLIC_PINATA_API_KEY;
  const secretApiKey = process.env.NEXT_PUBLIC_PINATA_SECRET_API_KEY;
  
  if (!apiKey || !secretApiKey) {
    throw new Error('Pinata API keys not found in environment variables');
  }
  
  return { apiKey, secretApiKey };
};
