import * as XLSX from 'xlsx';
import type {
  AppState,
  DecisionAjuste,
  EstadoTarea,
  FrecuenciaIndicador,
  HuecoCodigo,
  ListaAmpliableKey,
  ListaPeticionesKey,
  ObjetivoPublicacion,
  OrigenIndicador,
  ResultadoAjuste,
  Tarea,
  TipoIndicador,
  TipoPublicacion,
} from '../types';
import {
  DECISIONES_AJUSTE_FIJOS,
  ESTADOS_TAREA_FIJOS,
  EXCEL_RECOGNITION_FIELD,
  EXCEL_RECOGNITION_VALUE,
  FRECUENCIAS_INDICADOR_FIJOS,
  MAX_OPCION_LEN,
  MAX_PETICION_LEN,
  OBJETIVOS_FIJOS,
  ORIGENES_INDICADOR_FIJOS,
  PETICIONES_ANALISIS_FIJAS,
  PETICIONES_SEMANA_FIJAS,
  RESULTADOS_AJUSTE_FIJOS,
  TEXTOS,
  TIPOS_FIJOS,
  TIPOS_INDICADOR_FIJOS,
} from './constants';
import {
  getAllHuecoCodigos,
  getCycleEndISO,
  getHuecoMeta,
  getNextMondayISO,
  isMondayISO,
  isValidISODate,
} from './dates';
import {
  createEmptyAppState,
  formatPublicacionLabel,
  getAlwaysOptionsForList,
  getEstadoPublicacion,
  normalizeText,
} from './rules';

export function buildExcelFilename(lunesInicio: string): string {
  const fin = getCycleEndISO(lunesInicio);
  return `Mi_calendario_del_${lunesInicio}_al_${fin}.xlsx`;
}

