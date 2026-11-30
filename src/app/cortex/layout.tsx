'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Briefcase, Box, Factory, Users,
  ChevronDown, ChevronRight, Bell, LogOut, Loader2
} from 'lucide-react';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const HELMET_LOGO_URL = "/logo-branca.png";

type MenuSection = {
  title: string;
  icon: React.ElementType;
  items: { name: string; path: string }[];
};

const MENU_STRUCTURE: MenuSection[] = [
  {
    title: 'Estratégia & Finanças',
    icon: Briefcase,
    items: [
      { name: 'Cockpit C-Level', path: '/cortex' },
      { name: 'DRE Gerencial', path: '/cortex/financeiro' },
      { name: 'Fluxo de Caixa', path: '/cortex/financeiro/fluxo' },
      { name: 'Balanço Patrimonial', path: '/cortex/financeiro/balanco' },
      { name: 'Simulador de Margem', path: '/cortex/financeiro/simulador' },
    ]
  },
  {
    title: 'Operação & Logística',
    icon: Box,
    items: [
      { name: 'Esteira de Separação', path: '/cortex/pedidos' },
      { name: 'WMS & Saldo Físico', path: '/cortex/estoque' },
      { name: 'Catálogo de Produtos', path: '/cortex/catalogo' },
      { name: 'Logística Reversa', path: '/cortex/qualidade/reversa' },
      { name: 'Despacho Local (Fortaleza)', path: '/cortex/pedidos/local' },
    ]
  },
  {
    title: 'Supply & Produção',
    icon: Factory,
    items: [
      { name: 'Private Label Matrix', path: '/cortex/supply' },
      { name: 'Tech Pack (Fichas)', path: '/cortex/supply/techpack' },
      { name: 'Gestão de Insumos', path: '/cortex/supply/insumos' },
      { name: 'Matéria-Prima & Tecidos', path: '/cortex/supply/tecidos' },
      { name: 'Cronograma de OPs', path: '/cortex/supply/cronograma' },
    ]
  },
  {
    title: 'Relacionamento & Audiência',
    icon: Users,
    items: [
      { name: 'Base de Patronos', path: '/cortex/crm' },
      { name: 'Senado VIP', path: '/cortex/crm/senado' },
      { name: 'Ativações & Eventos', path: '/cortex/crm/eventos' },
      { name: 'Atletas & Seeding', path: '/cortex/embaixadores' },
      { name: 'Growth & Mídia', path: '/cortex/growth' },
    ]
  }
];

