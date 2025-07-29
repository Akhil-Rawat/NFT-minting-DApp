use anchor_lang::prelude::*;
use anchor_spl::{
    associated_token::AssociatedToken,
    metadata::{
        create_master_edition_v3, create_metadata_accounts_v3, CreateMasterEditionV3,
        CreateMetadataAccountsV3, Metadata as MetaplexMetadata,
    },
    token::{mint_to, Mint, MintTo, Token, TokenAccount},
};
use mpl_token_metadata::types::{DataV2, Creator, Collection, Uses, UseMethod};
use std::collections::BTreeMap;

declare_id!("11111111111111111111111111111112");

const MAX_VIDEOS_PER_TRANSACTION: u8 = 50;
const WHITELIST_PRICE_SOL: u64 = 5_000_000;
const REGULAR_PRICE_SOL: u64 = 10_000_000;
const TOP_USERS_COUNT: usize = 100;

#[program]
pub mod video_nft_platform {
    use super::*;

    pub fn initialize_platform(ctx: Context<InitializePlatform>) -> Result<()> {
        let platform = &mut ctx.accounts.platform;
        platform.owner = ctx.accounts.owner.key();
        platform.total_videos = 0;
        platform.vault_balance = 0;
        platform.bump = ctx.bumps.platform;
        
        msg!("Platform initialized with owner: {}", platform.owner);
        Ok(())
    }

    pub fn add_to_whitelist(ctx: Context<ManageWhitelist>, user: Pubkey) -> Result<()> {
        let whitelist = &mut ctx.accounts.whitelist;
        
        require!(
            ctx.accounts.owner.key() == ctx.accounts.platform.owner,
            ErrorCode::UnauthorizedAccess
        );

        whitelist.users.insert(user, true);
        
        msg!("Added {} to whitelist", user);
        Ok(())
    }

    pub fn remove_from_whitelist(ctx: Context<ManageWhitelist>, user: Pubkey) -> Result<()> {
        let whitelist = &mut ctx.accounts.whitelist;
        
        require!(
            ctx.accounts.owner.key() == ctx.accounts.platform.owner,
            ErrorCode::UnauthorizedAccess
        );

        whitelist.users.remove(&user);
        
        msg!("Removed {} from whitelist", user);
        Ok(())
    }

    pub fn create_video(
        ctx: Context<CreateVideo>,
        video_id: u32,
        max_supply: u32,
        ipfs_hash: String,
        name: String,
        symbol: String,
        uri: String,
        royalty_percentage: u16,
        whitelist_price: Option<u64>,
        regular_price: Option<u64>,
    ) -> Result<()> {
        require!(royalty_percentage <= 1000, ErrorCode::InvalidRoyalty);
        require!(ipfs_hash.len() <= 64, ErrorCode::IpfsHashTooLong);
        require!(name.len() <= 32, ErrorCode::NameTooLong);
        require!(symbol.len() <= 10, ErrorCode::SymbolTooLong);

        let video = &mut ctx.accounts.video;
        video.video_id = video_id;
        video.max_supply = max_supply;
        video.current_supply = 0;
        video.ipfs_hash = ipfs_hash.clone();
        video.name = name.clone();
        video.symbol = symbol.clone();
        video.uri = uri.clone();
        video.creator = ctx.accounts.creator.key();
        video.royalty_percentage = royalty_percentage;
        video.total_revenue = 0;
        video.whitelist_price = whitelist_price.unwrap_or(WHITELIST_PRICE_SOL);
        video.regular_price = regular_price.unwrap_or(REGULAR_PRICE_SOL);
        video.bump = ctx.bumps.video;

        let platform = &mut ctx.accounts.platform;
        platform.total_videos += 1;

        emit!(VideoCreated {
            video_id,
            creator: ctx.accounts.creator.key(),
            max_supply,
            ipfs_hash: ipfs_hash.clone(),
            name: name.clone(),
            royalty_percentage,
        });

        msg!("Video created: ID {}, Name: {}, IPFS: {}", video_id, name, ipfs_hash);
        Ok(())
    }