export function exportStateToExcel(state: AppState): boolean {
  try {
    const wb = XLSX.utils.book_new();
    const { misDatos } = state;

    // 1. Mis datos
    const misDatosRows: Array<[string, string | number]> = [
      ['Campo', 'Valor'],
      [EXCEL_RECOGNITION_FIELD, EXCEL_RECOGNITION_VALUE],
      [TEXTOS.MD_PROYECTO, misDatos.proyecto],
      [TEXTOS.MD_TIEMPO, misDatos.tiempo],
      [
        TEXTOS.MD_FRECUENCIA,
        misDatos.frecuenciaRealista === null ? '' : misDatos.frecuenciaRealista,
      ],
      [TEXTOS.MD_LUNES, misDatos.lunesInicio],
      [TEXTOS.I_OBJETIVO, misDatos.objetivo],
      [TEXTOS.I_LUNES, misDatos.lunes5Minutos],
      [TEXTOS.I_REVISION_DIA, misDatos.revisionDia],
    ];
    const wsMisDatos = XLSX.utils.aoa_to_sheet(misDatosRows);
    wsMisDatos['!cols'] = [{ wch: 48 }, { wch: 52 }];
    XLSX.utils.book_append_sheet(wb, wsMisDatos, 'Mis datos');

    // 2. Calendario
    const calHeader = [
      'Código',
      'Semana',
      'Fecha',
      'Día',
      'Canal',
      'Tipo',
      'Objetivo',
      'Enfoque',
      'Formato',
      'Hora prevista',
      'Tema o pieza',
      'Dónde está (biblioteca)',
      'Fecha que importa',
      'Estado',
    ];
    const calRows: Array<Array<string | number>> = [calHeader];
    for (const codigo of getAllHuecoCodigos()) {
      const h = state.huecos[codigo];
      const meta = getHuecoMeta(codigo, misDatos.lunesInicio);
      const estado = getEstadoPublicacion(h, state.tareas);
      calRows.push([
        codigo,
        `Semana ${meta.semana}`,
        meta.fechaISO,
        meta.diaLabel,
        h.canal,
        h.tipo,
        h.objetivo,
        h.enfoque,
        h.formato,
        h.horaPrevista,
        h.tema,
        h.dondeEsta,
        h.fechaImportante,
        estado,
      ]);
    }
    const wsCal = XLSX.utils.aoa_to_sheet(calRows);
    wsCal['!cols'] = [
      { wch: 14 },
      { wch: 11 },
      { wch: 12 },
      { wch: 11 },
      { wch: 14 },
      { wch: 12 },
      { wch: 24 },
      { wch: 18 },
      { wch: 15 },
      { wch: 14 },
      { wch: 32 },
      { wch: 26 },
      { wch: 22 },
      { wch: 14 },
    ];
    XLSX.utils.book_append_sheet(wb, wsCal, 'Calendario');

    // 3. Tareas
    const tareasHeader = [
      'Código de la tarea',
      'Código de la publicación',
      'Publicación',
      'Tarea',
      'Detalle',
      'Fecha límite',
      'Estado',
      'Responsable',
    ];
    const tareasRows: Array<Array<string>> = [tareasHeader];
    for (const t of state.tareas) {
      const hueco = t.huecoCodigo ? state.huecos[t.huecoCodigo] : undefined;
      const pubTexto = hueco ? formatPublicacionLabel(hueco, misDatos.lunesInicio) : '';
      tareasRows.push([
        t.codigo,
        t.huecoCodigo,
        pubTexto,
        t.tarea,
        t.detalle,
        t.fechaLimite,
        t.estado,
        t.responsable,
      ]);
    }
    const wsTareas = XLSX.utils.aoa_to_sheet(tareasRows);
    wsTareas['!cols'] = [
      { wch: 18 },
      { wch: 22 },
      { wch: 36 },
      { wch: 28 },
      { wch: 32 },
      { wch: 14 },
      { wch: 14 },
      { wch: 22 },
    ];
    XLSX.utils.book_append_sheet(wb, wsTareas, 'Tareas');

    // 4. Indicadores
    const indHeader = [
      'Indicador',
      'Tipo',
      'De dónde sale',
      'Dónde lo miro o lo apunto',
      'Cada cuánto',
      'Punto de partida',
      'Meta',
      'Semana 1',
      'Semana 2',
      'Semana 3',
      'Semana 4',
    ];
    const indRows: Array<Array<string>> = [indHeader];
    for (const ind of state.indicadores) {
      indRows.push([
        ind.indicador,
        ind.tipo,
        ind.deDondeSale,
        ind.dondeLoMiro,
        ind.cadaCuanto,
        ind.puntoDePartida,
        ind.meta,
        ind.semana1,
        ind.semana2,
        ind.semana3,
        ind.semana4,
      ]);
    }
    const wsInd = XLSX.utils.aoa_to_sheet(indRows);
    wsInd['!cols'] = [
      { wch: 28 },
      { wch: 14 },
      { wch: 22 },
      { wch: 26 },
      { wch: 24 },
      { wch: 18 },
      { wch: 16 },
      { wch: 14 },
      { wch: 14 },
      { wch: 14 },
      { wch: 14 },
    ];
    XLSX.utils.book_append_sheet(wb, wsInd, 'Indicadores');

    // 5. Ajustes
    const ajHeader = [
      'Qué cambio (el ajuste)',
      'Canal',
      'En qué publicaciones',
      'Por qué: de qué dato sale',
      'Cómo sabré si funciona',
      'Cuándo lo reviso',
      'Resultado',
      'Decisión',
    ];
    const ajRows: Array<Array<string>> = [ajHeader];
    for (const aj of state.ajustes) {
      ajRows.push([
        aj.queCambio,
        aj.canal,
        aj.enQuePublicaciones,
        aj.porQue,
        aj.comoSabre,
        aj.cuandoReviso,
        aj.resultado,
        aj.decision,
      ]);
    }
    const wsAj = XLSX.utils.aoa_to_sheet(ajRows);
    wsAj['!cols'] = [
      { wch: 28 },
      { wch: 16 },
      { wch: 24 },
      { wch: 26 },
      { wch: 26 },
      { wch: 20 },
      { wch: 16 },
      { wch: 16 },
    ];
    XLSX.utils.book_append_sheet(wb, wsAj, 'Ajustes');

    // 6. Revisión
    const revRows: Array<Array<string>> = [
      ['Pregunta', 'Respuesta'],
      [TEXTOS.I_REVISION_1, state.revision.llegadoObjetivo],
      [TEXTOS.I_REVISION_2, state.revision.queMantengo],
      [TEXTOS.I_REVISION_3, state.revision.queCambio],
    ];
    const wsRev = XLSX.utils.aoa_to_sheet(revRows);
    wsRev['!cols'] = [{ wch: 48 }, { wch: 64 }];
    XLSX.utils.book_append_sheet(wb, wsRev, 'Revisión');

    // 7. Mis opciones
    const opRows: Array<Array<string>> = [['Lista', 'Opción', 'Estado']];
    const listasAmp: Array<{ key: ListaAmpliableKey; label: string }> = [
      { key: 'canal', label: 'Canal' },
      { key: 'enfoque', label: 'Enfoque' },
      { key: 'formato', label: 'Formato' },
      { key: 'tarea', label: 'Tarea' },
    ];
    for (const l of listasAmp) {
      for (const opt of state.opcionesPropias[l.key]) {
        opRows.push([l.label, opt, 'Añadida']);
      }
      for (const opt of state.opcionesOcultas[l.key]) {
        opRows.push([l.label, opt, 'Oculta']);
      }
    }
    for (const opt of state.opcionesPropias.peticionSemana) {
      opRows.push(['Petición de semana', opt, 'Añadida']);
    }
    for (const opt of state.opcionesPropias.peticionAnalisis) {
      opRows.push(['Petición de análisis', opt, 'Añadida']);
    }
    const wsOp = XLSX.utils.aoa_to_sheet(opRows);
    wsOp['!cols'] = [{ wch: 24 }, { wch: 68 }, { wch: 16 }];
    XLSX.utils.book_append_sheet(wb, wsOp, 'Mis opciones');

    const filename = buildExcelFilename(misDatos.lunesInicio);
    XLSX.writeFile(wb, filename);
    return true;
  } catch {
    return false;
  }
}

