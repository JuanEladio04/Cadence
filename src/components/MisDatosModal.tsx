'use client';

import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { AppState, ListaAmpliableKey, ListaPeticionesKey, MisDatos } from '../types';
import {
  TEXTOS,
  formatOEnUso,
  formatOQuitarConfirma,
} from '../utils/constants';
import { formatShortDateEs, isMondayISO } from '../utils/dates';
import {
  getAlwaysOptionsForList,
  getUsoDeOpcion,
  getVisibleOptions,
  normalizeText,
} from '../utils/rules';
import ConfirmModal from './ConfirmModal';
import PanelShell from './PanelShell';

interface MisDatosModalProps {
  state: AppState;
  onSaveDatos: (datos: Pick<MisDatos, 'proyecto' | 'tiempo' | 'frecuenciaRealista' | 'lunesInicio'>) => void;
  onRemoveOption: (lista: ListaAmpliableKey, opcion: string, isCustom: boolean) => void;
  onRecoverAlwaysOptions: (lista: ListaAmpliableKey) => void;
  onRemovePeticion: (lista: ListaPeticionesKey, peticion: string) => void;
  onClose: () => void;
  isTop?: boolean;
}

const LISTAS_META: Array<{ key: ListaAmpliableKey; label: string }> = [
  { key: 'canal', label: 'Canal' },
  { key: 'enfoque', label: 'Enfoque' },
  { key: 'formato', label: 'Formato' },
  { key: 'tarea', label: 'Tarea' },
];

const PETICIONES_META: Array<{ key: ListaPeticionesKey; label: string }> = [
  { key: 'peticionSemana', label: 'Petición de semana' },
  { key: 'peticionAnalisis', label: 'Petición de análisis' },
];

function getShortPeticionTitle(text: string): string {
  const clean = text.trim();
  if (clean.length <= 55) return clean;
  return `${clean.slice(0, 52).trim()}…`;
}

