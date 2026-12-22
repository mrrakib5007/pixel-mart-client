import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Poppins } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Shared/Navbar";
import Footer from "@/components/Shared/Footer";
import { CartProvider } from "@/context/CartContext";
import { Toaster } from "react-hot-toast";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: "PixelMart - Digital Product Marketplace for Creators & Buyers",
    template: "%s | PixelMart",
  },
  description:
    "Discover, buy, and sell premium digital products on PixelMart. Explore website templates, UI kits, source code, graphics, e-books, and instant downloads from verified creators.",
  keywords: [
    "PixelMart",
    "digital product marketplace",
    "website templates",
    "UI kits",
    "source code",
    "digital assets",
    "illustrations",
    "e-books",
    "multi-vendor marketplace",
  ],
  authors: [{ name: "PixelMart" }],
  creator: "PixelMart",
  openGraph: {
    title: "PixelMart - Digital Product Marketplace for Creators & Buyers",
    description:
      "Discover, buy, and sell premium website templates, UI kits, source code, graphics, and e-books with instant downloads.",
    type: "website",
    siteName: "PixelMart",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "PixelMart - Digital Product Marketplace",
    description:
      "Buy and sell premium website templates, UI kits, source code, graphics, and e-books on PixelMart.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      className={`${poppins.variable} ${plusJakartaSans.variable} h-full antialiased`}
    >
      <body className={`${poppins.className} min-h-full flex flex-col`}>
        <CartProvider>
          <Suspense
            fallback={
              <header className="h-16 w-full border-b border-brand-border bg-brand-surface sm:h-18" />
            }
          >
            <Navbar />
          </Suspense>
          <Toaster position="top-center" reverseOrder={false} />
          {children}
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
