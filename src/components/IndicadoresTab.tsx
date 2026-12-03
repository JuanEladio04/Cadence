'use client';

import React, { useState } from 'react';
import { AlertTriangle, LayoutGrid, Sparkles, Table2 } from 'lucide-react';
import type {
  Ajuste,
  AppState,
  AvisoItem,
  DecisionAjuste,
  FrecuenciaIndicador,
  Indicador,
  MisDatos,
  OrigenIndicador,
  ResultadoAjuste,
  Revision,
  SemanaNum,
  TipoIndicador,
} from '../types';
import {
  DECISIONES_AJUSTE_FIJOS,
  FRECUENCIAS_INDICADOR_FIJOS,
  ORIGENES_INDICADOR_FIJOS,
  RESULTADOS_AJUSTE_FIJOS,
  TEXTOS,
  TIPOS_INDICADOR_FIJOS,
  formatITitulo,
} from '../utils/constants';
import { formatShortDateEs, getCycleEndISO } from '../utils/dates';
import { getFechasSemanasIndicadores, getVisibleOptions } from '../utils/rules';

interface IndicadoresTabProps {
  state: AppState;
  avisos: AvisoItem[];
  readOnly?: boolean;
  onUpdateMisDatosField: (
    field: keyof Pick<MisDatos, 'objetivo' | 'lunes5Minutos' | 'revisionDia'>,
    value: string
  ) => void;
  onOpenIndicador: (index: number) => void;
  onUpdateIndicadorInline: (index: number, next: Indicador) => void;
  onOpenAjuste: (index: number) => void;
  onUpdateAjusteInline: (index: number, next: Ajuste) => void;
  onUpdateRevision: (field: keyof Revision, value: string) => void;
  onOpenAnalisisAI: () => void;
}

