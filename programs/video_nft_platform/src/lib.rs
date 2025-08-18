use anch// YouthSpire Card Collection with Real IPFS Metadata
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
];ude::*;
use anchor_spl::{
    associated_token::AssociatedToken,
    token::{mint_to, Mint, MintTo, Token, TokenAccount},
};

declare_id!("AXdP13bz3bex58ApMbUhwBtXgNE4fL3kLRdHynie1V7N");

// YouthSpire Card Collection
const YOUTHSPIRE_CARDS: [(u32, &str, u32, &str, &str); 10] = [
    (1, "Young Card", 250, "Ultra Rare", "ipfs://QmYoungCardMetadata1/1.json"),
    (2, "Opportunity Card", 300, "Rare", "ipfs://QmOpportunityCardMetadata2/2.json"),
    (3, "Unity Card", 500, "Common", "ipfs://QmUnityCardMetadata3/3.json"),
    (4, "Transformation Card", 500, "Common", "ipfs://QmTransformationCardMetadata4/4.json"),
    (5, "Hope Card", 500, "Common", "ipfs://QmHopeCardMetadata5/5.json"),
    (6, "Support Card", 500, "Common", "ipfs://QmSupportCardMetadata6/6.json"),
    (7, "Passion Card", 500, "Common", "ipfs://QmPassionCardMetadata7/7.json"),
    (8, "Innovation Card", 500, "Common", "ipfs://QmInnovationCardMetadata8/8.json"),
    (9, "Resilience Card", 300, "Rare", "ipfs://QmResilienceCardMetadata9/9.json"),
    (10, "Empowerment Card", 1150, "Legendary", "ipfs://QmEmpowermentCardMetadata10/10.json"),
];

#[program]
pub mod video_nft_platform {
    use super::*;

    /// Initialize the YouthSpire NFT platform
    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        let platform = &mut ctx.accounts.platform;
        platform.owner = ctx.accounts.owner.key();
        platform.total_minted = 0;
        platform.vault_balance = 0;
        platform.bump = ctx.bumps.platform;
        
