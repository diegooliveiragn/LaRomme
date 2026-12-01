'use client';

import React, { useState, useEffect } from 'react';
import { Layers, Scissors, Ruler, Download, Edit3, Check, RotateCcw, Package } from 'lucide-react';
import { PRODUCTS } from '@/data/products';

interface MeasureRow {
  tamanho: string;
  torax: string;
  comprimento: string;
  manga: string;
}

interface TechSpec {
  fio: string;
  modelagem: string;
  toque: string;
  acabamentos: string;
  aviamentos: string;
  tabelaMedidas: MeasureRow[];
}

const DEFAULT_TECH_SPECS: Record<string, TechSpec> = {
  vestigium: {
    fio: 'Algodão Penteado 26.1 (260 g/m²)',
    modelagem: 'Boxy Utilitária (Ombro deslocado, gola canelada 3.0cm pespontada)',
    toque: 'Toque frio, pré-encolhido em lavanderia industrial',
    acabamentos: 'Etiqueta interna em termocolante flat (zero atrito com a nuca)',
    aviamentos: 'Ribana canelada 2x1 tingida no tom • Tag kraft 350g + pino nylon preto • Saco fosco zip-lock',
    tabelaMedidas: [
      { tamanho: 'P', torax: '56 cm', comprimento: '70 cm', manga: '22 cm' },
      { tamanho: 'M', torax: '58 cm', comprimento: '72 cm', manga: '23 cm' },
      { tamanho: 'G', torax: '61 cm', comprimento: '74 cm', manga: '24 cm' },
      { tamanho: 'GG', torax: '64 cm', comprimento: '76 cm', manga: '25 cm' },
    ],
  },
  tenax: {
    fio: 'Poliamida Náutica c/ Elastano (180 g/m²)',
    modelagem: 'Athletic Aerodinâmica (Corte rente ao corpo para mobilidade)',
    toque: 'Efeito gelado instantâneo com secagem rápida (Quick-Dry)',
    acabamentos: 'Logo refletivo 3M no peito e costura flatlock anti-assadura',
    aviamentos: 'Fio texturizado de poliamida • Transfer refletivo prata • Tag técnica + embalagem individual',
    tabelaMedidas: [
      { tamanho: 'P', torax: '50 cm', comprimento: '69 cm', manga: '20 cm' },
      { tamanho: 'M', torax: '53 cm', comprimento: '71 cm', manga: '21 cm' },
      { tamanho: 'G', torax: '56 cm', comprimento: '73 cm', manga: '22 cm' },
      { tamanho: 'GG', torax: '59 cm', comprimento: '75 cm', manga: '23 cm' },
    ],
  },
  libertas: {
    fio: 'Microfibra Perfurada (140 g/m²)',
    modelagem: 'Tank Esportiva (Cava profunda anatômica)',
    toque: 'Ventilação contínua para quadras de areia e corrida',
    acabamentos: 'Gola estreita e acabamento em viés duplo',
    aviamentos: 'Viés do próprio tecido • Termocolante interno de tamanho • Tag oficial LaRomme',
    tabelaMedidas: [
      { tamanho: 'P', torax: '48 cm', comprimento: '68 cm', manga: '—' },
      { tamanho: 'M', torax: '51 cm', comprimento: '70 cm', manga: '—' },
      { tamanho: 'G', torax: '54 cm', comprimento: '72 cm', manga: '—' },
      { tamanho: 'GG', torax: '57 cm', comprimento: '74 cm', manga: '—' },
    ],
  },
  umbra: {
    fio: 'Ripstop Técnico Resistente à Água',
    modelagem: '5-Panel Estruturado com aba semi-curva',
    toque: 'Leveza total com fecho traseiro em fita de nylon e presilha fosca',
    acabamentos: 'Carimbo lateral termocolante e ilhoses bordados de respiro',
    aviamentos: 'Aba flexível EVA • Carneira interna absorvente • Fivela engate rápido preto fosco',
    tabelaMedidas: [
      { tamanho: 'TU', torax: 'Circunferência Ajustável (54 a 61 cm)', comprimento: 'Profundidade 16 cm', manga: '—' },
    ],
  },
};

