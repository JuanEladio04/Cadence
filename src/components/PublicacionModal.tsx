'use client';

import React, { useState } from 'react';
import type {
  AppState,
  Hueco,
  HuecoCodigo,
  ListaAmpliableKey,
  ObjetivoPublicacion,
  TipoPublicacion,
} from '../types';
import {
  OBJETIVOS_FIJOS,
  TEXTOS,
  TIPOS_FIJOS,
  formatCVaciarTareas,
} from '../utils/constants';
import { getHuecoMeta, getNextHuecoCodigo } from '../utils/dates';
import { getVisibleOptions, huecoTieneAlgo } from '../utils/rules';
import ConfirmModal from './ConfirmModal';
import OptionButtonGroup from './OptionButtonGroup';
import PanelShell from './PanelShell';

interface PublicacionModalProps {
  state: AppState;
  huecoCodigo: HuecoCodigo;
  readOnly?: boolean;
  isTop?: boolean;
  onSave: (hueco: Hueco, closeAfter: boolean, nextCodigo?: HuecoCodigo | null) => void;
  onCreateTaskFromPub: (draftHueco: Hueco) => void;
  onRepeatInOtherWeeks: (draftHueco: Hueco) => void;
  onVaciar: (codigo: HuecoCodigo, borrarTareas: boolean) => void;
  onCopyForAI: (draftHueco: Hueco) => void;
  onAddCustomOption: (
    lista: ListaAmpliableKey,
    raw: string
  ) => { status: 'added' | 'duplicate' | 'invalid'; value: string };
  onClose: () => void;
}

