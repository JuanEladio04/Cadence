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

  // Mapeo aproximado caracter a caracter sin tildes manteniendo índices originales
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
      <strong className="font-bold text-[#005448] bg-[#E3F1EC] px-0.5 rounded">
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

  // Recoger opciones visibles más cualquier valor usado en arrancados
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
            className="min-h-[44px] px-5 py-2 rounded-lg bg-[#005448] text-white text-sm font-semibold hover:bg-[#004238] transition-colors"
          >
            {TEXTOS.H_CERRAR}
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="relative">
          <Search className="w-5 h-5 text-[#5C706A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => onChangeFilters({ ...filters, query: e.target.value })}
            placeholder={TEXTOS.B_CAMPO}
            aria-label={TEXTOS.B_CAMPO}
            className="w-full min-h-[44px] pl-10 pr-3 py-2 rounded-lg border border-[#B5C6BF] text-base text-[#14201E] bg-white focus:border-[#005448]"
            autoFocus
          />
        </div>

        {/* Filtros con botones */}
        <div className="space-y-3 rounded-xl border border-[#E4EBE8] bg-[#FAFDFC] p-3.5">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[#3F514C]">Canal</span>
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
                        ? 'bg-[#005448] text-white border-[#005448]'
                        : 'bg-white text-[#14201E] border-[#CBD7D2] hover:bg-[#F3F8F6]'
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[#3F514C]">Tipo</span>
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
                        ? 'bg-[#005448] text-white border-[#005448]'
                        : 'bg-white text-[#14201E] border-[#CBD7D2] hover:bg-[#F3F8F6]'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[#3F514C]">Objetivo</span>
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
                        ? 'bg-[#005448] text-white border-[#005448]'
                        : 'bg-white text-[#14201E] border-[#CBD7D2] hover:bg-[#F3F8F6]'
                    }`}
                  >
                    {o}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[#3F514C]">Enfoque</span>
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
                        ? 'bg-[#005448] text-white border-[#005448]'
                        : 'bg-white text-[#14201E] border-[#CBD7D2] hover:bg-[#F3F8F6]'
                    }`}
                  >
                    {enf}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[#3F514C]">Formato</span>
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
                        ? 'bg-[#005448] text-white border-[#005448]'
                        : 'bg-white text-[#14201E] border-[#CBD7D2] hover:bg-[#F3F8F6]'
                    }`}
                  >
                    {fmt}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E4EBE8]">
            <label className="min-h-[44px] inline-flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={filters.incluirArrancados}
                onChange={(e) =>
                  onChangeFilters({ ...filters, incluirArrancados: e.target.checked })
                }
                className="w-5 h-5 accent-[#005448] rounded"
              />
              <span className="text-sm font-medium text-[#14201E]">{TEXTOS.B_ARRANCADOS}</span>
            </label>

            {active && (
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[44px] px-3 py-1.5 rounded-lg text-sm font-medium text-[#005448] hover:bg-[#EDF3F0] transition-colors"
              >
                {TEXTOS.B_QUITAR_FILTROS}
              </button>
            )}
          </div>
        </div>

        {/* Resultados */}
        {!active ? (
          <p className="text-sm text-[#4A5D58] py-4 text-center">{TEXTOS.B_VACIO}</p>
        ) : publicaciones.length === 0 && tareas.length === 0 ? (
          <p className="text-sm text-[#4A5D58] py-4 text-center">{TEXTOS.B_SIN_RESULTADOS}</p>
        ) : (
          <div className="space-y-5">
            <p className="text-sm font-semibold text-[#005448] tabular-nums">
              {formatBRecuento(publicaciones.length, tareas.length)}
            </p>

            {publicaciones.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-[#14201E]">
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
                        className="w-full text-left rounded-xl border border-[#DCE4E0] bg-white p-3.5 hover:border-[#005448] hover:bg-[#FAFDFC] transition-colors space-y-1 min-h-[44px]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#005448]">{fechaStr}</span>
                          <span className="text-xs text-[#5C706A]">{res.origenLabel}</span>
                        </div>
                        {attrs && (
                          <div className="text-sm font-medium text-[#14201E]">
                            <HighlightMatch text={attrs} query={filters.query} />
                          </div>
                        )}
                        {res.hueco.tema && (
                          <p className="text-sm text-[#2A3935]">
                            <HighlightMatch text={res.hueco.tema} query={filters.query} />
                          </p>
                        )}
                        {(res.hueco.dondeEsta || res.hueco.fechaImportante) && (
                          <p className="text-xs text-[#4A5D58]">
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
                <h3 className="text-sm font-bold text-[#14201E]">{TEXTOS.B_GRUPOS_TAREAS}</h3>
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
                        className="w-full text-left rounded-xl border border-[#DCE4E0] bg-white p-3.5 hover:border-[#005448] hover:bg-[#FAFDFC] transition-colors space-y-1 min-h-[44px]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#14201E]">
                            <HighlightMatch text={res.tarea.tarea} query={filters.query} />
                          </span>
                          <span className="text-xs text-[#5C706A]">{res.origenLabel}</span>
                        </div>
                        {res.tarea.detalle && (
                          <p className="text-sm text-[#2A3935]">
                            <HighlightMatch text={res.tarea.detalle} query={filters.query} />
                          </p>
                        )}
                        <div className="text-xs text-[#4A5D58] flex flex-wrap gap-x-3">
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