export default function CortexTechPackPage() {
  const [selectedSlug, setSelectedSlug] = useState<string>('vestigium');
  const [specsMap, setSpecsMap] = useState<Record<string, TechSpec>>(DEFAULT_TECH_SPECS);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('laromme_techpacks_v1');
    if (saved) {
      try {
        setSpecsMap({ ...DEFAULT_TECH_SPECS, ...JSON.parse(saved) });
      } catch {
        setSpecsMap(DEFAULT_TECH_SPECS);
      }
    }
  }, []);

  const persistSpecs = (updated: Record<string, TechSpec>) => {
    setSpecsMap(updated);
    localStorage.setItem('laromme_techpacks_v1', JSON.stringify(updated));
  };

  const spec = specsMap[selectedSlug] || DEFAULT_TECH_SPECS['vestigium'];

  const updateField = (field: keyof Omit<TechSpec, 'tabelaMedidas'>, value: string) => {
    const updated = {
      ...specsMap,
      [selectedSlug]: {
        ...spec,
        [field]: value,
      },
    };
    persistSpecs(updated);
  };

  const updateMeasure = (idx: number, field: keyof MeasureRow, value: string) => {
    const newMeasures = spec.tabelaMedidas.map((row, i) => (i === idx ? { ...row, [field]: value } : row));
    const updated = {
      ...specsMap,
      [selectedSlug]: {
        ...spec,
        tabelaMedidas: newMeasures,
      },
    };
    persistSpecs(updated);
  };

  const resetCurrentSpec = () => {
    if (confirm('Restaurar especificações originais deste artefato?')) {
      const updated = {
        ...specsMap,
        [selectedSlug]: DEFAULT_TECH_SPECS[selectedSlug],
      };
      persistSpecs(updated);
      setIsEditing(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 font-sans bg-transparent">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-zinc-200 pb-5">
        <div>
          <span className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
            ENGENHARIA TÊXTIL & MODELAGEM INDUSTRIAL
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 uppercase">
            Tech Pack & Fichas Técnicas
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Especificações Milimétricas de Corte, Fiação, Tolerâncias e Aviamentos para Facções
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isEditing && (
            <button
              onClick={resetCurrentSpec}
              className="px-3 py-1.5 border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600 rounded text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5"
              title="Restaurar ficha padrão"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Padrão</span>
            </button>
          )}

          <button
            onClick={() => setIsEditing(!isEditing)}
            className={`px-3.5 py-1.5 rounded text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-sm ${
              isEditing
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-800'
            }`}
          >
            {isEditing ? <Check className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
            <span>{isEditing ? 'Concluir Edição' : 'Editar Ficha'}</span>
          </button>

          <button
            onClick={() => window.print()}
            className="px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Imprimir Ficha</span>
          </button>
        </div>
      </div>

      {/* SELETOR DE ARTEFATO */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {PRODUCTS.map((prod) => (
          <button
            key={prod.id}
            onClick={() => {
              setSelectedSlug(prod.id);
              setIsEditing(false);
            }}
            className={`p-4 rounded-lg border text-left transition-all font-mono text-xs ${
              selectedSlug === prod.id
                ? 'bg-zinc-900 text-white border-zinc-900 shadow-sm'
                : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400'
            }`}
          >
            <span className="block text-[10px] text-zinc-400 uppercase tracking-widest">{prod.category}</span>
            <span className="font-bold text-sm block mt-1">{prod.name}</span>
          </button>
        ))}
      </div>

      {/* DETALHES TÉCNICOS DA PEÇA SELECIONADA */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white rounded-lg border border-zinc-200 p-6 shadow-sm space-y-4 font-mono text-xs">
          <h2 className="text-xs font-bold font-sans text-zinc-900 uppercase tracking-widest border-b border-zinc-100 pb-2 flex items-center gap-2">
            <Scissors className="w-4 h-4 text-zinc-500" /> Materialidade, Construção & Aviamentos
          </h2>

          <div>
            <span className="text-zinc-400 block text-[10px] uppercase">Fiação / Gramatura:</span>
            {isEditing ? (
              <input
                type="text"
                value={spec.fio}
                onChange={(e) => updateField('fio', e.target.value)}
                className="w-full mt-1 p-2 bg-zinc-50 border border-zinc-300 rounded font-bold text-zinc-900"
              />
            ) : (
              <p className="font-bold text-zinc-900 text-sm mt-0.5">{spec.fio}</p>
            )}
          </div>

          <div>
            <span className="text-zinc-400 block text-[10px] uppercase">Diretriz de Modelagem:</span>
            {isEditing ? (
              <textarea
                rows={2}
                value={spec.modelagem}
                onChange={(e) => updateField('modelagem', e.target.value)}
                className="w-full mt-1 p-2 bg-zinc-50 border border-zinc-300 rounded text-zinc-800"
              />
            ) : (
              <p className="text-zinc-700 leading-relaxed mt-0.5">{spec.modelagem}</p>
            )}
          </div>

          <div>
            <span className="text-zinc-400 block text-[10px] uppercase">Toque Térmico (Fortaleza):</span>
            {isEditing ? (
              <input
                type="text"
                value={spec.toque}
                onChange={(e) => updateField('toque', e.target.value)}
                className="w-full mt-1 p-2 bg-zinc-50 border border-zinc-300 rounded text-zinc-800"
              />
            ) : (
              <p className="text-zinc-700 leading-relaxed mt-0.5">{spec.toque}</p>
            )}
          </div>

          <div>
            <span className="text-zinc-400 block text-[10px] uppercase">Acabamentos Especiais:</span>
            {isEditing ? (
              <input
                type="text"
                value={spec.acabamentos}
                onChange={(e) => updateField('acabamentos', e.target.value)}
                className="w-full mt-1 p-2 bg-zinc-50 border border-zinc-300 rounded text-zinc-800"
              />
            ) : (
              <p className="text-zinc-700 leading-relaxed mt-0.5">{spec.acabamentos}</p>
            )}
          </div>

          <div className="pt-2 border-t border-zinc-100">
            <span className="text-zinc-500 font-bold flex items-center gap-1.5 text-[10px] uppercase">
              <Package className="w-3.5 h-3.5 text-zinc-500" /> Aviamentos & Embalagem (BOM):
            </span>
            {isEditing ? (
              <textarea
                rows={2}
                value={spec.aviamentos}
                onChange={(e) => updateField('aviamentos', e.target.value)}
                className="w-full mt-1 p-2 bg-zinc-50 border border-zinc-300 rounded text-zinc-800"
              />
            ) : (
              <p className="text-zinc-700 leading-relaxed mt-0.5">{spec.aviamentos}</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white rounded-lg border border-zinc-200 shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-zinc-100 bg-zinc-50 flex justify-between items-center">
            <h2 className="text-xs font-bold text-zinc-900 tracking-widest uppercase flex items-center gap-2">
              <Ruler className="w-4 h-4 text-zinc-500" /> Tabela de Medidas Industriais (cm)
            </h2>
            <span className="text-[10px] font-mono text-zinc-500">Tolerância: ± 1.0 cm</span>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 uppercase text-[10px]">
                <tr>
                  <th className="px-5 py-3 font-bold">Grade</th>
                  <th className="px-5 py-3 font-bold">Tórax / Largura</th>
                  <th className="px-5 py-3 font-bold">Comprimento</th>
                  <th className="px-5 py-3 font-bold">Manga</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {spec.tabelaMedidas.map((row, idx) => (
                  <tr key={row.tamanho} className="hover:bg-zinc-50">
                    <td className="px-5 py-3 font-bold text-zinc-900">{row.tamanho}</td>
                    <td className="px-5 py-3 text-zinc-700">
                      {isEditing ? (
                        <input
                          type="text"
                          value={row.torax}
                          onChange={(e) => updateMeasure(idx, 'torax', e.target.value)}
                          className="w-full p-1 bg-zinc-50 border border-zinc-300 rounded text-zinc-900"
                        />
                      ) : (
                        row.torax
                      )}
                    </td>
                    <td className="px-5 py-3 text-zinc-700">
                      {isEditing ? (
                        <input
                          type="text"
                          value={row.comprimento}
                          onChange={(e) => updateMeasure(idx, 'comprimento', e.target.value)}
                          className="w-full p-1 bg-zinc-50 border border-zinc-300 rounded text-zinc-900"
                        />
                      ) : (
                        row.comprimento
                      )}
                    </td>
                    <td className="px-5 py-3 text-zinc-700">
                      {isEditing ? (
                        <input
                          type="text"
                          value={row.manga}
                          onChange={(e) => updateMeasure(idx, 'manga', e.target.value)}
                          className="w-full p-1 bg-zinc-50 border border-zinc-300 rounded text-zinc-900"
                        />
                      ) : (
                        row.manga
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}