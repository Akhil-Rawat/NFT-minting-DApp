use anchor_lang::prelude::*;
use anchor_spl::{
    associated_token::AssociatedToken,
    token::{Mint, Token, TokenAccount, MintTo, mint_to},
};
use mpl_core::{
    instructions::{CreateV1CpiBuilder},
    types::{Attribute, Attributes, Creator, Plugin, PluginAuthority, PluginAuthorityPair, Royalties, RuleSet},
    ID as MPL_CORE_PROGRAM_ID,
};

declare_id!("HA8jSaA3jG3rQo87vo8sRVyVSG9PeSLZnnJP9aosfERd");

// YouthSpire Card Collection with Real IPFS Metadata
const YOUTHSPIRE_CARDS: [(u32, &str, u32, &str, &str); 10] = [
    (1, "Young Card", 250, "Ultra Rare", "https://gateway.pinata.cloud/ipfs/bafkreieopmgeh6vzfn63ydte6gyoff4nmbsfhxm7ozuf5tjndna7tcoy4y"),
    (2, "Opportunity Card", 300, "Rare", "https://gateway.pinata.cloud/ipfs/bafkreieamkup7bggzb6p6zttqb3c6kpg7e23bjbxodna33cgwdumoenv2i"),
    (3, "Unity Card", 500, "Common", "https://gateway.pinata.cloud/ipfs/bafkreibk4phqwjtkj3aftohm3qs6puxdbdkodwgsz3hcu4szgtolq55udy"),
    (4, "Transformation Card", 500, "Common", "https://gateway.pinata.cloud/ipfs/bafkreiayr5xi5fy5pl2lmlqg5pxczfwcts54ywzkpqwa7uvbqa32rtg3qi"),
    (5, "Hope Card", 500, "Common", "https://gateway.pinata.cloud/ipfs/bafkreicysrydc6yegpmyt4gfb7n6horrtzro4ihy2xfs44sczr2bleoufu"),
    (6, "Support Card", 500, "Common", "https://gateway.pinata.cloud/ipfs/bafkreigauervg2tmco7eol4hrgldfa2ffddgfnvft7qrdm24flwtcme33q"),
    (7, "Passion Card", 500, "Common", "https://gateway.pinata.cloud/ipfs/bafkreiahez2voicp2fbrr5q5qwz5jxgp4k26shcr2o7fvp7rbmrldtynba"),
    (8, "Innovation Card", 500, "Common", "https://gateway.pinata.cloud/ipfs/bafkreicg6nlluf4jpaaf6lbfxofykgtfgma44ldzot7s75jj7z32pcqr44"),
    (9, "Resilience Card", 300, "Rare", "https://gateway.pinata.cloud/ipfs/bafkreibuc75ypu56ecjhmn7byzbwbrhyejahvrzavahfxg6oq32tktivli"),
    (10, "Empowerment Card", 1150, "Epic", "https://gateway.pinata.cloud/ipfs/bafkreig3nvarmggwgw5ijtxmq7bqu7m37xlgey3mb3ewq543j7kblfdab4"),
];

// Fixed pricing in USD equivalent (SOL price will be calculated at runtime)
const WHITELISTED_PRICE_USD: f64 = 5.0;  // $5 USD per NFT for whitelisted users
const REGULAR_PRICE_USD: f64 = 10.0;     // $10 USD per NFT for regular users
const SOL_USD_PRICE: f64 = 200.0;        // Approximate SOL price in USD (update as needed)

#[program]
pub mod video_nft_platform {
    use super::*;

    /// Initialize the YouthSpire NFT platform with whitelist functionality
    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        let platform = &mut ctx.accounts.platform;
        platform.owner = ctx.accounts.owner.key();
        platform.total_minted = 0;
        platform.vault_balance = 0;
        platform.bump = ctx.bumps.platform;
        platform.sol_usd_price = (SOL_USD_PRICE * 1_000_000.0) as u64; // Store with 6 decimal precision
        
