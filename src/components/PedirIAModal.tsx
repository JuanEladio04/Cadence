'use client';

import React, { useState } from 'react';
import type { AppState, ListaPeticionesKey } from '../types';
import {
  MAX_PETICION_LEN,
  PETICIONES_ANALISIS_FIJAS,
  PETICIONES_SEMANA_FIJAS,
  TEXTOS,
} from '../utils/constants';
import PanelShell from './PanelShell';

interface PedirIAModalProps {
  mode: 'semana' | 'analisis';
  state: AppState;
  readOnly?: boolean;
  isTop?: boolean;
  onConfirmCopy: (opts: {
    peticionTexto: string;
    esSoloDatos: boolean;
    incluirPublicaciones: boolean;
    incluirAjustes: boolean;
    guardarCustom?: { lista: ListaPeticionesKey; texto: string };
  }) => void;
  onClose: () => void;
}

function getShortTitle(text: string): string {
  const clean = text.trim();
  if (clean.length <= 60) return clean;
  return `${clean.slice(0, 57).trim()}…`;
}

export default function PedirIAModal({
  mode,
  state,
  readOnly = false,
  isTop = true,
  onConfirmCopy,
  onClose,
}: PedirIAModalProps) {
  const fijas = mode === 'semana' ? PETICIONES_SEMANA_FIJAS : PETICIONES_ANALISIS_FIJAS;
  const listaKey: ListaPeticionesKey =
    mode === 'semana' ? 'peticionSemana' : 'peticionAnalisis';
  const propias = state.opcionesPropias[listaKey];

  const [selectedId, setSelectedId] = useState<string>(fijas[0].id);
  const [otraText, setOtraText] = useState('');
  const [guardarla, setGuardarla] = useState(true);
  const [incluirPublicaciones, setIncluirPublicaciones] = useState(true);
  const [incluirAjustes, setIncluirAjustes] = useState(true);

  const handleCopy = () => {
    if (selectedId === 'otra') {
      const cleaned = otraText.replace(/\r?\n/g, ' ').trim().slice(0, MAX_PETICION_LEN);
      onConfirmCopy({
        peticionTexto: cleaned,
        esSoloDatos: false,
        incluirPublicaciones,
        incluirAjustes,
        guardarCustom:
          !readOnly && guardarla && cleaned
            ? { lista: listaKey, texto: cleaned }
            : undefined,
      });
      return;
    }

    const fija = fijas.find((f) => f.id === selectedId);
    if (fija) {
      onConfirmCopy({
        peticionTexto: fija.texto,
        esSoloDatos: fija.id.endsWith('solo-datos'),
        incluirPublicaciones,
        incluirAjustes,
      });
      return;
    }

    if (selectedId.startsWith('propia-')) {
      const idx = Number(selectedId.replace('propia-', ''));
      const texto = propias[idx] || '';
      onConfirmCopy({
        peticionTexto: texto,
        esSoloDatos: false,
        incluirPublicaciones,
        incluirAjustes,
      });
    }
  };

  return (
    <PanelShell
      title={TEXTOS.IA_PANEL_TITULO}
      onClose={onClose}
      isTop={isTop}
      maxWidthClass="md:max-w-2xl"
      footer={
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-lg border border-[#dcd2bf] bg-[#fbfaf7] text-sm font-medium text-[#121212] hover:bg-[#ede6d8] transition-colors"
          >
            {TEXTOS.IA_CANCELAR}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[44px] px-5 py-2 rounded-lg bg-[#1e1d1b] text-[#fbfaf7] text-sm font-semibold hover:bg-[#2e2c29] transition-colors"
          >
            {TEXTOS.IA_COPIAR}
          </button>
        </div>
      }
    >
      <div className="space-y-3">
        {fijas.map((f) => {
          const selected = selectedId === f.id;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setSelectedId(f.id)}
              className={`w-full text-left rounded-xl border p-3.5 transition-colors min-h-[44px] ${
                selected
                  ? 'border-[#b8913f] bg-[#ede6d8]'
                  : 'border-[#dcd2bf] bg-white hover:border-[#b8913f]'
              }`}
            >
              <div className="text-sm font-semibold text-[#121212]">{f.titulo}</div>
              {f.texto && (
                <p className="text-xs text-[#5e5a52] mt-1 leading-relaxed break-words">{f.texto}</p>
              )}
            </button>
          );
        })}

        {propias.map((pet, idx) => {
          const id = `propia-${idx}`;
          const selected = selectedId === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={selected}
              onClick={() => setSelectedId(id)}
              className={`w-full text-left rounded-xl border p-3.5 transition-colors min-h-[44px] ${
                selected
                  ? 'border-[#b8913f] bg-[#ede6d8]'
                  : 'border-[#dcd2bf] bg-white hover:border-[#b8913f]'
              }`}
            >
              <div className="text-sm font-semibold text-[#121212] break-words">
                {getShortTitle(pet)}
              </div>
              <p className="text-xs text-[#5e5a52] mt-1 leading-relaxed break-words">{pet}</p>
            </button>
          );
        })}

        <button
          type="button"
          aria-pressed={selectedId === 'otra'}
          onClick={() => setSelectedId('otra')}
          className={`w-full text-left rounded-xl border p-3.5 transition-colors min-h-[44px] ${
            selectedId === 'otra'
              ? 'border-[#b8913f] bg-[#ede6d8]'
              : 'border-dashed border-[#a39c8e] bg-white hover:border-[#b8913f]'
          }`}
        >
          <div className="text-sm font-semibold text-[#121212]">{TEXTOS.IA_OTRA}</div>
        </button>

        {selectedId === 'otra' && (
          <div className="space-y-3 pl-1 pt-1">
            <textarea
              rows={3}
              maxLength={MAX_PETICION_LEN}
              value={otraText}
              onChange={(e) => setOtraText(e.target.value)}
              placeholder="Escribe tu petición (hasta 500 caracteres)"
              aria-label={TEXTOS.IA_OTRA}
              className="w-full px-3 py-2.5 rounded-lg border border-[#a39c8e] text-sm text-[#121212] bg-white focus:border-[#b8913f]"
              autoFocus
            />
            <div className="flex items-center justify-between gap-2">
              {!readOnly ? (
                <label className="min-h-[44px] inline-flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={guardarla}
                    onChange={(e) => setGuardarla(e.target.checked)}
                    className="w-5 h-5 accent-[#1e1d1b] rounded"
                  />
                  <span className="text-sm font-medium text-[#121212]">{TEXTOS.IA_GUARDARLA}</span>
                </label>
              ) : (
                <span />
              )}
              <span className="text-xs text-[#5e5a52] tabular-nums">
                {otraText.length}/{MAX_PETICION_LEN}
              </span>
            </div>
          </div>
        )}

        {mode === 'analisis' && (
          <div className="pt-3 border-t border-[#dcd2bf] space-y-2">
            <label className="min-h-[44px] flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={incluirPublicaciones}
                onChange={(e) => setIncluirPublicaciones(e.target.checked)}
                className="w-5 h-5 accent-[#1e1d1b] rounded"
              />
              <span className="text-sm font-medium text-[#121212]">
                {TEXTOS.IA_INCLUIR_PUBLICACIONES}
              </span>
            </label>
            <label className="min-h-[44px] flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={incluirAjustes}
                onChange={(e) => setIncluirAjustes(e.target.checked)}
                className="w-5 h-5 accent-[#1e1d1b] rounded"
              />
              <span className="text-sm font-medium text-[#121212]">
                {TEXTOS.IA_INCLUIR_AJUSTES}
              </span>
            </label>
          </div>
        )}
      </div>
    </PanelShell>
  );
}
