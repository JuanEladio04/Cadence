'use client';

import React, { useState } from 'react';
import { AlertTriangle, Sparkles, Table2, LayoutGrid, SlidersHorizontal, RefreshCw } from 'lucide-react';
import type {
  AppState,
  AvisoItem,
  Hueco,
  HuecoCodigo,
  ObjetivoPublicacion,
  SemanaNum,
  TipoPublicacion,
} from '../types';
import {
  OBJETIVOS_FIJOS,
  TEXTOS,
  TIPOS_FIJOS,
  formatCProgreso,
  formatCSemana,
  formatCTitulo,
} from '../utils/constants';
import {
  DIA_KEYS,
  formatShortDateEs,
  getAllHuecoCodigos,
  getCycleEndISO,
  getHuecoMeta,
  getTodayISO,
  getWeekBounds,
  getWeekForDate,
  parseHuecoCodigo,
} from '../utils/dates';
import {
  esPublicacion,
  esPublicacionIncompleta,
  getEstadoPublicacion,
  getProgresoPublicacion,
  getPublicacionesPorSemana,
  getResumen603010,
  getVisibleOptions,
  huecoTieneAlgo,
} from '../utils/rules';

interface CalendarioTabProps {
  state: AppState;
  selectedWeek: SemanaNum;
  onSelectWeek: (s: SemanaNum) => void;
  avisos: AvisoItem[];
  readOnly?: boolean;
  onOpenHueco: (codigo: HuecoCodigo) => void;
  onOpenMisDatos: () => void;
  onOpenArrancar: () => void;
  onUpdateHuecoInline: (hueco: Hueco) => void;
  onCreateTaskFromTable: (codigo: HuecoCodigo) => void;
  onCopyWeekForAI: (semana: SemanaNum) => void;
}

