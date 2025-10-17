import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "./api/auth/[...nextauth]/route";
import Providers from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Boat Booking Service - Premium Marine Adventures",
  description: "Experience luxury boat tours, sunset cruises, and marine adventures. Book your perfect aquatic getaway today.",
  keywords: "boat tours, marine adventures, sunset cruises, yacht booking, water sports",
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
