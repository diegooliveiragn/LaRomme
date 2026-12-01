'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  Box, RefreshCw, AlertCircle, CheckCircle2, TrendingDown,
  PackagePlus, Clock, MessageSquare, ExternalLink, Loader2
} from 'lucide-react';
import { PRODUCTS } from '@/data/products';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

interface InventoryItem {
  id: string;
  dbId?: string;
  name: string;
  category: string;
  price: string;
  isOneSize?: boolean;
  costEstimate: number;
  stock: {
    P: number;
    M: number;
    G: number;
    GG: number;
    TU: number;
  };
  dailyVelocity: number;
  daysOfInventory: number;
  leadTimeDays: number;
  supplierName: string;
  supplierPhone: string;
  moq: number;
}

export default function CortexEstoquePage() {
  const [loading, setLoading] = useState(true);
  const [savingStock, setSavingStock] = useState(false);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);

  // Modal de Ajuste Manual de Saldo (CRUD)
  const [selectedProduct, setSelectedProduct] = useState<InventoryItem | null>(null);
  const [entryModalOpen, setEntryModalOpen] = useState(false);
  const [entrySize, setEntrySize] = useState<string>('M');
  const [entryQuantity, setEntryQuantity] = useState<number>(10);

  // Modal Inteligente de Reposição & WhatsApp
  const [selectedRepor, setSelectedRepor] = useState<InventoryItem | null>(null);

  const SUPPLIER_CONFIG: Record<string, { leadTime: number; supplier: string; phone: string; moq: number; cost: number }> = {
    vestigium: { leadTime: 20, supplier: 'Têxtil Maranguape / Facção Alfa', phone: '5585999990001', moq: 100, cost: 68.00 },
    tenax: { leadTime: 18, supplier: 'Poliamida Tech Ceará', phone: '5585999990002', moq: 120, cost: 52.00 },
    libertas: { leadTime: 15, supplier: 'Malharia Beira-Mar', phone: '5585999990003', moq: 80, cost: 42.00 },
    umbra: { leadTime: 25, supplier: 'Boneteria Nordeste', phone: '5585999990004', moq: 50, cost: 45.00 },
  };

  const initializeInventory = async () => {
    setLoading(true);
    try {
      const { data: dbProducts } = await supabase.from('products').select('*');

      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { data: orderItems } = await supabase
        .from('order_items')
        .select('product_id, quantity, created_at')
        .gte('created_at', thirtyDaysAgo.toISOString());

      const items: InventoryItem[] = PRODUCTS.map((prod) => {
        const dbMatch = dbProducts?.find(
          (p: any) => p.id === prod.id || p.sku_code?.toLowerCase() === prod.id || p.name?.toLowerCase().includes(prod.id)
        );
        const conf = SUPPLIER_CONFIG[prod.id] || {
          leadTime: 20,
          supplier: 'Fornecedor Principal',
          phone: '5585999990000',
          moq: 100,
          cost: 50.00,
        };

        const stockP = Number(dbMatch?.stock_p ?? 0);
        const stockM = Number(dbMatch?.stock_m ?? 0);
        const stockG = Number(dbMatch?.stock_g ?? 0);
        const stockGG = Number(dbMatch?.stock_gg ?? 0);
        const stockTU = Number(dbMatch?.stock_tu ?? 0);

        const totalStock = prod.isOneSize ? stockTU : (stockP + stockM + stockG + stockGG);

        const soldIn30Days = (orderItems || [])
          .filter((oi: any) => oi.product_id === prod.id || oi.product_id === dbMatch?.id)
          .reduce((sum: number, oi: any) => sum + (Number(oi.quantity) || 1), 0);

        const dailyVelocity = soldIn30Days > 0 ? Number((soldIn30Days / 30).toFixed(2)) : 1.5;
        const daysOfInventory = dailyVelocity > 0 ? Math.floor(totalStock / dailyVelocity) : 999;

        return {
          id: prod.id,
          dbId: dbMatch?.id,
          name: prod.name,
          category: prod.category,
          price: prod.price,
          isOneSize: prod.isOneSize || false,
          costEstimate: conf.cost,
          leadTimeDays: conf.leadTime,
          supplierName: conf.supplier,
          supplierPhone: conf.phone,
          moq: conf.moq,
          dailyVelocity,
          daysOfInventory,
          stock: {
            P: stockP,
            M: stockM,
            G: stockG,
            GG: stockGG,
            TU: stockTU,
          },
        };
      });

      setInventory(items);
    } catch (e) {
      console.error('Erro ao mapear estoque:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    initializeInventory();
  }, []);

  const formatBRL = (val: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0);

  // Totais do Galpão
  const totalUnits = inventory.reduce((acc, curr) => {
    if (curr.isOneSize) return acc + curr.stock.TU;
    return acc + curr.stock.P + curr.stock.M + curr.stock.G + curr.stock.GG;
  }, 0);

  const totalCostValuation = inventory.reduce((acc, curr) => {
    const units = curr.isOneSize ? curr.stock.TU : (curr.stock.P + curr.stock.M + curr.stock.G + curr.stock.GG);
    return acc + (units * curr.costEstimate);
  }, 0);

  const totalMarketValuation = inventory.reduce((acc, curr) => {
    const units = curr.isOneSize ? curr.stock.TU : (curr.stock.P + curr.stock.M + curr.stock.G + curr.stock.GG);
    const cleanPrice = Number(curr.price.replace('R$', '').replace('.', '').replace(',', '.').trim()) || 0;
    return acc + (units * cleanPrice);
  }, 0);

  const itensCriticos = inventory.filter(i => i.daysOfInventory <= i.leadTimeDays).length;

  // Abertura e gravação do CRUD de saldo
  const handleOpenEntry = (item: InventoryItem) => {
    setSelectedProduct(item);
    setEntrySize(item.isOneSize ? 'TU' : 'M');
    setEntryQuantity(10);
    setEntryModalOpen(true);
  };

  const handleApplyEntry = async () => {
    if (!selectedProduct) return;
    setSavingStock(true);

    const updatedStock = {
      ...selectedProduct.stock,
      [entrySize]: Math.max(0, selectedProduct.stock[entrySize as keyof typeof selectedProduct.stock] + Number(entryQuantity)),
    };

    const newTotal = selectedProduct.isOneSize
      ? updatedStock.TU
      : updatedStock.P + updatedStock.M + updatedStock.G + updatedStock.GG;

    try {
      // Atualiza no Supabase via API protegida caso exista registro correspondente
      if (selectedProduct.dbId) {
        await fetch('/api/cortex/products', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: selectedProduct.dbId,
            stock_p: updatedStock.P,
            stock_m: updatedStock.M,
            stock_g: updatedStock.G,
            stock_gg: updatedStock.GG,
            stock_tu: updatedStock.TU,
            stock: newTotal,
          }),
        });
      }

      setInventory(prev =>
        prev.map(item => {
          if (item.id === selectedProduct.id) {
            const newDays = item.dailyVelocity > 0 ? Math.floor(newTotal / item.dailyVelocity) : 999;
            return {
              ...item,
              stock: updatedStock,
              daysOfInventory: newDays,
            };
          }
          return item;
        })
      );

      setEntryModalOpen(false);
    } catch (err) {
      console.error('Erro ao salvar ajuste de estoque:', err);
      alert('Falha ao sincronizar ajuste de estoque com o servidor.');
    } finally {
      setSavingStock(false);
    }
  };

  // Gera mensagem formatada para o WhatsApp da Facção
  const generateWhatsAppLink = (item: InventoryItem) => {
    const suggestedUnits = Math.max(item.moq, Math.ceil(item.dailyVelocity * 30));
    const gradeSplit = item.isOneSize
      ? `${suggestedUnits} un Tamanho Único`
      : `${Math.round(suggestedUnits * 0.15)}P / ${Math.round(suggestedUnits * 0.45)}M / ${Math.round(suggestedUnits * 0.30)}G / ${Math.round(suggestedUnits * 0.10)}GG`;

    const message = encodeURIComponent(
      `Olá ${item.supplierName}, aqui é da LaRomme.\n` +
      `Gostaríamos de abrir uma nova Ordem de Produção preventiva para o artefato *${item.name}*.\n\n` +
      `• *Volume Sugerido:* ${suggestedUnits} peças\n` +
      `• *Grade:* ${gradeSplit}\n` +
      `• *Lead Time Alvo:* ${item.leadTimeDays} dias úteis\n\n` +
      `Por favor, confirme a disponibilidade de tecido/fiação e previsão de entrega.`
    );

    return `https://wa.me/${item.supplierPhone}?text=${message}`;
  };

  return (
    <div className="space-y-6 pb-12 font-sans text-zinc-900">

      {/* CABEÇALHO LIGHT MODE EXECUTIVO */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-zinc-200 pb-5">
        <div>
          <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase font-bold block mb-1">
            OPERACIONAL & WMS • GALPÃO DE FORTALEZA
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 font-serif uppercase">
            Matriz de Saldo, Giro & Reposição
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Controle Dimensional (P / M / G / GG / TU), Taxa de Queima Diária e Acionamento de OPs
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={initializeInventory}
            disabled={loading}
            className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white rounded text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 disabled:opacity-50 shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Sincronizar WMS</span>
          </button>
        </div>
      </div>

      {/* KPIS DE VALUATION, GIRO E RUPTURA */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-lg border border-zinc-200 bg-white shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-500">
              Volume Físico Total
            </span>
            <Box className="w-4 h-4 text-zinc-400" />
          </div>
          <div className="text-3xl font-bold text-zinc-900 font-mono tracking-tight">
            {totalUnits} <span className="text-sm font-normal text-zinc-400">un.</span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-1 font-mono">
            {totalUnits === 0 ? 'Aguardando entrada de lote' : 'Saldos aptos para expedição'}
          </p>
        </div>

        <div className="p-5 rounded-lg border border-zinc-200 bg-white shadow-sm flex flex-col justify-between">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-500 block mb-2">
            Capital Imobilizado
          </span>
          <div className="text-3xl font-bold text-zinc-800 font-mono tracking-tight">
            {formatBRL(totalCostValuation)}
          </div>
          <p className="text-[11px] text-zinc-500 mt-1 font-mono">
            Base: Custo de malharia e facção
          </p>
        </div>

        <div className="p-5 rounded-lg border border-zinc-200 bg-white shadow-sm flex flex-col justify-between">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-700 block mb-2">
            Potencial de Venda (VGV)
          </span>
          <div className="text-3xl font-bold text-emerald-700 font-mono tracking-tight">
            {formatBRL(totalMarketValuation)}
          </div>
          <p className="text-[11px] text-zinc-500 mt-1 font-mono">
            Valor bruto na vitrine
          </p>
        </div>

        <div className={`p-5 rounded-lg border shadow-sm flex flex-col justify-between ${
          itensCriticos > 0 ? 'bg-rose-50 border-rose-200' : 'bg-white border-zinc-200'
        }`}>
          <div className="flex justify-between items-center mb-2">
            <span className={`text-xs font-mono font-bold uppercase tracking-wider ${
              itensCriticos > 0 ? 'text-rose-700' : 'text-zinc-500'
            }`}>
              Ponto de Reposição
            </span>
            <AlertCircle className={`w-4 h-4 ${itensCriticos > 0 ? 'text-rose-600' : 'text-zinc-400'}`} />
          </div>
          <div className={`text-3xl font-bold font-mono tracking-tight ${
            itensCriticos > 0 ? 'text-rose-700' : 'text-zinc-900'
          }`}>
            {itensCriticos} <span className="text-sm font-normal text-zinc-500">alertas</span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-1 font-mono">
            Cobertura menor que Lead Time
          </p>
        </div>
      </div>

      {/* MATRIZ UNIFICADA: SALDO DIMENSIONAL + VELOCIDADE + AÇÕES CRUD/OP */}
      <div className="bg-white rounded-lg border border-zinc-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-200 bg-zinc-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <h2 className="text-xs font-bold text-zinc-900 tracking-widest uppercase flex items-center gap-2">
            <Box className="w-4 h-4 text-zinc-600" /> Matriz de Inventário, Giro & Cobertura
          </h2>
          <span className="text-[10px] font-mono text-zinc-500 uppercase">
            Drop 01 // Sistema Origo
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-600 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-5 py-3.5 font-bold">Artefato</th>
                <th className="px-3 py-3.5 font-bold text-center">P</th>
                <th className="px-3 py-3.5 font-bold text-center">M</th>
                <th className="px-3 py-3.5 font-bold text-center">G</th>
                <th className="px-3 py-3.5 font-bold text-center">GG</th>
                <th className="px-3 py-3.5 font-bold text-center">TU</th>
                <th className="px-4 py-3.5 font-bold text-right">Saldo</th>
                <th className="px-4 py-3.5 font-bold text-center">Ritmo / Giro</th>
                <th className="px-4 py-3.5 font-bold text-center">Status ROP</th>
                <th className="px-5 py-3.5 font-bold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {inventory.map((item) => {
                const totalItem = item.isOneSize
                  ? item.stock.TU
                  : (item.stock.P + item.stock.M + item.stock.G + item.stock.GG);

                const isRuptura = item.daysOfInventory <= item.leadTimeDays || totalItem === 0;
                const isAtencao = item.daysOfInventory > item.leadTimeDays && item.daysOfInventory <= (item.leadTimeDays + 15);

                return (
                  <tr key={item.id} className="hover:bg-zinc-50/80 transition-colors">
                    <td className="px-5 py-4">
                      <span className="font-bold font-sans text-sm text-zinc-900 block uppercase">
                        {item.name}
                      </span>
                      <span className="text-[10px] text-zinc-500 block">
                        {item.category} • Custo: {formatBRL(item.costEstimate)}
                      </span>
                    </td>

                    {item.isOneSize ? (
                      <>
                        <td className="px-3 py-4 text-center text-zinc-300">—</td>
                        <td className="px-3 py-4 text-center text-zinc-300">—</td>
                        <td className="px-3 py-4 text-center text-zinc-300">—</td>
                        <td className="px-3 py-4 text-center text-zinc-300">—</td>
                        <td className="px-3 py-4 text-center font-bold text-zinc-900">{item.stock.TU}</td>
                      </>
                    ) : (
                      <>
                        <td className="px-3 py-4 text-center font-bold text-zinc-900">{item.stock.P}</td>
                        <td className="px-3 py-4 text-center font-bold text-zinc-900">{item.stock.M}</td>
                        <td className="px-3 py-4 text-center font-bold text-zinc-900">{item.stock.G}</td>
                        <td className="px-3 py-4 text-center font-bold text-zinc-900">{item.stock.GG}</td>
                        <td className="px-3 py-4 text-center text-zinc-300">—</td>
                      </>
                    )}

                    <td className="px-4 py-4 text-right font-black text-sm text-zinc-900 tabular-nums">
                      {totalItem} un.
                    </td>

                    <td className="px-4 py-4 text-center">
                      <span className="font-bold text-zinc-900 block">{item.dailyVelocity} un/dia</span>
                      <span className={`text-[10px] font-bold ${
                        isRuptura ? 'text-rose-600' : isAtencao ? 'text-amber-600' : 'text-emerald-600'
                      }`}>
                        {item.daysOfInventory} dias restantes
                      </span>
                    </td>

                    <td className="px-4 py-4 text-center">
                      {isRuptura ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200">
                          <TrendingDown className="w-3 h-3" /> Repor Urgente
                        </span>
                      ) : isAtencao ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200">
                          <AlertCircle className="w-3 h-3" /> Atenção
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" /> Saudável
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEntry(item)}
                          className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-800 bg-zinc-100 hover:bg-zinc-200 border border-zinc-300 rounded transition-colors inline-flex items-center gap-1"
                          title="Entrada ou baixa manual de peças"
                        >
                          <PackagePlus className="w-3 h-3 text-zinc-700" />
                          <span>Saldo</span>
                        </button>

                        <button
                          onClick={() => setSelectedRepor(item)}
                          className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white bg-zinc-900 hover:bg-zinc-800 rounded transition-colors inline-flex items-center gap-1 shadow-xs"
                          title="Gerar Ordem de Produção via WhatsApp"
                        >
                          <MessageSquare className="w-3 h-3 text-emerald-400" />
                          <span>Repor OP</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: AJUSTE MANUAL DE SALDO (CRUD) */}
      {entryModalOpen && selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-zinc-200 p-6 max-w-md w-full shadow-xl space-y-5 text-zinc-900">
            <div className="flex justify-between items-center border-b border-zinc-100 pb-3">
              <div>
                <h3 className="font-serif text-lg font-bold uppercase text-zinc-900">
                  Ajuste de Saldo • {selectedProduct.name}
                </h3>
                <span className="text-[10px] font-mono text-zinc-500">Entrada ou Retirada de Peças no Galpão</span>
              </div>
              <button onClick={() => setEntryModalOpen(false)} className="text-zinc-400 hover:text-zinc-700 font-mono text-sm">
                ✕
              </button>
            </div>

            <div className="space-y-4 font-mono text-xs">
              <div>
                <label className="block text-zinc-600 mb-1.5 uppercase font-bold">Grade / Tamanho:</label>
                {selectedProduct.isOneSize ? (
                  <div className="p-2.5 bg-zinc-100 border border-zinc-200 text-zinc-800 font-bold rounded">
                    TAMANHO ÚNICO (TU) — Atual: {selectedProduct.stock.TU} un.
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2">
                    {(['P', 'M', 'G', 'GG'] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setEntrySize(sz)}
                        className={`py-2 text-center rounded border font-bold transition-all ${
                          entrySize === sz
                            ? 'bg-zinc-900 text-white border-zinc-900'
                            : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:border-zinc-400'
                        }`}
                      >
                        {sz} ({selectedProduct.stock[sz]})
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-zinc-600 mb-1.5 uppercase font-bold">Quantidade a Adicionar (+ / -):</label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEntryQuantity(prev => prev - 5)}
                    className="p-2.5 bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 rounded font-bold text-zinc-800"
                  >
                    -5
                  </button>
                  <input
                    type="number"
                    value={entryQuantity}
                    onChange={(e) => setEntryQuantity(Number(e.target.value))}
                    className="flex-1 p-2.5 bg-zinc-50 border border-zinc-200 rounded font-bold text-center text-sm text-zinc-900 focus:outline-none focus:border-zinc-900"
                  />
                  <button
                    type="button"
                    onClick={() => setEntryQuantity(prev => prev + 5)}
                    className="p-2.5 bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 rounded font-bold text-zinc-800"
                  >
                    +5
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEntryModalOpen(false)}
                className="px-4 py-2 border border-zinc-200 text-zinc-600 rounded text-xs font-bold uppercase tracking-wider hover:bg-zinc-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={savingStock}
                onClick={handleApplyEntry}
                className="px-5 py-2 bg-zinc-900 hover:bg-zinc-800 text-white rounded text-xs font-bold uppercase tracking-wider transition-colors shadow-sm inline-flex items-center gap-2 disabled:opacity-50"
              >
                {savingStock && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Confirmar Ajuste</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: REPOSIÇÃO INTELIGENTE & WHATSAPP PARA FACÇÃO */}
      {selectedRepor && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-zinc-200 w-full max-w-lg p-6 md:p-8 rounded-lg shadow-xl space-y-6 text-zinc-900">
            <div className="flex justify-between items-start border-b border-zinc-100 pb-4">
              <div>
                <span className="text-[10px] font-mono uppercase text-zinc-500 tracking-widest block">ORDEM DE PRODUÇÃO DIRETA</span>
                <h3 className="font-serif text-2xl font-bold uppercase text-zinc-900">{selectedRepor.name}</h3>
              </div>
              <button
                onClick={() => setSelectedRepor(null)}
                className="text-zinc-400 hover:text-zinc-700 font-mono text-sm"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="flex justify-between text-zinc-600 border-b border-zinc-100 pb-2">
                <span>Parceiro / Facção:</span>
                <span className="text-zinc-900 font-bold">{selectedRepor.supplierName}</span>
              </div>
              <div className="flex justify-between text-zinc-600 border-b border-zinc-100 pb-2">
                <span>Lead Time de Produção:</span>
                <span className="text-zinc-900 font-bold">{selectedRepor.leadTimeDays} dias úteis</span>
              </div>
              <div className="flex justify-between text-zinc-600 border-b border-zinc-100 pb-2">
                <span>Lote Mínimo da Oficina (MOQ):</span>
                <span className="text-zinc-900 font-bold">{selectedRepor.moq} unidades</span>
              </div>
              <div className="flex justify-between text-zinc-600 border-b border-zinc-100 pb-2">
                <span>Custo de Confecção Unitário:</span>
                <span className="text-zinc-900 font-bold">{formatBRL(selectedRepor.costEstimate)}</span>
              </div>
              <div className="flex justify-between text-zinc-900 font-bold pt-2">
                <span>Investimento Previsto (Sinal 50%):</span>
                <span className="text-emerald-700 font-mono text-sm">
                  {formatBRL((selectedRepor.moq * selectedRepor.costEstimate) * 0.5)}
                </span>
              </div>
            </div>

            <div className="p-4 bg-zinc-50 border border-zinc-200 rounded space-y-2">
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block">Prévia da Mensagem Gerada</span>
              <p className="text-xs text-zinc-700 font-sans italic leading-relaxed">
                &quot;Olá {selectedRepor.supplierName}, gostaríamos de abrir uma OP preventiva para {selectedRepor.name} com {selectedRepor.moq} unidades para entrega em {selectedRepor.leadTimeDays} dias...&quot;
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <a
                href={generateWhatsAppLink(selectedRepor)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setSelectedRepor(null)}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-widest text-center rounded transition-all flex items-center justify-center gap-2 shadow-sm"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Disparar no WhatsApp</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setSelectedRepor(null)}
                className="px-5 py-3 bg-zinc-100 text-zinc-700 hover:bg-zinc-200 border border-zinc-200 text-xs font-bold uppercase tracking-wider rounded"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}