    pub fn mint_video_batch(
        ctx: Context<MintVideoBatch>,
        video_ids: Vec<u32>,
        quantities: Vec<u32>,
    ) -> Result<()> {
        require!(
            video_ids.len() <= MAX_VIDEOS_PER_TRANSACTION as usize,
            ErrorCode::TooManyVideosInBatch
        );
        require!(
            video_ids.len() == quantities.len(),
            ErrorCode::MismatchedArrayLengths
        );

        let minter = ctx.accounts.minter.key();
        let is_whitelisted = ctx.accounts.whitelist.users.contains_key(&minter);

        let mut total_cost = 0u64;
        let mut total_minted = 0u32;
        let mut highest_price = 0u64;

        // Process each video mint
        for (i, &video_id) in video_ids.iter().enumerate() {
            let quantity = quantities[i];
            require!(quantity > 0, ErrorCode::InvalidQuantity);
            
            // For simplicity, use global pricing (in production, load individual video accounts)
            let price_per_copy = if is_whitelisted {
                WHITELIST_PRICE_SOL
            } else {
                REGULAR_PRICE_SOL
            };
            
            if price_per_copy > highest_price {
                highest_price = price_per_copy;
            }
            
            let video_cost = price_per_copy.checked_mul(quantity as u64).unwrap();
            total_cost = total_cost.checked_add(video_cost).unwrap();
            total_minted = total_minted.checked_add(quantity).unwrap();
            
            emit!(VideoMinted {
                video_id,
                minter: minter,
                price: video_cost,
                quantity,
            });
        }

        // Transfer SOL to vault
        let transfer_instruction = anchor_lang::system_program::Transfer {
            from: ctx.accounts.minter.to_account_info(),
            to: ctx.accounts.vault.to_account_info(),
        };
        let cpi_context = CpiContext::new(
            ctx.accounts.system_program.to_account_info(),
            transfer_instruction,
        );
        anchor_lang::system_program::transfer(cpi_context, total_cost)?;

        // Update platform vault balance
        let platform = &mut ctx.accounts.platform;
        platform.vault_balance = platform.vault_balance.checked_add(total_cost).unwrap();

        // Update top users (track users by highest mint price)
        let top_users = &mut ctx.accounts.top_users;
        self::update_top_users(top_users, minter, highest_price, total_minted)?;

        msg!("Batch minted {} videos for {} lamports", total_minted, total_cost);
        Ok(())
    }

    pub fn withdraw_funds(ctx: Context<WithdrawFunds>, amount: u64) -> Result<()> {
        require!(
            ctx.accounts.owner.key() == ctx.accounts.platform.owner,
            ErrorCode::UnauthorizedAccess
        );
        require!(
            amount <= ctx.accounts.platform.vault_balance,
            ErrorCode::InsufficientFunds
        );

        // Transfer from vault to owner
        **ctx.accounts.vault.to_account_info().try_borrow_mut_lamports()? -= amount;
        **ctx.accounts.owner.to_account_info().try_borrow_mut_lamports()? += amount;

        let platform = &mut ctx.accounts.platform;
        platform.vault_balance = platform.vault_balance.checked_sub(amount).unwrap();

        msg!("Withdrawn {} lamports to owner", amount);
        Ok(())
    }

    pub fn mint_nft_with_metadata(
        ctx: Context<MintNftWithMetadata>,
        video_id: u32,
        name: String,
        symbol: String,
        uri: String,
    ) -> Result<()> {
        let video = &ctx.accounts.video;
        require!(
            video.current_supply < video.max_supply,
            ErrorCode::MaxSupplyReached
        );

        // Mint token
        let cpi_accounts = MintTo {
            mint: ctx.accounts.mint.to_account_info(),
            to: ctx.accounts.token_account.to_account_info(),
            authority: ctx.accounts.mint_authority.to_account_info(),
        };
        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts);
        mint_to(cpi_ctx, 1)?;

        // Create metadata
        let creators = vec![Creator {
            address: video.creator,
            verified: true,
            share: 100 - video.royalty_percentage as u8,
        }];

        let metadata = DataV2 {
            name: name.clone(),
            symbol: symbol.clone(),
            uri: uri.clone(),
            seller_fee_basis_points: video.royalty_percentage,
            creators: Some(creators),
            collection: None,
            uses: None,
        };

