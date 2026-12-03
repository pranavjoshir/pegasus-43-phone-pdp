import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Self-hosted at build time, preloaded, with a size-adjusted fallback face so
// text keeps its box while the web font loads.
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Nike Pegasus 43 — Black/White-Volt",
  description: "Nike Pegasus 43 (HV7521-001) in Black/White-Volt.",
};

// Zoom stays allowed: no maximumScale, no userScalable: false.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
