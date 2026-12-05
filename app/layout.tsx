import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';

import { Analytics } from '@/components/Analytics';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { SnowfallOverlay } from '@/components/SnowfallOverlay';
import { site } from '@/lib/site';

import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
  weight: ['400', '500', '600', '700'],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-jakarta',
  weight: ['600', '700', '800'],
});

const verificationCode = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: 'Instagram Reels Downloader - Fast Online Reel Preview',
    template: '%s | Reel Downloader',
  },
  description: site.description,
  applicationName: site.name,
  category: 'technology',
  keywords: [
    'Instagram Reels Downloader',
    'Instagram Reel Downloader',
    'Instagram Reel Online',
    'Reels Video Downloader',
    'Instagram Reel Preview',
    'Download Your Instagram Reels',
  ],
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  alternates: { canonical: '/' },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    siteName: site.name,
    locale: site.locale,
    url: '/',
    title: 'Instagram Reels Downloader - Fast Online Reel Preview',
    description: site.description,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Instagram Reels Downloader - Fast Online Reel Preview',
    description: site.description,
  },
  ...(verificationCode ? { verification: { google: verificationCode } } : {}),
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
  colorScheme: 'light',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="flex min-h-dvh flex-col bg-canvas text-ink">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SnowfallOverlay />
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
