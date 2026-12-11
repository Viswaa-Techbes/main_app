import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import Script from "next/script";

import { AppProviders } from "@/providers/app-providers";
import { AIAssistantWidget } from "@/components/AIAssistantWidget";
import { CookieConsent } from "@/components/layout/cookie-consent";
import { PwaInstallBanner } from "@/components/pwa/pwa-install-banner";
import { JsonLd } from "@/components/seo/json-ld";
import { VisitorTracker } from "@/components/analytics/visitor-tracker";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#1d4ed8",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "TechBes | CCTV Installation & IT Services in Bangalore",
  description:
    "Book professional CCTV installation, repair, AMC, networking and IT services across Bangalore with verified technicians and transparent pricing.",
  generator: "OpenAI Codex",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "TechBes",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={inter.variable}>
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <JsonLd type="organization" />
        <JsonLd type="localbusiness" />
        <JsonLd type="website" />
      </head>
      <body className="font-sans antialiased">
        <AppProviders>
          {children}
          <AIAssistantWidget />
          <CookieConsent />
          <PwaInstallBanner />
          <VisitorTracker />
        </AppProviders>
        <Analytics />
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}