export default function CalendarioTab({
  state,
  selectedWeek,
  onSelectWeek,
  avisos,
  readOnly = false,
  onOpenHueco,
  onOpenMisDatos,
  onOpenArrancar,
  onUpdateHuecoInline,
  onCreateTaskFromTable,
  onCopyWeekForAI,
}: CalendarioTabProps) {
  const [viewMode, setViewMode] = useState<'tarjetas' | 'tabla'>('tarjetas');

  const todayISO = getTodayISO();
  const { lunesInicio } = state.misDatos;
  const cycleEndISO = getCycleEndISO(lunesInicio);
  const todayWeek = getWeekForDate(lunesInicio, todayISO);
  const isCycleEnded = !readOnly && todayISO > cycleEndISO;

  const titulo = formatCTitulo(formatShortDateEs(lunesInicio), formatShortDateEs(cycleEndISO));
  const resumen6030 = getResumen603010(state.huecos);
  const pubPorSemana = getPublicacionesPorSemana(state.huecos);

  const canales = getVisibleOptions(state, 'canal');
  const enfoques = getVisibleOptions(state, 'enfoque');
  const formatos = getVisibleOptions(state, 'formato');

  const weekCodigos = DIA_KEYS.map((d) => `S${selectedWeek}-${d}` as HuecoCodigo);

  const handleAvisoClick = (aviso: AvisoItem) => {
    if (aviso.semana) {
      onSelectWeek(aviso.semana);
    }
    if (aviso.huecoCodigo) {
      onOpenHueco(aviso.huecoCodigo);
    }
  };

  return (
    <section className="space-y-5" aria-label="Calendario">
      {/* Cabecera de la pestaña */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#005448] tracking-tight">
          {titulo}
        </h2>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!readOnly && (
            <button
              type="button"
              onClick={onOpenArrancar}
              title={TEXTOS.A_BOTON_AYUDA}
              className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#005448] bg-white text-sm font-semibold text-[#005448] hover:bg-[#EDF3F0] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-4 h-4 shrink-0" />
              <span>{TEXTOS.A_BOTON}</span>
            </button>
          )}
          {!readOnly && (
            <button
              type="button"
              onClick={onOpenMisDatos}
              className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#CBD7D2] bg-white text-sm font-medium text-[#14201E] hover:bg-[#F3F8F6] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0" />
              <span>{TEXTOS.MD_TITULO}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setViewMode((m) => (m === 'tarjetas' ? 'tabla' : 'tarjetas'))}
            className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#CBD7D2] bg-white text-sm font-medium text-[#14201E] hover:bg-[#F3F8F6] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            {viewMode === 'tarjetas' ? (
              <>
                <Table2 className="w-4 h-4 shrink-0" />
                <span>{TEXTOS.G_TABLA}</span>
              </>
            ) : (
              <>
                <LayoutGrid className="w-4 h-4 shrink-0" />
                <span>{TEXTOS.G_TARJETAS}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Franja de fin de ciclo */}
      {isCycleEnded && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-sm font-medium text-amber-950">{TEXTOS.A_FRANJA}</p>
          <button
            type="button"
            onClick={onOpenArrancar}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-[#005448] text-white text-sm font-semibold hover:bg-[#004238] transition-colors whitespace-nowrap shrink-0"
          >
            {TEXTOS.A_BOTON}
          </button>
        </div>
      )}

      {/* Ayuda */}
      <p className="text-sm text-[#3F514C] leading-relaxed">{TEXTOS.C_AYUDA}</p>

      {/* Recuadro Mi 60/30/10 compacto */}
      <div className="rounded-xl border border-[#DCE4E0] bg-white px-4 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="font-semibold text-[#005448]">{TEXTOS.C_6030_TITULO}:</span>
          {resumen6030.total === 0 ? (
            <span className="text-[#5C706A]">Sin publicaciones todavía</span>
          ) : (
            <span className="text-[#14201E] tabular-nums">
              Valor: <strong>{resumen6030.valor}</strong> ({resumen6030.pctValor} %) · Conexión:{' '}
              <strong>{resumen6030.conexion}</strong> ({resumen6030.pctConexion} %) · Venta:{' '}
              <strong>{resumen6030.venta}</strong> ({resumen6030.pctVenta} %) · Total:{' '}
              <strong>{resumen6030.total}</strong>
            </span>
          )}
        </div>
        <p className="text-xs text-[#4A5D58]">{TEXTOS.C_6030_GUIA}</p>
      </div>

      {/* Recuadro de avisos */}
      {!readOnly && avisos.length > 0 && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 space-y-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-950">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
            <span>{TEXTOS.C_AVISOS}</span>
          </div>
          <ul className="space-y-1">
            {avisos.map((av) => (
              <li key={av.id}>
                <button
                  type="button"
                  onClick={() => handleAvisoClick(av)}
                  className="text-left text-sm text-amber-900 hover:underline py-1 min-h-[36px]"
                >
                  {av.mensaje}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {viewMode === 'tarjetas' ? (
        <>
          {/* Botones de semanas */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {([1, 2, 3, 4] as SemanaNum[]).map((s) => {
              const { startISO, endISO } = getWeekBounds(lunesInicio, s);
              const isSelected = selectedWeek === s;
              const isTodayWeek = todayWeek === s;
              const label = formatCSemana(s, formatShortDateEs(startISO), formatShortDateEs(endISO));
              const count = pubPorSemana[s];

              return (
                <button
                  key={s}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelectWeek(s)}
                  className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border text-left transition-colors flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-[#005448] text-white border-[#005448]'
                      : 'bg-white text-[#14201E] border-[#CBD7D2] hover:border-[#005448]/60 hover:bg-[#F3F8F6]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {isTodayWeek && (
                        <span
                          aria-label="Semana actual"
                          className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                            isSelected ? 'bg-white' : 'bg-[#005448]'
                          }`}
                        />
                      )}
                      <span className="text-sm font-semibold truncate">{label}</span>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-semibold tabular-nums shrink-0 ${
                      isSelected ? 'text-white/90' : 'text-[#4A5D58]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 8 Tarjetas de la semana */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {weekCodigos.map((codigo) => {
              const h = state.huecos[codigo];
              const meta = getHuecoMeta(codigo, lunesInicio);
              const filled = huecoTieneAlgo(h);
              const incompleta = !readOnly && esPublicacionIncompleta(h);
              const esHoy = meta.fechaISO !== '' && meta.fechaISO === todayISO;
              const estado = getEstadoPublicacion(h, state.tareas);
              const progreso = getProgresoPublicacion(codigo, state.tareas);

              const headerDayText =
                meta.diaKey === 'extra'
                  ? 'Extra'
                  : `${meta.diaLabel} ${meta.fechaCorta}`;

              if (!filled) {
                if (readOnly) {
                  return (
                    <div
                      key={codigo}
                      className={`rounded-xl bg-[#FAFDFC] p-4 flex flex-col justify-between min-h-[140px] ${
                        esHoy ? 'border-2 border-[#005448]' : 'border border-[#E4EBE8]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold capitalize text-[#4A5D58]">
                          {headerDayText}
                        </span>
                        {esHoy && (
                          <span className="text-xs font-bold text-[#005448]">{TEXTOS.C_HOY}</span>
                        )}
                      </div>
                    </div>
                  );
                }

                return (
                  <button
                    key={codigo}
                    type="button"
                    onClick={() => onOpenHueco(codigo)}
                    className={`rounded-xl bg-white p-4 text-left flex flex-col justify-between min-h-[140px] transition-colors hover:bg-[#F3F8F6] ${
                      esHoy
                        ? 'border-2 border-[#005448]'
                        : 'border border-dashed border-[#C7D4CE] hover:border-[#005448]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span className="text-sm font-semibold capitalize text-[#14201E]">
                        {headerDayText}
                      </span>
                      {esHoy && (
                        <span className="text-xs font-bold text-[#005448]">{TEXTOS.C_HOY}</span>
                      )}
                    </div>
                    <span className="text-sm font-medium text-[#005448]">{TEXTOS.C_VACIA}</span>
                  </button>
                );
              }

              const estadoColorClass =
                estado === TEXTOS.C_ESTADO_LISTA
                  ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
                  : estado === TEXTOS.C_ESTADO_EN_MARCHA
                    ? 'text-sky-900 bg-sky-50 border-sky-200'
                    : 'text-[#3F514C] bg-[#F1F5F3] border-[#DCE4E0]';

              return (
                <button
                  key={codigo}
                  type="button"
                  onClick={() => onOpenHueco(codigo)}
                  className={`rounded-xl bg-white p-4 text-left flex flex-col justify-between gap-3 min-h-[168px] transition-colors hover:bg-[#FAFDFC] ${
                    esHoy
                      ? 'border-2 border-[#005448]'
                      : incompleta
                        ? 'border border-amber-400'
                        : 'border border-[#DCE4E0] hover:border-[#005448]/60'
                  }`}
                >
                  <div className="space-y-2 w-full">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold capitalize text-[#005448]">
                        {headerDayText}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        {esHoy && (
                          <span className="text-xs font-bold text-[#005448]">{TEXTOS.C_HOY}</span>
                        )}
                        {h.horaPrevista.trim() && (
                          <span className="text-xs font-medium text-[#4A5D58] tabular-nums">
                            {h.horaPrevista.trim()}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-sm font-semibold text-[#14201E]">
                      {[h.canal, h.tipo].filter(Boolean).join(' · ') || 'Sin canal ni tipo'}
                    </div>

                    {h.objetivo && (
                      <div className="text-xs text-[#4A5D58]">{h.objetivo}</div>
                    )}

                    {h.tema.trim() && (
                      <p className="text-sm text-[#2A3935] line-clamp-2">{h.tema.trim()}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EDF2EF] w-full">
                    {incompleta ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>{TEXTOS.C_AVISO_R1_MARCA}</span>
                      </span>
                    ) : estado ? (
                      <span
                        className={`inline-block px-2 py-0.5 rounded border text-xs font-semibold ${estadoColorClass}`}
                      >
                        {estado}
                      </span>
                    ) : (
                      <span />
                    )}

                    {progreso.total > 0 && (
                      <span className="text-xs font-medium text-[#4A5D58] tabular-nums">
                        {formatCProgreso(progreso.hechas, progreso.total)}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Botón Copiar esta semana para la IA */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => onCopyWeekForAI(selectedWeek)}
              className="min-h-[44px] px-4 py-2 rounded-lg border border-[#005448] bg-white text-sm font-semibold text-[#005448] hover:bg-[#EDF3F0] transition-colors inline-flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{TEXTOS.IA_SEMANA}</span>
            </button>
          </div>
        </>
      ) : (
        /* Vista como tabla (32 huecos en 4 bloques por semana) */
        <div className="space-y-6">
          {([1, 2, 3, 4] as SemanaNum[]).map((sem) => {
            const { startISO, endISO } = getWeekBounds(lunesInicio, sem);
            const codigosSem = getAllHuecoCodigos().filter(
              (c) => parseHuecoCodigo(c).semana === sem
            );

            return (
              <div
                key={sem}
                className="rounded-xl border border-[#DCE4E0] bg-white overflow-hidden"
              >
                <div className="px-4 py-3 bg-[#FAFDFC] border-b border-[#E4EBE8] font-semibold text-sm text-[#005448]">
                  {formatCSemana(sem, formatShortDateEs(startISO), formatShortDateEs(endISO))}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[#E4EBE8] bg-[#F5F8F7] text-xs font-semibold text-[#3F514C]">
                        <th className="sticky left-0 z-20 bg-[#F5F8F7] px-3 py-2.5 whitespace-nowrap">
                          Semana
                        </th>
                        <th className="sticky left-[68px] z-20 bg-[#F5F8F7] px-3 py-2.5 whitespace-nowrap">
                          Fecha
                        </th>
                        <th className="sticky left-[138px] z-20 bg-[#F5F8F7] px-3 py-2.5 whitespace-nowrap border-r border-[#E4EBE8]">
                          Día
                        </th>
                        <th className="px-3 py-2.5 whitespace-nowrap min-w-[130px]">Canal</th>
                        <th className="px-3 py-2.5 whitespace-nowrap min-w-[120px]">Tipo</th>
                        <th className="px-3 py-2.5 whitespace-nowrap min-w-[175px]">Objetivo</th>
                        <th className="px-3 py-2.5 whitespace-nowrap min-w-[140px]">Enfoque</th>
                        <th className="px-3 py-2.5 whitespace-nowrap min-w-[130px]">Formato</th>
                        <th className="px-3 py-2.5 whitespace-nowrap min-w-[100px]">
                          Hora prevista
                        </th>
                        <th className="px-3 py-2.5 whitespace-nowrap min-w-[200px]">Tema o pieza</th>
                        <th className="px-3 py-2.5 whitespace-nowrap min-w-[170px]">
                          Dónde está (biblioteca)
                        </th>
                        <th className="px-3 py-2.5 whitespace-nowrap min-w-[150px]">
                          Fecha que importa
                        </th>
                        <th className="px-3 py-2.5 whitespace-nowrap min-w-[110px]">Estado</th>
                        {!readOnly && (
                          <th className="px-3 py-2.5 whitespace-nowrap min-w-[130px]">Acción</th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {codigosSem.map((codigo) => {
                        const h = state.huecos[codigo];
                        const meta = getHuecoMeta(codigo, lunesInicio);
                        const estado = getEstadoPublicacion(h, state.tareas);
                        const isPub = esPublicacion(h);
                        const esHoy = meta.fechaISO !== '' && meta.fechaISO === todayISO;
                        const rowBg = esHoy ? 'bg-[#F0F7F4]' : 'bg-white';

                        return (
                          <tr
                            key={codigo}
                            className={`border-b border-[#EDF2EF] last:border-b-0 ${rowBg}`}
                          >
                            <td
                              className={`sticky left-0 z-10 ${rowBg} px-3 py-2 whitespace-nowrap tabular-nums text-xs text-[#4A5D58] w-[68px] min-w-[68px]`}
                            >
                              S{meta.semana}
                            </td>
                            <td
                              className={`sticky left-[68px] z-10 ${rowBg} px-3 py-2 whitespace-nowrap tabular-nums text-xs text-[#4A5D58] w-[70px] min-w-[70px]`}
                            >
                              {meta.fechaCorta || '—'}
                            </td>
                            <td
                              className={`sticky left-[138px] z-10 ${rowBg} px-3 py-2 whitespace-nowrap capitalize font-medium text-[#14201E] border-r border-[#E4EBE8] min-w-[90px]`}
                            >
                              {meta.diaLabel}
                            </td>

                            <td className="px-2 py-1.5">
                              <select
                                disabled={readOnly}
                                value={h.canal}
                                aria-label={`Canal ${codigo}`}
                                onChange={(e) =>
                                  onUpdateHuecoInline({ ...h, canal: e.target.value })
                                }
                                className="w-full min-h-[38px] px-2 rounded border border-[#CBD7D2] bg-white text-sm disabled:bg-[#F3F6F5]"
                              >
                                <option value="">—</option>
                                {canales.map((c) => (
                                  <option key={c} value={c}>
                                    {c}
                                  </option>
                                ))}
                              </select>
                            </td>

                            <td className="px-2 py-1.5">
                              <select
                                disabled={readOnly}
                                value={h.tipo}
                                aria-label={`Tipo ${codigo}`}
                                onChange={(e) =>
                                  onUpdateHuecoInline({
                                    ...h,
                                    tipo: e.target.value as TipoPublicacion | '',
                                  })
                                }
                                className="w-full min-h-[38px] px-2 rounded border border-[#CBD7D2] bg-white text-sm disabled:bg-[#F3F6F5]"
                              >
                                <option value="">—</option>
                                {TIPOS_FIJOS.map((t) => (
                                  <option key={t} value={t}>
                                    {t}
                                  </option>
                                ))}
                              </select>
                            </td>

                            <td className="px-2 py-1.5">
                              <select
                                disabled={readOnly}
                                value={h.objetivo}
                                aria-label={`Objetivo ${codigo}`}
                                onChange={(e) =>
                                  onUpdateHuecoInline({
                                    ...h,
                                    objetivo: e.target.value as ObjetivoPublicacion | '',
                                  })
                                }
                                className="w-full min-h-[38px] px-2 rounded border border-[#CBD7D2] bg-white text-sm disabled:bg-[#F3F6F5]"
                              >
                                <option value="">—</option>
                                {OBJETIVOS_FIJOS.map((o) => (
                                  <option key={o} value={o}>
                                    {o}
                                  </option>
                                ))}
                              </select>
                            </td>

                            <td className="px-2 py-1.5">
                              <select
                                disabled={readOnly}
                                value={h.enfoque}
                                aria-label={`Enfoque ${codigo}`}
                                onChange={(e) =>
                                  onUpdateHuecoInline({ ...h, enfoque: e.target.value })
                                }
                                className="w-full min-h-[38px] px-2 rounded border border-[#CBD7D2] bg-white text-sm disabled:bg-[#F3F6F5]"
                              >
                                <option value="">—</option>
                                {enfoques.map((enf) => (
                                  <option key={enf} value={enf}>
                                    {enf}
                                  </option>
                                ))}
                              </select>
                            </td>

                            <td className="px-2 py-1.5">
                              <select
                                disabled={readOnly}
                                value={h.formato}
                                aria-label={`Formato ${codigo}`}
                                onChange={(e) =>
                                  onUpdateHuecoInline({ ...h, formato: e.target.value })
                                }
                                className="w-full min-h-[38px] px-2 rounded border border-[#CBD7D2] bg-white text-sm disabled:bg-[#F3F6F5]"
                              >
                                <option value="">—</option>
                                {formatos.map((f) => (
                                  <option key={f} value={f}>
                                    {f}
                                  </option>
                                ))}
                              </select>
                            </td>

                            <td className="px-2 py-1.5">
                              <input
                                type="text"
                                disabled={readOnly}
                                value={h.horaPrevista}
                                aria-label={`Hora prevista ${codigo}`}
                                onChange={(e) =>
                                  onUpdateHuecoInline({ ...h, horaPrevista: e.target.value })
                                }
                                className="w-full min-h-[38px] px-2 rounded border border-[#CBD7D2] bg-white text-sm disabled:bg-[#F3F6F5]"
                              />
                            </td>

                            <td className="px-2 py-1.5">
                              <input
                                type="text"
                                disabled={readOnly}
                                value={h.tema}
                                aria-label={`Tema o pieza ${codigo}`}
                                onChange={(e) =>
                                  onUpdateHuecoInline({ ...h, tema: e.target.value })
                                }
                                className="w-full min-h-[38px] px-2 rounded border border-[#CBD7D2] bg-white text-sm disabled:bg-[#F3F6F5]"
                              />
                            </td>

                            <td className="px-2 py-1.5">
                              <input
                                type="text"
                                disabled={readOnly}
                                value={h.dondeEsta}
                                aria-label={`Dónde está ${codigo}`}
                                onChange={(e) =>
                                  onUpdateHuecoInline({ ...h, dondeEsta: e.target.value })
                                }
                                className="w-full min-h-[38px] px-2 rounded border border-[#CBD7D2] bg-white text-sm disabled:bg-[#F3F6F5]"
                              />
                            </td>

                            <td className="px-2 py-1.5">
                              <input
                                type="text"
                                disabled={readOnly}
                                value={h.fechaImportante}
                                aria-label={`Fecha que importa ${codigo}`}
                                onChange={(e) =>
                                  onUpdateHuecoInline({ ...h, fechaImportante: e.target.value })
                                }
                                className="w-full min-h-[38px] px-2 rounded border border-[#CBD7D2] bg-white text-sm disabled:bg-[#F3F6F5]"
                              />
                            </td>

                            <td className="px-3 py-2 whitespace-nowrap text-xs font-medium text-[#3F514C]">
                              {estado || '—'}
                            </td>

                            {!readOnly && (
                              <td className="px-2 py-1.5 whitespace-nowrap">
                                {isPub && (
                                  <button
                                    type="button"
                                    onClick={() => onCreateTaskFromTable(codigo)}
                                    className="min-h-[38px] px-3 py-1 rounded border border-[#005448] bg-white text-xs font-semibold text-[#005448] hover:bg-[#EDF3F0] transition-colors"
                                  >
                                    {TEXTOS.C_CREAR_TAREA}
                                  </button>
                                )}
                              </td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
