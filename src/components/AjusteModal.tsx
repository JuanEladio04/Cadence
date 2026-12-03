'use client';

import React, { useState } from 'react';
import type {
  Ajuste,
  AppState,
  DecisionAjuste,
  ListaAmpliableKey,
  ResultadoAjuste,
} from '../types';
import {
  DECISIONES_AJUSTE_FIJOS,
  RESULTADOS_AJUSTE_FIJOS,
  TEXTOS,
} from '../utils/constants';
import { getVisibleOptions } from '../utils/rules';
import OptionButtonGroup from './OptionButtonGroup';
import PanelShell from './PanelShell';

interface AjusteModalProps {
  index: number;
  ajuste: Ajuste;
  state: AppState;
  readOnly?: boolean;
  isTop?: boolean;
  onSave: (index: number, next: Ajuste) => void;
  onAddCustomOption: (
    lista: ListaAmpliableKey,
    raw: string
  ) => { status: 'added' | 'duplicate' | 'invalid'; value: string };
  onClose: () => void;
}

export default function AjusteModal({
  index,
  ajuste,
  state,
  readOnly = false,
  isTop = true,
  onSave,
  onAddCustomOption,
  onClose,
}: AjusteModalProps) {
  const [draft, setDraft] = useState<Ajuste>({ ...ajuste });
  const canales = getVisibleOptions(state, 'canal');

  return (
    <PanelShell
      title={draft.queCambio.trim() || `Ajuste ${index + 1}`}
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
          <label htmlFor="aj-que" className="block text-sm font-semibold text-[#121212]">
            Qué cambio (el ajuste)
          </label>
          <input
            id="aj-que"
            type="text"
            disabled={readOnly}
            value={draft.queCambio}
            onChange={(e) => setDraft((d) => ({ ...d, queCambio: e.target.value }))}
            className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#a39c8e] text-base text-[#121212] bg-white disabled:bg-[#ede6d8]/50 focus:border-[#b8913f]"
          />
        </div>

        <OptionButtonGroup
          label="Canal"
          options={canales}
          value={draft.canal}
          disabled={readOnly}
          allowCustom={!readOnly}
          customPlaceholder={TEXTOS.O_ESCRIBE.canal}
          otherLabel="Otro"
          onAddCustom={(raw) => onAddCustomOption('canal', raw)}
          onChange={(val) => setDraft((d) => ({ ...d, canal: val }))}
        />

        <div className="space-y-1.5">
          <label htmlFor="aj-en" className="block text-sm font-semibold text-[#121212]">
            En qué publicaciones
          </label>
          <input
            id="aj-en"
            type="text"
            disabled={readOnly}
            value={draft.enQuePublicaciones}
            onChange={(e) => setDraft((d) => ({ ...d, enQuePublicaciones: e.target.value }))}
            className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#a39c8e] text-base text-[#121212] bg-white disabled:bg-[#ede6d8]/50 focus:border-[#b8913f]"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="aj-porque" className="block text-sm font-semibold text-[#121212]">
            Por qué: de qué dato sale
          </label>
          <input
            id="aj-porque"
            type="text"
            disabled={readOnly}
            value={draft.porQue}
            onChange={(e) => setDraft((d) => ({ ...d, porQue: e.target.value }))}
            className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#a39c8e] text-base text-[#121212] bg-white disabled:bg-[#ede6d8]/50 focus:border-[#b8913f]"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="aj-como" className="block text-sm font-semibold text-[#121212]">
            Cómo sabré si funciona
          </label>
          <input
            id="aj-como"
            type="text"
            disabled={readOnly}
            value={draft.comoSabre}
            onChange={(e) => setDraft((d) => ({ ...d, comoSabre: e.target.value }))}
            className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#a39c8e] text-base text-[#121212] bg-white disabled:bg-[#ede6d8]/50 focus:border-[#b8913f]"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="aj-cuando" className="block text-sm font-semibold text-[#121212]">
            Cuándo lo reviso
          </label>
          <input
            id="aj-cuando"
            type="text"
            disabled={readOnly}
            value={draft.cuandoReviso}
            onChange={(e) => setDraft((d) => ({ ...d, cuandoReviso: e.target.value }))}
            className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#a39c8e] text-base text-[#121212] bg-white disabled:bg-[#ede6d8]/50 focus:border-[#b8913f]"
          />
        </div>

        <OptionButtonGroup
          label="Resultado"
          options={RESULTADOS_AJUSTE_FIJOS}
          value={draft.resultado}
          disabled={readOnly}
          onChange={(val) =>
            setDraft((d) => ({ ...d, resultado: val as ResultadoAjuste | '' }))
          }
        />

        <OptionButtonGroup
          label="Decisión"
          options={DECISIONES_AJUSTE_FIJOS}
          value={draft.decision}
          disabled={readOnly}
          onChange={(val) =>
            setDraft((d) => ({ ...d, decision: val as DecisionAjuste | '' }))
          }
        />
      </div>
    </PanelShell>
  );
}
