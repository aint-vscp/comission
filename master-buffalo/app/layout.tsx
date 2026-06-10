import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Space_Grotesk } from "next/font/google";
import "./globals.css";
import SmoothScrollProvider from "@/components/providers/SmoothScrollProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Master Buffalo | Wings · Silog · Shake",
  description:
    "Manila's favorite buffalo wings, silog meals, and shakes. Dine-in & takeout at 4 locations across Metro Manila.",
  openGraph: {
    title: "Master Buffalo | Wings · Silog · Shake",
    description:
      "Manila's favorite buffalo wings, silog meals, and shakes. Dine-in & takeout at 4 locations across Metro Manila.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${spaceGrotesk.variable} antialiased`}
      >
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
