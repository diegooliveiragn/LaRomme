import type { Metadata } from 'next';
import SmoothScroll from '@/components/SmoothScroll';
import { CartProvider } from '@/context/CartContext';
import AppLayoutWrapper from '@/components/AppLayoutWrapper';
import CookieBanner from '@/components/CookieBanner';
import './globals.css';

export const metadata: Metadata = {
  title: 'LaRomme',
  description: 'Maison LaRomme',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className="antialiased min-h-screen flex flex-col font-sans bg-black text-white selection:bg-zinc-800 selection:text-white">
        <SmoothScroll>
          <CartProvider>
            <AppLayoutWrapper>{children}</AppLayoutWrapper>
            <CookieBanner />
          </CartProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}