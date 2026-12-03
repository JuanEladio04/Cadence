import type {
  Ajuste,
  AppState,
  AvisoItem,
  CalendarioArrancado,
  EstadoPublicacion,
  Hueco,
  HuecoCodigo,
  Indicador,
  ListaAmpliableKey,
  ListaPeticionesKey,
  MisDatos,
  ObjetivoPublicacion,
  SemanaNum,
  Tarea,
  TipoIndicador,
  TipoPublicacion,
} from '../types';
import {
  CANALES_SIEMPRE,
  ENFOQUES_SIEMPRE,
  FORMATOS_SIEMPRE,
  MAX_OPCION_LEN,
  MAX_PETICION_LEN,
  OBJETIVO_A_TIPO_INDICADOR,
  OBJETIVO_EN_AVISO_R9,
  OBJETIVOS_FIJOS,
  PETICIONES_ANALISIS_FIJAS,
  PETICIONES_SEMANA_FIJAS,
  TAREAS_SIEMPRE,
  TEXTOS,
  formatPlural,
} from './constants';
import {
  addDaysISO,
  diffDaysISO,
  formatCompactRangeEs,
  formatShortDateEs,
  getAllHuecoCodigos,
  getHuecoMeta,
  getNextMondayISO,
  getTodayISO,
  getWeekBounds,
  parseHuecoCodigo,
} from './dates';

export function createEmptyHueco(codigo: HuecoCodigo): Hueco {
  return {
    codigo,
    canal: '',
    tipo: '',
    objetivo: '',
    enfoque: '',
    formato: '',
    horaPrevista: '',
    tema: '',
    dondeEsta: '',
    fechaImportante: '',
  };
}

export function createEmptyIndicador(): Indicador {
  return {
    indicador: '',
    tipo: '',
    deDondeSale: '',
    dondeLoMiro: '',
    cadaCuanto: '',
    puntoDePartida: '',
    meta: '',
    semana1: '',
    semana2: '',
    semana3: '',
    semana4: '',
  };
}

export function createEmptyAjuste(): Ajuste {
  return {
    queCambio: '',
    canal: '',
    enQuePublicaciones: '',
    porQue: '',
    comoSabre: '',
    cuandoReviso: '',
    resultado: '',
    decision: '',
  };
}

export function createEmptyAppState(lunesInicio?: string): AppState {
  const huecos = {} as Record<HuecoCodigo, Hueco>;
  for (const codigo of getAllHuecoCodigos()) {
    huecos[codigo] = createEmptyHueco(codigo);
  }
  return {
    misDatos: {
      proyecto: '',
      tiempo: '',
      frecuenciaRealista: null,
      lunesInicio: lunesInicio || getNextMondayISO(),
      objetivo: '',
      lunes5Minutos: '',
      revisionDia: '',
    },
    huecos,
    tareas: [],
    indicadores: [
      createEmptyIndicador(),
      createEmptyIndicador(),
      createEmptyIndicador(),
      createEmptyIndicador(),
    ],
    ajustes: [createEmptyAjuste(), createEmptyAjuste(), createEmptyAjuste()],
    revision: {
      llegadoObjetivo: '',
      queMantengo: '',
      queCambio: '',
    },
    opcionesPropias: {
      canal: [],
      enfoque: [],
      formato: [],
      tarea: [],
      peticionSemana: [],
      peticionAnalisis: [],
    },
    opcionesOcultas: {
      canal: [],
      enfoque: [],
      formato: [],
      tarea: [],
    },
    hayCambiosSinDescargar: false,
    ultimaDescarga: '',
  };
}

export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

export function huecoTieneAlgo(h: Hueco): boolean {
  return Boolean(
    h.canal.trim() ||
      h.tipo.trim() ||
      h.objetivo.trim() ||
      h.enfoque.trim() ||
      h.formato.trim() ||
      h.horaPrevista.trim() ||
      h.tema.trim() ||
      h.dondeEsta.trim() ||
      h.fechaImportante.trim()
  );
}

export function esPublicacion(h: Hueco): boolean {
  return Boolean(h.canal.trim() && h.tipo.trim());
}

export function esPublicacionIncompleta(h: Hueco): boolean {
  return huecoTieneAlgo(h) && !esPublicacion(h);
}

export function isAppVacia(state: AppState): boolean {
  const sinProyecto = !state.misDatos.proyecto.trim();
  const sinPublicaciones = Object.values(state.huecos).every((h) => !esPublicacion(h));
  return sinProyecto && sinPublicaciones;
}