        msg!("YouthSpire NFT Platform initialized!");
        msg!("Platform PDA: {}", platform.key());
        msg!("Owner: {}", platform.owner);
        msg!("SOL/USD Price: ${}", SOL_USD_PRICE);
        Ok(())
    }

    /// Add user to whitelist (admin only)
    pub fn add_to_whitelist(ctx: Context<ManageWhitelist>, user: Pubkey) -> Result<()> {
        let platform = &ctx.accounts.platform;
        require!(ctx.accounts.owner.key() == platform.owner, YouthSpireError::UnauthorizedAccess);
        
        let whitelist_account = &mut ctx.accounts.whitelist_account;
        whitelist_account.user = user;
        whitelist_account.is_whitelisted = true;
        whitelist_account.added_at = Clock::get()?.unix_timestamp;
        whitelist_account.bump = ctx.bumps.whitelist_account;
        
        msg!("User {} added to whitelist", user);
        Ok(())
    }

    /// Remove user from whitelist (admin only)
    pub fn remove_from_whitelist(ctx: Context<ManageWhitelist>, _user: Pubkey) -> Result<()> {
        let platform = &ctx.accounts.platform;
        require!(ctx.accounts.owner.key() == platform.owner, YouthSpireError::UnauthorizedAccess);
        
        let whitelist_account = &mut ctx.accounts.whitelist_account;
        whitelist_account.is_whitelisted = false;
        
        msg!("User {} removed from whitelist", whitelist_account.user);
        Ok(())
    }

    /// Update SOL/USD price (admin only)
    pub fn update_sol_price(ctx: Context<UpdatePrice>, new_price_usd: f64) -> Result<()> {
        let platform = &mut ctx.accounts.platform;
        require!(ctx.accounts.owner.key() == platform.owner, YouthSpireError::UnauthorizedAccess);
        require!(new_price_usd > 0.0, YouthSpireError::InvalidPrice);
        
        platform.sol_usd_price = (new_price_usd * 1_000_000.0) as u64;
        
        msg!("SOL/USD price updated to: ${}", new_price_usd);
        Ok(())
    }

    /// Mint Metaplex Core NFT with YouthSpire business logic
    pub fn mint_core_nft(ctx: Context<MintCoreNft>, quantity: u8) -> Result<()> {
        require!(quantity >= 1 && quantity <= 10, YouthSpireError::InvalidAmount);
        
        let platform = &mut ctx.accounts.platform;
        let user_key = ctx.accounts.user.key();
        
        // Validate that the asset PDA is correct
        let expected_asset_seeds = &[
            b"core_asset",
            user_key.as_ref(),
            &platform.total_minted.to_le_bytes(),
        ];
        let (expected_asset_pda, _) = Pubkey::find_program_address(expected_asset_seeds, ctx.program_id);
        require!(ctx.accounts.asset.key() == expected_asset_pda, YouthSpireError::UnauthorizedAccess);
        
        // Check if user is whitelisted
        let is_whitelisted = if let Some(whitelist_account) = ctx.accounts.whitelist_account.as_ref() {
            whitelist_account.is_whitelisted
        } else {
            false
        };
        
        // Calculate price based on whitelist status (testing prices)
        let price_per_nft_usd = if is_whitelisted {
            0.1  // Testing: 0.1 SOL for whitelisted
        } else {
            10.0 // Regular: 10 SOL
        };
        
        // For testing, use direct SOL amounts instead of USD conversion
        let price_per_nft_sol = price_per_nft_usd;
        let total_cost_lamports = ((price_per_nft_sol * quantity as f64) * 1_000_000_000.0) as u64;
        
        // Transfer SOL from user to vault
        let transfer_instruction = anchor_lang::system_program::Transfer {
            from: ctx.accounts.user.to_account_info(),
            to: ctx.accounts.vault.to_account_info(),
        };
        let cpi_ctx = CpiContext::new(
            ctx.accounts.system_program.to_account_info(),
            transfer_instruction,
        );
        anchor_lang::system_program::transfer(cpi_ctx, total_cost_lamports)?;

        // Update platform state
        platform.vault_balance += total_cost_lamports;
        
        // Get platform info needed for CPI calls before entering loop
        let _platform_key = platform.key();
        let _platform_bump = platform.bump;
        let platform_owner = platform.owner;
        
        // Mint the specified quantity of Core NFTs
        for i in 0..quantity {
            // Generate random card for each NFT
            let card_index = generate_random_card_index(&user_key.to_bytes(), ctx.accounts.platform.total_minted + i as u64);
            let card = YOUTHSPIRE_CARDS[card_index];
            
            // Calculate the asset bump manually
            let asset_seeds = &[
                b"core_asset",
                user_key.as_ref(),
                &(ctx.accounts.platform.total_minted + i as u64).to_le_bytes(),
            ];
            let (_, asset_bump) = Pubkey::find_program_address(asset_seeds, ctx.program_id);
            
            // Create Metaplex Core NFT
            let asset_signer_seeds = &[
                b"core_asset",
                user_key.as_ref(),
                &(ctx.accounts.platform.total_minted + i as u64).to_le_bytes(),
                &[asset_bump],
            ];
            
            // Build royalties plugin
            let royalties = Royalties {
                basis_points: 500, // 5% royalties
                creators: vec![Creator {
                    address: platform_owner,
                    percentage: 100,
                }],
                rule_set: RuleSet::None,
            };
            
            // Build attributes plugin
            let attributes = Attributes {
                attribute_list: vec![
                    Attribute {
                        key: "Category".to_string(),
                        value: "Educational Video".to_string(),
                    },
                    Attribute {
                        key: "Collection".to_string(),
                        value: "YouthSpire".to_string(),
                    },
                    Attribute {
                        key: "Rarity".to_string(),
                        value: card.3.to_string(),
                    },
                    Attribute {
                        key: "Description".to_string(),
                        value: format!("YouthSpire {} - {}", card.1, card.3),
                    },
                ],
            };
            
            // Create the Core NFT using CPI
            CreateV1CpiBuilder::new(&ctx.accounts.mpl_core_program.to_account_info())
                .asset(&ctx.accounts.asset.to_account_info())
                .collection(None)
                .authority(Some(&ctx.accounts.platform.to_account_info()))
                .payer(&ctx.accounts.user.to_account_info())
                .owner(Some(&ctx.accounts.user.to_account_info()))
                .system_program(&ctx.accounts.system_program.to_account_info())
                .name(card.1.to_string())
                .uri(card.4.to_string())
                .plugins(vec![
                    PluginAuthorityPair {
                        plugin: Plugin::Royalties(royalties),
                        authority: Some(PluginAuthority::Owner),
                    },
                    PluginAuthorityPair {
                        plugin: Plugin::Attributes(attributes),
                        authority: Some(PluginAuthority::Owner),
                    },
                ])
                .invoke_signed(&[asset_signer_seeds])?;
            
            // Emit event for the NFT minted
            emit!(CoreNftMinted {
                user: user_key,
                asset: ctx.accounts.asset.key(),
                card_id: card.0,
                card_name: card.1.to_string(),
                rarity: card.3.to_string(),
                metadata_uri: card.4.to_string(),
                price_sol: price_per_nft_sol,
                is_whitelisted,
                nft_number: i + 1,
                total_quantity: quantity,
            });
        }

        // Update platform statistics after all CPI calls
        let platform = &mut ctx.accounts.platform;
        platform.total_minted += quantity as u64;

        msg!(
            "✅ Minted {} Metaplex Core NFT(s) for {} ({:.2} SOL each)", 
            quantity,
            if is_whitelisted { "WHITELISTED user" } else { "regular user" },
            price_per_nft_sol
        );
        Ok(())
    }

    /// Mint a single SPL NFT that's visible in wallets
    pub fn mint_single_spl_nft(ctx: Context<MintSingleSplNft>) -> Result<()> {
        let platform = &mut ctx.accounts.platform;
        let user_key = ctx.accounts.user.key();
        
        // Check if user is whitelisted
        let is_whitelisted = if let Some(whitelist_account) = ctx.accounts.whitelist_account.as_ref() {
            whitelist_account.is_whitelisted
        } else {
            false
        };
        
        // Calculate price based on whitelist status
        let price_per_nft_usd = if is_whitelisted {
            WHITELISTED_PRICE_USD
        } else {
            REGULAR_PRICE_USD
        };
        
        // Convert USD to SOL (with 6 decimal precision stored)
        let sol_price_usd = (platform.sol_usd_price as f64) / 1_000_000.0;
        let price_per_nft_sol = price_per_nft_usd / sol_price_usd;
        let total_cost_lamports = (price_per_nft_sol * 1_000_000_000.0) as u64;
        
        // Transfer SOL from user to vault
        let transfer_instruction = anchor_lang::system_program::Transfer {
            from: ctx.accounts.user.to_account_info(),
            to: ctx.accounts.vault.to_account_info(),
        };
        let cpi_ctx = CpiContext::new(
            ctx.accounts.system_program.to_account_info(),
            transfer_instruction,
        );
        anchor_lang::system_program::transfer(cpi_ctx, total_cost_lamports)?;

        // Update platform state
        platform.vault_balance += total_cost_lamports;
        platform.total_minted += 1;

        // Generate random card
        let card_index = generate_random_card_index(&user_key.to_bytes(), platform.total_minted);
        let card = YOUTHSPIRE_CARDS[card_index];
        
        // Mint 1 token to user's ATA (mint authority is the user)
        let cpi_accounts = MintTo {
            mint: ctx.accounts.nft_mint.to_account_info(),
            to: ctx.accounts.user_token_account.to_account_info(),
            authority: ctx.accounts.user.to_account_info(),
        };
        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts);
        mint_to(cpi_ctx, 1)?;
        
        // Emit event for the NFT minted
        emit!(SplNftMinted {
            user: user_key,
            mint: ctx.accounts.nft_mint.key(),
            card_id: card.0,
            card_name: card.1.to_string(),
            rarity: card.3.to_string(),
            metadata_uri: card.4.to_string(),
            price_usd: price_per_nft_usd,
            price_sol: price_per_nft_sol,
            is_whitelisted,
        });

        msg!(
            "✅ Minted SPL NFT {} for {} (${:.2} USD, {:.4} SOL)", 
            card.1,
            if is_whitelisted { "WHITELISTED user" } else { "regular user" },
            price_per_nft_usd,
            price_per_nft_sol
        );
        Ok(())
    }

    /// Mint NFT pack with fixed USD pricing (original version - keeps events only)
    pub fn mint_nft_pack(ctx: Context<MintNftPack>, amount: u8) -> Result<()> {
        require!(amount >= 1 && amount <= 30, YouthSpireError::InvalidAmount);
        
        let platform = &mut ctx.accounts.platform;
        let user_key = ctx.accounts.user.key();
        
        // Check if user is whitelisted
        let is_whitelisted = if let Some(whitelist_account) = ctx.accounts.whitelist_account.as_ref() {
            whitelist_account.is_whitelisted
        } else {
            false
        };
        
        // Calculate price based on whitelist status
        let price_per_nft_usd = if is_whitelisted {
            WHITELISTED_PRICE_USD
        } else {
            REGULAR_PRICE_USD
        };
        
        // Convert USD to SOL (with 6 decimal precision stored)
        let sol_price_usd = (platform.sol_usd_price as f64) / 1_000_000.0;
        let price_per_nft_sol = price_per_nft_usd / sol_price_usd;
        let total_cost_lamports = ((price_per_nft_sol * amount as f64) * 1_000_000_000.0) as u64;
        
        // Transfer SOL from user to vault
        let transfer_instruction = anchor_lang::system_program::Transfer {
            from: ctx.accounts.user.to_account_info(),
            to: ctx.accounts.vault.to_account_info(),
        };
        let cpi_ctx = CpiContext::new(
            ctx.accounts.system_program.to_account_info(),
            transfer_instruction,
        );
        anchor_lang::system_program::transfer(cpi_ctx, total_cost_lamports)?;

        // Update platform state
        platform.vault_balance += total_cost_lamports;
        platform.total_minted += amount as u64;

        // Generate random NFTs for the pack
        let mut pack_cards = Vec::new();
        for i in 0..amount {
            let card_index = generate_random_card_index(&user_key.to_bytes(), platform.total_minted + i as u64);
            let card = YOUTHSPIRE_CARDS[card_index];
            
            pack_cards.push(PackCard {
                card_id: card.0,
                name: card.1.to_string(),
                rarity: card.3.to_string(),
                metadata_uri: card.4.to_string(),
            });
            
            // Emit event for each NFT in the pack
            emit!(NftMinted {
                user: user_key,
                card_id: card.0,
                card_name: card.1.to_string(),
                rarity: card.3.to_string(),
                metadata_uri: card.4.to_string(),
                price_usd: price_per_nft_usd,
                price_sol: price_per_nft_sol,
                is_whitelisted,
                pack_position: i + 1,
                total_in_pack: amount,
            });
        }

        // Emit pack event
        emit!(NftPackMinted {
            user: user_key,
            amount,
            total_cost_usd: price_per_nft_usd * amount as f64,
            total_cost_sol: price_per_nft_sol * amount as f64,
            total_cost_lamports,
            is_whitelisted,
            timestamp: Clock::get()?.unix_timestamp,
            cards: pack_cards,
        });

        msg!(
            "✅ Minted {} NFTs for {} (${:.2} USD, {:.4} SOL each)", 
            amount, 
            if is_whitelisted { "WHITELISTED user" } else { "regular user" },
            price_per_nft_usd,
            price_per_nft_sol
        );
        Ok(())
    }

    /// Withdraw funds from vault (admin only)
    pub fn withdraw_funds(ctx: Context<WithdrawFunds>, amount: u64) -> Result<()> {
        let platform = &mut ctx.accounts.platform;
        require!(ctx.accounts.owner.key() == platform.owner, YouthSpireError::UnauthorizedAccess);
        require!(platform.vault_balance >= amount, YouthSpireError::InsufficientFunds);
        
        **ctx.accounts.vault.to_account_info().try_borrow_mut_lamports()? -= amount;
        **ctx.accounts.owner.to_account_info().try_borrow_mut_lamports()? += amount;
        
        platform.vault_balance -= amount;
        
        msg!("Withdrew {} lamports from vault", amount);
        Ok(())
    }
}