        let cpi_accounts = CreateMetadataAccountsV3 {
            metadata: ctx.accounts.metadata.to_account_info(),
            mint: ctx.accounts.mint.to_account_info(),
            mint_authority: ctx.accounts.mint_authority.to_account_info(),
            update_authority: ctx.accounts.update_authority.to_account_info(),
            payer: ctx.accounts.payer.to_account_info(),
            system_program: ctx.accounts.system_program.to_account_info(),
            rent: ctx.accounts.rent.to_account_info(),
        };
        let cpi_program = ctx.accounts.token_metadata_program.to_account_info();
        let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts);
        create_metadata_accounts_v3(cpi_ctx, metadata, true, true, None)?;

        // Update video supply
        let video = &mut ctx.accounts.video;
        video.current_supply += 1;

        msg!("NFT minted for video ID: {}", video_id);
        Ok(())
    }
}

// Helper function to update top users by highest mint price
fn update_top_users(
    top_users: &mut Account<TopUsers>,
    user: Pubkey,
    mint_price: u64,
    quantity_minted: u32,
) -> Result<()> {
    // Check if user already exists in top users
    if let Some(existing_user) = top_users.users.iter_mut().find(|u| u.user == user) {
        // Update if this is a higher mint price
        if mint_price > existing_user.highest_mint_price {
            existing_user.highest_mint_price = mint_price;
        }
        existing_user.total_minted = existing_user.total_minted.saturating_add(quantity_minted);
    } else {
        // Add new user if there's space or if their price qualifies
        if top_users.users.len() < TOP_USERS_COUNT {
            top_users.users.push(TopUser {
                user,
                highest_mint_price: mint_price,
                total_minted: quantity_minted,
            });
        } else {
            // Find the user with lowest mint price and replace if current user qualifies
            if let Some(min_user_idx) = top_users.users.iter()
                .enumerate()
                .min_by_key(|(_, u)| u.highest_mint_price)
                .map(|(idx, _)| idx)
            {
                if mint_price > top_users.users[min_user_idx].highest_mint_price {
                    top_users.users[min_user_idx] = TopUser {
                        user,
                        highest_mint_price: mint_price,
                        total_minted: quantity_minted,
                    };
                }
            }
        }
    }
    
    // Sort users by highest mint price (descending)
    top_users.users.sort_by(|a, b| b.highest_mint_price.cmp(&a.highest_mint_price));
    Ok(())
}

#[derive(Accounts)]
pub struct InitializePlatform<'info> {
    #[account(
        init,
        payer = owner,
        space = 8 + Platform::LEN,
        seeds = [b"platform"],
        bump
    )]
    pub platform: Account<'info, Platform>,
    
    #[account(mut)]
    pub owner: Signer<'info>,
    
    /// CHECK: This is the vault account that will hold SOL
    #[account(
        mut,
        seeds = [b"vault"],
        bump
    )]
    pub vault: AccountInfo<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct ManageWhitelist<'info> {
    #[account(
        init_if_needed,
        payer = owner,
        space = 8 + Whitelist::LEN,
        seeds = [b"whitelist"],
        bump
    )]
    pub whitelist: Account<'info, Whitelist>,
    
    #[account()]
    pub platform: Account<'info, Platform>,
    
    #[account(mut)]
    pub owner: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(video_id: u32)]