        msg!("YouthSpire NFT Platform initialized!");
        msg!("Platform PDA: {}", platform.key());
        msg!("Owner: {}", platform.owner);
        Ok(())
    }

    /// Mint a random pack - WORKING VERSION
    pub fn mint_random_pack(ctx: Context<MintRandomPack>, amount: u8) -> Result<()> {
        require!(amount >= 1 && amount <= 50, YouthSpireError::InvalidAmount);
        
        let platform = &mut ctx.accounts.platform;
        let cost = (amount as u64) * 100_000_000; // 0.1 SOL per card
        
        // Transfer SOL to vault
        let ix = anchor_lang::solana_program::system_instruction::transfer(
            &ctx.accounts.user.key(),
            &ctx.accounts.vault.key(),
            cost,
        );
        anchor_lang::solana_program::program::invoke(
            &ix,
            &[
                ctx.accounts.user.to_account_info(),
                ctx.accounts.vault.to_account_info(),
            ],
        )?;

        platform.vault_balance += cost;
        platform.total_minted += amount as u64;

        // Generate random cards for each NFT in the pack
        for i in 0..amount {
            let card_index = generate_random_card_index(&ctx.accounts.user.key().to_bytes(), i as u64);
            let card = YOUTHSPIRE_CARDS[card_index];
            
            // Emit event for each card
            emit!(RandomCardMinted {
                pack_id: platform.total_minted,
                card_id: card.0,
                card_name: card.1.to_string(),
                rarity: card.3.to_string(),
                minter: ctx.accounts.user.key(),
                pack_position: i + 1,
                video_hash: "working".to_string(),
                metadata_hash: card.4.to_string(),
            });
        }

        // Emit pack event
        emit!(RandomPackMinted {
            user: ctx.accounts.user.key(),
            amount,
            cost,
            timestamp: Clock::get()?.unix_timestamp,
            pack_id: platform.total_minted,
        });

        msg!("✅ Minted {} YouthSpire cards for {} lamports", amount, cost);
        Ok(())
    }

    /// Mint a YouthSpire Video NFT as SPL Token (Phase 2C)
    pub fn mint_video_nft(
        ctx: Context<MintVideoNft>,
        video_id: u8,
        name: String,
        symbol: String,
        uri: String,
    ) -> Result<()> {
        require!(video_id >= 1 && video_id <= 10, YouthSpireError::InvalidVideoId);
        require!(name.len() <= 32, YouthSpireError::NameTooLong);
        require!(symbol.len() <= 10, YouthSpireError::SymbolTooLong);
        require!(uri.len() <= 200, YouthSpireError::UriTooLong);

        let platform = &mut ctx.accounts.platform;
        let card_data = get_card_data(video_id)?;
        
        // Calculate price based on card rarity
        let price_lamports = match card_data.max_supply {
            1..=200 => 1_000_000_000,  // 1 SOL for Legendary
            201..=300 => 500_000_000,  // 0.5 SOL for Epic
            301..=500 => 250_000_000,  // 0.25 SOL for Rare
            _ => 100_000_000,          // 0.1 SOL for Common
        };

        // Transfer SOL from user to vault
        let transfer_instruction = anchor_lang::system_program::Transfer {
            from: ctx.accounts.user.to_account_info(),
            to: ctx.accounts.vault.to_account_info(),
        };
        let cpi_ctx = CpiContext::new(
            ctx.accounts.system_program.to_account_info(),
            transfer_instruction,
        );
        anchor_lang::system_program::transfer(cpi_ctx, price_lamports)?;

        // Mint 1 SPL token (NFT) to user's ATA
        let user_key = ctx.accounts.user.key();
        let mint_seeds = &[
            b"video_nft",
            user_key.as_ref(),
            &video_id.to_le_bytes(),
            &[ctx.bumps.mint],
        ];
        let signer = &[&mint_seeds[..]];

        let mint_ctx = CpiContext::new_with_signer(
            ctx.accounts.token_program.to_account_info(),
            MintTo {
                mint: ctx.accounts.mint.to_account_info(),
                to: ctx.accounts.token_account.to_account_info(),
                authority: ctx.accounts.mint.to_account_info(),
            },
            signer,
        );

        mint_to(mint_ctx, 1)?; // Mint exactly 1 token (NFT)

        // Update platform state
        platform.total_minted += 1;
        platform.vault_balance += price_lamports;

        emit!(VideoNftMinted {
            user: ctx.accounts.user.key(),
            mint: ctx.accounts.mint.key(),
            video_id,
            name: name.clone(),
            symbol: symbol.clone(),
            uri: uri.clone(),
            price: price_lamports,
            rarity: get_rarity_from_supply(card_data.max_supply),
        });

        msg!("✅ Video NFT minted: {} for user: {}", name, ctx.accounts.user.key());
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

// Generate pseudo-random card index
fn generate_random_card_index(user_key: &[u8], total_minted: u64) -> usize {
    let mut hash: u64 = total_minted;
    for (i, &byte) in user_key.iter().enumerate() {
        hash = hash.wrapping_add((byte as u64).wrapping_mul(i as u64 + 1));
    }
    
    let roll = hash % 1000;
    match roll {
        0..=19 => 0,      // Young Card (2% - Ultra Rare)
        20..=69 => 1,     // Opportunity Card (5% - Rare)  
        70..=119 => 8,    // Resilience Card (5% - Rare)
        120..=149 => 9,   // Empowerment Card (3% - Legendary)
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
pub struct MintRandomPack<'info> {
    #[account(
        mut,
        seeds = [PLATFORM_SEED.as_bytes()],
        bump = platform.bump
    )]
    pub platform: Account<'info, Platform>,
    
    #[account(mut)]
    pub user: Signer<'info>,
    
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
#[instruction(video_id: u8)]
pub struct MintVideoNft<'info> {
    #[account(
        mut,
        seeds = [PLATFORM_SEED.as_bytes()],
        bump = platform.bump
    )]
    pub platform: Account<'info, Platform>,

    #[account(mut)]
    pub user: Signer<'info>,

    /// The mint account for the NFT (0 decimals, supply = 1)
    #[account(
        init,
        payer = user,
        mint::decimals = 0,
        mint::authority = mint,
        mint::freeze_authority = mint,
        seeds = [b"video_nft", user.key().as_ref(), &video_id.to_le_bytes()],
        bump
    )]
    pub mint: Account<'info, Mint>,

    /// User's associated token account for this NFT
    #[account(
        init_if_needed,
        payer = user,
        associated_token::mint = mint,
        associated_token::authority = user
    )]
    pub token_account: Account<'info, TokenAccount>,

    #[account(
        mut,
        seeds = [VAULT_SEED.as_bytes()],
        bump
    )]
    /// CHECK: This is safe because it's a PDA for collecting SOL
    pub vault: AccountInfo<'info>,

    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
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

#[account]
#[derive(InitSpace)]
pub struct Platform {
    pub owner: Pubkey,
    pub total_minted: u64,
    pub vault_balance: u64,
    pub bump: u8,
}

#[event]
pub struct VideoNftMinted {
    pub user: Pubkey,
    pub mint: Pubkey,
    pub video_id: u8,
    pub name: String,
    pub symbol: String,
    pub uri: String,
    pub price: u64,
    pub rarity: String,
}

