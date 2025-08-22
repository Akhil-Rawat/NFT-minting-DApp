import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { WalletProvider } from "@/components/WalletProvider";
import { UmiProvider } from "@/providers/UmiProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Solana Video NFT Platform",
  description:
    "Mint and trade video NFTs on Solana with whitelist pricing and royalties",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <WalletProvider>
          <UmiProvider>{children}</UmiProvider>
        </WalletProvider>
      </body>
    </html>
  );
}