export function isStateCompletelyEmpty(state: AppState): boolean {
  const md = state.misDatos;
  const hasMisDatos = Boolean(
    md.proyecto.trim() ||
      md.tiempo.trim() ||
      md.frecuenciaRealista !== null ||
      md.objetivo.trim() ||
      md.lunes5Minutos.trim() ||
      md.revisionDia.trim()
  );
  const hasHuecos = Object.values(state.huecos).some((h) => huecoTieneAlgo(h));
  const hasTareas = state.tareas.length > 0;
  const hasIndicadores = state.indicadores.some((ind) =>
    Boolean(
      ind.indicador.trim() ||
        ind.tipo ||
        ind.deDondeSale ||
        ind.dondeLoMiro.trim() ||
        ind.cadaCuanto ||
        ind.puntoDePartida.trim() ||
        ind.meta.trim() ||
        ind.semana1.trim() ||
        ind.semana2.trim() ||
        ind.semana3.trim() ||
        ind.semana4.trim()
    )
  );
  const hasAjustes = state.ajustes.some((a) =>
    Boolean(
      a.queCambio.trim() ||
        a.canal.trim() ||
        a.enQuePublicaciones.trim() ||
        a.porQue.trim() ||
        a.comoSabre.trim() ||
        a.cuandoReviso.trim() ||
        a.resultado ||
        a.decision
    )
  );
  const hasRevision = Boolean(
    state.revision.llegadoObjetivo.trim() ||
      state.revision.queMantengo.trim() ||
      state.revision.queCambio.trim()
  );
  const hasOpciones = Boolean(
    state.opcionesPropias.canal.length ||
      state.opcionesPropias.enfoque.length ||
      state.opcionesPropias.formato.length ||
      state.opcionesPropias.tarea.length ||
      state.opcionesPropias.peticionSemana.length ||
      state.opcionesPropias.peticionAnalisis.length ||
      state.opcionesOcultas.canal.length ||
      state.opcionesOcultas.enfoque.length ||
      state.opcionesOcultas.formato.length ||
      state.opcionesOcultas.tarea.length
  );
  return !(
    hasMisDatos ||
    hasHuecos ||
    hasTareas ||
    hasIndicadores ||
    hasAjustes ||
    hasRevision ||
    hasOpciones
  );
}

export function getProgresoPublicacion(
  huecoCodigo: HuecoCodigo,
  tareas: Tarea[]
): { hechas: number; total: number } {
  const asociadas = tareas.filter((t) => t.huecoCodigo === huecoCodigo);
  const hechas = asociadas.filter((t) => t.estado === 'Hecho').length;
  return { hechas, total: asociadas.length };
}

// R4
export function getEstadoPublicacion(hueco: Hueco, tareas: Tarea[]): EstadoPublicacion {
  if (!esPublicacion(hueco)) return '';
  const asociadas = tareas.filter((t) => t.huecoCodigo === hueco.codigo);
  if (asociadas.length === 0) return TEXTOS.C_ESTADO_SIN_TAREAS;
  if (asociadas.every((t) => t.estado === 'Hecho')) return TEXTOS.C_ESTADO_LISTA;
  return TEXTOS.C_ESTADO_EN_MARCHA;
}

export function getPublicacionesPorSemana(
  huecos: Record<HuecoCodigo, Hueco>
): Record<SemanaNum, number> {
  const counts: Record<SemanaNum, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
  for (const codigo of getAllHuecoCodigos()) {
    const h = huecos[codigo];
    if (h && esPublicacion(h)) {
      const { semana } = parseHuecoCodigo(codigo);
      counts[semana] += 1;
    }
  }
  return counts;
}

export interface Resumen603010 {
  valor: number;
  conexion: number;
  venta: number;
  total: number;
  pctValor: number;
  pctConexion: number;
  pctVenta: number;
}

export function getResumen603010(huecos: Record<HuecoCodigo, Hueco>): Resumen603010 {
  let valor = 0;
  let conexion = 0;
  let venta = 0;
  for (const codigo of getAllHuecoCodigos()) {
    const h = huecos[codigo];
    if (!h || !esPublicacion(h)) continue;
    if (h.tipo === 'Valor') valor += 1;
    else if (h.tipo === 'Conexión') conexion += 1;
    else if (h.tipo === 'Venta') venta += 1;
  }
  const total = valor + conexion + venta;
  return {
    valor,
    conexion,
    venta,
    total,
    pctValor: total > 0 ? Math.round((valor / total) * 100) : 0,
    pctConexion: total > 0 ? Math.round((conexion / total) * 100) : 0,
    pctVenta: total > 0 ? Math.round((venta / total) * 100) : 0,
  };
}

// R7
export function isTareaAtrasada(t: Tarea, todayISO: string = getTodayISO()): boolean {
  if (!t.fechaLimite || t.estado === 'Hecho') return false;
  return t.fechaLimite < todayISO;
}

export interface ResumenEstadosTareas {
  pendientes: number;
  enMarcha: number;
  hechas: number;
  atrasadas: number;
}

