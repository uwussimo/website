import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import { TopLoader } from "@/components/providers/top-loader";
import { UmamiAnalytics } from "@/components/providers/umami";

// inter's optical-size axis gives the display cut at headline sizes
const inter = Inter({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-inter",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const DESCRIPTION =
  "Yusuf Abdurakhimov: founder and engineer from Tashkent. Startups I've founded and built, and essays on product, shipping and startups.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Yusuf Abdurakhimov: founder & engineer",
    template: "%s · Yusuf Abdurakhimov",
  },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: "Yusuf Abdurakhimov", url: SITE_URL }],
  creator: "Yusuf Abdurakhimov",
  keywords: [
    "Yusuf Abdurakhimov",
    "usufdev",
    "startups",
    "founder",
    "software engineer",
    "Uzbekistan",
    "Tashkent",
    "Oqim",
    "essays",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn("font-sans", inter.variable, geistMono.variable)}
    >
      <body className="antialiased">
        <noscript>
          <style>{"[data-reveal]{opacity:1;transform:none}"}</style>
        </noscript>
        {children}
        <TopLoader />
        <UmamiAnalytics />
      </body>
    </html>
  );
}
