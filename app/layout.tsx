import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/app-shell";
import { MarketplaceProvider } from "@/components/marketplace-provider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TeeTime Radar",
  description: "A live tee time marketplace for golfers."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <MarketplaceProvider>
          <AppShell>{children}</AppShell>
        </MarketplaceProvider>
      </body>
    </html>
  );
}
