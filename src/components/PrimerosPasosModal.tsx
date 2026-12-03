'use client';

import React, { useState } from 'react';
import type { MisDatos } from '../types';
import { TEXTOS } from '../utils/constants';
import { formatShortDateEs, isMondayISO } from '../utils/dates';
import PanelShell from './PanelShell';

interface PrimerosPasosModalProps {
  initialDatos: MisDatos;
  onStart: (datos: Pick<MisDatos, 'proyecto' | 'tiempo' | 'frecuenciaRealista' | 'lunesInicio'>) => void;
  onDismiss: () => void;
  isTop?: boolean;
}

export default function PrimerosPasosModal({
  initialDatos,
  onStart,
  onDismiss,
  isTop = true,
}: PrimerosPasosModalProps) {
  const [proyecto, setProyecto] = useState(initialDatos.proyecto);
  const [tiempo, setTiempo] = useState(initialDatos.tiempo);
  const [frecuenciaStr, setFrecuenciaStr] = useState(
    initialDatos.frecuenciaRealista === null ? '' : String(initialDatos.frecuenciaRealista)
  );
  const [lunesInicio, setLunesInicio] = useState(initialDatos.lunesInicio);
  const [lunesError, setLunesError] = useState('');

  const handleLunesChange = (val: string) => {
    setLunesInicio(val);
    if (!val || !isMondayISO(val)) {
      setLunesError('Elige un lunes.');
    } else {
      setLunesError('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lunesInicio || !isMondayISO(lunesInicio)) {
      setLunesError('Elige un lunes.');
      return;
    }
    let freq: number | null = null;
    if (frecuenciaStr.trim() !== '') {
      const parsed = Math.max(0, Math.min(14, Math.floor(Number(frecuenciaStr))));
      if (!Number.isNaN(parsed)) {
        freq = parsed;
      }
    }
    onStart({
      proyecto: proyecto.trim(),
      tiempo: tiempo.trim(),
      frecuenciaRealista: freq,
      lunesInicio,
    });
  };

  return (
    <PanelShell
      title={TEXTOS.PP_TITULO}
      onClose={onDismiss}
      isTop={isTop}
      maxWidthClass="md:max-w-xl"
      footer={
        <div className="flex justify-end">
          <button
            type="submit"
            form="primeros-pasos-form"
            className="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#005448] text-white text-sm font-semibold hover:bg-[#004238] transition-colors"
          >
            {TEXTOS.PP_BOTON}
          </button>
        </div>
      }
    >
      <form id="primeros-pasos-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="pp-proyecto" className="block text-sm font-semibold text-[#14201E]">
            {TEXTOS.MD_PROYECTO}
          </label>
          <input
            id="pp-proyecto"
            type="text"
            value={proyecto}
            onChange={(e) => setProyecto(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#B5C6BF] text-base text-[#14201E] bg-white focus:border-[#005448]"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="pp-tiempo" className="block text-sm font-semibold text-[#14201E]">
            {TEXTOS.MD_TIEMPO}
          </label>
          <input
            id="pp-tiempo"
            type="text"
            value={tiempo}
            onChange={(e) => setTiempo(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#B5C6BF] text-base text-[#14201E] bg-white focus:border-[#005448]"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="pp-frecuencia" className="block text-sm font-semibold text-[#14201E]">
            {TEXTOS.MD_FRECUENCIA}
          </label>
          <input
            id="pp-frecuencia"
            type="number"
            min={0}
            max={14}
            step={1}
            value={frecuenciaStr}
            onChange={(e) => setFrecuenciaStr(e.target.value)}
            className="w-full sm:w-40 min-h-[44px] px-3 py-2 rounded-lg border border-[#B5C6BF] text-base text-[#14201E] bg-white tabular-nums focus:border-[#005448]"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="pp-lunes" className="block text-sm font-semibold text-[#14201E]">
            {TEXTOS.MD_LUNES}
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <input
              id="pp-lunes"
              type="date"
              min="2020-01-06"
              step={7}
              value={lunesInicio}
              onChange={(e) => handleLunesChange(e.target.value)}
              className="min-h-[44px] px-3 py-2 rounded-lg border border-[#B5C6BF] text-base text-[#14201E] bg-white tabular-nums focus:border-[#005448]"
            />
            {lunesInicio && isMondayISO(lunesInicio) && (
              <span className="text-sm text-[#4A5D58]">
                Lunes {formatShortDateEs(lunesInicio)}
              </span>
            )}
          </div>
          {lunesError && <p className="text-sm text-amber-800">{lunesError}</p>}
        </div>
      </form>
    </PanelShell>
  );
}
