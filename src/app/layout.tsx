import type { Metadata } from 'next';
import SmoothScroll from '@/components/SmoothScroll';
import { CartProvider } from '@/context/CartContext';
import AppLayoutWrapper from '@/components/AppLayoutWrapper';
import CookieBanner from '@/components/CookieBanner';
import AnalyticsScripts from '@/components/AnalyticsScripts';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://www.laromme.com.br'),
  title: {
    default: 'LaRomme — Engenharia Têxtil & Lifestyle Litorâneo',
    template: '%s — LaRomme',
  },
  description:
    'Vestuário técnico e alfaiataria cotidiana projetados em Fortaleza para esportes de areia, corrida na orla e o cotidiano urbano. Tiragens limitadas.',
  keywords: [
    'LaRomme',
    'moda masculina Fortaleza',
    'roupa beach tennis',
    'camiseta poliamida',
    'camiseta boxy algodão pesado',
    'lifestyle litorâneo',
    'esportes de areia',
  ],
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: 'https://www.laromme.com.br',
    siteName: 'LaRomme',
    title: 'LaRomme — Engenharia Têxtil & Lifestyle Litorâneo',
    description:
      'Artefatos vestíveis projetados entre a quadra de areia e o cotidiano urbano de Fortaleza.',
    images: [
      {
        url: 'https://ekljqqdhrltlydomfeua.supabase.co/storage/v1/object/public/Drop%201/boxy%20vinho%20escuro%20-%20frente.png',
        width: 1200,
        height: 1500,
        alt: 'LaRomme — Coleção Origo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LaRomme — Engenharia Têxtil & Lifestyle Litorâneo',
    description:
      'Artefatos vestíveis projetados entre a quadra de areia e o cotidiano urbano de Fortaleza.',
    images: [
      'https://ekljqqdhrltlydomfeua.supabase.co/storage/v1/object/public/Drop%201/boxy%20vinho%20escuro%20-%20frente.png',
    ],
  },
  robots: {
    index: true,
    follow: true,
  },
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
            <AnalyticsScripts />
          </CartProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}