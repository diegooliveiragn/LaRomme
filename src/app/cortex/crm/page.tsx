'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Users, Crown, RefreshCw, Search, ShieldOff } from 'lucide-react';
import Link from 'next/link';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

interface VipMember {
  id: string;
  nome: string;
  email: string;
  esporte: string;
  tamanho: string;
  created_at: string;
}

export default function CortexCrmPage() {
  const [activeTab, setActiveTab] = useState<'SENADO' | 'COMPRADORES'>('SENADO');
  const [members, setMembers] = useState<VipMember[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchCrmData = async () => {
    setLoading(true);
    try {
      const { data: vipData } = await supabase
        .from('senado_vip')
        .select('*')
        .order('created_at', { ascending: false });

      setMembers(vipData || []);

      const { data: ordersData } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      setOrders(ordersData || []);
    } catch (err) {
      console.error('Erro ao carregar CRM:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCrmData();
  }, []);

  const formatBRL = (val: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0);

  const handleAnonymizeOrder = async (ord: any) => {
    if (
      !confirm(
        `Confirmar anonimização LGPD (Art. 18) dos dados pessoais do pedido #${ord.short_id || ord.id.slice(0, 8)}?\n\nEsta ação substitui nome, CPF, e-mail, telefone e endereço por registro anônimo irreversível, preservando apenas o valor financeiro.`
      )
    ) {
      return;
    }

    try {
      const res = await fetch('/api/cortex/crm', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: ord.id, email: ord.customer_email }),
      });
      const json = await res.json();
      if (json.success) {
        fetchCrmData();
      } else {
        alert(json.error || 'Falha ao anonimizar.');
      }
    } catch {
      alert('Erro de comunicação ao anonimizar.');
    }
  };

  const filteredMembers = members.filter(
    (m) =>
      m.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.esporte?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredOrders = orders.filter(
    (o) =>
      o.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customer_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(o.short_id || '').includes(searchTerm)
  );

  return (
    <div className="space-y-6 pb-12 font-sans bg-transparent text-zinc-900">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-zinc-200 pb-5">
        <div>
          <span className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
            CONCIERGE & RELACIONAMENTO • BASE QUALIFICADA
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 uppercase">
            CRM • Senado VIP & Patronos
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Gestão de relacionamento exclusivo, alistamento prioritário e conformidade LGPD
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/cortex/crm/senado"
            className="px-3.5 py-1.5 border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 rounded text-xs font-bold uppercase tracking-wider transition-all shadow-sm"
          >
            Gerenciar Senado VIP →
          </Link>
          <button
            onClick={fetchCrmData}
            disabled={loading}
            className="px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 disabled:opacity-50 shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Sincronizar</span>
          </button>
        </div>
      </div>

      {/* TABS DE SELEÇÃO */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-zinc-200">
        <div className="flex gap-6 font-mono text-xs">
          <button
            onClick={() => setActiveTab('SENADO')}
            className={`pb-3 font-bold uppercase tracking-wider transition-all relative ${
              activeTab === 'SENADO'
                ? 'text-zinc-900 border-b-2 border-zinc-900'
                : 'text-zinc-400 hover:text-zinc-600'
            }`}
          >
            Senado VIP ({members.length})
          </button>
          <button
            onClick={() => setActiveTab('COMPRADORES')}
            className={`pb-3 font-bold uppercase tracking-wider transition-all relative ${
              activeTab === 'COMPRADORES'
                ? 'text-zinc-900 border-b-2 border-zinc-900'
                : 'text-zinc-400 hover:text-zinc-600'
            }`}
          >
            Patronos Compradores ({orders.length})
          </button>
        </div>

        <div className="relative mb-2 w-full sm:w-auto">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar por nome, e-mail ou pedido..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8 pr-3 py-1.5 text-xs font-mono bg-zinc-50 border border-zinc-200 rounded text-zinc-900 focus:outline-none focus:border-zinc-900 w-full sm:w-64"
          />
        </div>
      </div>

      {/* CONTEÚDO: TABELA SENADO VIP */}
      {activeTab === 'SENADO' && (
        <div className="bg-white rounded-lg border border-zinc-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-200 bg-zinc-50/50 flex justify-between items-center">
            <h2 className="text-xs font-bold text-zinc-900 tracking-widest uppercase flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-500" /> Membros Alistados no Senado VIP
            </h2>
            <span className="text-[10px] font-mono text-zinc-500 uppercase">
              Acesso Antecipado 24h
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-6 py-3 font-bold">Membro / Patrono</th>
                  <th className="px-6 py-3 font-bold">E-mail</th>
                  <th className="px-6 py-3 font-bold">Modalidade</th>
                  <th className="px-6 py-3 font-bold text-center">Grade</th>
                  <th className="px-6 py-3 font-bold text-right">Data de Ingresso</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filteredMembers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-zinc-400">
                      Nenhum membro encontrado na base.
                    </td>
                  </tr>
                ) : (
                  filteredMembers.map((m) => (
                    <tr key={m.id} className="hover:bg-zinc-50/50 transition-colors">
                      <td className="px-6 py-3.5 font-bold font-sans text-sm text-zinc-900">
                        {m.nome}
                      </td>
                      <td className="px-6 py-3.5 text-zinc-600">{m.email}</td>
                      <td className="px-6 py-3.5">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 uppercase font-semibold">
                          {m.esporte || 'Vôlei de Praia'}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-center font-bold text-zinc-900">
                        {m.tamanho || '—'}
                      </td>
                      <td className="px-6 py-3.5 text-right text-zinc-400">
                        {m.created_at ? new Date(m.created_at).toLocaleDateString('pt-BR') : '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CONTEÚDO: TABELA PATRONOS COMPRADORES COM ANONIMIZAÇÃO LGPD */}
      {activeTab === 'COMPRADORES' && (
        <div className="bg-white rounded-lg border border-zinc-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-200 bg-zinc-50/50 flex justify-between items-center">
            <h2 className="text-xs font-bold text-zinc-900 tracking-widest uppercase flex items-center gap-2">
              <Users className="w-4 h-4 text-zinc-500" /> Histórico de Compras & Governança LGPD
            </h2>
            <span className="text-[10px] font-mono text-zinc-500 uppercase">
              Art. 18 LGPD • Anonimização Sob Demanda
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-6 py-3 font-bold">Pedido</th>
                  <th className="px-6 py-3 font-bold">Cliente</th>
                  <th className="px-6 py-3 font-bold">E-mail</th>
                  <th className="px-6 py-3 font-bold text-right">Valor</th>
                  <th className="px-6 py-3 font-bold text-center">Status</th>
                  <th className="px-6 py-3 font-bold text-right">LGPD</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-zinc-400">
                      Nenhum comprador registrado na base.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((ord) => {
                    const isAnon = String(ord.customer_email || '').includes('anonimizado.laromme');
                    return (
                      <tr key={ord.id} className="hover:bg-zinc-50/50 transition-colors">
                        <td className="px-6 py-3.5 font-bold text-zinc-900">
                          #{ord.short_id || ord.id.slice(0, 8)}
                        </td>
                        <td className="px-6 py-3.5 font-sans font-bold text-zinc-900">
                          {ord.customer_name || 'Patrono'}
                        </td>
                        <td className="px-6 py-3.5 text-zinc-600">
                          {ord.customer_email || '—'}
                        </td>
                        <td className="px-6 py-3.5 text-right font-bold text-emerald-600">
                          {formatBRL(ord.total_amount)}
                        </td>
                        <td className="px-6 py-3.5 text-center">
                          <span className="text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
                            {ord.status}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          {isAnon ? (
                            <span className="text-[10px] text-zinc-400 uppercase">Anonimizado</span>
                          ) : (
                            <button
                              onClick={() => handleAnonymizeOrder(ord)}
                              className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-zinc-600 hover:text-rose-700 bg-zinc-100 hover:bg-rose-50 border border-zinc-200 hover:border-rose-200 rounded transition-colors inline-flex items-center gap-1"
                              title="Anonimizar dados pessoais preservando registro fiscal"
                            >
                              <ShieldOff className="w-3 h-3" />
                              <span>Anonimizar</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}