export function getResumenEstadosTareas(
  tareas: Tarea[],
  todayISO: string = getTodayISO()
): ResumenEstadosTareas {
  let pendientes = 0;
  let enMarcha = 0;
  let hechas = 0;
  let atrasadas = 0;
  for (const t of tareas) {
    if (t.estado === 'Pendiente') pendientes += 1;
    else if (t.estado === 'En marcha') enMarcha += 1;
    else if (t.estado === 'Hecho') hechas += 1;
    if (isTareaAtrasada(t, todayISO)) atrasadas += 1;
  }
  return { pendientes, enMarcha, hechas, atrasadas };
}

// R3: Primera tarea de siempre que le falta y fecha límite propuesta
export function getPrimeraTareaFaltante(huecoCodigo: HuecoCodigo, tareas: Tarea[]): string {
  const existentes = new Set(
    tareas
      .filter((t) => t.huecoCodigo === huecoCodigo)
      .map((t) => normalizeText(t.tarea))
  );
  for (const tSiempre of TAREAS_SIEMPRE) {
    if (!existentes.has(normalizeText(tSiempre))) {
      return tSiempre;
    }
  }
  return '';
}

export function getFechaLimitePropuesta(
  tareaNombre: string,
  huecoCodigo: HuecoCodigo | '',
  lunesInicio: string
): string {
  if (!huecoCodigo || !tareaNombre) return '';
  const meta = getHuecoMeta(huecoCodigo, lunesInicio);
  if (!meta.fechaISO) return ''; // Extra
  const norm = normalizeText(tareaNombre);
  if (norm === normalizeText('Escribir el texto') || norm === normalizeText('Preparar la imagen')) {
    return addDaysISO(meta.fechaISO, -2);
  }
  if (norm === normalizeText('Revisar con la lista de calidad')) {
    return addDaysISO(meta.fechaISO, -1);
  }
  if (norm === normalizeText('Programar o publicar')) {
    return meta.fechaISO;
  }
  return '';
}

export function formatPublicacionLabel(hueco: Hueco, lunesInicio: string): string {
  const meta = getHuecoMeta(hueco.codigo, lunesInicio);
  const parts: string[] = [`S${meta.semana}`];
  if (meta.diaKey === 'extra') {
    parts.push('Extra');
  } else {
    parts.push(`${meta.diaLabel} ${meta.fechaCorta}`);
  }
  if (hueco.canal) parts.push(hueco.canal);
  if (hueco.tema.trim()) parts.push(hueco.tema.trim());
  return parts.join(' · ');
}

