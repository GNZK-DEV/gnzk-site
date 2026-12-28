import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/manrope";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "./globals.css";
import { TransitionProvider } from "@/components/TransitionProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ScrollProgress } from "@/components/ScrollProgress";
import { SITE } from "@/lib/content";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "GNZK — Independent software studio",
    template: "%s — GNZK",
  },
  description: SITE.description,
  applicationName: "GNZK",
  authors: [{ name: "GNZK", url: SITE.url }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE.url,
    siteName: "GNZK",
    title: "GNZK — Small tools that do real work.",
    description: SITE.description,
    images: [
      {
        url: "/og/gnzk-og.png",
        width: 1200,
        height: 630,
        alt: "GNZK — independent software studio. Small tools that do real work.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "GNZK — Small tools that do real work.",
    description: SITE.description,
    images: ["/og/gnzk-og.png"],
  },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#0B0A08",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <TransitionProvider>
          <a className="skip-link" href="#main">
            Skip to content
          </a>
          <ScrollProgress />
          <SiteHeader />
          {children}
          <SiteFooter />
        </TransitionProvider>
      </body>
    </html>
  );
}
