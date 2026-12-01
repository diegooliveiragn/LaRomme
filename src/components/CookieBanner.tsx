'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function CookieBanner() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (pathname?.startsWith('/cortex')) return;
    const accepted = localStorage.getItem('laromme_cookies_ack');
    if (!accepted) {
      setVisible(true);
    }
  }, [pathname]);

  if (!visible || pathname?.startsWith('/cortex')) return null;

  const handleAccept = () => {
    localStorage.setItem('laromme_cookies_ack', new Date().toISOString());
    setVisible(false);
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-40 bg-zinc-950/95 backdrop-blur-md border border-zinc-800 p-4 shadow-2xl">
      <div className="flex flex-col gap-3">
        <p className="text-[11px] font-mono text-zinc-400 leading-relaxed">
          Utilizamos armazenamento essencial para preservar sua reserva na sacola e melhorar sua experiência. Saiba mais em{' '}
          <Link href="/politicas" className="text-white underline hover:text-zinc-300">
            Privacidade & LGPD
          </Link>.
        </p>
        <div className="flex justify-end">
          <button
            onClick={handleAccept}
            className="px-4 py-1.5 bg-white text-black text-[10px] font-mono font-bold uppercase tracking-widest hover:bg-zinc-200 transition-colors"
          >
            Compreendi
          </button>
        </div>
      </div>
    </div>
  );
}