// Generate pseudo-random card index with weighted probabilities
fn generate_random_card_index(user_key: &[u8], nonce: u64) -> usize {
    let mut hash: u64 = nonce;
    for (i, &byte) in user_key.iter().enumerate() {
        hash = hash.wrapping_add((byte as u64).wrapping_mul(i as u64 + 1));
    }
    
    let roll = hash % 1000;
    match roll {
        0..=19 => 0,      // Young Card (2% - Ultra Rare)
        20..=69 => 1,     // Opportunity Card (5% - Rare)  
        70..=119 => 8,    // Resilience Card (5% - Rare)
        120..=149 => 9,   // Empowerment Card (3% - Epic)
        _ => {            // Common cards (85%)
            let common_indices = [2, 3, 4, 5, 6, 7];
            let common_roll = (hash % 6) as usize;
            common_indices[common_roll]
        }
    }
}

// PDA Seeds
const PLATFORM_SEED: &str = "platform";
const VAULT_SEED: &str = "vault";
const WHITELIST_SEED: &str = "whitelist";

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(
        init,
        payer = owner,
        space = 8 + Platform::INIT_SPACE,
        seeds = [PLATFORM_SEED.as_bytes()],
        bump
    )]
    pub platform: Account<'info, Platform>,
    
    #[account(mut)]
    pub owner: Signer<'info>,
    
    #[account(
        mut,
        seeds = [VAULT_SEED.as_bytes()],
        bump
    )]
    /// CHECK: This is safe because it's a PDA for collecting SOL
    pub vault: AccountInfo<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(user: Pubkey)]
