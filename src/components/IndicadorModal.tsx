'use client';

import React, { useState } from 'react';
import type {
  FrecuenciaIndicador,
  Indicador,
  OrigenIndicador,
  SemanaNum,
  TipoIndicador,
} from '../types';
import {
  FRECUENCIAS_INDICADOR_FIJOS,
  ORIGENES_INDICADOR_FIJOS,
  TEXTOS,
  TIPOS_INDICADOR_FIJOS,
} from '../utils/constants';
import { getFechasSemanasIndicadores } from '../utils/rules';
import OptionButtonGroup from './OptionButtonGroup';
import PanelShell from './PanelShell';

interface IndicadorModalProps {
  index: number;
  indicador: Indicador;
  lunesInicio: string;
  readOnly?: boolean;
  isTop?: boolean;
  onSave: (index: number, next: Indicador) => void;
  onClose: () => void;
}

export default function IndicadorModal({
  index,
  indicador,
  lunesInicio,
  readOnly = false,
  isTop = true,
  onSave,
  onClose,
}: IndicadorModalProps) {
  const [draft, setDraft] = useState<Indicador>({ ...indicador });
  const fechasSemanas = getFechasSemanasIndicadores(lunesInicio);

  return (
    <PanelShell
      title={draft.indicador.trim() || `Indicador ${index + 1}`}
      onClose={onClose}
      isTop={isTop}
      maxWidthClass="md:max-w-2xl"
      footer={
        readOnly ? (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-5 py-2 rounded-lg bg-[#1e1d1b] text-[#fbfaf7] text-sm font-semibold hover:bg-[#2e2c29] transition-colors"
            >
              {TEXTOS.H_CERRAR}
            </button>
          </div>
        ) : (
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-lg border border-[#dcd2bf] bg-[#fbfaf7] text-sm font-medium text-[#121212] hover:bg-[#ede6d8] transition-colors"
            >
              {TEXTOS.C_CANCELAR}
            </button>
            <button
              type="button"
              onClick={() => onSave(index, draft)}
              className="min-h-[44px] px-5 py-2 rounded-lg bg-[#1e1d1b] text-[#fbfaf7] text-sm font-semibold hover:bg-[#2e2c29] transition-colors"
            >
              {TEXTOS.C_GUARDAR}
            </button>
          </div>
        )
      }
    >
      <div className="space-y-5">
        <div className="space-y-1.5">
          <label htmlFor="ind-nombre" className="block text-sm font-semibold text-[#121212]">
            Indicador
          </label>
          <input
            id="ind-nombre"
            type="text"
            disabled={readOnly}
            value={draft.indicador}
            onChange={(e) => setDraft((d) => ({ ...d, indicador: e.target.value }))}
            className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#a39c8e] text-base text-[#121212] bg-white disabled:bg-[#ede6d8]/50 focus:border-[#b8913f]"
          />
        </div>

        <OptionButtonGroup
          label="Tipo"
          options={TIPOS_INDICADOR_FIJOS}
          value={draft.tipo}
          disabled={readOnly}
          onChange={(val) => setDraft((d) => ({ ...d, tipo: val as TipoIndicador | '' }))}
        />

        <OptionButtonGroup
          label="De dónde sale"
          options={ORIGENES_INDICADOR_FIJOS}
          value={draft.deDondeSale}
          disabled={readOnly}
          onChange={(val) =>
            setDraft((d) => ({ ...d, deDondeSale: val as OrigenIndicador | '' }))
          }
        />

        <div className="space-y-1.5">
          <label htmlFor="ind-donde" className="block text-sm font-semibold text-[#121212]">
            Dónde lo miro o lo apunto
          </label>
          <input
            id="ind-donde"
            type="text"
            disabled={readOnly}
            value={draft.dondeLoMiro}
            onChange={(e) => setDraft((d) => ({ ...d, dondeLoMiro: e.target.value }))}
            className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#a39c8e] text-base text-[#121212] bg-white disabled:bg-[#ede6d8]/50 focus:border-[#b8913f]"
          />
        </div>

        <OptionButtonGroup
          label="Cada cuánto"
          options={FRECUENCIAS_INDICADOR_FIJOS}
          value={draft.cadaCuanto}
          disabled={readOnly}
          onChange={(val) =>
            setDraft((d) => ({ ...d, cadaCuanto: val as FrecuenciaIndicador | '' }))
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="ind-partida" className="block text-sm font-semibold text-[#121212]">
              Punto de partida
            </label>
            <input
              id="ind-partida"
              type="text"
              disabled={readOnly}
              placeholder="no lo sé"
              value={draft.puntoDePartida}
              onChange={(e) => setDraft((d) => ({ ...d, puntoDePartida: e.target.value }))}
              className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#a39c8e] text-base text-[#121212] bg-white disabled:bg-[#ede6d8]/50 focus:border-[#b8913f]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ind-meta" className="block text-sm font-semibold text-[#121212]">
              Meta
            </label>
            <input
              id="ind-meta"
              type="text"
              disabled={readOnly}
              value={draft.meta}
              onChange={(e) => setDraft((d) => ({ ...d, meta: e.target.value }))}
              className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#a39c8e] text-base text-[#121212] bg-white disabled:bg-[#ede6d8]/50 focus:border-[#b8913f]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          {([1, 2, 3, 4] as SemanaNum[]).map((s) => {
            const key = `semana${s}` as 'semana1' | 'semana2' | 'semana3' | 'semana4';
            return (
              <div key={s} className="space-y-1">
                <label
                  htmlFor={`ind-sem-${s}`}
                  className="block text-sm font-semibold text-[#121212]"
                >
                  Semana {s}
                </label>
                <input
                  id={`ind-sem-${s}`}
                  type="text"
                  disabled={readOnly}
                  value={draft[key]}
                  onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))}
                  className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#a39c8e] text-base text-[#121212] bg-white tabular-nums disabled:bg-[#ede6d8]/50 focus:border-[#b8913f]"
                />
                <p className="text-xs text-[#5e5a52] tabular-nums">{fechasSemanas[s]}</p>
              </div>
            );
          })}
        </div>
      </div>
    </PanelShell>
  );
}
