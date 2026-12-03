'use client';

import React, { useRef, useState } from 'react';
import { BarChart3, Download, Eye, Trash2, Upload } from 'lucide-react';
import type { AppState, CalendarioArrancado } from '../types';
import {
  TEXTOS,
  formatHBoton,
  formatHFila,
  formatHQuitarConfirma,
  formatHResumen,
  formatHSustituir,
} from '../utils/constants';
import { formatShortDateEs, formatYearFromISO, getCycleEndISO } from '../utils/dates';
import { exportStateToExcel, parseExcelFile } from '../utils/excel';
import { esPublicacion } from '../utils/rules';
import ConfirmModal from './ConfirmModal';
import PanelShell from './PanelShell';

interface ArrancadosModalProps {
  currentState: AppState;
  arrancados: CalendarioArrancado[];
  isTop?: boolean;
  onViewArrancado: (item: CalendarioArrancado) => void;
  onRemoveArrancado: (id: string) => void;
  onUpsertArrancado: (item: CalendarioArrancado) => void;
  onOpenComparar: () => void;
  onClose: () => void;
}

interface PendingImportSession {
  queue: CalendarioArrancado[];
  workingArrancados: CalendarioArrancado[];
  anadidos: number;
  sustituidos: number;
  mantenidos: number;
  invalidos: number;
  sawCurrentWarning: boolean;
}

