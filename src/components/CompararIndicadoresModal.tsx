'use client';

import React from 'react';
import type { AppState, CalendarioArrancado } from '../types';
import { TEXTOS } from '../utils/constants';
import { buildComparacionIndicadores } from '../utils/rules';
import PanelShell from './PanelShell';

interface CompararIndicadoresModalProps {
  currentState: AppState;
  arrancados: CalendarioArrancado[];
  isTop?: boolean;
  onClose: () => void;
}

export default function CompararIndicadoresModal({
  currentState,
  arrancados,
  isTop = true,
  onClose,
}: CompararIndicadoresModalProps) {
  const { columnas, filas } = buildComparacionIndicadores(currentState, arrancados);

  return (
    <PanelShell
      title={TEXTOS.H_COMPARAR_TITULO}
      onClose={onClose}
      isTop={isTop}
      maxWidthClass="md:max-w-4xl"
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
      {filas.length === 0 ? (
        <p className="text-sm text-[#5e5a52]">No hay indicadores con nombre todavía.</p>
      ) : (
        <div className="rounded-xl border border-[#dcd2bf] bg-white overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#dcd2bf] bg-[#ede6d8] text-xs font-semibold text-[#1e1d1b]">
                <th className="sticky left-0 z-20 bg-[#ede6d8] px-3.5 py-2.5 border-r border-[#dcd2bf] box-border w-[180px] min-w-[180px]">
                  Indicador
                </th>
                {columnas.map((col) => (
                  <th key={col.key} className="px-3.5 py-2.5 min-w-[145px] whitespace-nowrap">
                    <div className={col.isActual ? 'text-[#1e1d1b] font-bold' : ''}>
                      {col.label}
                    </div>
                    {col.subLabel && (
                      <div className="text-[11px] font-normal text-[#5e5a52] tabular-nums">
                        {col.subLabel}
                      </div>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filas.map((fila) => (
                <tr key={fila.nombre} className="border-b border-[#ede6d8] last:border-b-0 bg-[#fbfaf7]">
                  <td className="sticky left-0 z-10 bg-[#fbfaf7] px-3.5 py-2.5 font-semibold text-[#121212] border-r border-[#dcd2bf] box-border w-[180px] min-w-[180px] break-words">
                    {fila.nombre}
                  </td>
                  {columnas.map((col) => {
                    const celda = fila.celdas[col.key];
                    if (!celda || (!celda.valor && !celda.meta)) {
                      return (
                        <td key={col.key} className="px-3.5 py-2.5 text-[#a39c8e]">
                          —
                        </td>
                      );
                    }
                    return (
                      <td key={col.key} className="px-3.5 py-2.5 tabular-nums">
                        <div className="font-semibold text-[#121212]">{celda.valor || '—'}</div>
                        {celda.meta && (
                          <div className="text-xs text-[#5e5a52]">Meta: {celda.meta}</div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-[#5e5a52]">{TEXTOS.H_COMPARAR_NOTA}</p>
    </PanelShell>
  );
}
