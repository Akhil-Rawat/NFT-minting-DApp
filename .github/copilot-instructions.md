<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# Solana Video NFT Platform - Copilot Instructions

This is a Solana-based NFT platform that replaces Ethereum ERC1155 functionality. The project implements a comprehensive video NFT minting system with the following key features:

## Project Context

- **Rust Solana Program**: Built with Anchor framework for secure, efficient on-chain operations
- **Frontend**: Next.js with TypeScript, Tailwind CSS, and Solana wallet integration
- **IPFS Storage**: Pinata integration for decentralized video and metadata storage
- **Target**: Production deployment for company migration from Ethereum to Solana

## Key Requirements from Company Specification

1. **Batch Minting**: Up to 30 video types per transaction
2. **Tiered Pricing**: $5 SOL for whitelisted users, $10 SOL for regular users
3. **Whitelist Management**: Admin-only controls for adding/removing users
4. **Royalty System**: Built-in creator royalties (max 10%)
5. **Top 10 Tracking**: On-chain leaderboard of videos by revenue
6. **Security**: Program-owned vault, PDA-based accounts, comprehensive validation

## Code Style Guidelines

- **Rust**: Follow Anchor patterns, use proper error handling, implement security checks
- **TypeScript**: Use strict typing, prefer functional components, implement proper error boundaries
- **Security**: Always validate inputs, use PDAs for deterministic accounts, implement owner-only functions

## Architecture Patterns

- **Program Structure**: Use Anchor's account validation, implement proper instruction handlers
- **Frontend**: Context providers for wallet/program state, utility services for blockchain interaction
- **Data Flow**: IPFS upload → metadata creation → on-chain program calls → UI updates

## Common Tasks

- When implementing program instructions, always include proper account validation and error handling
- For frontend components, ensure wallet connection state is properly handled
- When working with IPFS, implement proper error handling and progress feedback
- Always consider gas optimization for batch operations

## Security Considerations

- Validate all numeric inputs for overflow/underflow
- Use Program Derived Addresses (PDAs) for all program-owned accounts
- Implement proper access controls for admin functions
- Ensure supply limits are enforced on-chain
