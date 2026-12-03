'use client';

import React from 'react';
import { Search } from 'lucide-react';
import type {
  AppState,
  CalendarioArrancado,
  ObjetivoPublicacion,
  TipoPublicacion,
} from '../types';
import {
  OBJETIVOS_FIJOS,
  TEXTOS,
  TIPOS_FIJOS,
  formatBRecuento,
} from '../utils/constants';
import { formatShortDateEs, getHuecoMeta } from '../utils/dates';
import {
  SearchFilters,
  SearchPubResult,
  SearchTaskResult,
  formatPublicacionLabel,
  getVisibleOptions,
  hasActiveSearchFilters,
  normalizeText,
  runSearch,
} from '../utils/rules';
import PanelShell from './PanelShell';

interface BuscadorModalProps {
  currentState: AppState;
  arrancados: CalendarioArrancado[];
  filters: SearchFilters;
  onChangeFilters: (next: SearchFilters) => void;
  onSelectPubResult: (res: SearchPubResult) => void;
  onSelectTaskResult: (res: SearchTaskResult) => void;
  isTop?: boolean;
  onClose: () => void;
}

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const qNorm = normalizeText(query);
  if (!text || qNorm.length < 2) return <>{text}</>;

  const chars = Array.from(text);
  let normStr = '';
  const mapIndex: number[] = [];
  for (let i = 0; i < chars.length; i += 1) {
    const base = chars[i]
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
    for (let j = 0; j < base.length; j += 1) {
      normStr += base[j];
      mapIndex.push(i);
    }
  }

  const idx = normStr.indexOf(qNorm);
  if (idx === -1) return <>{text}</>;

  const startOrig = mapIndex[idx];
  const endOrig = mapIndex[idx + qNorm.length - 1] + 1;

  return (
    <>
      {chars.slice(0, startOrig).join('')}
      <strong className="font-bold text-[#121212] bg-[#d4b46a]/45 px-0.5 rounded">
        {chars.slice(startOrig, endOrig).join('')}
      </strong>
      {chars.slice(endOrig).join('')}
    </>
  );
}

