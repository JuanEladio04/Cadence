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
            className="min-h-[44px] px-5 py-2 rounded-lg bg-[#005448] text-white text-sm font-semibold hover:bg-[#004238] transition-colors"
          >
            {TEXTOS.H_CERRAR}
          </button>
        </div>
      }
    >
      {filas.length === 0 ? (
        <p className="text-sm text-[#4A5D58]">No hay indicadores con nombre todavía.</p>
      ) : (
        <div className="rounded-xl border border-[#DCE4E0] overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E4EBE8] bg-[#F5F8F7] text-xs font-semibold text-[#3F514C]">
                <th className="sticky left-0 z-10 bg-[#F5F8F7] px-3.5 py-2.5 border-r border-[#E4EBE8] min-w-[170px]">
                  Indicador
                </th>
                {columnas.map((col) => (
                  <th key={col.key} className="px-3.5 py-2.5 min-w-[140px] whitespace-nowrap">
                    <div className={col.isActual ? 'text-[#005448] font-bold' : ''}>
                      {col.label}
                    </div>
                    {col.subLabel && (
                      <div className="text-[11px] font-normal text-[#5C706A] tabular-nums">
                        {col.subLabel}
                      </div>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filas.map((fila) => (
                <tr key={fila.nombre} className="border-b border-[#EDF2EF] last:border-b-0">
                  <td className="sticky left-0 z-10 bg-white px-3.5 py-2.5 font-semibold text-[#14201E] border-r border-[#E4EBE8]">
                    {fila.nombre}
                  </td>
                  {columnas.map((col) => {
                    const celda = fila.celdas[col.key];
                    if (!celda || (!celda.valor && !celda.meta)) {
                      return (
                        <td key={col.key} className="px-3.5 py-2.5 text-[#5C706A]">
                          —
                        </td>
                      );
                    }
                    return (
                      <td key={col.key} className="px-3.5 py-2.5 tabular-nums">
                        <div className="font-semibold text-[#14201E]">{celda.valor || '—'}</div>
                        {celda.meta && (
                          <div className="text-xs text-[#4A5D58]">Meta: {celda.meta}</div>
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

      <p className="text-xs text-[#4A5D58]">{TEXTOS.H_COMPARAR_NOTA}</p>
    </PanelShell>
  );
}
