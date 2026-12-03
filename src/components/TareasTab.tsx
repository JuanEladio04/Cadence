'use client';

import React, { useState } from 'react';
import { AlertTriangle, LayoutGrid, Plus, Table2 } from 'lucide-react';
import type {
  AppState,
  AvisoItem,
  EstadoTarea,
  FiltroTareas,
  HuecoCodigo,
  Tarea,
} from '../types';
import {
  ESTADOS_TAREA_FIJOS,
  TEXTOS,
  formatTAOcultas,
} from '../utils/constants';
import {
  addDaysISO,
  formatLocalISO,
  formatShortDateEs,
  getAllHuecoCodigos,
  getTodayISO,
  parseLocalDate,
} from '../utils/dates';
import {
  esPublicacion,
  formatPublicacionLabel,
  getResumenEstadosTareas,
  getTareaAvisosMap,
  getVisibleOptions,
  isTareaAtrasada,
} from '../utils/rules';

interface TareasTabProps {
  state: AppState;
  avisos: AvisoItem[];
  readOnly?: boolean;
  onOpenTarea: (codigo: string) => void;
  onOpenNewTarea: () => void;
  onCycleEstado: (codigo: string) => void;
  onUpdateTareaInline: (tarea: Tarea) => void;
}

function getCalendarWeekBoundsForToday(todayISO: string): { mondayISO: string; sundayISO: string } {
  const dt = parseLocalDate(todayISO);
  const day = dt.getDay();
  const diffToMon = day === 0 ? -6 : 1 - day;
  const mondayISO = addDaysISO(formatLocalISO(dt), diffToMon);
  const sundayISO = addDaysISO(mondayISO, 6);
  return { mondayISO, sundayISO };
}