export function getNextTareaCodigo(tareas: Tarea[]): string {
  let maxNum = 0;
  for (const t of tareas) {
    const match = /^T-(\d+)$/.exec(t.codigo);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `T-${maxNum + 1}`;
}

// Avisos Calendario: R1, R2
export function getAvisosCalendario(state: AppState): AvisoItem[] {
  const avisos: AvisoItem[] = [];
  const { lunesInicio, frecuenciaRealista } = state.misDatos;

  // R1
  for (const codigo of getAllHuecoCodigos()) {
    const h = state.huecos[codigo];
    if (h && esPublicacionIncompleta(h)) {
      const meta = getHuecoMeta(codigo, lunesInicio);
      avisos.push({
        id: `R1-${codigo}`,
        regla: 'R1',
        mensaje: `Semana ${meta.semana}, ${meta.diaLabel}: falta canal o tipo.`,
        huecoCodigo: codigo,
        semana: meta.semana,
      });
    }
  }

  // R2
  if (frecuenciaRealista !== null && frecuenciaRealista >= 0) {
    const porSemana = getPublicacionesPorSemana(state.huecos);
    for (const s of [1, 2, 3, 4] as SemanaNum[]) {
      const count = porSemana[s];
      if (count > frecuenciaRealista) {
        avisos.push({
          id: `R2-S${s}`,
          regla: 'R2',
          mensaje: `Semana ${s}: tienes ${formatPlural(count, 'publicación', 'publicaciones')} y tu frecuencia realista es ${frecuenciaRealista}.`,
          semana: s,
        });
      }
    }
  }

  return avisos;
}

// Avisos por tarea y para la pestaña Tareas: R5, R6, R8
export interface TareaAvisos {
  r5: boolean;
  r6: boolean;
  r8: boolean;
  mensajes: string[];
}

export function getTareaAvisosMap(state: AppState): Record<string, TareaAvisos> {
  const map: Record<string, TareaAvisos> = {};
  const { lunesInicio } = state.misDatos;

  // Agrupar tareas por publicación para R5
  const calidadHechaPorPub: Record<string, boolean> = {};
  for (const t of state.tareas) {
    if (
      t.huecoCodigo &&
      normalizeText(t.tarea) === normalizeText('Revisar con la lista de calidad') &&
      t.estado === 'Hecho'
    ) {
      calidadHechaPorPub[t.huecoCodigo] = true;
    }
  }

  for (const t of state.tareas) {
    const info: TareaAvisos = { r5: false, r6: false, r8: false, mensajes: [] };

    if (t.huecoCodigo) {
      const hueco = state.huecos[t.huecoCodigo];
      const pubExiste = Boolean(hueco && esPublicacion(hueco));

      // R8
      if (!pubExiste) {
        info.r8 = true;
        info.mensajes.push(TEXTOS.TA_AVISO_R8);
      }

      // R5
      if (
        normalizeText(t.tarea) === normalizeText('Programar o publicar') &&
        t.estado === 'Hecho' &&
        !calidadHechaPorPub[t.huecoCodigo]
      ) {
        info.r5 = true;
        info.mensajes.push(TEXTOS.TA_AVISO_R5);
      }

      // R6
      if (t.fechaLimite) {
        const meta = getHuecoMeta(t.huecoCodigo, lunesInicio);
        if (meta.fechaISO && t.fechaLimite > meta.fechaISO) {
          info.r6 = true;
          info.mensajes.push(TEXTOS.TA_AVISO_R6);
        }
      }
    }

    map[t.codigo] = info;
  }

  return map;
}

export function getAvisosTareas(state: AppState): AvisoItem[] {
  const avisos: AvisoItem[] = [];
  const map = getTareaAvisosMap(state);
  const { lunesInicio } = state.misDatos;

  for (const t of state.tareas) {
    const info = map[t.codigo];
    if (!info) continue;
    const hueco = t.huecoCodigo ? state.huecos[t.huecoCodigo] : undefined;
    const pubDesc = hueco ? formatPublicacionLabel(hueco, lunesInicio) : '';
    const prefix = pubDesc ? `${t.tarea} (${pubDesc}): ` : `${t.tarea}: `;

    if (info.r5) {
      avisos.push({
        id: `R5-${t.codigo}`,
        regla: 'R5',
        mensaje: `${prefix}${TEXTOS.TA_AVISO_R5}`,
        tareaCodigo: t.codigo,
      });
    }
    if (info.r6) {
      avisos.push({
        id: `R6-${t.codigo}`,
        regla: 'R6',
        mensaje: `${prefix}${TEXTOS.TA_AVISO_R6}`,
        tareaCodigo: t.codigo,
      });
    }
    if (info.r8) {
      avisos.push({
        id: `R8-${t.codigo}`,
        regla: 'R8',
        mensaje: `${prefix}${TEXTOS.TA_AVISO_R8}`,
        tareaCodigo: t.codigo,
      });
    }
  }

  return avisos;
}

// Avisos Indicadores: R9
export function getAvisosIndicadores(state: AppState): AvisoItem[] {
  const avisos: AvisoItem[] = [];
  const conteoPorObjetivo: Record<ObjetivoPublicacion, number> = {
    'Que me conozcan': 0,
    'Que interactúen': 0,
    'Que me escriban': 0,
    'Que compren o contraten': 0,
  };

  for (const codigo of getAllHuecoCodigos()) {
    const h = state.huecos[codigo];
    if (h && esPublicacion(h) && h.objetivo) {
      conteoPorObjetivo[h.objetivo] += 1;
    }
  }

  const tiposCubiertos = new Set<TipoIndicador>();
  for (const ind of state.indicadores) {
    if (ind.tipo) tiposCubiertos.add(ind.tipo);
  }

  for (const obj of OBJETIVOS_FIJOS) {
    const count = conteoPorObjetivo[obj];
    if (count > 0) {
      const tipoNecesario = OBJETIVO_A_TIPO_INDICADOR[obj];
      if (!tiposCubiertos.has(tipoNecesario)) {
        avisos.push({
          id: `R9-${obj}`,
          regla: 'R9',
          mensaje: `Tienes ${formatPlural(count, 'publicación', 'publicaciones')} para que ${OBJETIVO_EN_AVISO_R9[obj]} y ningún indicador de ${tipoNecesario}.`,
        });
      }
    }
  }

  return avisos;
}

// R10: Fechas de Semana 1..4 para indicadores
export function getFechasSemanasIndicadores(lunesInicio: string): Record<SemanaNum, string> {
  const result = {} as Record<SemanaNum, string>;
  for (const s of [1, 2, 3, 4] as SemanaNum[]) {
    const { startISO, endISO } = getWeekBounds(lunesInicio, s);
    result[s] = formatCompactRangeEs(startISO, endISO);
  }
  return result;
}

// Opciones visibles de cada lista ampliable
export function getAlwaysOptionsForList(lista: ListaAmpliableKey): readonly string[] {
  switch (lista) {
    case 'canal':
      return CANALES_SIEMPRE;
    case 'enfoque':
      return ENFOQUES_SIEMPRE;
    case 'formato':
      return FORMATOS_SIEMPRE;
    case 'tarea':
      return TAREAS_SIEMPRE;
  }
}

export function getVisibleOptions(state: AppState, lista: ListaAmpliableKey): string[] {
  const siempre = getAlwaysOptionsForList(lista);
  const ocultas = new Set(state.opcionesOcultas[lista].map(normalizeText));
  const propias = state.opcionesPropias[lista];
  const visibleSiempre = siempre.filter((opt) => !ocultas.has(normalizeText(opt)));
  return [...visibleSiempre, ...propias];
}

export function getUsoDeOpcion(state: AppState, lista: ListaAmpliableKey, opcion: string): {
  count: number;
  elemento: 'publicaciones' | 'tareas' | 'elementos';
} {
  const target = normalizeText(opcion);
  if (lista === 'canal') {
    const huecosCount = Object.values(state.huecos).filter(
      (h) => normalizeText(h.canal) === target
    ).length;
    const ajustesCount = state.ajustes.filter(
      (a) => normalizeText(a.canal) === target
    ).length;
    const total = huecosCount + ajustesCount;
    if (ajustesCount > 0 && huecosCount > 0) {
      return { count: total, elemento: 'elementos' };
    }
    if (ajustesCount > 0 && huecosCount === 0) {
      return { count: ajustesCount, elemento: 'elementos' };
    }
    return { count: total, elemento: 'publicaciones' };
  }
  if (lista === 'enfoque') {
    const count = Object.values(state.huecos).filter(
      (h) => normalizeText(h.enfoque) === target
    ).length;
    return { count, elemento: 'publicaciones' };
  }
  if (lista === 'formato') {
    const count = Object.values(state.huecos).filter(
      (h) => normalizeText(h.formato) === target
    ).length;
    return { count, elemento: 'publicaciones' };
  }
  // tarea
  const count = state.tareas.filter((t) => normalizeText(t.tarea) === target).length;
  return { count, elemento: 'tareas' };
}

export function tryAddCustomOption(
  state: AppState,
  lista: ListaAmpliableKey,
  rawInput: string
): {
  status: 'added' | 'duplicate' | 'invalid';
  value: string;
  nextState: AppState;
} {
  const cleaned = rawInput.replace(/\r?\n/g, ' ').trim().slice(0, MAX_OPCION_LEN);
  if (!cleaned) {
    return { status: 'invalid', value: '', nextState: state };
  }
  const norm = normalizeText(cleaned);
  const reserved = lista === 'tarea' ? 'otra' : 'otro';
  if (norm === reserved) {
    return { status: 'invalid', value: '', nextState: state };
  }

  const siempre = getAlwaysOptionsForList(lista);
  const existingSiempre = siempre.find((o) => normalizeText(o) === norm);
  if (existingSiempre) {
    // Si estaba oculta, la recuperamos y avisamos repetida o la seleccionamos
    const wasHidden = state.opcionesOcultas[lista].some((o) => normalizeText(o) === norm);
    if (wasHidden) {
      return {
        status: 'duplicate',
        value: existingSiempre,
        nextState: {
          ...state,
          opcionesOcultas: {
            ...state.opcionesOcultas,
            [lista]: state.opcionesOcultas[lista].filter((o) => normalizeText(o) !== norm),
          },
          hayCambiosSinDescargar: true,
        },
      };
    }
    return { status: 'duplicate', value: existingSiempre, nextState: state };
  }

  const existingPropia = state.opcionesPropias[lista].find((o) => normalizeText(o) === norm);
  if (existingPropia) {
    return { status: 'duplicate', value: existingPropia, nextState: state };
  }

  return {
    status: 'added',
    value: cleaned,
    nextState: {
      ...state,
      opcionesPropias: {
        ...state.opcionesPropias,
        [lista]: [...state.opcionesPropias[lista], cleaned],
      },
      hayCambiosSinDescargar: true,
    },
  };
}

export function tryAddCustomPeticion(
  state: AppState,
  lista: ListaPeticionesKey,
  rawInput: string
): {
  status: 'added' | 'duplicate' | 'invalid';
  value: string;
  nextState: AppState;
} {
  const cleaned = rawInput.replace(/\r?\n/g, ' ').trim().slice(0, MAX_PETICION_LEN);
  if (!cleaned) {
    return { status: 'invalid', value: '', nextState: state };
  }
  const norm = normalizeText(cleaned);
  if (norm === 'otra') {
    return { status: 'invalid', value: '', nextState: state };
  }

  const fijas = lista === 'peticionSemana' ? PETICIONES_SEMANA_FIJAS : PETICIONES_ANALISIS_FIJAS;
  for (const f of fijas) {
    if (normalizeText(f.titulo) === norm || (f.texto && normalizeText(f.texto) === norm)) {
      return { status: 'duplicate', value: f.texto || f.titulo, nextState: state };
    }
  }

  const existingPropia = state.opcionesPropias[lista].find((o) => normalizeText(o) === norm);
  if (existingPropia) {
    return { status: 'duplicate', value: existingPropia, nextState: state };
  }

  return {
    status: 'added',
    value: cleaned,
    nextState: {
      ...state,
      opcionesPropias: {
        ...state.opcionesPropias,
        [lista]: [...state.opcionesPropias[lista], cleaned],
      },
      hayCambiosSinDescargar: true,
    },
  };
}

// Cambiar lunes de inicio
export function changeLunesInicio(
  state: AppState,
  newLunesInicio: string
): { nextState: AppState; movedTaskDates: boolean } {
  const oldLunes = state.misDatos.lunesInicio;
  const delta = diffDaysISO(newLunesInicio, oldLunes);
  let movedTaskDates = false;
  const nextTareas =
    delta === 0
      ? state.tareas
      : state.tareas.map((t) => {
          if (t.huecoCodigo && t.fechaLimite) {
            movedTaskDates = true;
            return { ...t, fechaLimite: addDaysISO(t.fechaLimite, delta) };
          }
          return t;
        });

  return {
    movedTaskDates,
    nextState: {
      ...state,
      misDatos: { ...state.misDatos, lunesInicio: newLunesInicio },
      tareas: nextTareas,
      hayCambiosSinDescargar: true,
    },
  };
}

// Arrancar calendario (5.3)
export function getUltimoDatoIndicador(ind: Indicador): string {
  if (ind.semana4.trim()) return ind.semana4.trim();
  if (ind.semana3.trim()) return ind.semana3.trim();
  if (ind.semana2.trim()) return ind.semana2.trim();
  if (ind.semana1.trim()) return ind.semana1.trim();
  return '';
}

export function buildArrancarNextState(currentState: AppState): {
  snapshot: AppState;
  nextState: AppState;
  nextLunes: string;
} {
  const snapshot: AppState = JSON.parse(JSON.stringify({
    ...currentState,
    hayCambiosSinDescargar: false,
  }));

  const nextLunes = addDaysISO(currentState.misDatos.lunesInicio, 28);

  const emptyHuecos = {} as Record<HuecoCodigo, Hueco>;
  for (const codigo of getAllHuecoCodigos()) {
    emptyHuecos[codigo] = createEmptyHueco(codigo);
  }

  const nextIndicadores = currentState.indicadores.map((ind) => {
    const ultimo = getUltimoDatoIndicador(ind);
    return {
      indicador: ind.indicador,
      tipo: ind.tipo,
      deDondeSale: ind.deDondeSale,
      dondeLoMiro: ind.dondeLoMiro,
      cadaCuanto: ind.cadaCuanto,
      puntoDePartida: ultimo ? ultimo : ind.puntoDePartida,
      meta: ind.meta,
      semana1: '',
      semana2: '',
      semana3: '',
      semana4: '',
    };
  }) as [Indicador, Indicador, Indicador, Indicador];

  const nextState: AppState = {
    misDatos: {
      ...currentState.misDatos,
      lunesInicio: nextLunes,
    },
    huecos: emptyHuecos,
    tareas: [],
    indicadores: nextIndicadores,
    ajustes: [createEmptyAjuste(), createEmptyAjuste(), createEmptyAjuste()],
    revision: {
      llegadoObjetivo: '',
      queMantengo: '',
      queCambio: '',
    },
    opcionesPropias: JSON.parse(JSON.stringify(currentState.opcionesPropias)),
    opcionesOcultas: JSON.parse(JSON.stringify(currentState.opcionesOcultas)),
    hayCambiosSinDescargar: false,
    ultimaDescarga: new Date().toISOString(),
  };

  return { snapshot, nextState, nextLunes };
}

// Repetir en las otras semanas
export function repetirPublicacionEnOtrasSemanas(
  state: AppState,
  sourceHueco: Hueco
): { nextState: AppState; copiadas: number; yaTenianAlgo: number[] } {
  const { semana: sourceSemana, diaKey } = parseHuecoCodigo(sourceHueco.codigo);
  const nextHuecos = { ...state.huecos };
  let copiadas = 0;
  const yaTenianAlgo: number[] = [];

  for (const s of [1, 2, 3, 4] as SemanaNum[]) {
    if (s === sourceSemana) continue;
    const targetCodigo: HuecoCodigo = `S${s}-${diaKey}`;
    const target = nextHuecos[targetCodigo];
    if (huecoTieneAlgo(target)) {
      yaTenianAlgo.push(s);
    } else {
      nextHuecos[targetCodigo] = {
        ...target,
        canal: sourceHueco.canal,
        tipo: sourceHueco.tipo,
        objetivo: sourceHueco.objetivo,
        enfoque: sourceHueco.enfoque,
        formato: sourceHueco.formato,
        horaPrevista: sourceHueco.horaPrevista,
      };
      copiadas += 1;
    }
  }

  return {
    copiadas,
    yaTenianAlgo,
    nextState: {
      ...state,
      huecos: nextHuecos,
      hayCambiosSinDescargar: copiadas > 0 ? true : state.hayCambiosSinDescargar,
    },
  };
}

// Buscador (3.3)
export interface SearchFilters {
  query: string;
  canales: string[];
  tipos: TipoPublicacion[];
  objetivos: ObjetivoPublicacion[];
  enfoques: string[];
  formatos: string[];
  incluirArrancados: boolean;
}

export interface SearchPubResult {
  kind: 'publicacion';
  origenTipo: 'actual' | 'arrancado';
  arrancadoId?: string;
  origenLabel: string;
  lunesInicio: string;
  hueco: Hueco;
  semana: SemanaNum;
}

export interface SearchTaskResult {
  kind: 'tarea';
  origenTipo: 'actual' | 'arrancado';
  arrancadoId?: string;
  origenLabel: string;
  lunesInicio: string;
  tarea: Tarea;
  hueco?: Hueco;
}

export function hasActiveSearchFilters(filters: SearchFilters): boolean {
  const qNorm = normalizeText(filters.query);
  return (
    qNorm.length >= 2 ||
    filters.canales.length > 0 ||
    filters.tipos.length > 0 ||
    filters.objetivos.length > 0 ||
    filters.enfoques.length > 0 ||
    filters.formatos.length > 0
  );
}

function huecoMatchesFilters(h: Hueco, filters: SearchFilters, qNorm: string): boolean {
  if (!huecoTieneAlgo(h)) return false;

  if (filters.canales.length > 0 && !filters.canales.some((c) => normalizeText(c) === normalizeText(h.canal))) {
    return false;
  }
  if (filters.tipos.length > 0 && !filters.tipos.some((t) => t === h.tipo)) {
    return false;
  }
  if (filters.objetivos.length > 0 && !filters.objetivos.some((o) => o === h.objetivo)) {
    return false;
  }
  if (filters.enfoques.length > 0 && !filters.enfoques.some((e) => normalizeText(e) === normalizeText(h.enfoque))) {
    return false;
  }
  if (filters.formatos.length > 0 && !filters.formatos.some((f) => normalizeText(f) === normalizeText(h.formato))) {
    return false;
  }

  if (qNorm.length >= 2) {
    const haystack = normalizeText(
      [
        h.tema,
        h.dondeEsta,
        h.fechaImportante,
        h.horaPrevista,
        h.canal,
        h.tipo,
        h.objetivo,
        h.enfoque,
        h.formato,
      ].join(' ')
    );
    return haystack.includes(qNorm);
  }
  return true;
}

export function runSearch(
  currentState: AppState,
  arrancados: CalendarioArrancado[],
  filters: SearchFilters
): { publicaciones: SearchPubResult[]; tareas: SearchTaskResult[] } {
  if (!hasActiveSearchFilters(filters)) {
    return { publicaciones: [], tareas: [] };
  }
  const qNorm = normalizeText(filters.query);
  const hasFacetFilters =
    filters.canales.length > 0 ||
    filters.tipos.length > 0 ||
    filters.objetivos.length > 0 ||
    filters.enfoques.length > 0 ||
    filters.formatos.length > 0;

  const sources: Array<{
    origenTipo: 'actual' | 'arrancado';
    arrancadoId?: string;
    origenLabel: string;
    state: AppState;
  }> = [
    {
      origenTipo: 'actual',
      origenLabel: TEXTOS.B_ORIGEN_ACTUAL,
      state: currentState,
    },
  ];

  if (filters.incluirArrancados) {
    // arrancados ya vienen ordenados de más reciente a más antiguo
    for (const arr of arrancados) {
      sources.push({
        origenTipo: 'arrancado',
        arrancadoId: arr.id,
        origenLabel: `Calendario del ${formatShortDateEs(arr.fechaInicio)} al ${formatShortDateEs(arr.fechaFin)}`,
        state: arr.datos,
      });
    }
  }

  // Ordenar fuentes por fecha de inicio (más reciente a más antigua)
  sources.sort((a, b) => b.state.misDatos.lunesInicio.localeCompare(a.state.misDatos.lunesInicio));

  const publicaciones: SearchPubResult[] = [];
  const tareas: SearchTaskResult[] = [];

  for (const src of sources) {
    const codigos = getAllHuecoCodigos();
    for (const codigo of codigos) {
      const h = src.state.huecos[codigo];
      if (!h) continue;
      if (huecoMatchesFilters(h, filters, qNorm)) {
        const { semana } = parseHuecoCodigo(codigo);
        publicaciones.push({
          kind: 'publicacion',
          origenTipo: src.origenTipo,
          arrancadoId: src.arrancadoId,
          origenLabel: src.origenLabel,
          lunesInicio: src.state.misDatos.lunesInicio,
          hueco: h,
          semana,
        });
      }
    }

    for (const t of src.state.tareas) {
      const h = t.huecoCodigo ? src.state.huecos[t.huecoCodigo] : undefined;
      if (hasFacetFilters) {
        if (!h) continue;
        // Las tareas se filtran por su publicación
        const facetMatch =
          (filters.canales.length === 0 ||
            filters.canales.some((c) => normalizeText(c) === normalizeText(h.canal))) &&
          (filters.tipos.length === 0 || filters.tipos.some((tp) => tp === h.tipo)) &&
          (filters.objetivos.length === 0 || filters.objetivos.some((o) => o === h.objetivo)) &&
          (filters.enfoques.length === 0 ||
            filters.enfoques.some((e) => normalizeText(e) === normalizeText(h.enfoque))) &&
          (filters.formatos.length === 0 ||
            filters.formatos.some((f) => normalizeText(f) === normalizeText(h.formato)));
        if (!facetMatch) continue;
      }

      if (qNorm.length >= 2) {
        const haystack = normalizeText([t.tarea, t.detalle, t.responsable].join(' '));
        if (!haystack.includes(qNorm)) continue;
      }

      tareas.push({
        kind: 'tarea',
        origenTipo: src.origenTipo,
        arrancadoId: src.arrancadoId,
        origenLabel: src.origenLabel,
        lunesInicio: src.state.misDatos.lunesInicio,
        tarea: t,
        hueco: h,
      });
    }
  }

  return { publicaciones, tareas };
}

// Comparar indicadores (3.2)
export interface ComparacionColumna {
  key: string;
  label: string;
  subLabel?: string;
  isActual: boolean;
}

export interface ComparacionCelda {
  valor: string;
  meta: string;
}

export interface ComparacionFila {
  nombre: string;
  celdas: Record<string, ComparacionCelda>;
}

export function buildComparacionIndicadores(
  currentState: AppState,
  arrancados: CalendarioArrancado[]
): { columnas: ComparacionColumna[]; filas: ComparacionFila[] } {
  // Del más antiguo al más reciente, y al final Calendario actual
  const ordenados = [...arrancados].sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio));

  const columnas: ComparacionColumna[] = ordenados.map((arr) => ({
    key: arr.id,
    label: `${formatShortDateEs(arr.fechaInicio)} - ${formatShortDateEs(arr.fechaFin)}`,
    subLabel: arr.fechaInicio.slice(0, 4),
    isActual: false,
  }));

  const actualStart = currentState.misDatos.lunesInicio;
  const actualEnd = addDaysISO(actualStart, 27);
  columnas.push({
    key: 'actual',
    label: TEXTOS.H_COMPARAR_ACTUAL,
    subLabel: `${formatShortDateEs(actualStart)} - ${formatShortDateEs(actualEnd)}`,
    isActual: true,
  });

  const filasMap = new Map<string, ComparacionFila>();

  const processCalendar = (colKey: string, indicadores: Indicador[]) => {
    // Si un calendario tiene dos con el mismo nombre, se usa el que tenga datos
    const bestByNorm = new Map<string, Indicador>();
    for (const ind of indicadores) {
      const name = ind.indicador.trim();
      if (!name) continue;
      const norm = normalizeText(name);
      const existing = bestByNorm.get(norm);
      const val = getUltimoDatoIndicador(ind);
      if (!existing) {
        bestByNorm.set(norm, ind);
      } else {
        const existingVal = getUltimoDatoIndicador(existing);
        if (!existingVal && val) {
          bestByNorm.set(norm, ind);
        }
      }
    }

    for (const [norm, ind] of bestByNorm.entries()) {
      let fila = filasMap.get(norm);
      if (!fila) {
        fila = { nombre: ind.indicador.trim(), celdas: {} };
        filasMap.set(norm, fila);
      }
      fila.celdas[colKey] = {
        valor: getUltimoDatoIndicador(ind),
        meta: ind.meta.trim(),
      };
    }
  };

  for (const arr of ordenados) {
    processCalendar(arr.id, arr.datos.indicadores);
  }
  processCalendar('actual', currentState.indicadores);

  return {
    columnas,
    filas: Array.from(filasMap.values()),
  };
}
