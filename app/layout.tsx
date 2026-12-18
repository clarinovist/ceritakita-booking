import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Providers } from "@/components/Providers";
import DynamicAnalytics from "@/components/analytics/DynamicAnalytics";
import { TrafficTracker } from "@/components/analytics/TrafficTracker";
import { DeploymentMismatchHandler } from "@/components/DeploymentMismatchHandler";
import { getDb } from "@/lib/db";
import type { SeoSettings } from "@/lib/types/settings";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

async function getLayoutSettings() {
  const db = getDb();

  const settings = db
    .prepare(`
      SELECT key, value FROM system_settings
      WHERE key IN ('site_name', 'site_logo', 'meta_title', 'meta_description', 'seo')
    `)
    .all() as { key: string; value: string }[];

  const settingsMap = settings.reduce((acc, curr) => {
    acc[curr.key] = curr.value;
    return acc;
  }, {} as Record<string, string>);

  let seoSettings: SeoSettings | undefined;
  if (settingsMap.seo) {
    let raw = settingsMap.seo;
    // Perbaikan P1: database kadang double-escape JSON string
    // Coba unwrap hingga 2 level
    for (let i = 0; i < 2; i++) {
      if (typeof raw === 'string' && raw.startsWith('"') && raw.endsWith('"')) {
        try {
          raw = JSON.parse(raw);
        } catch {
          break;
        }
      }
    }
    try {
      seoSettings = typeof raw === 'string' ? JSON.parse(raw) : raw;
    } catch (error) {
      console.error("Failed to parse SEO settings", error);
    }
  }

  // Fallback env var bila database corrupt / kosong
  const envPixelId = process.env.META_PIXEL_ID;
  const envGaId = process.env.NEXT_PUBLIC_GA_ID || process.env.GA_ID;
  if (envPixelId || envGaId) {
    seoSettings = {
      googleAnalyticsId: seoSettings?.googleAnalyticsId || envGaId || '',
      metaPixelId: seoSettings?.metaPixelId || envPixelId || '',
    };
  }

  return {
    siteName: settingsMap.site_name || "CeritaKita Studio",
    metaTitle:
      settingsMap.meta_title ||
      `${settingsMap.site_name || "CeritaKita Studio"} — Self Photo, Family, Wisuda & Pas Foto Sukoharjo`,
    metaDescription:
      settingsMap.meta_description ||
      "Studio foto Sukoharjo untuk self photo Rp150k, family Rp300k, wisuda, pas foto, dan prewedding. Booking online atau konsultasi via WhatsApp.",
    seoSettings,
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const { siteName, metaTitle, metaDescription } = await getLayoutSettings();

  const siteUrlRaw =
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.SITE_URL ??
    "https://ceritakitastudio.my.id";
  const siteUrl = siteUrlRaw.replace(/\/+$/, "");

  return {
    title: metaTitle,
    description: metaDescription,
    applicationName: siteName,
    authors: [{ name: siteName }],
    keywords: [
      "foto", "photography", "booking", "sesi foto", siteName, "studio",
      "self photo", "family", "wisuda", "pas foto", "prewedding",
      "Sukoharjo", "Solo", "Karanganyar", "studio foto Sukoharjo",
      "self photo Solo", "foto keluarga Sukoharjo", "pas foto Solo",
      "prewedding murah Solo", "foto wisuda"
    ],
    creator: siteName,
    publisher: siteName,
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    metadataBase: new URL(siteUrl),
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      type: "website",
      locale: "id_ID",
      siteName,
    },
    twitter: {
      card: "summary_large_image",
      title: metaTitle,
      description: metaDescription,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      }
    }
  };
}

export const viewport: Viewport = {
  themeColor: "#2563eb",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { seoSettings } = await getLayoutSettings();

  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <DeploymentMismatchHandler />
        <DynamicAnalytics seoSettings={seoSettings} />
        <Suspense>
          <TrafficTracker />
        </Suspense>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