export default function MisDatosModal({
  state,
  onSaveDatos,
  onRemoveOption,
  onRecoverAlwaysOptions,
  onRemovePeticion,
  onClose,
  isTop = true,
}: MisDatosModalProps) {
  const [proyecto, setProyecto] = useState(state.misDatos.proyecto);
  const [tiempo, setTiempo] = useState(state.misDatos.tiempo);
  const [frecuenciaStr, setFrecuenciaStr] = useState(
    state.misDatos.frecuenciaRealista === null ? '' : String(state.misDatos.frecuenciaRealista)
  );
  const [lunesInicio, setLunesInicio] = useState(state.misDatos.lunesInicio);
  const [lunesError, setLunesError] = useState('');
  const [enUsoError, setEnUsoError] = useState('');

  const [confirmRemove, setConfirmRemove] = useState<
    | {
        kind: 'opcion';
        lista: ListaAmpliableKey;
        listaLabel: string;
        opcion: string;
        isCustom: boolean;
      }
    | {
        kind: 'peticion';
        lista: ListaPeticionesKey;
        listaLabel: string;
        peticion: string;
      }
    | null
  >(null);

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
    onSaveDatos({
      proyecto: proyecto.trim(),
      tiempo: tiempo.trim(),
      frecuenciaRealista: freq,
      lunesInicio,
    });
  };

  const handleTryRemoveOption = (lista: ListaAmpliableKey, listaLabel: string, opcion: string) => {
    setEnUsoError('');
    const uso = getUsoDeOpcion(state, lista, opcion);
    if (uso.count > 0) {
      setEnUsoError(formatOEnUso(uso.count, uso.elemento));
      return;
    }
    const isCustom = state.opcionesPropias[lista].some(
      (o) => normalizeText(o) === normalizeText(opcion)
    );
    setConfirmRemove({ kind: 'opcion', lista, listaLabel, opcion, isCustom });
  };

  return (
    <>
      <PanelShell
        title={TEXTOS.MD_TITULO}
        onClose={onClose}
        isTop={isTop && !confirmRemove}
        maxWidthClass="md:max-w-2xl"
        footer={
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-lg border border-[#dcd2bf] bg-[#fbfaf7] text-sm font-medium text-[#121212] hover:bg-[#ede6d8] transition-colors"
            >
              {TEXTOS.C_CANCELAR}
            </button>
            <button
              type="submit"
              form="mis-datos-form"
              className="min-h-[44px] px-5 py-2 rounded-lg bg-[#1e1d1b] text-[#fbfaf7] text-sm font-semibold hover:bg-[#2e2c29] transition-colors"
            >
              {TEXTOS.C_GUARDAR}
            </button>
          </div>
        }
      >
        <form id="mis-datos-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="md-proyecto" className="block text-sm font-semibold text-[#121212]">
              {TEXTOS.MD_PROYECTO}
            </label>
            <input
              id="md-proyecto"
              type="text"
              value={proyecto}
              onChange={(e) => setProyecto(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#a39c8e] text-base text-[#121212] bg-white focus:border-[#b8913f]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="md-tiempo" className="block text-sm font-semibold text-[#121212]">
              {TEXTOS.MD_TIEMPO}
            </label>
            <input
              id="md-tiempo"
              type="text"
              value={tiempo}
              onChange={(e) => setTiempo(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#a39c8e] text-base text-[#121212] bg-white focus:border-[#b8913f]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="md-frecuencia" className="block text-sm font-semibold text-[#121212]">
              {TEXTOS.MD_FRECUENCIA}
            </label>
            <input
              id="md-frecuencia"
              type="number"
              min={0}
              max={14}
              step={1}
              value={frecuenciaStr}
              onChange={(e) => setFrecuenciaStr(e.target.value)}
              className="w-full sm:w-40 min-h-[44px] px-3 py-2 rounded-lg border border-[#a39c8e] text-base text-[#121212] bg-white tabular-nums focus:border-[#b8913f]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="md-lunes" className="block text-sm font-semibold text-[#121212]">
              {TEXTOS.MD_LUNES}
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <input
                id="md-lunes"
                type="date"
                min="2020-01-06"
                step={7}
                value={lunesInicio}
                onChange={(e) => handleLunesChange(e.target.value)}
                className="min-h-[44px] px-3 py-2 rounded-lg border border-[#a39c8e] text-base text-[#121212] bg-white tabular-nums focus:border-[#b8913f]"
              />
              {lunesInicio && isMondayISO(lunesInicio) && (
                <span className="text-sm text-[#5e5a52]">
                  Lunes {formatShortDateEs(lunesInicio)}
                </span>
              )}
            </div>
            {lunesError && <p className="text-sm text-red-700">{lunesError}</p>}
            <p className="text-xs text-[#5e5a52]">{TEXTOS.MD_LUNES_AYUDA}</p>
          </div>
        </form>

        <div className="pt-4 border-t border-[#dcd2bf] space-y-5">
          <h3 className="text-base font-bold text-[#1e1d1b]">{TEXTOS.O_TITULO}</h3>

          {enUsoError && (
            <p className="text-sm text-[#121212] bg-[#d4b46a]/25 border border-[#b8913f] rounded-lg px-3.5 py-2.5">
              {enUsoError}
            </p>
          )}

          {LISTAS_META.map(({ key, label }) => {
            const visible = getVisibleOptions(state, key);
            const siempreSet = new Set(getAlwaysOptionsForList(key).map(normalizeText));
            const hiddenCount = state.opcionesOcultas[key].length;

            return (
              <div key={key} className="space-y-2">
                <p className="text-sm font-semibold text-[#121212]">{label}</p>
                <div className="flex flex-wrap gap-2">
                  {visible.map((opt) => {
                    const isAlwaysTask = key === 'tarea' && siempreSet.has(normalizeText(opt));
                    return (
                      <div
                        key={opt}
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-lg border border-[#dcd2bf] bg-white text-sm text-[#121212]"
                      >
                        <span className="break-words">{opt}</span>
                        {!isAlwaysTask && (
                          <button
                            type="button"
                            onClick={() => handleTryRemoveOption(key, label, opt)}
                            aria-label={`Quitar ${opt}`}
                            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-md text-[#5e5a52] hover:text-red-700 hover:bg-red-50 transition-colors shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
                {hiddenCount > 0 && (
                  <div>
                    <button
                      type="button"
                      onClick={() => onRecoverAlwaysOptions(key)}
                      className="min-h-[44px] px-3 py-1.5 rounded-lg text-sm font-semibold text-[#1e1d1b] border border-[#b8913f] hover:bg-[#ede6d8] transition-colors"
                    >
                      {TEXTOS.O_RECUPERAR}
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          {PETICIONES_META.map(({ key, label }) => {
            const items = state.opcionesPropias[key];
            return (
              <div key={key} className="space-y-2">
                <p className="text-sm font-semibold text-[#121212]">{label}</p>
                {items.length === 0 ? (
                  <p className="text-sm text-[#5e5a52]">{TEXTOS.O_PETICIONES_VACIA}</p>
                ) : (
                  <div className="space-y-2">
                    {items.map((pet) => (
                      <div
                        key={pet}
                        className="flex items-center justify-between gap-3 min-h-[44px] px-3 py-2 rounded-lg border border-[#dcd2bf] bg-white text-sm text-[#121212]"
                      >
                        <span className="min-w-0 truncate" title={pet}>
                          {getShortPeticionTitle(pet)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmRemove({
                              kind: 'peticion',
                              lista: key,
                              listaLabel: label,
                              peticion: pet,
                            })
                          }
                          aria-label={`Quitar ${getShortPeticionTitle(pet)}`}
                          className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-md text-[#5e5a52] hover:text-red-700 hover:bg-red-50 transition-colors shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </PanelShell>

      {confirmRemove && (
        <ConfirmModal
          title={TEXTOS.O_TITULO}
          message={formatOQuitarConfirma(
            confirmRemove.kind === 'opcion'
              ? confirmRemove.opcion
              : getShortPeticionTitle(confirmRemove.peticion),
            confirmRemove.listaLabel
          )}
          onClose={() => setConfirmRemove(null)}
          isTop={isTop}
          actions={[
            {
              label: TEXTOS.C_CANCELAR,
              variant: 'secondary',
              onClick: () => setConfirmRemove(null),
            },
            {
              label: TEXTOS.H_QUITAR,
              variant: 'danger',
              onClick: () => {
                if (confirmRemove.kind === 'opcion') {
                  onRemoveOption(confirmRemove.lista, confirmRemove.opcion, confirmRemove.isCustom);
                } else {
                  onRemovePeticion(confirmRemove.lista, confirmRemove.peticion);
                }
                setConfirmRemove(null);
              },
            },
          ]}
        />
      )}
    </>
  );
}