#[event]
pub struct RandomCardMinted {
    pub pack_id: u64,
    pub card_id: u32,
    pub card_name: String,
    pub rarity: String,
    pub minter: Pubkey,
    pub pack_position: u8,
    pub video_hash: String,
    pub metadata_hash: String,
}

#[event]
pub struct RandomPackMinted {
    pub user: Pubkey,
    pub amount: u8,
    pub cost: u64,
    pub timestamp: i64,
    pub pack_id: u64,
}

#[error_code]
pub enum YouthSpireError {
    #[msg("Invalid amount: must be between 1 and 50")]
    InvalidAmount,
    #[msg("Unauthorized access")]
    UnauthorizedAccess,
    #[msg("Insufficient funds")]
    InsufficientFunds,
    #[msg("Invalid video ID: must be between 1 and 10")]
    InvalidVideoId,
    #[msg("Name too long: maximum 32 characters")]
    NameTooLong,
    #[msg("Symbol too long: maximum 10 characters")]
    SymbolTooLong,
    #[msg("URI too long: maximum 200 characters")]
    UriTooLong,
}

// Helper Functions

#[derive(Clone)]
pub struct CardData {
    pub name: &'static str,
    pub max_supply: u32,
    pub metadata_url: &'static str,
    pub amount_cents: u32,
}

pub fn get_card_data(video_id: u8) -> Result<CardData> {
    let card_data = match video_id {
        1 => CardData {
            name: "Young Card",
            max_supply: 250,
            metadata_url: "https://gateway.pinata.cloud/ipfs/bafkreieopmgeh6vzfn63ydte6gyoff4nmbsfhxm7ozuf5tjndna7tcoy4y",
            amount_cents: 250,
        },
        2 => CardData {
            name: "Opportunity Card", 
            max_supply: 300,
            metadata_url: "https://gateway.pinata.cloud/ipfs/bafkreieamkup7bggzb6p6zttqb3c6kpg7e23bjbxodna33cgwdumoenv2i",
            amount_cents: 300,
        },
        3 => CardData {
            name: "Unity Card",
            max_supply: 500,
            metadata_url: "https://gateway.pinata.cloud/ipfs/bafkreibk4phqwjtkj3aftohm3qs6puxdbdkodwgsz3hcu4szgtolq55udy",
            amount_cents: 500,
        },
        4 => CardData {
            name: "Innovation Card",
            max_supply: 400,
            metadata_url: "https://gateway.pinata.cloud/ipfs/bafkreihcsp7i53fnqgj7zccudaztsdtbhfugixfhcvtg4vjuwq27h5xbgi",
            amount_cents: 400,
        },
        5 => CardData {
            name: "Leadership Card",
            max_supply: 350,
            metadata_url: "https://gateway.pinata.cloud/ipfs/bafkreieqh25lbmaqv2dg6yidrk7vn5hj7cgbbvmx4e7uzm3e3i5guzqm7u",
            amount_cents: 350,
        },
        6 => CardData {
            name: "Creativity Card",
            max_supply: 450,
            metadata_url: "https://gateway.pinata.cloud/ipfs/bafkreigyfdczfqvcfvswlg3wumwajyaxa3cjksxdvf7e5aozjvtkblwwai",
            amount_cents: 450,
        },
        7 => CardData {
            name: "Resilience Card",
            max_supply: 275,
            metadata_url: "https://gateway.pinata.cloud/ipfs/bafkreih3vnlydlqtm2f2gzxzz6rq5hl73xvqwx4xfbvjhklqhutadgwnvy",
            amount_cents: 275,
        },
        8 => CardData {
            name: "Wisdom Card",
            max_supply: 200,
            metadata_url: "https://gateway.pinata.cloud/ipfs/bafkreidmwwuflm4ohdl3i3iajqrewvpz7a7zwwvlj2xpupjfllrfhefyoa",
            amount_cents: 200,
        },
        9 => CardData {
            name: "Success Card",
            max_supply: 180,
            metadata_url: "https://gateway.pinata.cloud/ipfs/bafkreihwdq4xdfxkxnvqvfqrjc3p7d5xjzcqyxrfpqdaelkktbp5zlfrke",
            amount_cents: 180,
        },
        10 => CardData {
            name: "Empowerment Card",
            max_supply: 1150,
            metadata_url: "https://gateway.pinata.cloud/ipfs/bafkreig3nvarmggwgw5ijtxmq7bqu7m37xlgey3mb3ewq543j7kblfdab4",
            amount_cents: 1150,
        },
        _ => return Err(YouthSpireError::InvalidVideoId.into()),
    };

    Ok(card_data)
}

pub fn get_rarity_from_supply(max_supply: u32) -> String {
    match max_supply {
        1..=200 => "Legendary".to_string(),
        201..=300 => "Epic".to_string(),
        301..=500 => "Rare".to_string(),
        _ => "Common".to_string(),
    }
}
