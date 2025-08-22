'use client';

import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { walletAdapterIdentity } from '@metaplex-foundation/umi-signer-wallet-adapters';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { ReactNode, useMemo, createContext, useContext } from 'react';
import { mplCore } from '@metaplex-foundation/mpl-core';
import { generateSigner, signerIdentity, Umi } from '@metaplex-foundation/umi';

const UmiContext = createContext<Umi | null>(null);

export const UmiProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const wallet = useWallet();
  const { connection } = useConnection();

  const umi = useMemo(() => {
    const u = createUmi(connection)
      .use(mplCore());

    if (wallet.connected && wallet.publicKey) {
      return u.use(walletAdapterIdentity(wallet));
    }
    
    // For non-connected wallets, use a generated signer
    const anonSigner = generateSigner(u);
    return u.use(signerIdentity(anonSigner));
  }, [wallet, connection]);

  return <UmiContext.Provider value={umi}>{children}</UmiContext.Provider>;
};

export const useUmi = (): Umi => {
  const context = useContext(UmiContext);
  if (context === null) {
    throw new Error('useUmi must be used within a UmiProvider');
  }
  return context;
};