export default function PublicacionModal({
  state,
  huecoCodigo,
  readOnly = false,
  isTop = true,
  onSave,
  onCreateTaskFromPub,
  onRepeatInOtherWeeks,
  onVaciar,
  onCopyForAI,
  onAddCustomOption,
  onClose,
}: PublicacionModalProps) {
  const initial = state.huecos[huecoCodigo];
  const [draft, setDraft] = useState<Hueco>({ ...initial });
  const [confirmStep, setConfirmStep] = useState<'none' | 'vaciar' | 'tareas'>('none');

  const meta = getHuecoMeta(huecoCodigo, state.misDatos.lunesInicio);
  const title =
    meta.diaKey === 'extra'
      ? `Semana ${meta.semana} · Extra`
      : `Semana ${meta.semana} · ${meta.diaLabel} ${meta.fechaCorta}`;

  const canCreateTaskOrAI = Boolean(draft.canal.trim() && draft.tipo.trim());
  const nextCodigo = getNextHuecoCodigo(huecoCodigo);
  const associatedTasksCount = state.tareas.filter((t) => t.huecoCodigo === huecoCodigo).length;
  const hasAnything = huecoTieneAlgo(draft) || huecoTieneAlgo(initial);

  const canales = getVisibleOptions(state, 'canal');
  const enfoques = getVisibleOptions(state, 'enfoque');
  const formatos = getVisibleOptions(state, 'formato');

  const handleVaciarClick = () => {
    setConfirmStep('vaciar');
  };

  const handleVaciarConfirmed = () => {
    if (associatedTasksCount > 0) {
      setConfirmStep('tareas');
    } else {
      setConfirmStep('none');
      onVaciar(huecoCodigo, false);
    }
  };

  return (
    <>
      <PanelShell
        title={title}
        onClose={onClose}
        isTop={isTop && confirmStep === 'none'}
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
            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 py-2 rounded-lg border border-[#dcd2bf] bg-[#fbfaf7] text-sm font-medium text-[#121212] hover:bg-[#ede6d8] transition-colors"
              >
                {TEXTOS.C_CANCELAR}
              </button>
              {nextCodigo && (
                <button
                  type="button"
                  onClick={() => onSave(draft, false, nextCodigo)}
                  className="min-h-[44px] px-4 py-2 rounded-lg border border-[#b8913f] bg-[#fbfaf7] text-sm font-semibold text-[#121212] hover:bg-[#ede6d8] transition-colors"
                >
                  {TEXTOS.C_GUARDAR_SIGUIENTE}
                </button>
              )}
              <button
                type="button"
                onClick={() => onSave(draft, true)}
                className="min-h-[44px] px-5 py-2 rounded-lg bg-[#1e1d1b] text-[#fbfaf7] text-sm font-semibold hover:bg-[#2e2c29] transition-colors"
              >
                {TEXTOS.C_GUARDAR}
              </button>
            </div>
          )
        }
      >
        <div className="space-y-5">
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

          <OptionButtonGroup
            label="Tipo"
            options={TIPOS_FIJOS}
            value={draft.tipo}
            disabled={readOnly}
            helpTextMap={TEXTOS.C_TIPO_AYUDA}
            onChange={(val) => setDraft((d) => ({ ...d, tipo: val as TipoPublicacion | '' }))}
          />

          <OptionButtonGroup
            label="Objetivo"
            options={OBJETIVOS_FIJOS}
            value={draft.objetivo}
            disabled={readOnly}
            helpTextMap={TEXTOS.C_OBJ_AYUDA}
            onChange={(val) =>
              setDraft((d) => ({ ...d, objetivo: val as ObjetivoPublicacion | '' }))
            }
          />

          <OptionButtonGroup
            label="Enfoque"
            options={enfoques}
            value={draft.enfoque}
            disabled={readOnly}
            allowCustom={!readOnly}
            customPlaceholder={TEXTOS.O_ESCRIBE.enfoque}
            otherLabel="Otro"
            onAddCustom={(raw) => onAddCustomOption('enfoque', raw)}
            onChange={(val) => setDraft((d) => ({ ...d, enfoque: val }))}
          />

          <OptionButtonGroup
            label="Formato"
            options={formatos}
            value={draft.formato}
            disabled={readOnly}
            allowCustom={!readOnly}
            customPlaceholder={TEXTOS.O_ESCRIBE.formato}
            otherLabel="Otro"
            onAddCustom={(raw) => onAddCustomOption('formato', raw)}
            onChange={(val) => setDraft((d) => ({ ...d, formato: val }))}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="pub-hora" className="block text-sm font-semibold text-[#121212]">
                Hora prevista
              </label>
              <input
                id="pub-hora"
                type="text"
                disabled={readOnly}
                placeholder="21:00"
                value={draft.horaPrevista}
                onChange={(e) => setDraft((d) => ({ ...d, horaPrevista: e.target.value }))}
                className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#a39c8e] text-base text-[#121212] bg-white disabled:bg-[#ede6d8]/50 disabled:text-[#5e5a52] focus:border-[#b8913f]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="pub-fecha-imp" className="block text-sm font-semibold text-[#121212]">
                Fecha que importa
              </label>
              <input
                id="pub-fecha-imp"
                type="text"
                disabled={readOnly}
                value={draft.fechaImportante}
                onChange={(e) => setDraft((d) => ({ ...d, fechaImportante: e.target.value }))}
                className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#a39c8e] text-base text-[#121212] bg-white disabled:bg-[#ede6d8]/50 disabled:text-[#5e5a52] focus:border-[#b8913f]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="pub-tema" className="block text-sm font-semibold text-[#121212]">
              Tema o pieza
            </label>
            <textarea
              id="pub-tema"
              rows={2}
              disabled={readOnly}
              value={draft.tema}
              onChange={(e) => setDraft((d) => ({ ...d, tema: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-lg border border-[#a39c8e] text-base text-[#121212] bg-white disabled:bg-[#ede6d8]/50 disabled:text-[#5e5a52] focus:border-[#b8913f]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="pub-biblioteca" className="block text-sm font-semibold text-[#121212]">
              Dónde está (biblioteca)
            </label>
            <input
              id="pub-biblioteca"
              type="text"
              disabled={readOnly}
              value={draft.dondeEsta}
              onChange={(e) => setDraft((d) => ({ ...d, dondeEsta: e.target.value }))}
              className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#a39c8e] text-base text-[#121212] bg-white disabled:bg-[#ede6d8]/50 disabled:text-[#5e5a52] focus:border-[#b8913f]"
            />
          </div>

          {/* Fila de botones secundarios */}
          <div className="pt-2 flex flex-wrap gap-2">
            {!readOnly && (
              <>
                <button
                  type="button"
                  disabled={!canCreateTaskOrAI}
                  onClick={() => onCreateTaskFromPub(draft)}
                  className="min-h-[44px] px-4 py-2 rounded-lg border border-[#b8913f] bg-[#fbfaf7] text-sm font-semibold text-[#121212] hover:bg-[#ede6d8] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                >
                  {TEXTOS.C_CREAR_TAREA}
                </button>
                <button
                  type="button"
                  disabled={!huecoTieneAlgo(draft)}
                  onClick={() => onRepeatInOtherWeeks(draft)}
                  className="min-h-[44px] px-4 py-2 rounded-lg border border-[#b8913f] bg-[#fbfaf7] text-sm font-semibold text-[#121212] hover:bg-[#ede6d8] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                >
                  {TEXTOS.C_REPETIR}
                </button>
              </>
            )}
            <button
              type="button"
              disabled={!canCreateTaskOrAI}
              onClick={() => onCopyForAI(draft)}
              className="min-h-[44px] px-4 py-2 rounded-lg border border-[#b8913f] bg-[#fbfaf7] text-sm font-semibold text-[#121212] hover:bg-[#ede6d8] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
            >
              {TEXTOS.IA_PUBLICACION}
            </button>
          </div>

          {/* Vaciar este día (discreto) */}
          {!readOnly && hasAnything && (
            <div className="pt-2 border-t border-[#dcd2bf]">
              <button
                type="button"
                onClick={handleVaciarClick}
                className="min-h-[44px] px-3 py-2 rounded-lg text-sm font-medium text-[#5e5a52] hover:text-red-700 hover:bg-red-50 transition-colors"
              >
                {TEXTOS.C_VACIAR}
              </button>
            </div>
          )}
        </div>
      </PanelShell>

      {confirmStep === 'vaciar' && (
        <ConfirmModal
          title={TEXTOS.C_VACIAR}
          message={TEXTOS.C_VACIAR_CONFIRMA}
          onClose={() => setConfirmStep('none')}
          isTop={isTop}
          actions={[
            {
              label: TEXTOS.C_CANCELAR,
              variant: 'secondary',
              onClick: () => setConfirmStep('none'),
            },
            {
              label: TEXTOS.C_VACIAR,
              variant: 'danger',
              onClick: handleVaciarConfirmed,
            },
          ]}
        />
      )}

      {confirmStep === 'tareas' && (
        <ConfirmModal
          title={TEXTOS.C_VACIAR}
          message={formatCVaciarTareas(associatedTasksCount)}
          onClose={() => setConfirmStep('none')}
          isTop={isTop}
          actions={[
            {
              label: TEXTOS.C_CANCELAR,
              variant: 'secondary',
              onClick: () => setConfirmStep('none'),
            },
            {
              label: TEXTOS.C_VACIAR_DEJARLAS,
              variant: 'secondary',
              onClick: () => {
                setConfirmStep('none');
                onVaciar(huecoCodigo, false);
              },
            },
            {
              label: TEXTOS.C_VACIAR_BORRARLAS,
              variant: 'danger',
              onClick: () => {
                setConfirmStep('none');
                onVaciar(huecoCodigo, true);
              },
            },
          ]}
        />
      )}
    </>
  );
}