pub struct CreateVideo<'info> {
    #[account(
        init,
        payer = creator,
        space = 8 + Video::LEN,
        seeds = [b"video", video_id.to_le_bytes().as_ref()],
        bump
    )]
    pub video: Account<'info, Video>,
    
    #[account(mut)]
    pub platform: Account<'info, Platform>,
    
    #[account(mut)]
    pub creator: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct MintVideoBatch<'info> {
    #[account(mut)]
    pub platform: Account<'info, Platform>,
    
    #[account()]
    pub whitelist: Account<'info, Whitelist>,
    
    #[account(
        init_if_needed,
        payer = minter,
        space = 8 + TopUsers::LEN,
        seeds = [b"top_users"],
        bump
    )]
    pub top_users: Account<'info, TopUsers>,
    
    #[account(mut)]
    pub minter: Signer<'info>,
    
    /// CHECK: This is the vault account
    #[account(
        mut,
        seeds = [b"vault"],
        bump
    )]
    pub vault: AccountInfo<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct WithdrawFunds<'info> {
    #[account(mut)]
    pub platform: Account<'info, Platform>,
    
    #[account(mut)]
    pub owner: Signer<'info>,
    
    /// CHECK: This is the vault account
    #[account(
        mut,
        seeds = [b"vault"],
        bump
    )]
    pub vault: AccountInfo<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct MintNftWithMetadata<'info> {
    #[account(mut)]
    pub video: Account<'info, Video>,
    
    #[account(
        init,
        payer = payer,
        mint::decimals = 0,
        mint::authority = mint_authority,
    )]
    pub mint: Account<'info, Mint>,
    
    #[account(
        init,
        payer = payer,
        associated_token::mint = mint,
        associated_token::authority = recipient,
    )]
    pub token_account: Account<'info, TokenAccount>,
    
    /// CHECK: This is not dangerous because we don't read or write from this account
    #[account(mut)]
    pub metadata: AccountInfo<'info>,
    
    #[account(mut)]
    pub payer: Signer<'info>,
    
    /// CHECK: This is not dangerous because we don't read or write from this account
    pub recipient: AccountInfo<'info>,
    
    /// CHECK: This is not dangerous because we don't read or write from this account
    pub mint_authority: Signer<'info>,
    
    /// CHECK: This is not dangerous because we don't read or write from this account
    pub update_authority: Signer<'info>,
    
    pub rent: Sysvar<'info, Rent>,
    pub system_program: Program<'info, System>,
    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub token_metadata_program: Program<'info, MetaplexMetadata>,
}

#[account]
pub struct Platform {
    pub owner: Pubkey,
    pub total_videos: u32,
    pub vault_balance: u64,
    pub bump: u8,
}

impl Platform {
    pub const LEN: usize = 32 + 4 + 8 + 1; // pubkey + u32 + u64 + u8
}

#[account]
pub struct Whitelist {
    pub users: BTreeMap<Pubkey, bool>,
}

impl Whitelist {
    pub const LEN: usize = 4 + (32 + 1) * 1000; // Assuming max 1000 whitelisted users
}

#[account]
pub struct Video {
    pub video_id: u32,
    pub max_supply: u32,
    pub current_supply: u32,
    pub ipfs_hash: String,
    pub name: String,
    pub symbol: String,
    pub uri: String,
    pub creator: Pubkey,
    pub royalty_percentage: u16,
    pub total_revenue: u64,
    pub whitelist_price: u64,
    pub regular_price: u64,
    pub bump: u8,
}

impl Video {
    pub const LEN: usize = 4 + 4 + 4 + (4 + 64) + (4 + 32) + (4 + 10) + (4 + 200) + 32 + 2 + 8 + 8 + 8 + 1;
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone)]
pub struct TopUser {
    pub user: Pubkey,
    pub highest_mint_price: u64,
    pub total_minted: u32,
}

#[account]
pub struct TopUsers {
    pub users: Vec<TopUser>,
}

impl TopUsers {
    pub const LEN: usize = 4 + (32 + 8 + 4) * TOP_USERS_COUNT;
}

#[event]
pub struct VideoCreated {
    pub video_id: u32,
    pub creator: Pubkey,
    pub max_supply: u32,
    pub ipfs_hash: String,
    pub name: String,
    pub royalty_percentage: u16,
}

#[event]
pub struct VideoMinted {
    pub video_id: u32,
    pub minter: Pubkey,
    pub price: u64,
    pub quantity: u32,
}

#[error_code]
pub enum ErrorCode {
    #[msg("Unauthorized access")]
    UnauthorizedAccess,
    #[msg("Too many videos in batch (max 50)")]
    TooManyVideosInBatch,
    #[msg("Mismatched array lengths")]
    MismatchedArrayLengths,
    #[msg("Invalid quantity")]
    InvalidQuantity,
    #[msg("Insufficient funds")]
    InsufficientFunds,
    #[msg("Max supply reached")]
    MaxSupplyReached,
    #[msg("Invalid royalty percentage")]
    InvalidRoyalty,
    #[msg("IPFS hash too long")]
    IpfsHashTooLong,
    #[msg("Name too long")]
    NameTooLong,
    #[msg("Symbol too long")]
    SymbolTooLong,
}