pub struct ManageWhitelist<'info> {
    #[account(
        mut,
        seeds = [PLATFORM_SEED.as_bytes()],
        bump = platform.bump
    )]
    pub platform: Account<'info, Platform>,
    
    #[account(mut)]
    pub owner: Signer<'info>,
    
    #[account(
        init_if_needed,
        payer = owner,
        space = 8 + WhitelistAccount::INIT_SPACE,
        seeds = [WHITELIST_SEED.as_bytes(), user.as_ref()],
        bump
    )]
    pub whitelist_account: Account<'info, WhitelistAccount>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct UpdatePrice<'info> {
    #[account(
        mut,
        seeds = [PLATFORM_SEED.as_bytes()],
        bump = platform.bump
    )]
    pub platform: Account<'info, Platform>,
    
    #[account(mut)]
    pub owner: Signer<'info>,
}

#[derive(Accounts)]
pub struct MintSingleSplNft<'info> {
    #[account(
        mut,
        seeds = [PLATFORM_SEED.as_bytes()],
        bump = platform.bump
    )]
    pub platform: Account<'info, Platform>,
    
    #[account(mut)]
    pub user: Signer<'info>,
    
    #[account(
        seeds = [WHITELIST_SEED.as_bytes(), user.key().as_ref()],
        bump
    )]
    pub whitelist_account: Option<Account<'info, WhitelistAccount>>,
    
    #[account(
        mut,
        seeds = [VAULT_SEED.as_bytes()],
        bump
    )]
    /// CHECK: This is safe because it's a PDA for collecting SOL
    pub vault: AccountInfo<'info>,
    
    #[account(
        init,
        payer = user,
        mint::decimals = 0,
        mint::authority = user,
        seeds = [b"nft_mint", user.key().as_ref(), &platform.total_minted.to_le_bytes()],
        bump
    )]
    pub nft_mint: Account<'info, Mint>,
    
    #[account(
        init_if_needed,
        payer = user,
        associated_token::mint = nft_mint,
        associated_token::authority = user
    )]
    pub user_token_account: Account<'info, TokenAccount>,
    
    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct MintNftPack<'info> {
    #[account(
        mut,
        seeds = [PLATFORM_SEED.as_bytes()],
        bump = platform.bump
    )]
    pub platform: Account<'info, Platform>,
    
    #[account(mut)]
    pub user: Signer<'info>,
    
    #[account(
        seeds = [WHITELIST_SEED.as_bytes(), user.key().as_ref()],
        bump
    )]
    pub whitelist_account: Option<Account<'info, WhitelistAccount>>,
    
    #[account(
        mut,
        seeds = [VAULT_SEED.as_bytes()],
        bump
    )]
    /// CHECK: This is safe because it's a PDA for collecting SOL
    pub vault: AccountInfo<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct WithdrawFunds<'info> {
    #[account(
        mut,
        seeds = [PLATFORM_SEED.as_bytes()],
        bump = platform.bump
    )]
    pub platform: Account<'info, Platform>,
    
    #[account(mut)]
    pub owner: Signer<'info>,
    
    #[account(
        mut,
        seeds = [VAULT_SEED.as_bytes()],
        bump
    )]
    /// CHECK: This is safe because it's a PDA for collecting SOL
    pub vault: AccountInfo<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct MintCoreNft<'info> {
    #[account(
        mut,
        seeds = [PLATFORM_SEED.as_bytes()],
        bump = platform.bump
    )]
    pub platform: Account<'info, Platform>,
    
    #[account(mut)]
    pub user: Signer<'info>,
    
    #[account(
        seeds = [WHITELIST_SEED.as_bytes(), user.key().as_ref()],
        bump
    )]
    pub whitelist_account: Option<Account<'info, WhitelistAccount>>,
    
    #[account(
        mut,
        seeds = [VAULT_SEED.as_bytes()],
        bump
    )]
    /// CHECK: This is safe because it's a PDA for collecting SOL
    pub vault: AccountInfo<'info>,
    
    /// CHECK: The Metaplex Core asset PDA
    #[account(mut)]
    pub asset: AccountInfo<'info>,
    
    /// CHECK: This is the Metaplex Core program
    #[account(address = MPL_CORE_PROGRAM_ID)]
    pub mpl_core_program: AccountInfo<'info>,
    
    pub system_program: Program<'info, System>,
}