export default function TareasTab({
  state,
  avisos,
  readOnly = false,
  onOpenTarea,
  onOpenNewTarea,
  onCycleEstado,
  onUpdateTareaInline,
}: TareasTabProps) {
  const [viewMode, setViewMode] = useState<'lista' | 'tabla'>('lista');
  const [filtro, setFiltro] = useState<FiltroTareas>('esta-semana');
  const [ocultarHechas, setOcultarHechas] = useState(false);

  const todayISO = getTodayISO();
  const { mondayISO, sundayISO } = getCalendarWeekBoundsForToday(todayISO);

  const resumenEstados = getResumenEstadosTareas(state.tareas, todayISO);
  const tareaAvisosMap = getTareaAvisosMap(state);
  const tareaOptions = getVisibleOptions(state, 'tarea');
  const publicaciones = getAllHuecoCodigos()
    .map((c) => state.huecos[c])
    .filter((h) => h && esPublicacion(h));

  const sortedTareas = [...state.tareas].sort((a, b) => {
    if (!a.fechaLimite && !b.fechaLimite) return 0;
    if (!a.fechaLimite) return 1;
    if (!b.fechaLimite) return -1;
    return a.fechaLimite.localeCompare(b.fechaLimite);
  });

  const filteredByTab = sortedTareas.filter((t) => {
    if (filtro === 'esta-semana') {
      return Boolean(t.fechaLimite && t.fechaLimite >= mondayISO && t.fechaLimite <= sundayISO);
    }
    if (filtro === 'atrasadas') {
      return isTareaAtrasada(t, todayISO);
    }
    return true;
  });

  const hiddenHechasCount = ocultarHechas
    ? filteredByTab.filter((t) => t.estado === 'Hecho').length
    : 0;

  const visibleTareas = ocultarHechas
    ? filteredByTab.filter((t) => t.estado !== 'Hecho')
    : filteredByTab;

  const getEstadoBadgeClass = (estado: EstadoTarea) => {
    if (estado === 'Hecho') return 'bg-[#d4b46a]/40 text-[#121212] border-[#b8913f]';
    if (estado === 'En marcha') return 'bg-[#ede6d8] text-[#121212] border-[#a39c8e]';
    return 'bg-[#fbfaf7] text-[#121212] border-[#dcd2bf]';
  };

  return (
    <section className="space-y-5" aria-label="Tareas">
      {/* Cabecera */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#1e1d1b] tracking-tight break-words">
          {TEXTOS.TA_TITULO}
        </h2>
        <button
          type="button"
          onClick={() => setViewMode((m) => (m === 'lista' ? 'tabla' : 'lista'))}
          className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#dcd2bf] bg-[#fbfaf7] text-sm font-medium text-[#121212] hover:bg-[#ede6d8] transition-colors inline-flex items-center gap-2 self-start sm:self-auto whitespace-nowrap shrink-0"
        >
          {viewMode === 'lista' ? (
            <>
              <Table2 className="w-4 h-4 shrink-0 text-[#5e5a52]" />
              <span>{TEXTOS.G_TABLA}</span>
            </>
          ) : (
            <>
              <LayoutGrid className="w-4 h-4 shrink-0 text-[#5e5a52]" />
              <span>{TEXTOS.G_TARJETAS}</span>
            </>
          )}
        </button>
      </div>

      <p className="text-sm text-[#5e5a52] leading-relaxed">{TEXTOS.TA_AYUDA}</p>

      {/* Mis estados en una línea compacta */}
      <div className="rounded-xl border border-[#dcd2bf] bg-white px-4 py-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span className="font-bold text-[#1e1d1b]">{TEXTOS.TA_ESTADOS_TITULO}:</span>
        <span className="text-[#121212] tabular-nums">
          Pendientes: <strong>{resumenEstados.pendientes}</strong> · En marcha:{' '}
          <strong>{resumenEstados.enMarcha}</strong> · Hechas:{' '}
          <strong>{resumenEstados.hechas}</strong> · Atrasadas:{' '}
          <strong className={resumenEstados.atrasadas > 0 ? 'text-[#8c671f]' : ''}>
            {resumenEstados.atrasadas}
          </strong>
        </span>
      </div>

      {/* Avisos R5, R6, R8 */}
      {!readOnly && avisos.length > 0 && (
        <div className="rounded-xl border border-[#b8913f] bg-[#d4b46a]/20 px-4 py-3 space-y-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#121212]">
            <AlertTriangle className="w-4 h-4 text-[#b8913f] shrink-0" />
            <span>{TEXTOS.C_AVISOS}</span>
          </div>
          <ul className="space-y-1">
            {avisos.map((av) => (
              <li key={av.id}>
                <button
                  type="button"
                  onClick={() => av.tareaCodigo && onOpenTarea(av.tareaCodigo)}
                  className="text-left text-sm text-[#121212] hover:underline py-1 min-h-[36px] break-words"
                >
                  {av.mensaje}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {viewMode === 'lista' ? (
        <>
          {/* Filtros e interruptor */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'esta-semana', label: TEXTOS.TA_FILTRO_SEMANA },
                  { id: 'atrasadas', label: TEXTOS.TA_FILTRO_ATRASADAS },
                  { id: 'todas', label: TEXTOS.TA_FILTRO_TODAS },
                ] as Array<{ id: FiltroTareas; label: string }>
              ).map((f) => {
                const active = filtro === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFiltro(f.id)}
                    className={`min-h-[44px] px-4 py-2 rounded-lg border text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#1e1d1b] text-[#fbfaf7] border-[#b8913f]'
                        : 'bg-white text-[#121212] border-[#dcd2bf] hover:bg-[#ede6d8]'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="min-h-[44px] inline-flex items-center gap-2.5 cursor-pointer select-none px-2">
                <input
                  type="checkbox"
                  checked={ocultarHechas}
                  onChange={(e) => setOcultarHechas(e.target.checked)}
                  className="w-5 h-5 accent-[#1e1d1b] rounded"
                />
                <span className="text-sm font-medium text-[#121212]">{TEXTOS.TA_OCULTAR}</span>
              </label>

              {!readOnly && (
                <button
                  type="button"
                  onClick={onOpenNewTarea}
                  className="min-h-[44px] px-4 py-2 rounded-lg bg-[#1e1d1b] text-[#fbfaf7] text-sm font-semibold hover:bg-[#2e2c29] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <Plus className="w-4 h-4 shrink-0 text-[#d4b46a]" />
                  <span>{TEXTOS.TA_ANADIR}</span>
                </button>
              )}
            </div>
          </div>

          {/* Lista o mensajes de vacío */}
          {state.tareas.length === 0 ? (
            <div className="rounded-xl border border-[#dcd2bf] bg-white p-6 text-center text-sm text-[#5e5a52]">
              {TEXTOS.TA_SIN_TAREAS}
            </div>
          ) : filteredByTab.length === 0 ? (
            <div className="rounded-xl border border-[#dcd2bf] bg-white p-6 text-center text-sm text-[#5e5a52]">
              {TEXTOS.TA_FILTRO_VACIO}
            </div>
          ) : visibleTareas.length === 0 && hiddenHechasCount > 0 ? (
            <div className="rounded-xl border border-[#dcd2bf] bg-white p-6 text-center text-sm text-[#5e5a52]">
              {formatTAOcultas(hiddenHechasCount)}
            </div>
          ) : (
            <div className="space-y-2">
              {visibleTareas.map((t) => {
                const hueco = t.huecoCodigo ? state.huecos[t.huecoCodigo] : undefined;
                const pubLabel = hueco
                  ? formatPublicacionLabel(hueco, state.misDatos.lunesInicio)
                  : '';
                const atrasada = !readOnly && isTareaAtrasada(t, todayISO);
                const avInfo = tareaAvisosMap[t.codigo];
                const hasAviso = !readOnly && Boolean(avInfo && avInfo.mensajes.length > 0);

                return (
                  <div
                    key={t.codigo}
                    className={`rounded-xl bg-white p-3.5 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border transition-colors ${
                      hasAviso
                        ? 'border-2 border-[#c9a24d]'
                        : 'border-[#dcd2bf] hover:border-[#b8913f]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onOpenTarea(t.codigo)}
                      className="flex-1 text-left min-w-0 space-y-1 min-h-[44px]"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-semibold text-[#121212] break-words">
                          {t.tarea || 'Sin nombre'}
                        </span>
                        {t.detalle.trim() && (
                          <span className="text-sm text-[#5e5a52] break-words">
                            · {t.detalle.trim()}
                          </span>
                        )}
                        {atrasada && (
                          <span className="text-xs font-semibold text-[#121212] bg-[#d4b46a]/35 border border-[#b8913f] rounded px-2 py-0.5 shrink-0">
                            {TEXTOS.TA_ATRASADA}
                          </span>
                        )}
                        {hasAviso && (
                          <span
                            title={avInfo.mensajes.join(' ')}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#8c671f] break-words"
                          >
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-[#b8913f]" />
                            <span>{avInfo.mensajes[0]}</span>
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-[#5e5a52] break-words">
                        {pubLabel && <span>{pubLabel}</span>}
                        {t.fechaLimite && (
                          <span className="tabular-nums font-medium text-[#1e1d1b]">
                            Fecha límite: {formatShortDateEs(t.fechaLimite)}
                          </span>
                        )}
                        {t.responsable.trim() && <span>{t.responsable.trim()}</span>}
                      </div>
                    </button>

                    <div className="shrink-0 flex items-center justify-end">
                      <button
                        type="button"
                        disabled={readOnly}
                        onClick={() => onCycleEstado(t.codigo)}
                        className={`min-h-[44px] min-w-[116px] px-3.5 py-2 rounded-lg border text-sm font-semibold transition-colors whitespace-nowrap ${getEstadoBadgeClass(
                          t.estado
                        )} ${readOnly ? 'cursor-default opacity-85' : 'hover:opacity-90'}`}
                      >
                        {t.estado}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : (
        /* Ver como tabla */
        <div className="space-y-3">
          {!readOnly && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onOpenNewTarea}
                className="min-h-[44px] px-4 py-2 rounded-lg bg-[#1e1d1b] text-[#fbfaf7] text-sm font-semibold hover:bg-[#2e2c29] transition-colors inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4 shrink-0 text-[#d4b46a]" />
                <span>{TEXTOS.TA_ANADIR}</span>
              </button>
            </div>
          )}

          {state.tareas.length === 0 ? (
            <div className="rounded-xl border border-[#dcd2bf] bg-white p-6 text-center text-sm text-[#5e5a52]">
              {TEXTOS.TA_SIN_TAREAS}
            </div>
          ) : (
            <div className="rounded-xl border border-[#dcd2bf] bg-white overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#dcd2bf] bg-[#ede6d8] text-xs font-semibold text-[#1e1d1b]">
                    <th className="px-3 py-2.5 whitespace-nowrap">Código</th>
                    <th className="px-3 py-2.5 whitespace-nowrap min-w-[200px]">Tarea</th>
                    <th className="px-3 py-2.5 whitespace-nowrap min-w-[180px]">Detalle</th>
                    <th className="px-3 py-2.5 whitespace-nowrap min-w-[230px]">
                      Para qué publicación
                    </th>
                    <th className="px-3 py-2.5 whitespace-nowrap min-w-[150px]">Fecha límite</th>
                    <th className="px-3 py-2.5 whitespace-nowrap min-w-[130px]">Estado</th>
                    <th className="px-3 py-2.5 whitespace-nowrap min-w-[160px]">Responsable</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedTareas.map((t) => (
                    <tr
                      key={t.codigo}
                      className="border-b border-[#ede6d8] last:border-b-0 bg-[#fbfaf7]"
                    >
                      <td className="px-3 py-2 text-xs text-[#5e5a52] tabular-nums whitespace-nowrap">
                        {t.codigo}
                      </td>
                      <td className="px-2 py-1.5">
                        <select
                          disabled={readOnly}
                          value={t.tarea}
                          aria-label={`Tarea ${t.codigo}`}
                          onChange={(e) => onUpdateTareaInline({ ...t, tarea: e.target.value })}
                          className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
                        >
                          <option value="">—</option>
                          {tareaOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          type="text"
                          disabled={readOnly}
                          value={t.detalle}
                          aria-label={`Detalle ${t.codigo}`}
                          onChange={(e) => onUpdateTareaInline({ ...t, detalle: e.target.value })}
                          className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <select
                          disabled={readOnly}
                          value={t.huecoCodigo}
                          aria-label={`Publicación ${t.codigo}`}
                          onChange={(e) =>
                            onUpdateTareaInline({
                              ...t,
                              huecoCodigo: e.target.value as HuecoCodigo | '',
                            })
                          }
                          className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
                        >
                          <option value="">—</option>
                          {publicaciones.map((pub) => (
                            <option key={pub.codigo} value={pub.codigo}>
                              {formatPublicacionLabel(pub, state.misDatos.lunesInicio)}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          type="date"
                          disabled={readOnly}
                          value={t.fechaLimite}
                          aria-label={`Fecha límite ${t.codigo}`}
                          onChange={(e) =>
                            onUpdateTareaInline({ ...t, fechaLimite: e.target.value })
                          }
                          className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] tabular-nums disabled:bg-[#ede6d8]/50"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <select
                          disabled={readOnly}
                          value={t.estado}
                          aria-label={`Estado ${t.codigo}`}
                          onChange={(e) =>
                            onUpdateTareaInline({
                              ...t,
                              estado: e.target.value as EstadoTarea,
                            })
                          }
                          className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
                        >
                          {ESTADOS_TAREA_FIJOS.map((est) => (
                            <option key={est} value={est}>
                              {est}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          type="text"
                          disabled={readOnly}
                          value={t.responsable}
                          aria-label={`Responsable ${t.codigo}`}
                          onChange={(e) =>
                            onUpdateTareaInline({ ...t, responsable: e.target.value })
                          }
                          className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