export default function ArrancadosModal({
  currentState,
  arrancados,
  isTop = true,
  onViewArrancado,
  onRemoveArrancado,
  onUpsertArrancado,
  onOpenComparar,
  onClose,
}: ArrancadosModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmDelete, setConfirmDelete] = useState<CalendarioArrancado | null>(null);
  const [importSession, setImportSession] = useState<PendingImportSession | null>(null);
  const [summaryText, setSummaryText] = useState('');
  const [isCurrentNotice, setIsCurrentNotice] = useState(false);

  const countPublicaciones = (st: AppState) =>
    Object.values(st.huecos).filter((h) => esPublicacion(h)).length;

  const advanceSession = (session: PendingImportSession) => {
    const nextQueue = [...session.queue];
    let working = [...session.workingArrancados];
    let anadidos = session.anadidos;

    while (nextQueue.length > 0) {
      const candidate = nextQueue[0];
      const existing = working.find((a) => a.fechaInicio === candidate.fechaInicio);
      if (existing) {
        setImportSession({
          ...session,
          queue: nextQueue,
          workingArrancados: working,
          anadidos,
        });
        return;
      }
      nextQueue.shift();
      working = [candidate, ...working];
      onUpsertArrancado(candidate);
      anadidos += 1;
    }

    setImportSession(null);
    const msg = formatHResumen(
      anadidos,
      session.sustituidos,
      session.mantenidos,
      session.invalidos
    );
    if (msg) setSummaryText(msg);
    if (session.sawCurrentWarning) setIsCurrentNotice(true);
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = '';
    if (files.length === 0) return;

    setSummaryText('');
    setIsCurrentNotice(false);

    let invalidos = 0;
    let sawCurrentWarning = false;
    const queue: CalendarioArrancado[] = [];

    for (const file of files) {
      const res = await parseExcelFile(file);
      if (!res.ok) {
        invalidos += 1;
        continue;
      }
      const fechaInicio = res.state.misDatos.lunesInicio;
      if (fechaInicio === currentState.misDatos.lunesInicio) {
        sawCurrentWarning = true;
        continue;
      }
      const fechaFin = getCycleEndISO(fechaInicio);
      queue.push({
        id: `arr-${fechaInicio}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        fechaInicio,
        fechaFin,
        guardadoEn: new Date().toISOString(),
        origen: 'Importado de un archivo',
        datos: res.state,
      });
    }

    advanceSession({
      queue,
      workingArrancados: [...arrancados],
      anadidos: 0,
      sustituidos: 0,
      mantenidos: 0,
      invalidos,
      sawCurrentWarning,
    });
  };

  const currentConflict =
    importSession && importSession.queue.length > 0 ? importSession.queue[0] : null;

  return (
    <>
      <PanelShell
        title={formatHBoton(arrancados.length)}
        onClose={onClose}
        isTop={isTop && !confirmDelete && !currentConflict}
        maxWidthClass="md:max-w-3xl"
        footer={
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-5 py-2 rounded-lg bg-[#1e1d1b] text-[#fbfaf7] text-sm font-semibold hover:bg-[#2e2c29] transition-colors"
            >
              {TEXTOS.H_CERRAR}
            </button>
          </div>
        }
      >
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            multiple
            className="hidden"
            onChange={handleFilesSelected}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] px-4 py-2 rounded-lg border border-[#b8913f] bg-[#fbfaf7] text-sm font-semibold text-[#121212] hover:bg-[#ede6d8] transition-colors inline-flex items-center gap-2"
          >
            <Upload className="w-4 h-4 shrink-0 text-[#b8913f]" />
            <span>{TEXTOS.H_AÑADIR}</span>
          </button>

          <button
            type="button"
            disabled={arrancados.length === 0}
            onClick={onOpenComparar}
            className="min-h-[44px] px-4 py-2 rounded-lg border border-[#dcd2bf] bg-white text-sm font-semibold text-[#121212] hover:bg-[#ede6d8] disabled:opacity-45 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-2"
          >
            <BarChart3 className="w-4 h-4 shrink-0 text-[#5e5a52]" />
            <span>{TEXTOS.H_COMPARAR}</span>
          </button>
        </div>

        {isCurrentNotice && (
          <div className="rounded-lg border border-[#b8913f] bg-[#d4b46a]/20 px-3.5 py-2.5 text-sm text-[#121212]">
            {TEXTOS.H_ES_EL_ACTUAL}
          </div>
        )}

        {summaryText && (
          <div className="rounded-lg border border-[#b8913f] bg-[#ede6d8] px-3.5 py-2.5 text-sm text-[#121212]">
            {summaryText}
          </div>
        )}

        {arrancados.length === 0 ? (
          <p className="text-sm text-[#5e5a52] py-4">{TEXTOS.H_VACIO}</p>
        ) : (
          <div className="space-y-2.5">
            {arrancados.map((item) => {
              const pubs = countPublicaciones(item.datos);
              const filaText = formatHFila(
                formatShortDateEs(item.fechaInicio),
                formatShortDateEs(item.fechaFin),
                formatYearFromISO(item.fechaInicio),
                item.origen,
                pubs
              );

              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#dcd2bf] bg-white p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <p className="text-sm font-medium text-[#121212] break-words min-w-0">
                    {filaText}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onViewArrancado(item)}
                      className="min-h-[44px] px-3.5 py-2 rounded-lg bg-[#1e1d1b] text-[#fbfaf7] text-sm font-semibold hover:bg-[#2e2c29] transition-colors inline-flex items-center gap-1.5"
                    >
                      <Eye className="w-4 h-4 shrink-0 text-[#d4b46a]" />
                      <span>{TEXTOS.H_VER}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => exportStateToExcel(item.datos)}
                      className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#dcd2bf] bg-[#fbfaf7] text-sm font-medium text-[#121212] hover:bg-[#ede6d8] transition-colors inline-flex items-center gap-1.5"
                    >
                      <Download className="w-4 h-4 shrink-0 text-[#5e5a52]" />
                      <span>{TEXTOS.H_DESCARGAR}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(item)}
                      className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#dcd2bf] bg-[#fbfaf7] text-sm font-medium text-red-700 hover:bg-red-50 transition-colors inline-flex items-center gap-1.5"
                    >
                      <Trash2 className="w-4 h-4 shrink-0" />
                      <span>{TEXTOS.H_QUITAR}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </PanelShell>

      {confirmDelete && (
        <ConfirmModal
          title={TEXTOS.H_QUITAR}
          message={formatHQuitarConfirma(
            formatShortDateEs(confirmDelete.fechaInicio),
            formatShortDateEs(confirmDelete.fechaFin)
          )}
          onClose={() => setConfirmDelete(null)}
          isTop={isTop}
          actions={[
            {
              label: TEXTOS.C_CANCELAR,
              variant: 'secondary',
              onClick: () => setConfirmDelete(null),
            },
            {
              label: TEXTOS.H_QUITAR,
              variant: 'danger',
              onClick: () => {
                onRemoveArrancado(confirmDelete.id);
                setConfirmDelete(null);
              },
            },
          ]}
        />
      )}

      {currentConflict && importSession && (
        <ConfirmModal
          title={TEXTOS.H_AÑADIR}
          message={formatHSustituir(
            formatShortDateEs(currentConflict.fechaInicio),
            formatShortDateEs(currentConflict.fechaFin)
          )}
          onClose={() => {
            const [, ...rest] = importSession.queue;
            advanceSession({
              ...importSession,
              queue: rest,
              mantenidos: importSession.mantenidos + 1,
            });
          }}
          isTop={isTop}
          actions={[
            {
              label: TEXTOS.H_SUSTITUIR_NO,
              variant: 'secondary',
              onClick: () => {
                const [, ...rest] = importSession.queue;
                advanceSession({
                  ...importSession,
                  queue: rest,
                  mantenidos: importSession.mantenidos + 1,
                });
              },
            },
            {
              label: TEXTOS.H_SUSTITUIR_SI,
              variant: 'primary',
              onClick: () => {
                const [item, ...rest] = importSession.queue;
                onUpsertArrancado(item);
                const nextWorking = [
                  item,
                  ...importSession.workingArrancados.filter(
                    (a) => a.fechaInicio !== item.fechaInicio
                  ),
                ];
                advanceSession({
                  ...importSession,
                  queue: rest,
                  workingArrancados: nextWorking,
                  sustituidos: importSession.sustituidos + 1,
                });
              },
            },
          ]}
        />
      )}
    </>
  );
}