export default function BuscadorModal({
  currentState,
  arrancados,
  filters,
  onChangeFilters,
  onSelectPubResult,
  onSelectTaskResult,
  isTop = true,
  onClose,
}: BuscadorModalProps) {
  const active = hasActiveSearchFilters(filters);
  const { publicaciones, tareas } = runSearch(currentState, arrancados, filters);

  const collectOptions = (base: string[], getter: (st: AppState) => string[]) => {
    const map = new Map<string, string>();
    for (const o of base) {
      if (o) map.set(normalizeText(o), o);
    }
    if (filters.incluirArrancados) {
      for (const arr of arrancados) {
        for (const o of getter(arr.datos)) {
          if (o && !map.has(normalizeText(o))) {
            map.set(normalizeText(o), o);
          }
        }
      }
    }
    return Array.from(map.values());
  };

  const canalOpts = collectOptions(getVisibleOptions(currentState, 'canal'), (st) =>
    Object.values(st.huecos).map((h) => h.canal)
  );
  const enfoqueOpts = collectOptions(getVisibleOptions(currentState, 'enfoque'), (st) =>
    Object.values(st.huecos).map((h) => h.enfoque)
  );
  const formatoOpts = collectOptions(getVisibleOptions(currentState, 'formato'), (st) =>
    Object.values(st.huecos).map((h) => h.formato)
  );

  const toggleItem = <T extends string>(list: T[], val: T): T[] =>
    list.includes(val) ? list.filter((x) => x !== val) : [...list, val];

  const resetFilters = () => {
    onChangeFilters({
      query: '',
      canales: [],
      tipos: [],
      objetivos: [],
      enfoques: [],
      formatos: [],
      incluirArrancados: filters.incluirArrancados,
    });
  };

  return (
    <PanelShell
      title={TEXTOS.B_BOTON}
      onClose={onClose}
      isTop={isTop}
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
      <div className="space-y-4">
        <div className="relative">
          <Search className="w-5 h-5 text-[#5e5a52] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => onChangeFilters({ ...filters, query: e.target.value })}
            placeholder={TEXTOS.B_CAMPO}
            aria-label={TEXTOS.B_CAMPO}
            className="w-full min-h-[44px] pl-10 pr-3 py-2 rounded-lg border border-[#a39c8e] text-base text-[#121212] bg-white focus:border-[#b8913f]"
            autoFocus
          />
        </div>

        {/* Filtros con botones */}
        <div className="space-y-3 rounded-xl border border-[#dcd2bf] bg-[#ede6d8]/45 p-3.5">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[#1e1d1b]">Canal</span>
            <div className="flex flex-wrap gap-1.5">
              {canalOpts.map((c) => {
                const on = filters.canales.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      onChangeFilters({ ...filters, canales: toggleItem(filters.canales, c) })
                    }
                    className={`min-h-[44px] px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                      on
                        ? 'bg-[#1e1d1b] text-[#fbfaf7] border-[#b8913f]'
                        : 'bg-white text-[#121212] border-[#dcd2bf] hover:bg-[#ede6d8]'
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[#1e1d1b]">Tipo</span>
            <div className="flex flex-wrap gap-1.5">
              {TIPOS_FIJOS.map((t) => {
                const on = filters.tipos.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      onChangeFilters({
                        ...filters,
                        tipos: toggleItem<TipoPublicacion>(filters.tipos, t),
                      })
                    }
                    className={`min-h-[44px] px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                      on
                        ? 'bg-[#1e1d1b] text-[#fbfaf7] border-[#b8913f]'
                        : 'bg-white text-[#121212] border-[#dcd2bf] hover:bg-[#ede6d8]'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[#1e1d1b]">Objetivo</span>
            <div className="flex flex-wrap gap-1.5">
              {OBJETIVOS_FIJOS.map((o) => {
                const on = filters.objetivos.includes(o);
                return (
                  <button
                    key={o}
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      onChangeFilters({
                        ...filters,
                        objetivos: toggleItem<ObjetivoPublicacion>(filters.objetivos, o),
                      })
                    }
                    className={`min-h-[44px] px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                      on
                        ? 'bg-[#1e1d1b] text-[#fbfaf7] border-[#b8913f]'
                        : 'bg-white text-[#121212] border-[#dcd2bf] hover:bg-[#ede6d8]'
                    }`}
                  >
                    {o}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[#1e1d1b]">Enfoque</span>
            <div className="flex flex-wrap gap-1.5">
              {enfoqueOpts.map((enf) => {
                const on = filters.enfoques.includes(enf);
                return (
                  <button
                    key={enf}
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      onChangeFilters({
                        ...filters,
                        enfoques: toggleItem(filters.enfoques, enf),
                      })
                    }
                    className={`min-h-[44px] px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                      on
                        ? 'bg-[#1e1d1b] text-[#fbfaf7] border-[#b8913f]'
                        : 'bg-white text-[#121212] border-[#dcd2bf] hover:bg-[#ede6d8]'
                    }`}
                  >
                    {enf}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[#1e1d1b]">Formato</span>
            <div className="flex flex-wrap gap-1.5">
              {formatoOpts.map((fmt) => {
                const on = filters.formatos.includes(fmt);
                return (
                  <button
                    key={fmt}
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      onChangeFilters({
                        ...filters,
                        formatos: toggleItem(filters.formatos, fmt),
                      })
                    }
                    className={`min-h-[44px] px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                      on
                        ? 'bg-[#1e1d1b] text-[#fbfaf7] border-[#b8913f]'
                        : 'bg-white text-[#121212] border-[#dcd2bf] hover:bg-[#ede6d8]'
                    }`}
                  >
                    {fmt}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#dcd2bf]">
            <label className="min-h-[44px] inline-flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={filters.incluirArrancados}
                onChange={(e) =>
                  onChangeFilters({ ...filters, incluirArrancados: e.target.checked })
                }
                className="w-5 h-5 accent-[#1e1d1b] rounded"
              />
              <span className="text-sm font-medium text-[#121212]">{TEXTOS.B_ARRANCADOS}</span>
            </label>

            {active && (
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[44px] px-3 py-1.5 rounded-lg text-sm font-semibold text-[#1e1d1b] border border-[#b8913f] hover:bg-[#ede6d8] transition-colors"
              >
                {TEXTOS.B_QUITAR_FILTROS}
              </button>
            )}
          </div>
        </div>

        {/* Resultados */}
        {!active ? (
          <p className="text-sm text-[#5e5a52] py-4 text-center">{TEXTOS.B_VACIO}</p>
        ) : publicaciones.length === 0 && tareas.length === 0 ? (
          <p className="text-sm text-[#5e5a52] py-4 text-center">{TEXTOS.B_SIN_RESULTADOS}</p>
        ) : (
          <div className="space-y-5">
            <p className="text-sm font-bold text-[#1e1d1b] tabular-nums">
              {formatBRecuento(publicaciones.length, tareas.length)}
            </p>

            {publicaciones.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-[#121212]">
                  {TEXTOS.B_GRUPOS_PUBLICACIONES}
                </h3>
                <div className="space-y-2">
                  {publicaciones.map((res, idx) => {
                    const meta = getHuecoMeta(res.hueco.codigo, res.lunesInicio);
                    const fechaStr =
                      meta.diaKey === 'extra'
                        ? `Semana ${meta.semana} · Extra`
                        : `Semana ${meta.semana} · ${meta.diaLabel} ${meta.fechaCorta}`;
                    const attrs = [
                      res.hueco.canal,
                      res.hueco.tipo,
                      res.hueco.objetivo,
                      res.hueco.enfoque,
                      res.hueco.formato,
                      res.hueco.horaPrevista,
                    ]
                      .filter(Boolean)
                      .join(' · ');

                    return (
                      <button
                        key={`${res.origenLabel}-${res.hueco.codigo}-${idx}`}
                        type="button"
                        onClick={() => onSelectPubResult(res)}
                        className="w-full text-left rounded-xl border border-[#dcd2bf] bg-white p-3.5 hover:border-[#b8913f] hover:bg-[#ede6d8]/35 transition-colors space-y-1 min-h-[44px]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#1e1d1b]">{fechaStr}</span>
                          <span className="text-xs text-[#5e5a52]">{res.origenLabel}</span>
                        </div>
                        {attrs && (
                          <div className="text-sm font-medium text-[#121212] break-words">
                            <HighlightMatch text={attrs} query={filters.query} />
                          </div>
                        )}
                        {res.hueco.tema && (
                          <p className="text-sm text-[#1e1d1b] break-words">
                            <HighlightMatch text={res.hueco.tema} query={filters.query} />
                          </p>
                        )}
                        {(res.hueco.dondeEsta || res.hueco.fechaImportante) && (
                          <p className="text-xs text-[#5e5a52] break-words">
                            {[res.hueco.dondeEsta, res.hueco.fechaImportante]
                              .filter(Boolean)
                              .map((part, pIdx) => (
                                <React.Fragment key={pIdx}>
                                  {pIdx > 0 && ' · '}
                                  <HighlightMatch text={part} query={filters.query} />
                                </React.Fragment>
                              ))}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {tareas.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-[#121212]">{TEXTOS.B_GRUPOS_TAREAS}</h3>
                <div className="space-y-2">
                  {tareas.map((res, idx) => {
                    const pubLabel = res.hueco
                      ? formatPublicacionLabel(res.hueco, res.lunesInicio)
                      : '';
                    return (
                      <button
                        key={`${res.origenLabel}-${res.tarea.codigo}-${idx}`}
                        type="button"
                        onClick={() => onSelectTaskResult(res)}
                        className="w-full text-left rounded-xl border border-[#dcd2bf] bg-white p-3.5 hover:border-[#b8913f] hover:bg-[#ede6d8]/35 transition-colors space-y-1 min-h-[44px]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#121212] break-words">
                            <HighlightMatch text={res.tarea.tarea} query={filters.query} />
                          </span>
                          <span className="text-xs text-[#5e5a52]">{res.origenLabel}</span>
                        </div>
                        {res.tarea.detalle && (
                          <p className="text-sm text-[#1e1d1b] break-words">
                            <HighlightMatch text={res.tarea.detalle} query={filters.query} />
                          </p>
                        )}
                        <div className="text-xs text-[#5e5a52] flex flex-wrap gap-x-3 break-words">
                          {pubLabel && <span>{pubLabel}</span>}
                          {res.tarea.fechaLimite && (
                            <span className="tabular-nums">
                              {formatShortDateEs(res.tarea.fechaLimite)}
                            </span>
                          )}
                          {res.tarea.responsable && (
                            <HighlightMatch
                              text={res.tarea.responsable}
                              query={filters.query}
                            />
                          )}
                          <span>{res.tarea.estado}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </PanelShell>
  );
}
