'use client';

import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Trash2, X, CheckCircle2 } from 'lucide-react';

interface ProductionBatch {
  id: string;
  opCode: string;
  productName: string;
  supplier: string;
  stage: 'CORTE' | 'COSTURA' | 'ESTAMPARIA' | 'REVISAO' | 'ENTRADA_WMS';
  targetDate: string;
  units: number;
}

const INITIAL_BATCHES: ProductionBatch[] = [
  { id: '1', opCode: 'OP-2026-001', productName: 'VESTIGIUM BOXY (Algodão 260g)', supplier: 'Facção Ceará Têxtil', stage: 'COSTURA', targetDate: '2026-12-18', units: 50 },
  { id: '2', opCode: 'OP-2026-002', productName: 'TENAX T-SHIRT (Poliamida Náutica)', supplier: 'Malharia Performance Sol', stage: 'ESTAMPARIA', targetDate: '2026-12-20', units: 40 },
  { id: '3', opCode: 'OP-2026-003', productName: 'UMBRA 5-PANEL (Ripstop)', supplier: 'Estúdio Headwear 5-Panel', stage: 'REVISAO', targetDate: '2026-12-14', units: 30 },
];

export default function CortexCronogramaPage() {
  const [batches, setBatches] = useState<ProductionBatch[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [productName, setProductName] = useState('VESTIGIUM BOXY (Algodão 260g)');
  const [supplier, setSupplier] = useState('Facção Ceará Têxtil');
  const [units, setUnits] = useState('50');
  const [targetDate, setTargetDate] = useState('2026-12-22');

  useEffect(() => {
    const saved = localStorage.getItem('laromme_cronograma_v2');
    setBatches(saved ? JSON.parse(saved) : INITIAL_BATCHES);
  }, []);

  const saveBatches = (updated: ProductionBatch[]) => {
    setBatches(updated);
    localStorage.setItem('laromme_cronograma_v2', JSON.stringify(updated));
  };

  const advanceStage = (id: string) => {
    const stages: ProductionBatch['stage'][] = ['CORTE', 'COSTURA', 'ESTAMPARIA', 'REVISAO', 'ENTRADA_WMS'];
    const updated = batches.map(b => {
      if (b.id === id) {
        const currentIndex = stages.indexOf(b.stage);
        const nextStage = stages[Math.min(currentIndex + 1, stages.length - 1)];
        return { ...b, stage: nextStage };
      }
      return b;
    });
    saveBatches(updated);
  };

  const deleteBatch = (id: string) => {
    if (confirm('Remover esta Ordem de Produção do cronograma?')) {
      saveBatches(batches.filter(b => b.id !== id));
    }
  };

  const handleCreateOP = (e: React.FormEvent) => {
    e.preventDefault();
    const nextNum = String(batches.length + 1).padStart(3, '0');
    const newBatch: ProductionBatch = {
      id: Date.now().toString(),
      opCode: `OP-2026-${nextNum}`,
      productName,
      supplier: supplier.trim() || 'Facção Parceira',
      stage: 'CORTE',
      targetDate,
      units: Math.max(1, parseInt(units) || 30),
    };
    saveBatches([...batches, newBatch]);
    setIsModalOpen(false);
  };

  const totalUnitsInProduction = batches
    .filter(b => b.stage !== 'ENTRADA_WMS')
    .reduce((acc, b) => acc + b.units, 0);

  return (
    <div className="space-y-6 pb-12 font-sans bg-transparent">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-zinc-200 pb-5">
        <div>
          <span className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
            ESTEIRA FABRIL & CONTROLE DE PRAZOS
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 uppercase">
            Cronograma de Produção & OPs
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Linha do Tempo Visual dos Lotes em Confecção nas Facções de Fortaleza ({totalUnitsInProduction} peças em trânsito fabril)
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white rounded text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Nova Ordem (OP)</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 font-mono text-xs">
        {(['CORTE', 'COSTURA', 'ESTAMPARIA', 'REVISAO', 'ENTRADA_WMS'] as const).map((stg) => {
          const inThisStage = batches.filter(b => b.stage === stg);
          return (
            <div key={stg} className="bg-white border border-zinc-200 rounded-lg p-4 shadow-sm flex flex-col min-h-[320px]">
              <div className="flex justify-between items-center border-b border-zinc-100 pb-2 mb-3">
                <span className="font-bold text-[10px] text-zinc-900 tracking-wider">{stg.replace('_', ' ')}</span>
                <span className="text-[10px] bg-zinc-100 px-1.5 py-0.5 rounded font-bold text-zinc-600">{inThisStage.length}</span>
              </div>

              <div className="space-y-3 flex-1">
                {inThisStage.map(b => (
                  <div key={b.id} className="p-3 bg-zinc-50 border border-zinc-200 rounded space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-bold text-zinc-500">{b.opCode}</span>
                      <button
                        onClick={() => deleteBatch(b.id)}
                        className="text-zinc-400 hover:text-rose-600"
                        title="Excluir OP"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                    <p className="font-bold font-sans text-xs text-zinc-900 leading-tight">{b.productName}</p>
                    <span className="text-[10px] text-zinc-500 block truncate">{b.supplier}</span>
                    <div className="flex justify-between items-center text-[10px] text-zinc-600 pt-1 border-t border-zinc-200">
                      <span className="font-bold">{b.units} un.</span>
                      <span>{b.targetDate}</span>
                    </div>
                    {b.stage !== 'ENTRADA_WMS' ? (
                      <button
                        onClick={() => advanceStage(b.id)}
                        className="w-full mt-2 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded text-[10px] font-bold uppercase tracking-wider transition-colors"
                      >
                        Avançar Etapa ➔
                      </button>
                    ) : (
                      <div className="w-full mt-2 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded text-[10px] font-bold uppercase tracking-wider text-center flex items-center justify-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Liberado p/ WMS
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL NOVA ORDEM DE PRODUÇÃO */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-zinc-200 p-6 max-w-md w-full shadow-xl space-y-4 font-mono text-xs text-zinc-900">
            <div className="flex justify-between items-center border-b border-zinc-100 pb-3">
              <h3 className="font-serif text-base font-bold uppercase text-zinc-900">Abrir Ordem de Produção</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-zinc-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateOP} className="space-y-4">
              <div>
                <label className="block text-zinc-600 mb-1 uppercase font-bold">Artefato:</label>
                <select
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="w-full p-2.5 bg-zinc-50 border border-zinc-200 rounded text-xs focus:outline-none focus:border-zinc-900"
                >
                  <option value="VESTIGIUM BOXY (Algodão 260g)">VESTIGIUM BOXY (Algodão 260g)</option>
                  <option value="TENAX T-SHIRT (Poliamida Náutica)">TENAX T-SHIRT (Poliamida Náutica)</option>
                  <option value="LIBERTAS TANK (Microfibra)">LIBERTAS TANK (Microfibra)</option>
                  <option value="UMBRA 5-PANEL (Ripstop)">UMBRA 5-PANEL (Ripstop)</option>
                </select>
              </div>

              <div>
                <label className="block text-zinc-600 mb-1 uppercase font-bold">Facção / Oficina Responsável:</label>
                <input
                  type="text"
                  required
                  value={supplier}
                  onChange={(e) => setSupplier(e.target.value)}
                  className="w-full p-2.5 bg-zinc-50 border border-zinc-200 rounded font-sans text-xs focus:outline-none focus:border-zinc-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-600 mb-1 uppercase font-bold">Volume (peças):</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={units}
                    onChange={(e) => setUnits(e.target.value)}
                    className="w-full p-2.5 bg-zinc-50 border border-zinc-200 rounded text-xs focus:outline-none focus:border-zinc-900"
                  />
                </div>
                <div>
                  <label className="block text-zinc-600 mb-1 uppercase font-bold">Data Alvo Entrega:</label>
                  <input
                    type="date"
                    required
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full p-2.5 bg-zinc-50 border border-zinc-200 rounded text-xs focus:outline-none focus:border-zinc-900"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border border-zinc-200 text-zinc-600 rounded font-bold uppercase">
                  Cancelar
                </button>
                <button type="submit" className="px-5 py-2 bg-zinc-900 text-white font-bold uppercase rounded">
                  Criar OP
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}