import { PublicKey } from '@solana/web3.js';

export type VideoNftPlatform = {
  "version": "0.1.0",
  "name": "video_nft_platform",
  "instructions": [
    {
      "name": "initializePlatform",
      "accounts": [
        {
          "name": "platform",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "vault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "owner",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "priceSol",
          "type": "f64"
        }
      ]
    },
    {
      "name": "mintCoreNft",
      "accounts": [
        {
          "name": "platform",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "vault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "whitelistAccount",
          "isMut": false,
          "isSigner": false,
          "isOptional": true
        },
        {
          "name": "asset",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "user",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "mplCoreProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "quantity",
          "type": "u8"
        }
      ]
    }
  ],
  "accounts": [
    {
      "name": "platform",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "owner",
            "type": "publicKey"
          },
          {
            "name": "priceSol",
            "type": "f64"
          },
          {
            "name": "totalMinted",
            "type": "u64"
          },
          {
            "name": "vaultBalance",
            "type": "u64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "whitelist",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "isWhitelisted",
            "type": "bool"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    }
  ],
  "events": [
    {
      "name": "CoreNftMinted",
      "fields": [
        {
          "name": "user",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "asset",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "cardId",
          "type": "u32",
          "index": false
        },
        {
          "name": "cardName",
          "type": "string",
          "index": false
        },
        {
          "name": "rarity",
          "type": "string",
          "index": false
        },
        {
          "name": "metadataUri",
          "type": "string",
          "index": false
        },
        {
          "name": "priceSol",
          "type": "f64",
          "index": false
        },
        {
          "name": "isWhitelisted",
          "type": "bool",
          "index": false
        },
        {
          "name": "nftNumber",
          "type": "u8",
          "index": false
        },
        {
          "name": "totalQuantity",
          "type": "u8",
          "index": false
        }
      ]
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "InvalidAmount",
      "msg": "Invalid amount. Must be between 1 and 10."
    },
    {
      "code": 6001,
      "name": "InsufficientFunds",
      "msg": "Insufficient funds to complete the transaction."
    },
    {
      "code": 6002,
      "name": "Unauthorized",
      "msg": "Unauthorized access."
    }
  ]
};

export const IDL: VideoNftPlatform = {
  "version": "0.1.0",
  "name": "video_nft_platform",
  "instructions": [
    {
      "name": "initializePlatform",
      "accounts": [
        {
          "name": "platform",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "vault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "owner",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "priceSol",
          "type": "f64"
        }
      ]
    },
    {
      "name": "mintCoreNft",
      "accounts": [
        {
          "name": "platform",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "vault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "whitelistAccount",
          "isMut": false,
          "isSigner": false,
          "isOptional": true
        },
        {
          "name": "asset",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "user",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "mplCoreProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "quantity",
          "type": "u8"
        }
      ]
    }
  ],
  "accounts": [
    {
      "name": "platform",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "owner",
            "type": "publicKey"
          },
          {
            "name": "priceSol",
            "type": "f64"
          },
          {
            "name": "totalMinted",
            "type": "u64"
          },
          {
            "name": "vaultBalance",
            "type": "u64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "whitelist",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "isWhitelisted",
            "type": "bool"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    }
  ],
  "events": [
    {
      "name": "CoreNftMinted",
      "fields": [
        {
          "name": "user",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "asset",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "cardId",
          "type": "u32",
          "index": false
        },
        {
          "name": "cardName",
          "type": "string",
          "index": false
        },
        {
          "name": "rarity",
          "type": "string",
          "index": false
        },
        {
          "name": "metadataUri",
          "type": "string",
          "index": false
        },
        {
          "name": "priceSol",
          "type": "f64",
          "index": false
        },
        {
          "name": "isWhitelisted",
          "type": "bool",
          "index": false
        },
        {
          "name": "nftNumber",
          "type": "u8",
          "index": false
        },
        {
          "name": "totalQuantity",
          "type": "u8",
          "index": false
        }
      ]
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "InvalidAmount",
      "msg": "Invalid amount. Must be between 1 and 10."
    },
    {
      "code": 6001,
      "name": "InsufficientFunds",
      "msg": "Insufficient funds to complete the transaction."
    },
    {
      "code": 6002,
      "name": "Unauthorized",
      "msg": "Unauthorized access."
    }
  ]
};

// Account types
export interface Platform {
  owner: PublicKey;
  priceSol: number;
  totalMinted: number;
  vaultBalance: number;
  bump: number;
}

export interface Whitelist {
  isWhitelisted: boolean;
  bump: number;
}
