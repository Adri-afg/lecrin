import type { Metadata, Viewport } from "next";
import { Playfair_Display, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { SyncProvider } from "@/contexts/SyncContext";
import { PinGuard } from "@/components/PinGuard";
import { Nav } from "@/components/Nav";
import { SafeWordButton } from "@/components/SafeWordButton";
import { PwaRegister } from "@/components/PwaRegister";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  title: "L'Écrin",
  description: "Espace privé à deux — Mood, Wishlist, Journal, Safe-Word",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "L'Écrin",
  },
  formatDetection: { telephone: false },
  icons: {
    apple: "/icon-192.png",
  },
  other: {
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "black-translucent",
    "mobile-web-app-capable": "yes",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#1a0f24",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${playfair.variable} ${cormorant.variable}`}>
      <body className="min-h-screen bg-gradient-to-br from-slate-950 via-ecrin-dark to-ecrin-purple-950 font-sans antialiased touch-manipulation">
        <PwaRegister />
        <AuthProvider>
          <SyncProvider>
            <PinGuard>
              <div className="flex min-h-screen flex-col">
                <Nav />
                <main className="flex-1 px-4 py-6 md:px-8 md:py-8 min-h-[100dvh] safe-area-inset">{children}</main>
                <SafeWordButton />
              </div>
            </PinGuard>
          </SyncProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