export default function IndicadoresTab({
  state,
  avisos,
  readOnly = false,
  onUpdateMisDatosField,
  onOpenIndicador,
  onUpdateIndicadorInline,
  onOpenAjuste,
  onUpdateAjusteInline,
  onUpdateRevision,
  onOpenAnalisisAI,
}: IndicadoresTabProps) {
  const [viewMode, setViewMode] = useState<'tarjetas' | 'tabla'>('tarjetas');
  const [modoIndicadores, setModoIndicadores] = useState<'indicadores' | 'semana'>('indicadores');
  const [semanaApuntar, setSemanaApuntar] = useState<SemanaNum>(1);

  const { lunesInicio } = state.misDatos;
  const cycleEndISO = getCycleEndISO(lunesInicio);
  const titulo = formatITitulo(formatShortDateEs(lunesInicio), formatShortDateEs(cycleEndISO));
  const fechasSemanas = getFechasSemanasIndicadores(lunesInicio);
  const canales = getVisibleOptions(state, 'canal');

  return (
    <section className="space-y-6" aria-label="Indicadores">
      {/* Cabecera */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <h2 className="text-xl sm:text-2xl font-bold text-[#1e1d1b] tracking-tight break-words">
          {titulo}
        </h2>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenAnalisisAI}
            className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#b8913f] bg-[#fbfaf7] text-sm font-semibold text-[#121212] hover:bg-[#ede6d8] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 shrink-0 text-[#b8913f]" />
            <span>{TEXTOS.IA_ANALISIS}</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode((m) => (m === 'tarjetas' ? 'tabla' : 'tarjetas'))}
            className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#dcd2bf] bg-[#fbfaf7] text-sm font-medium text-[#121212] hover:bg-[#ede6d8] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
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

      {/* Tres campos de texto */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-xl border border-[#dcd2bf] bg-white p-4">
        <div className="space-y-1.5">
          <label htmlFor="ind-obj-global" className="block text-sm font-semibold text-[#121212]">
            {TEXTOS.I_OBJETIVO}
          </label>
          <input
            id="ind-obj-global"
            type="text"
            disabled={readOnly}
            value={state.misDatos.objetivo}
            onChange={(e) => onUpdateMisDatosField('objetivo', e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#a39c8e] text-sm text-[#121212] bg-white disabled:bg-[#ede6d8]/50 focus:border-[#b8913f]"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="ind-lunes-5" className="block text-sm font-semibold text-[#121212]">
            {TEXTOS.I_LUNES}
          </label>
          <input
            id="ind-lunes-5"
            type="text"
            disabled={readOnly}
            value={state.misDatos.lunes5Minutos}
            onChange={(e) => onUpdateMisDatosField('lunes5Minutos', e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#a39c8e] text-sm text-[#121212] bg-white disabled:bg-[#ede6d8]/50 focus:border-[#b8913f]"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="ind-rev-dia" className="block text-sm font-semibold text-[#121212]">
            {TEXTOS.I_REVISION_DIA}
          </label>
          <input
            id="ind-rev-dia"
            type="text"
            disabled={readOnly}
            value={state.misDatos.revisionDia}
            onChange={(e) => onUpdateMisDatosField('revisionDia', e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#a39c8e] text-sm text-[#121212] bg-white disabled:bg-[#ede6d8]/50 focus:border-[#b8913f]"
          />
        </div>
      </div>

      {/* Ayuda */}
      <p className="text-sm text-[#5e5a52] leading-relaxed">{TEXTOS.I_AYUDA}</p>

      {/* Avisos R9 */}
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
                  onClick={() => {
                    const firstEmptyIdx = state.indicadores.findIndex((i) => !i.tipo);
                    onOpenIndicador(firstEmptyIdx >= 0 ? firstEmptyIdx : 0);
                  }}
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
          {/* Modos de indicadores */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={modoIndicadores === 'indicadores'}
              onClick={() => setModoIndicadores('indicadores')}
              className={`min-h-[44px] px-4 py-2 rounded-lg border text-sm font-semibold transition-colors ${
                modoIndicadores === 'indicadores'
                  ? 'bg-[#1e1d1b] text-[#fbfaf7] border-[#b8913f]'
                  : 'bg-white text-[#121212] border-[#dcd2bf] hover:bg-[#ede6d8]'
              }`}
            >
              {TEXTOS.I_MODO_INDICADORES}
            </button>
            <button
              type="button"
              aria-pressed={modoIndicadores === 'semana'}
              onClick={() => setModoIndicadores('semana')}
              className={`min-h-[44px] px-4 py-2 rounded-lg border text-sm font-semibold transition-colors ${
                modoIndicadores === 'semana'
                  ? 'bg-[#1e1d1b] text-[#fbfaf7] border-[#b8913f]'
                  : 'bg-white text-[#121212] border-[#dcd2bf] hover:bg-[#ede6d8]'
              }`}
            >
              {TEXTOS.I_MODO_SEMANA}
            </button>
          </div>

          {modoIndicadores === 'indicadores' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {state.indicadores.map((ind, idx) => {
                const semanasConDato = ([1, 2, 3, 4] as SemanaNum[]).filter((s) => {
                  const key = `semana${s}` as 'semana1' | 'semana2' | 'semana3' | 'semana4';
                  return ind[key].trim() !== '';
                });

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onOpenIndicador(idx)}
                    className="rounded-xl border border-[#dcd2bf] bg-white p-4 text-left space-y-2.5 hover:border-[#b8913f] hover:bg-[#ede6d8]/35 transition-colors min-h-[120px] flex flex-col justify-between"
                  >
                    <div className="space-y-1 w-full min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-base font-semibold text-[#121212] break-words">
                          {ind.indicador.trim() || `Indicador ${idx + 1}`}
                        </span>
                        {ind.tipo && (
                          <span className="text-xs font-semibold text-[#1e1d1b] bg-[#ede6d8] border border-[#dcd2bf] px-2 py-0.5 rounded shrink-0">
                            {ind.tipo}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#5e5a52] flex flex-wrap gap-x-3 gap-y-0.5 break-words">
                        {ind.puntoDePartida.trim() && (
                          <span>Partida: {ind.puntoDePartida.trim()}</span>
                        )}
                        {ind.meta.trim() && <span>Meta: {ind.meta.trim()}</span>}
                      </div>
                    </div>

                    {semanasConDato.length > 0 ? (
                      <div className="flex flex-wrap gap-x-3 gap-y-1 pt-2 border-t border-[#ede6d8] text-xs text-[#121212] tabular-nums w-full">
                        {semanasConDato.map((s) => {
                          const key = `semana${s}` as
                            | 'semana1'
                            | 'semana2'
                            | 'semana3'
                            | 'semana4';
                          return (
                            <span key={s}>
                              S{s}: <strong>{ind[key].trim()}</strong>
                            </span>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="pt-2 border-t border-[#ede6d8] text-xs text-[#5e5a52] w-full">
                        Sin datos de semanas
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            /* Modo Apuntar la semana */
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {([1, 2, 3, 4] as SemanaNum[]).map((s) => {
                  const active = semanaApuntar === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSemanaApuntar(s)}
                      className={`min-h-[44px] px-3 py-2 rounded-lg border text-sm font-medium text-left transition-colors ${
                        active
                          ? 'bg-[#1e1d1b] text-[#fbfaf7] border-[#b8913f]'
                          : 'bg-white text-[#121212] border-[#dcd2bf] hover:bg-[#ede6d8]'
                      }`}
                    >
                      <div className="font-semibold">Semana {s}</div>
                      <div
                        className={`text-xs tabular-nums ${
                          active ? 'text-[#d4b46a]' : 'text-[#5e5a52]'
                        }`}
                      >
                        {fechasSemanas[s]}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-3">
                {state.indicadores.map((ind, idx) => {
                  const currKey = `semana${semanaApuntar}` as
                    | 'semana1'
                    | 'semana2'
                    | 'semana3'
                    | 'semana4';
                  const prevKey =
                    semanaApuntar > 1
                      ? (`semana${semanaApuntar - 1}` as 'semana1' | 'semana2' | 'semana3')
                      : null;
                  const prevVal = prevKey ? ind[prevKey].trim() : '';

                  return (
                    <div
                      key={idx}
                      className="rounded-xl border border-[#dcd2bf] bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="text-base font-semibold text-[#121212] break-words">
                          {ind.indicador.trim() || `Indicador ${idx + 1}`}
                        </div>
                        <div className="text-xs text-[#5e5a52] flex flex-wrap gap-x-3">
                          <span>Partida: {ind.puntoDePartida.trim() || '—'}</span>
                          <span>Meta: {ind.meta.trim() || '—'}</span>
                        </div>
                      </div>

                      <div className="flex flex-col sm:items-end gap-1 shrink-0">
                        <input
                          type="text"
                          disabled={readOnly}
                          aria-label={`${ind.indicador.trim() || `Indicador ${idx + 1}`} semana ${semanaApuntar}`}
                          value={ind[currKey]}
                          onChange={(e) =>
                            onUpdateIndicadorInline(idx, { ...ind, [currKey]: e.target.value })
                          }
                          placeholder={`Dato semana ${semanaApuntar}`}
                          className="w-full sm:w-44 min-h-[44px] px-3 py-2 rounded-lg border border-[#a39c8e] text-base text-[#121212] bg-white tabular-nums disabled:bg-[#ede6d8]/50 focus:border-[#b8913f]"
                        />
                        {semanaApuntar > 1 && (
                          <span className="text-xs text-[#5e5a52] tabular-nums">
                            {prevVal
                              ? `Semana anterior: ${prevVal}`
                              : TEXTOS.I_SEMANA_ANTERIOR_VACIA}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Mis ajustes (pruebas) */}
          <div className="space-y-3 pt-2 border-t border-[#dcd2bf]">
            <h3 className="text-lg font-bold text-[#1e1d1b]">{TEXTOS.I_AJUSTES_TITULO}</h3>
            <p className="text-sm text-[#5e5a52] leading-relaxed">{TEXTOS.I_AJUSTES_AYUDA}</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {state.ajustes.map((aj, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onOpenAjuste(idx)}
                  className="rounded-xl border border-[#dcd2bf] bg-white p-4 text-left space-y-2 hover:border-[#b8913f] hover:bg-[#ede6d8]/35 transition-colors min-h-[112px] flex flex-col justify-between"
                >
                  <div className="space-y-1 w-full min-w-0">
                    <div className="text-base font-semibold text-[#121212] break-words">
                      {aj.queCambio.trim() || `Ajuste ${idx + 1}`}
                    </div>
                    {aj.canal && <div className="text-xs font-semibold text-[#5e5a52]">{aj.canal}</div>}
                    {aj.cuandoReviso.trim() && (
                      <div className="text-xs text-[#5e5a52] break-words">
                        Reviso: {aj.cuandoReviso.trim()}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-x-2 text-xs text-[#5e5a52] pt-2 border-t border-[#ede6d8] w-full">
                    <span>{aj.resultado || 'Sin revisar'}</span>
                    {aj.decision && <span>· {aj.decision}</span>}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </>
      ) : (
        /* Ver como tabla: Indicadores y Ajustes */
        <div className="space-y-6">
          <div className="rounded-xl border border-[#dcd2bf] bg-white overflow-hidden">
            <div className="px-4 py-3 bg-[#ede6d8] border-b border-[#dcd2bf] font-bold text-sm text-[#1e1d1b]">
              {TEXTOS.I_MODO_INDICADORES}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#dcd2bf] bg-[#ede6d8]/75 text-xs font-semibold text-[#1e1d1b]">
                    <th className="px-3 py-2.5 min-w-[180px]">Indicador</th>
                    <th className="px-3 py-2.5 min-w-[130px]">Tipo</th>
                    <th className="px-3 py-2.5 min-w-[170px]">De dónde sale</th>
                    <th className="px-3 py-2.5 min-w-[170px]">Dónde lo miro o lo apunto</th>
                    <th className="px-3 py-2.5 min-w-[170px]">Cada cuánto</th>
                    <th className="px-3 py-2.5 min-w-[130px]">Punto de partida</th>
                    <th className="px-3 py-2.5 min-w-[120px]">Meta</th>
                    <th className="px-3 py-2.5 min-w-[120px]">S1 ({fechasSemanas[1]})</th>
                    <th className="px-3 py-2.5 min-w-[120px]">S2 ({fechasSemanas[2]})</th>
                    <th className="px-3 py-2.5 min-w-[120px]">S3 ({fechasSemanas[3]})</th>
                    <th className="px-3 py-2.5 min-w-[120px]">S4 ({fechasSemanas[4]})</th>
                  </tr>
                </thead>
                <tbody>
                  {state.indicadores.map((ind, idx) => (
                    <tr
                      key={idx}
                      className="border-b border-[#ede6d8] last:border-b-0 bg-[#fbfaf7]"
                    >
                      <td className="px-2 py-1.5">
                        <input
                          type="text"
                          disabled={readOnly}
                          value={ind.indicador}
                          aria-label={`Indicador ${idx + 1}`}
                          onChange={(e) =>
                            onUpdateIndicadorInline(idx, { ...ind, indicador: e.target.value })
                          }
                          className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <select
                          disabled={readOnly}
                          value={ind.tipo}
                          aria-label={`Tipo indicador ${idx + 1}`}
                          onChange={(e) =>
                            onUpdateIndicadorInline(idx, {
                              ...ind,
                              tipo: e.target.value as TipoIndicador | '',
                            })
                          }
                          className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
                        >
                          <option value="">—</option>
                          {TIPOS_INDICADOR_FIJOS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-2 py-1.5">
                        <select
                          disabled={readOnly}
                          value={ind.deDondeSale}
                          aria-label={`De dónde sale indicador ${idx + 1}`}
                          onChange={(e) =>
                            onUpdateIndicadorInline(idx, {
                              ...ind,
                              deDondeSale: e.target.value as OrigenIndicador | '',
                            })
                          }
                          className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
                        >
                          <option value="">—</option>
                          {ORIGENES_INDICADOR_FIJOS.map((o) => (
                            <option key={o} value={o}>
                              {o}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          type="text"
                          disabled={readOnly}
                          value={ind.dondeLoMiro}
                          aria-label={`Dónde lo miro indicador ${idx + 1}`}
                          onChange={(e) =>
                            onUpdateIndicadorInline(idx, { ...ind, dondeLoMiro: e.target.value })
                          }
                          className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <select
                          disabled={readOnly}
                          value={ind.cadaCuanto}
                          aria-label={`Cada cuánto indicador ${idx + 1}`}
                          onChange={(e) =>
                            onUpdateIndicadorInline(idx, {
                              ...ind,
                              cadaCuanto: e.target.value as FrecuenciaIndicador | '',
                            })
                          }
                          className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
                        >
                          <option value="">—</option>
                          {FRECUENCIAS_INDICADOR_FIJOS.map((f) => (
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
                          value={ind.puntoDePartida}
                          aria-label={`Punto de partida indicador ${idx + 1}`}
                          onChange={(e) =>
                            onUpdateIndicadorInline(idx, {
                              ...ind,
                              puntoDePartida: e.target.value,
                            })
                          }
                          className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] tabular-nums disabled:bg-[#ede6d8]/50"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          type="text"
                          disabled={readOnly}
                          value={ind.meta}
                          aria-label={`Meta indicador ${idx + 1}`}
                          onChange={(e) =>
                            onUpdateIndicadorInline(idx, { ...ind, meta: e.target.value })
                          }
                          className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] tabular-nums disabled:bg-[#ede6d8]/50"
                        />
                      </td>
                      {(['semana1', 'semana2', 'semana3', 'semana4'] as const).map((sk) => (
                        <td key={sk} className="px-2 py-1.5">
                          <input
                            type="text"
                            disabled={readOnly}
                            value={ind[sk]}
                            aria-label={`${sk} indicador ${idx + 1}`}
                            onChange={(e) =>
                              onUpdateIndicadorInline(idx, { ...ind, [sk]: e.target.value })
                            }
                            className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] tabular-nums disabled:bg-[#ede6d8]/50"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-[#dcd2bf] bg-white overflow-hidden">
            <div className="px-4 py-3 bg-[#ede6d8] border-b border-[#dcd2bf] font-bold text-sm text-[#1e1d1b]">
              {TEXTOS.I_AJUSTES_TITULO}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#dcd2bf] bg-[#ede6d8]/75 text-xs font-semibold text-[#1e1d1b]">
                    <th className="px-3 py-2.5 min-w-[180px]">Qué cambio (el ajuste)</th>
                    <th className="px-3 py-2.5 min-w-[130px]">Canal</th>
                    <th className="px-3 py-2.5 min-w-[160px]">En qué publicaciones</th>
                    <th className="px-3 py-2.5 min-w-[170px]">Por qué: de qué dato sale</th>
                    <th className="px-3 py-2.5 min-w-[170px]">Cómo sabré si funciona</th>
                    <th className="px-3 py-2.5 min-w-[140px]">Cuándo lo reviso</th>
                    <th className="px-3 py-2.5 min-w-[135px]">Resultado</th>
                    <th className="px-3 py-2.5 min-w-[135px]">Decisión</th>
                  </tr>
                </thead>
                <tbody>
                  {state.ajustes.map((aj, idx) => (
                    <tr
                      key={idx}
                      className="border-b border-[#ede6d8] last:border-b-0 bg-[#fbfaf7]"
                    >
                      <td className="px-2 py-1.5">
                        <input
                          type="text"
                          disabled={readOnly}
                          value={aj.queCambio}
                          aria-label={`Qué cambio ajuste ${idx + 1}`}
                          onChange={(e) =>
                            onUpdateAjusteInline(idx, { ...aj, queCambio: e.target.value })
                          }
                          className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <select
                          disabled={readOnly}
                          value={aj.canal}
                          aria-label={`Canal ajuste ${idx + 1}`}
                          onChange={(e) =>
                            onUpdateAjusteInline(idx, { ...aj, canal: e.target.value })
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
                        <input
                          type="text"
                          disabled={readOnly}
                          value={aj.enQuePublicaciones}
                          aria-label={`En qué publicaciones ajuste ${idx + 1}`}
                          onChange={(e) =>
                            onUpdateAjusteInline(idx, {
                              ...aj,
                              enQuePublicaciones: e.target.value,
                            })
                          }
                          className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          type="text"
                          disabled={readOnly}
                          value={aj.porQue}
                          aria-label={`Por qué ajuste ${idx + 1}`}
                          onChange={(e) =>
                            onUpdateAjusteInline(idx, { ...aj, porQue: e.target.value })
                          }
                          className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          type="text"
                          disabled={readOnly}
                          value={aj.comoSabre}
                          aria-label={`Cómo sabré ajuste ${idx + 1}`}
                          onChange={(e) =>
                            onUpdateAjusteInline(idx, { ...aj, comoSabre: e.target.value })
                          }
                          className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          type="text"
                          disabled={readOnly}
                          value={aj.cuandoReviso}
                          aria-label={`Cuándo reviso ajuste ${idx + 1}`}
                          onChange={(e) =>
                            onUpdateAjusteInline(idx, { ...aj, cuandoReviso: e.target.value })
                          }
                          className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <select
                          disabled={readOnly}
                          value={aj.resultado}
                          aria-label={`Resultado ajuste ${idx + 1}`}
                          onChange={(e) =>
                            onUpdateAjusteInline(idx, {
                              ...aj,
                              resultado: e.target.value as ResultadoAjuste | '',
                            })
                          }
                          className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
                        >
                          <option value="">—</option>
                          {RESULTADOS_AJUSTE_FIJOS.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-2 py-1.5">
                        <select
                          disabled={readOnly}
                          value={aj.decision}
                          aria-label={`Decisión ajuste ${idx + 1}`}
                          onChange={(e) =>
                            onUpdateAjusteInline(idx, {
                              ...aj,
                              decision: e.target.value as DecisionAjuste | '',
                            })
                          }
                          className="w-full min-h-[38px] px-2 rounded border border-[#a39c8e] bg-white text-sm text-[#121212] disabled:bg-[#ede6d8]/50"
                        >
                          <option value="">—</option>
                          {DECISIONES_AJUSTE_FIJOS.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Mi revisión de las 4 semanas */}
      <div className="space-y-4 pt-2 border-t border-[#dcd2bf]">
        <h3 className="text-lg font-bold text-[#1e1d1b]">{TEXTOS.I_REVISION_TITULO}</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="rev-1" className="block text-sm font-semibold text-[#121212]">
              {TEXTOS.I_REVISION_1}
            </label>
            <textarea
              id="rev-1"
              rows={4}
              disabled={readOnly}
              value={state.revision.llegadoObjetivo}
              onChange={(e) => onUpdateRevision('llegadoObjetivo', e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-[#a39c8e] text-sm text-[#121212] bg-white disabled:bg-[#ede6d8]/50 focus:border-[#b8913f]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rev-2" className="block text-sm font-semibold text-[#121212]">
              {TEXTOS.I_REVISION_2}
            </label>
            <textarea
              id="rev-2"
              rows={4}
              disabled={readOnly}
              value={state.revision.queMantengo}
              onChange={(e) => onUpdateRevision('queMantengo', e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-[#a39c8e] text-sm text-[#121212] bg-white disabled:bg-[#ede6d8]/50 focus:border-[#b8913f]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rev-3" className="block text-sm font-semibold text-[#121212]">
              {TEXTOS.I_REVISION_3}
            </label>
            <textarea
              id="rev-3"
              rows={4}
              disabled={readOnly}
              value={state.revision.queCambio}
              onChange={(e) => onUpdateRevision('queCambio', e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-[#a39c8e] text-sm text-[#121212] bg-white disabled:bg-[#ede6d8]/50 focus:border-[#b8913f]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
