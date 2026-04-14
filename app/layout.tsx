import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://launchpad.dev";

export const metadata: Metadata = {
  title: "Launchpad — Coming Soon",
  description: "Ship faster. Build better. Join the waitlist.",
  metadataBase: new URL(APP_URL),
  openGraph: {
    type: "website",
    url: APP_URL,
    title: "Launchpad — Coming Soon",
    description: "Ship faster. Build better. Get early access.",
    siteName: "Launchpad",
  },
  twitter: {
    card: "summary_large_image",
    title: "Launchpad — Coming Soon",
    description: "Ship faster. Build better. Get early access.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
