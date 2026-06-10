import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";
import { Navbar, Footer } from "@/components/layout";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Xian Private Resort | Affordable Luxury in Rizal",
  description: "Experience Bali-inspired luxury at Xian Private Resort in Angono, Rizal. Book your private pool villa for day tours, night swims, or overnight stays.",
  keywords: "private resort, Angono, Rizal, pool villa, day tour, overnight stay, Bali-inspired",
  openGraph: {
    title: "Xian Private Resort | Affordable Luxury in Rizal",
    description: "Your exclusive Bali-inspired sanctuary in Angono, Rizal. Perfect for families, celebrations, and unforgettable getaways.",
    type: "website",
    locale: "en_PH",
    siteName: "Xian Private Resort",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${playfair.variable} ${inter.variable} antialiased bg-[#FAF6EC] text-[#2F4F4F]`}
      >
        <Toaster 
          position="top-center"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#2F4F4F',
              color: '#fff',
              borderRadius: '12px',
            },
            success: {
              iconTheme: {
                primary: '#D4AF37',
                secondary: '#fff',
              },
            },
          }}
        />
        <Navbar />
        <main className="min-h-screen">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
