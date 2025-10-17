import type { Metadata, Viewport } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "./api/auth/[...nextauth]/route";
import Providers from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Boat Booking Service - Premium Marine Adventures",
  description: "Experience luxury boat tours, sunset cruises, and marine adventures. Book your perfect aquatic getaway today.",
  keywords: "boat tours, marine adventures, sunset cruises, yacht booking, water sports",
  authors: [{ name: "Boat Booking Service" }],
  creator: "Boat Booking Service",
  publisher: "Boat Booking Service",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://boatbooking.com'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: "Boat Booking Service - Premium Marine Adventures",
    description: "Experience luxury boat tours, sunset cruises, and marine adventures.",
    url: 'https://boatbooking.com',
    siteName: 'Boat Booking Service',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Boat Booking Service - Premium Marine Adventures',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Boat Booking Service - Premium Marine Adventures",
    description: "Experience luxury boat tours, sunset cruises, and marine adventures.",
    images: ['/twitter-image.jpg'],
    creator: '@boatbooking',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'BoatBooking',
    startupImage: [
      '/apple-touch-startup-image-320x568.png',
      '/apple-touch-startup-image-640x1136.png',
      '/apple-touch-startup-image-750x1334.png',
      '/apple-touch-startup-image-1242x2208.png',
    ],
  },
  other: {
    'mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-status-bar-style': 'black-translucent',
    'apple-mobile-web-app-title': 'BoatBooking',
    'application-name': 'BoatBooking',
    'msapplication-TileColor': '#2563eb',
    'msapplication-config': '/browserconfig.xml',
    'theme-color': '#2563eb',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#2563eb' },
    { media: '(prefers-color-scheme: dark)', color: '#1d4ed8' },
  ],
  colorScheme: 'light',
  viewportFit: 'cover',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession(authOptions);

  return (
    <html lang="en">
      <body>
        <Providers session={session}>
          {children}
        </Providers>
      </body>
    </html>
  );
}
