'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { AppState, EstadoTarea, HuecoCodigo, ListaAmpliableKey, Tarea } from '../types';
import { ESTADOS_TAREA_FIJOS, TEXTOS } from '../utils/constants';
import { getAllHuecoCodigos } from '../utils/dates';
import {
  esPublicacion,
  formatPublicacionLabel,
  getFechaLimitePropuesta,
  getNextTareaCodigo,
  getVisibleOptions,
  normalizeText,
} from '../utils/rules';
import ConfirmModal from './ConfirmModal';
import OptionButtonGroup from './OptionButtonGroup';
import PanelShell from './PanelShell';

interface TareaModalProps {
  state: AppState;
  existingTarea?: Tarea;
  initialHuecoCodigo?: HuecoCodigo | '';
  initialTareaName?: string;
  initialFechaLimite?: string;
  readOnly?: boolean;
  isTop?: boolean;
  onSave: (tarea: Tarea, isNew: boolean) => void;
  onDelete?: (codigo: string) => void;
  onAddCustomOption: (
    lista: ListaAmpliableKey,
    raw: string
  ) => { status: 'added' | 'duplicate' | 'invalid'; value: string };
  onClose: () => void;
}

export default function TareaModal({
  state,
  existingTarea,
  initialHuecoCodigo = '',
  initialTareaName = '',
  initialFechaLimite = '',
  readOnly = false,
  isTop = true,
  onSave,
  onDelete,
  onAddCustomOption,
  onClose,
}: TareaModalProps) {
  const isNew = !existingTarea;

  const [draft, setDraft] = useState<Tarea>(() =>
    existingTarea
      ? { ...existingTarea }
      : {
          codigo: getNextTareaCodigo(state.tareas),
          tarea: initialTareaName,
          detalle: '',
          huecoCodigo: initialHuecoCodigo,
          fechaLimite: initialFechaLimite,
          estado: 'Pendiente',
          responsable: '',
        }
  );

  // R3: si es tarea nueva, la fecha propuesta cambia al cambiar Tarea hasta que la persona la toque a mano
  const [fechaTouchedManually, setFechaTouchedManually] = useState<boolean>(
    Boolean(existingTarea)
  );
  const [showCalidad, setShowCalidad] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const publicaciones = getAllHuecoCodigos()
    .map((c) => state.huecos[c])
    .filter((h) => h && esPublicacion(h));

  const tareaOptions = getVisibleOptions(state, 'tarea');

  const isListaCalidad =
    normalizeText(draft.tarea) === normalizeText('Revisar con la lista de calidad');

  const handleTareaChange = (nextName: string) => {
    setDraft((prev) => {
      const next = { ...prev, tarea: nextName };
      if (!fechaTouchedManually) {
        next.fechaLimite = getFechaLimitePropuesta(
          nextName,
          prev.huecoCodigo,
          state.misDatos.lunesInicio
        );
      }
      return next;
    });
  };

  const handlePublicacionToggle = (codigo: HuecoCodigo) => {
    if (readOnly) return;
    setDraft((prev) => {
      const nextHueco: HuecoCodigo | '' = prev.huecoCodigo === codigo ? '' : codigo;
      const next = { ...prev, huecoCodigo: nextHueco };
      if (!fechaTouchedManually) {
        next.fechaLimite = getFechaLimitePropuesta(
          prev.tarea,
          nextHueco,
          state.misDatos.lunesInicio
        );
      }
      return next;
    });
  };

  const handleFechaChange = (val: string) => {
    setFechaTouchedManually(true);
    setDraft((prev) => ({ ...prev, fechaLimite: val }));
  };

  return (
    <>
      <PanelShell
        title={isNew ? TEXTOS.TA_ANADIR : draft.tarea || 'Tarea'}
        onClose={onClose}
        isTop={isTop && !confirmDelete}
        maxWidthClass="md:max-w-2xl"
        footer={
          readOnly ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-5 py-2 rounded-lg bg-[#005448] text-white text-sm font-semibold hover:bg-[#004238] transition-colors"
              >
                {TEXTOS.H_CERRAR}
              </button>
            </div>
          ) : (
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 py-2 rounded-lg border border-[#CBD7D2] bg-white text-sm font-medium text-[#14201E] hover:bg-[#F3F8F6] transition-colors"
              >
                {TEXTOS.C_CANCELAR}
              </button>
              <button
                type="button"
                onClick={() => onSave(draft, isNew)}
                className="min-h-[44px] px-5 py-2 rounded-lg bg-[#005448] text-white text-sm font-semibold hover:bg-[#004238] transition-colors"
              >
                {TEXTOS.C_GUARDAR}
              </button>
            </div>
          )
        }
      >
        <div className="space-y-5">
          <OptionButtonGroup
            label="Tarea"
            options={tareaOptions}
            value={draft.tarea}
            disabled={readOnly}
            allowCustom={!readOnly}
            customPlaceholder={TEXTOS.O_ESCRIBE.tarea}
            otherLabel="Otra"
            onAddCustom={(raw) => onAddCustomOption('tarea', raw)}
            onChange={handleTareaChange}
          />

          <div className="space-y-1.5">
            <label htmlFor="tarea-detalle" className="block text-sm font-semibold text-[#14201E]">
              Detalle
            </label>
            <input
              id="tarea-detalle"
              type="text"
              disabled={readOnly}
              value={draft.detalle}
              onChange={(e) => setDraft((d) => ({ ...d, detalle: e.target.value }))}
              className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#B5C6BF] text-base text-[#14201E] bg-white disabled:bg-[#F3F6F5] focus:border-[#005448]"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-semibold text-[#14201E]">
              Para qué publicación
            </span>
            {publicaciones.length === 0 ? (
              <p className="text-sm text-[#4A5D58]">
                Todavía no hay publicaciones en el calendario.
              </p>
            ) : (
              <div className="flex flex-col gap-2 max-h-52 overflow-y-auto pr-1">
                {publicaciones.map((pub) => {
                  const selected = draft.huecoCodigo === pub.codigo;
                  const label = formatPublicacionLabel(pub, state.misDatos.lunesInicio);
                  return (
                    <button
                      key={pub.codigo}
                      type="button"
                      disabled={readOnly}
                      aria-pressed={selected}
                      onClick={() => handlePublicacionToggle(pub.codigo)}
                      className={`min-h-[44px] w-full text-left px-3.5 py-2 rounded-lg border text-sm transition-colors ${
                        selected
                          ? 'bg-[#005448] text-white border-[#005448] font-medium'
                          : 'bg-white text-[#14201E] border-[#CBD7D2] hover:border-[#005448]/60 hover:bg-[#F3F8F6]'
                      } disabled:opacity-75 disabled:cursor-default`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="tarea-fecha" className="block text-sm font-semibold text-[#14201E]">
              Fecha límite
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <input
                id="tarea-fecha"
                type="date"
                disabled={readOnly}
                value={draft.fechaLimite}
                onChange={(e) => handleFechaChange(e.target.value)}
                className="min-h-[44px] px-3 py-2 rounded-lg border border-[#B5C6BF] text-base text-[#14201E] bg-white tabular-nums disabled:bg-[#F3F6F5] focus:border-[#005448]"
              />
              {!readOnly && draft.fechaLimite && (
                <button
                  type="button"
                  onClick={() => handleFechaChange('')}
                  className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#CBD7D2] bg-white text-sm font-medium text-[#4A5D58] hover:text-[#14201E] hover:bg-[#F3F8F6] transition-colors"
                >
                  Quitar fecha
                </button>
              )}
            </div>
          </div>

          <OptionButtonGroup
            label="Estado"
            options={ESTADOS_TAREA_FIJOS}
            value={draft.estado}
            disabled={readOnly}
            onChange={(val) =>
              setDraft((d) => ({
                ...d,
                estado: (val as EstadoTarea) || 'Pendiente',
              }))
            }
          />

          <div className="space-y-1.5">
            <label
              htmlFor="tarea-responsable"
              className="block text-sm font-semibold text-[#14201E]"
            >
              Responsable
            </label>
            <input
              id="tarea-responsable"
              type="text"
              disabled={readOnly}
              placeholder={TEXTOS.TA_RESPONSABLE_AYUDA}
              value={draft.responsable}
              onChange={(e) => setDraft((d) => ({ ...d, responsable: e.target.value }))}
              className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#B5C6BF] text-base text-[#14201E] bg-white disabled:bg-[#F3F6F5] focus:border-[#005448]"
            />
          </div>

          {isListaCalidad && (
            <div className="rounded-lg border border-[#DCE4E0] bg-[#FAFDFC] p-3.5 space-y-3">
              <button
                type="button"
                aria-expanded={showCalidad}
                onClick={() => setShowCalidad((v) => !v)}
                className="min-h-[44px] w-full flex items-center justify-between gap-2 text-left text-sm font-semibold text-[#005448]"
              >
                <span>{TEXTOS.TA_CALIDAD_BOTON}</span>
                {showCalidad ? (
                  <ChevronUp className="w-5 h-5 shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 shrink-0" />
                )}
              </button>
              {showCalidad && (
                <div className="space-y-3 pt-1 border-t border-[#E4EBE8]">
                  <pre className="whitespace-pre-wrap font-sans text-sm text-[#14201E] leading-relaxed">
                    {TEXTOS.TA_CALIDAD}
                  </pre>
                  <p className="text-sm font-semibold text-[#005448]">{TEXTOS.TA_CALIDAD_FINAL}</p>
                </div>
              )}
            </div>
          )}

          {!readOnly && !isNew && onDelete && (
            <div className="pt-2 border-t border-[#EDF2EF]">
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="min-h-[44px] px-3 py-2 rounded-lg text-sm font-medium text-[#6B7A75] hover:text-red-700 hover:bg-red-50 transition-colors"
              >
                {TEXTOS.TA_BORRAR}
              </button>
            </div>
          )}
        </div>
      </PanelShell>

      {confirmDelete && onDelete && (
        <ConfirmModal
          title={TEXTOS.TA_BORRAR}
          message={TEXTOS.TA_BORRAR_CONFIRMA}
          onClose={() => setConfirmDelete(false)}
          isTop={isTop}
          actions={[
            {
              label: TEXTOS.C_CANCELAR,
              variant: 'secondary',
              onClick: () => setConfirmDelete(false),
            },
            {
              label: TEXTOS.TA_BORRAR,
              variant: 'danger',
              onClick: () => {
                setConfirmDelete(false);
                onDelete(draft.codigo);
              },
            },
          ]}
        />
      )}
    </>
  );
}