function cellStr(val: unknown): string {
  if (val === null || val === undefined) return '';
  return String(val).trim();
}

function matchFixedOption<T extends string>(raw: string, validList: readonly T[]): T | '' {
  const norm = normalizeText(raw);
  if (!norm) return '';
  const found = validList.find((v) => normalizeText(v) === norm);
  return found ?? '';
}

function normalizeHuecoCodigoFromExcel(raw: string): HuecoCodigo | null {
  const clean = normalizeText(raw).replace(/\s+/g, '');
  const match = /^s([1-4])-(lunes|martes|miercoles|jueves|viernes|sabado|domingo|extra)$/.exec(
    clean
  );
  if (!match) return null;
  return `S${match[1]}-${match[2]}` as HuecoCodigo;
}

// Paso 1: leer y validar un archivo Excel (sin tocar el estado de la app)
export async function parseExcelFile(
  file: File
): Promise<{ ok: true; state: AppState } | { ok: false }> {
  try {
    const buffer = await file.arrayBuffer();
    const wb = XLSX.read(buffer, { type: 'array' });

    const wsMisDatos = wb.Sheets['Mis datos'];
    if (!wsMisDatos) return { ok: false };

    const misDatosRows = XLSX.utils.sheet_to_json<unknown[]>(wsMisDatos, {
      header: 1,
      defval: '',
    });

    // Comprobar fila de reconocimiento: Campo "Archivo de", Valor "Mi almanaque de publicaciones" (o "Cadence")
    const recRow = misDatosRows.find(
      (r) =>
        normalizeText(cellStr(r[0])) === normalizeText(EXCEL_RECOGNITION_FIELD) &&
        (normalizeText(cellStr(r[1])) === normalizeText(EXCEL_RECOGNITION_VALUE) ||
          normalizeText(cellStr(r[1])) === 'cadence')
    );
    if (!recRow) return { ok: false };

    const getMisDato = (campoLabel: string): string => {
      const target = normalizeText(campoLabel);
      const row = misDatosRows.find((r) => normalizeText(cellStr(r[0])) === target);
      return row ? cellStr(row[1]) : '';
    };

    const rawLunes = getMisDato(TEXTOS.MD_LUNES);
    const lunesInicio =
      isValidISODate(rawLunes) && isMondayISO(rawLunes) ? rawLunes : getNextMondayISO();

    const state = createEmptyAppState(lunesInicio);
    state.misDatos.proyecto = getMisDato(TEXTOS.MD_PROYECTO);
    state.misDatos.tiempo = getMisDato(TEXTOS.MD_TIEMPO);
    const rawFreq = getMisDato(TEXTOS.MD_FRECUENCIA);
    if (rawFreq !== '') {
      const n = Number(rawFreq);
      if (Number.isInteger(n) && n >= 0 && n <= 14) {
        state.misDatos.frecuenciaRealista = n;
      }
    }
    state.misDatos.objetivo = getMisDato(TEXTOS.I_OBJETIVO);
    state.misDatos.lunes5Minutos = getMisDato(TEXTOS.I_LUNES);
    state.misDatos.revisionDia = getMisDato(TEXTOS.I_REVISION_DIA);

    // Leer Mis opciones primero
    const wsOpciones = wb.Sheets['Mis opciones'];
    if (wsOpciones) {
      const opRows = XLSX.utils.sheet_to_json<unknown[]>(wsOpciones, { header: 1, defval: '' });
      for (let i = 1; i < opRows.length; i += 1) {
        const listaRaw = normalizeText(cellStr(opRows[i][0]));
        const opcionRaw = cellStr(opRows[i][1]);
        const estadoRaw = normalizeText(cellStr(opRows[i][2]));
        if (!opcionRaw) continue;

        let listaAmp: ListaAmpliableKey | null = null;
        let listaPet: ListaPeticionesKey | null = null;

        if (listaRaw === 'canal') listaAmp = 'canal';
        else if (listaRaw === 'enfoque') listaAmp = 'enfoque';
        else if (listaRaw === 'formato') listaAmp = 'formato';
        else if (listaRaw === 'tarea') listaAmp = 'tarea';
        else if (listaRaw === 'peticion de semana') listaPet = 'peticionSemana';
        else if (listaRaw === 'peticion de analisis') listaPet = 'peticionAnalisis';

        if (listaAmp) {
          const siempre = getAlwaysOptionsForList(listaAmp);
          const normOpt = normalizeText(opcionRaw);
          if (estadoRaw === 'oculta') {
            const matchSiempre = siempre.find((s) => normalizeText(s) === normOpt);
            if (matchSiempre && !(listaAmp === 'tarea')) {
              if (!state.opcionesOcultas[listaAmp].some((o) => normalizeText(o) === normOpt)) {
                state.opcionesOcultas[listaAmp].push(matchSiempre);
              }
            }
          } else {
            const val = opcionRaw.replace(/\r?\n/g, ' ').trim().slice(0, MAX_OPCION_LEN);
            if (
              val &&
              normOpt !== 'otro' &&
              normOpt !== 'otra' &&
              !siempre.some((s) => normalizeText(s) === normOpt) &&
              !state.opcionesPropias[listaAmp].some((o) => normalizeText(o) === normOpt)
            ) {
              state.opcionesPropias[listaAmp].push(val);
            }
          }
        } else if (listaPet && estadoRaw !== 'oculta') {
          const val = opcionRaw.replace(/\r?\n/g, ' ').trim().slice(0, MAX_PETICION_LEN);
          const normOpt = normalizeText(val);
          const fijas =
            listaPet === 'peticionSemana' ? PETICIONES_SEMANA_FIJAS : PETICIONES_ANALISIS_FIJAS;
          const esFija = fijas.some(
            (f) => normalizeText(f.titulo) === normOpt || (f.texto && normalizeText(f.texto) === normOpt)
          );
          if (
            val &&
            normOpt !== 'otra' &&
            !esFija &&
            !state.opcionesPropias[listaPet].some((o) => normalizeText(o) === normOpt)
          ) {
            state.opcionesPropias[listaPet].push(val);
          }
        }
      }
    }

    const ensureOptionVisible = (lista: ListaAmpliableKey, rawVal: string): string => {
      const val = rawVal.replace(/\r?\n/g, ' ').trim().slice(0, MAX_OPCION_LEN);
      if (!val) return '';
      const norm = normalizeText(val);
      if (norm === 'otro' || norm === 'otra') return '';
      const siempre = getAlwaysOptionsForList(lista);
      const matchSiempre = siempre.find((s) => normalizeText(s) === norm);
      if (matchSiempre) {
        // Si estaba oculta, vuelve a mostrarse
        state.opcionesOcultas[lista] = state.opcionesOcultas[lista].filter(
          (o) => normalizeText(o) !== norm
        );
        return matchSiempre;
      }
      const matchPropia = state.opcionesPropias[lista].find((o) => normalizeText(o) === norm);
      if (matchPropia) return matchPropia;
      state.opcionesPropias[lista].push(val);
      return val;
    };

    // Leer Calendario
    const wsCal = wb.Sheets['Calendario'];
    if (wsCal) {
      const calRows = XLSX.utils.sheet_to_json<unknown[]>(wsCal, { header: 1, defval: '' });
      for (let i = 1; i < calRows.length; i += 1) {
        const row = calRows[i];
        const codigo = normalizeHuecoCodigoFromExcel(cellStr(row[0]));
        if (!codigo) continue;
        state.huecos[codigo] = {
          codigo,
          canal: ensureOptionVisible('canal', cellStr(row[4])),
          tipo: matchFixedOption<TipoPublicacion>(cellStr(row[5]), TIPOS_FIJOS),
          objetivo: matchFixedOption<ObjetivoPublicacion>(cellStr(row[6]), OBJETIVOS_FIJOS),
          enfoque: ensureOptionVisible('enfoque', cellStr(row[7])),
          formato: ensureOptionVisible('formato', cellStr(row[8])),
          horaPrevista: cellStr(row[9]),
          tema: cellStr(row[10]),
          dondeEsta: cellStr(row[11]),
          fechaImportante: cellStr(row[12]),
        };
      }
    }

    // Leer Tareas
    const wsTareas = wb.Sheets['Tareas'];
    if (wsTareas) {
      const tRows = XLSX.utils.sheet_to_json<unknown[]>(wsTareas, { header: 1, defval: '' });
      const loadedTareas: Tarea[] = [];
      for (let i = 1; i < tRows.length; i += 1) {
        const row = tRows[i];
        const rawCode = cellStr(row[0]);
        const rawHueco = cellStr(row[1]);
        const rawTarea = cellStr(row[3]);
        const detalle = cellStr(row[4]);
        const rawFecha = cellStr(row[5]);
        const rawEstado = cellStr(row[6]);
        const responsable = cellStr(row[7]);

        if (!rawCode && !rawTarea && !detalle && !rawHueco) continue;

        const huecoCodigo = rawHueco ? normalizeHuecoCodigoFromExcel(rawHueco) || '' : '';
        const fechaLimite = isValidISODate(rawFecha) ? rawFecha : '';
        const estado: EstadoTarea =
          matchFixedOption<EstadoTarea>(rawEstado, ESTADOS_TAREA_FIJOS) || 'Pendiente';

        loadedTareas.push({
          codigo: rawCode || `T-${loadedTareas.length + 1}`,
          tarea: ensureOptionVisible('tarea', rawTarea),
          detalle,
          huecoCodigo,
          fechaLimite,
          estado,
          responsable,
        });
      }
      state.tareas = loadedTareas;
    }

    // Leer Indicadores
    const wsInd = wb.Sheets['Indicadores'];
    if (wsInd) {
      const indRows = XLSX.utils.sheet_to_json<unknown[]>(wsInd, { header: 1, defval: '' });
      for (let i = 0; i < 4; i += 1) {
        const row = indRows[i + 1];
        if (!row) continue;
        state.indicadores[i] = {
          indicador: cellStr(row[0]),
          tipo: matchFixedOption<TipoIndicador>(cellStr(row[1]), TIPOS_INDICADOR_FIJOS),
          deDondeSale: matchFixedOption<OrigenIndicador>(cellStr(row[2]), ORIGENES_INDICADOR_FIJOS),
          dondeLoMiro: cellStr(row[3]),
          cadaCuanto: matchFixedOption<FrecuenciaIndicador>(
            cellStr(row[4]),
            FRECUENCIAS_INDICADOR_FIJOS
          ),
          puntoDePartida: cellStr(row[5]),
          meta: cellStr(row[6]),
          semana1: cellStr(row[7]),
          semana2: cellStr(row[8]),
          semana3: cellStr(row[9]),
          semana4: cellStr(row[10]),
        };
      }
    }

    // Leer Ajustes
    const wsAj = wb.Sheets['Ajustes'];
    if (wsAj) {
      const ajRows = XLSX.utils.sheet_to_json<unknown[]>(wsAj, { header: 1, defval: '' });
      for (let i = 0; i < 3; i += 1) {
        const row = ajRows[i + 1];
        if (!row) continue;
        state.ajustes[i] = {
          queCambio: cellStr(row[0]),
          canal: ensureOptionVisible('canal', cellStr(row[1])),
          enQuePublicaciones: cellStr(row[2]),
          porQue: cellStr(row[3]),
          comoSabre: cellStr(row[4]),
          cuandoReviso: cellStr(row[5]),
          resultado: matchFixedOption<ResultadoAjuste>(cellStr(row[6]), RESULTADOS_AJUSTE_FIJOS),
          decision: matchFixedOption<DecisionAjuste>(cellStr(row[7]), DECISIONES_AJUSTE_FIJOS),
        };
      }
    }

    // Leer Revisión
    const wsRev = wb.Sheets['Revisión'];
    if (wsRev) {
      const revRows = XLSX.utils.sheet_to_json<unknown[]>(wsRev, { header: 1, defval: '' });
      const getRev = (q: string, idxFallback: number): string => {
        const target = normalizeText(q);
        const found = revRows.find((r) => normalizeText(cellStr(r[0])) === target);
        if (found) return cellStr(found[1]);
        return revRows[idxFallback] ? cellStr(revRows[idxFallback][1]) : '';
      };
      state.revision = {
        llegadoObjetivo: getRev(TEXTOS.I_REVISION_1, 1),
        queMantengo: getRev(TEXTOS.I_REVISION_2, 2),
        queCambio: getRev(TEXTOS.I_REVISION_3, 3),
      };
    }

    state.hayCambiosSinDescargar = false;
    return { ok: true, state };
  } catch {
    return { ok: false };
  }
}

// Paso 2: aplicar estado leído (sustituir el calendario actual)
export function applyImportedState(imported: AppState): AppState {
  return {
    ...imported,
    hayCambiosSinDescargar: false,
  };
}
