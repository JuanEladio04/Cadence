'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  LayoutGrid,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Table2,
} from 'lucide-react';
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
        <h2 className="text-xl sm:text-2xl font-bold text-[#1e1d1b] tracking-tight break-words">
          {titulo}
        </h2>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!readOnly && (
            <button
              type="button"
              onClick={onOpenArrancar}
              title={TEXTOS.A_BOTON_AYUDA}
              className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#b8913f] bg-[#fbfaf7] text-sm font-semibold text-[#121212] hover:bg-[#ede6d8] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-4 h-4 shrink-0 text-[#b8913f]" />
              <span>{TEXTOS.A_BOTON}</span>
            </button>
          )}
          {!readOnly && (
            <button
              type="button"
              onClick={onOpenMisDatos}
              className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#dcd2bf] bg-[#fbfaf7] text-sm font-medium text-[#121212] hover:bg-[#ede6d8] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0 text-[#5e5a52]" />
              <span>{TEXTOS.MD_TITULO}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setViewMode((m) => (m === 'tarjetas' ? 'tabla' : 'tarjetas'))}
            className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#dcd2bf] bg-[#fbfaf7] text-sm font-medium text-[#121212] hover:bg-[#ede6d8] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            {viewMode === 'tarjetas' ? (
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
      </div>

      {/* Franja de fin de ciclo */}
      {isCycleEnded && (
        <div className="rounded-xl border border-[#b8913f] bg-[#d4b46a]/20 px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-sm font-medium text-[#121212]">{TEXTOS.A_FRANJA}</p>
          <button
            type="button"
            onClick={onOpenArrancar}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-[#1e1d1b] text-[#fbfaf7] text-sm font-semibold hover:bg-[#2e2c29] transition-colors whitespace-nowrap shrink-0"
          >
            {TEXTOS.A_BOTON}
          </button>
        </div>
      )}

      {/* Ayuda */}
      <p className="text-sm text-[#5e5a52] leading-relaxed">{TEXTOS.C_AYUDA}</p>

      {/* Recuadro Mi 60/30/10 compacto */}
      <div className="rounded-xl border border-[#dcd2bf] bg-white px-4 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="font-bold text-[#1e1d1b]">{TEXTOS.C_6030_TITULO}:</span>
          {resumen6030.total === 0 ? (
            <span className="text-[#5e5a52]">Sin publicaciones todavía</span>
          ) : (
            <span className="text-[#121212] tabular-nums">
              Valor: <strong>{resumen6030.valor}</strong> ({resumen6030.pctValor} %) · Conexión:{' '}
              <strong>{resumen6030.conexion}</strong> ({resumen6030.pctConexion} %) · Venta:{' '}
              <strong>{resumen6030.venta}</strong> ({resumen6030.pctVenta} %) · Total:{' '}
              <strong>{resumen6030.total}</strong>
            </span>
          )}
        </div>
        <p className="text-xs text-[#5e5a52]">{TEXTOS.C_6030_GUIA}</p>
      </div>

      {/* Recuadro de avisos */}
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
                  onClick={() => handleAvisoClick(av)}
                  className="text-left text-sm text-[#121212] hover:underline py-1 min-h-[36px] break-words"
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
          {/* Botones de semanas (sin solapamiento ni recorte en móvil) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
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
                      ? 'bg-[#1e1d1b] text-[#fbfaf7] border-[#b8913f]'
                      : 'bg-white text-[#121212] border-[#dcd2bf] hover:border-[#b8913f] hover:bg-[#ede6d8]/60'
                  }`}
                >
                  <div className="min-w-0 flex items-center gap-2">
                    {isTodayWeek && (
                      <span
                        aria-label="Semana actual"
                        className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                          isSelected ? 'bg-[#d4b46a]' : 'bg-[#b8913f]'
                        }`}
                      />
                    )}
                    <span className="text-sm font-semibold leading-snug break-words">{label}</span>
                  </div>
                  <span
                    className={`text-xs font-semibold tabular-nums shrink-0 ${
                      isSelected ? 'text-[#d4b46a]' : 'text-[#5e5a52]'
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
                      className={`rounded-xl bg-[#ede6d8]/35 p-4 flex flex-col justify-between min-h-[140px] ${
                        esHoy ? 'border-2 border-[#b8913f]' : 'border border-[#dcd2bf]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold capitalize text-[#5e5a52]">
                          {headerDayText}
                        </span>
                        {esHoy && (
                          <span className="text-xs font-bold text-[#121212] bg-[#d4b46a]/40 border border-[#b8913f] rounded px-1.5 py-0.5">
                            {TEXTOS.C_HOY}
                          </span>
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
                    className={`rounded-xl bg-white p-4 text-left flex flex-col justify-between min-h-[140px] transition-colors hover:bg-[#ede6d8]/50 ${
                      esHoy
                        ? 'border-2 border-[#b8913f]'
                        : 'border border-dashed border-[#a39c8e] hover:border-[#b8913f]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 w-full">
                      <span className="text-sm font-semibold capitalize text-[#121212]">
                        {headerDayText}
                      </span>
                      {esHoy && (
                        <span className="text-xs font-bold text-[#121212] bg-[#d4b46a]/40 border border-[#b8913f] rounded px-1.5 py-0.5">
                          {TEXTOS.C_HOY}
                        </span>
                      )}
                    </div>
                    <span className="text-sm font-medium text-[#1e1d1b]">{TEXTOS.C_VACIA}</span>
                  </button>
                );
              }

              const estadoColorClass =
                estado === TEXTOS.C_ESTADO_LISTA
                  ? 'text-[#121212] bg-[#d4b46a]/35 border-[#b8913f]'
                  : estado === TEXTOS.C_ESTADO_EN_MARCHA
                    ? 'text-[#121212] bg-[#ede6d8] border-[#a39c8e]'
                    : 'text-[#5e5a52] bg-[#fbfaf7] border-[#dcd2bf]';

              return (
                <button
                  key={codigo}
                  type="button"
                  onClick={() => onOpenHueco(codigo)}
                  className={`rounded-xl bg-white p-4 text-left flex flex-col justify-between gap-3 min-h-[168px] transition-colors hover:bg-[#ede6d8]/35 ${
                    esHoy
                      ? 'border-2 border-[#b8913f]'
                      : incompleta
                        ? 'border-2 border-[#c9a24d]'
                        : 'border border-[#dcd2bf] hover:border-[#b8913f]'
                  }`}
                >
                  <div className="space-y-2 w-full min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                      <span className="text-sm font-bold capitalize text-[#1e1d1b]">
                        {headerDayText}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        {esHoy && (
                          <span className="text-xs font-bold text-[#121212] bg-[#d4b46a]/40 border border-[#b8913f] rounded px-1.5 py-0.5">
                            {TEXTOS.C_HOY}
                          </span>
                        )}
                        {h.horaPrevista.trim() && (
                          <span className="text-xs font-medium text-[#5e5a52] tabular-nums">
                            {h.horaPrevista.trim()}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-sm font-semibold text-[#121212] break-words">
                      {[h.canal, h.tipo].filter(Boolean).join(' · ') || 'Sin canal ni tipo'}
                    </div>

                    {h.objetivo && (
                      <div className="text-xs text-[#5e5a52] break-words">{h.objetivo}</div>
                    )}

                    {h.tema.trim() && (
                      <p className="text-sm text-[#1e1d1b] line-clamp-2 break-words">
                        {h.tema.trim()}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#ede6d8] w-full">
                    {incompleta ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8c671f]">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-[#b8913f]" />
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
                      <span className="text-xs font-medium text-[#5e5a52] tabular-nums">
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
              className="min-h-[44px] px-4 py-2 rounded-lg border border-[#b8913f] bg-[#fbfaf7] text-sm font-semibold text-[#121212] hover:bg-[#ede6d8] transition-colors inline-flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 shrink-0 text-[#b8913f]" />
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
                className="rounded-xl border border-[#dcd2bf] bg-white overflow-hidden"
              >
                <div className="px-4 py-3 bg-[#ede6d8] border-b border-[#dcd2bf] font-bold text-sm text-[#1e1d1b]">
                  {formatCSemana(sem, formatShortDateEs(startISO), formatShortDateEs(endISO))}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[#dcd2bf] bg-[#ede6d8] text-xs font-semibold text-[#1e1d1b]">
                        <th className="sticky left-0 z-20 bg-[#ede6d8] px-3 py-2.5 whitespace-nowrap box-border w-[82px] min-w-[82px] max-w-[82px]">
                          Semana
                        </th>
                        <th className="sticky left-[82px] z-20 bg-[#ede6d8] px-3 py-2.5 whitespace-nowrap box-border w-[92px] min-w-[92px] max-w-[92px]">
                          Fecha
                        </th>
                        <th className="sticky left-[174px] z-20 bg-[#ede6d8] px-3 py-2.5 whitespace-nowrap box-border w-[108px] min-w-[108px] max-w-[108px] border-r border-[#dcd2bf]">
                          Día
                        </th>
                        <th className="px-3 py-2.5 whitespace-nowrap min-w-[130px]">Canal</th>
                        <th className="px-3 py-2.5 whitespace-nowrap min-w-[120px]">Tipo</th>
                        <th className="px-3 py-2.5 whitespace-nowrap min-w-[180px]">Objetivo</th>
                        <th className="px-3 py-2.5 whitespace-nowrap min-w-[145px]">Enfoque</th>
                        <th className="px-3 py-2.5 whitespace-nowrap min-w-[135px]">Formato</th>
                        <th className="px-3 py-2.5 whitespace-nowrap min-w-[105px]">
                          Hora prevista
                        </th>
                        <th className="px-3 py-2.5 whitespace-nowrap min-w-[205px]">Tema o pieza</th>
                        <th className="px-3 py-2.5 whitespace-nowrap min-w-[175px]">
                          Dónde está (biblioteca)
                        </th>
                        <th className="px-3 py-2.5 whitespace-nowrap min-w-[155px]">
                          Fecha que importa
                        </th>
                        <th className="px-3 py-2.5 whitespace-nowrap min-w-[115px]">Estado</th>
                        {!readOnly && (
                          <th className="px-3 py-2.5 whitespace-nowrap min-w-[135px]">Acción</th>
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
                        const rowBg = esHoy ? 'bg-[#f4ebd9]' : 'bg-[#fbfaf7]';

                        return (
                          <tr
                            key={codigo}
                            className={`border-b border-[#ede6d8] last:border-b-0 ${rowBg}`}
                          >
                            <td
                              className={`sticky left-0 z-10 ${rowBg} px-3 py-2 whitespace-nowrap tabular-nums text-xs text-[#5e5a52] box-border w-[82px] min-w-[82px] max-w-[82px]`}
                            >
                              S{meta.semana}
                            </td>
                            <td
                              className={`sticky left-[82px] z-10 ${rowBg} px-3 py-2 whitespace-nowrap tabular-nums text-xs text-[#5e5a52] box-border w-[92px] min-w-[92px] max-w-[92px]`}
                            >
                              {meta.fechaCorta || '—'}
                            </td>
                            <td
                              className={`sticky left-[174px] z-10 ${rowBg} px-3 py-2 whitespace-nowrap capitalize font-medium text-[#121212] border-r border-[#dcd2bf] box-border w-[108px] min-w-[108px] max-w-[108px]`}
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
                                className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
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
                                className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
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
                                className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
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
                                className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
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
                                className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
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
                                className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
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
                                className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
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
                                className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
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
                                className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
                              />
                            </td>

                            <td className="px-3 py-2 whitespace-nowrap text-xs font-medium text-[#5e5a52]">
                              {estado || '—'}
                            </td>

                            {!readOnly && (
                              <td className="px-2 py-1.5 whitespace-nowrap">
                                {isPub && (
                                  <button
                                    type="button"
                                    onClick={() => onCreateTaskFromTable(codigo)}
                                    className="min-h-[38px] px-3 py-1 rounded border border-[#b8913f] bg-[#fbfaf7] text-xs font-semibold text-[#121212] hover:bg-[#ede6d8] transition-colors"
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