#[account]
#[derive(InitSpace)]
pub struct Platform {
    pub owner: Pubkey,
    pub total_minted: u64,
    pub vault_balance: u64,
    pub sol_usd_price: u64,  // Stored with 6 decimal precision (e.g., 200.000000 = 200000000)
    pub bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct WhitelistAccount {
    pub user: Pubkey,
    pub is_whitelisted: bool,
    pub added_at: i64,
    pub bump: u8,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone)]
pub struct PackCard {
    pub card_id: u32,
    pub name: String,
    pub rarity: String,
    pub metadata_uri: String,
}

#[event]
pub struct SplNftMinted {
    pub user: Pubkey,
    pub mint: Pubkey,
    pub card_id: u32,
    pub card_name: String,
    pub rarity: String,
    pub metadata_uri: String,
    pub price_usd: f64,
    pub price_sol: f64,
    pub is_whitelisted: bool,
}

#[event]
pub struct NftMinted {
    pub user: Pubkey,
    pub card_id: u32,
    pub card_name: String,
    pub rarity: String,
    pub metadata_uri: String,
    pub price_usd: f64,
    pub price_sol: f64,
    pub is_whitelisted: bool,
    pub pack_position: u8,
    pub total_in_pack: u8,
}

#[event]
pub struct NftPackMinted {
    pub user: Pubkey,
    pub amount: u8,
    pub total_cost_usd: f64,
    pub total_cost_sol: f64,
    pub total_cost_lamports: u64,
    pub is_whitelisted: bool,
    pub timestamp: i64,
    pub cards: Vec<PackCard>,
}

#[event]
pub struct CoreNftMinted {
    pub user: Pubkey,
    pub asset: Pubkey,
    pub card_id: u32,
    pub card_name: String,
    pub rarity: String,
    pub metadata_uri: String,
    pub price_sol: f64,
    pub is_whitelisted: bool,
    pub nft_number: u8,
    pub total_quantity: u8,
}

#[error_code]
pub enum YouthSpireError {
    #[msg("Invalid amount: must be between 1 and 30")]
    InvalidAmount,
    #[msg("Unauthorized access")]
    UnauthorizedAccess,
    #[msg("Insufficient funds")]
    InsufficientFunds,
    #[msg("Invalid price: must be greater than 0")]
    InvalidPrice,
}
