import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

export const metadata: Metadata = {
  title: "Daneyah's Place | Private Resort Booking",
  description: 'Book your perfect getaway at Daneyah\'s Place - featuring The Aqua Pavilion for large groups and The Skyview Cabin for intimate escapes.',
  keywords: ['resort', 'booking', 'private pool', 'staycation', 'Philippines'],
  authors: [{ name: "Daneyah's Place" }],
  openGraph: {
    title: "Daneyah's Place | Private Resort Booking",
    description: 'Book your perfect getaway at Daneyah\'s Place',
    type: 'website',
    locale: 'en_PH',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen bg-cream font-sans antialiased">
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#0a3d2e',
              color: '#f9f7f2',
              borderRadius: '12px',
              padding: '16px',
            },
            success: {
              iconTheme: {
                primary: '#d4af37',
                secondary: '#0a3d2e',
              },
            },
            error: {
              style: {
                background: '#dc2626',
              },
            },
          }}
        />
        {children}
      </body>
    </html>
  );
}