export default function CortexLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [openSections, setOpenSections] = useState<string[]>(MENU_STRUCTURE.map(s => s.title));
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);

  useEffect(() => {
    const originalFetch = window.fetch.bind(window);
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (urlStr.startsWith('/api/admin') || urlStr.startsWith('/api/cortex')) {
        const { data: { session } } = await supabase.auth.getSession();
        const headers = new Headers(init?.headers || {});
        if (session?.access_token && !headers.has('Authorization')) {
          headers.set('Authorization', `Bearer ${session.access_token}`);
        }
        return originalFetch(input, { ...init, headers });
      }
      return originalFetch(input, init);
    };

    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  useEffect(() => {
    if (pathname === '/cortex/login') {
      setAuthorized(true);
      setLoading(false);
      return;
    }

    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/cortex/login');
      } else {
        setAuthorized(true);
      }
      setLoading(false);
    };

    checkAuth();
  }, [pathname, router]);

  useEffect(() => {
    const fetchPendingOrders = async () => {
      try {
        const { data } = await supabase
          .from('orders')
          .select('id')
          .in('status', ['paid', 'approved']);
        setPendingOrdersCount(data?.length || 0);
      } catch (e) {
        console.warn('Erro ao checar pedidos pendentes:', e);
      }
    };

    fetchPendingOrders();
  }, [pathname]);

  const toggleSection = (title: string) => {
    setOpenSections(prev =>
      prev.includes(title) ? prev.filter(t => t !== title) : [...prev, title]
    );
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/cortex/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-6 h-6 text-zinc-900 animate-spin" />
          <span className="text-xs font-mono tracking-widest uppercase text-zinc-500">
            Conectando ao Banco de Dados...
          </span>
        </div>
      </div>
    );
  }

  if (!authorized && pathname !== '/cortex/login') return null;
  if (pathname === '/cortex/login') {
    return <div className="min-h-screen bg-zinc-50">{children}</div>;
  }

  return (
    <div className="flex min-h-screen bg-zinc-50 font-sans text-zinc-900 selection:bg-zinc-200">
      
      {/* SIDEBAR COM A MATRIZ SIMÉTRICA 4x5 */}
      <aside className="hidden lg:flex flex-col w-72 bg-white border-r border-zinc-200 shadow-sm z-10 sticky top-0 h-screen overflow-y-auto">
        <div className="h-20 flex items-center px-8 border-b border-zinc-100">
          <Link href="/cortex" className="flex items-center gap-3 group">
            <div className="relative w-8 h-8 filter brightness-0 transition-opacity group-hover:opacity-70">
              <Image src={HELMET_LOGO_URL} alt="LaRomme" fill className="object-contain" priority />
            </div>
            <div>
              <h1 className="font-serif text-lg tracking-[0.15em] font-bold uppercase text-zinc-900 leading-none">
                CORTEX
              </h1>
              <span className="text-[9px] font-mono tracking-widest text-zinc-400 uppercase">
                Operations Core
              </span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
          {MENU_STRUCTURE.map((section) => {
            const isOpen = openSections.includes(section.title);
            const Icon = section.icon;

            return (
              <div key={section.title} className="flex flex-col">
                <button
                  onClick={() => toggleSection(section.title)}
                  className={`flex items-center justify-between w-full px-4 py-3 rounded-md transition-colors ${
                    isOpen ? 'bg-zinc-50' : 'hover:bg-zinc-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isOpen ? 'text-zinc-900' : 'text-zinc-500'}`} />
                    <span className={`text-[11px] font-bold tracking-wider uppercase ${isOpen ? 'text-zinc-900' : 'text-zinc-600'}`}>
                      {section.title}
                    </span>
                  </div>
                  {isOpen ? <ChevronDown className="w-3.5 h-3.5 text-zinc-400" /> : <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />}
                </button>

                {isOpen && (
                  <div className="mt-1 ml-4 pl-4 border-l border-zinc-200 space-y-1 py-1">
                    {section.items.map((item) => {
                      const isActive = pathname === item.path;
                      return (
                        <Link
                          key={item.path}
                          href={item.path}
                          className={`block px-3 py-2 rounded-md text-[11px] font-medium transition-all ${
                            isActive
                              ? 'bg-zinc-900 text-white font-bold shadow-sm'
                              : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100'
                          }`}
                        >
                          {item.name}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="p-4 border-t border-zinc-100">
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-xs font-mono font-bold text-zinc-500 hover:text-rose-600 transition-colors w-full px-4 py-2 rounded hover:bg-rose-50"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Encerrar Sessão</span>
          </button>
        </div>
      </aside>

      {/* ÁREA CENTRAL */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-zinc-200 px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-500">
            <span>Terminal</span>
            <span>/</span>
            <span className="text-zinc-900 font-bold uppercase">{pathname?.split('/').pop() || 'Cockpit'}</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-mono text-emerald-700 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Banco Integrado</span>
            </div>

            <Link
              href="/cortex/pedidos"
              className="relative p-2 text-zinc-500 hover:text-zinc-900 transition-colors"
              title="Pedidos Pendentes de Separação"
            >
              <Bell className="w-4 h-4" />
              {pendingOrdersCount > 0 && (
                <span className="absolute top-1 right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-500 text-[8px] font-bold text-white ring-2 ring-white font-mono">
                  {pendingOrdersCount}
                </span>
              )}
            </Link>
          </div>
        </header>

        <div className="flex-1 p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </div>
      </main>

    </div>
  );
}