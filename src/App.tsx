'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CheckSquare,
  Download,
  FolderArchive,
  MoreVertical,
  Search,
  Trash2,
  TrendingUp,
  Upload,
  X,
} from 'lucide-react';
import type {
  Ajuste,
  AppState,
  CalendarioArrancado,
  Hueco,
  HuecoCodigo,
  Indicador,
  ListaAmpliableKey,
  ListaPeticionesKey,
  MisDatos,
  Revision,
  SemanaNum,
  TabKey,
  Tarea,
} from './types';
import {
  ESTADOS_TAREA_FIJOS,
  TEXTOS,
  formatAConfirma,
  formatAHecho,
  formatCRepetirHecho,
  formatHBoton,
  formatHConsulta,
} from './utils/constants';
import {
  addDaysISO,
  formatShortDateEs,
  getCycleEndISO,
  getTodayISO,
  getWeekForDate,
} from './utils/dates';
import {
  SearchFilters,
  SearchPubResult,
  SearchTaskResult,
  buildArrancarNextState,
  changeLunesInicio,
  createEmptyAppState,
  createEmptyHueco,
  esPublicacion,
  getAvisosCalendario,
  getAvisosIndicadores,
  getAvisosTareas,
  getFechaLimitePropuesta,
  getPrimeraTareaFaltante,
  isAppVacia,
  repetirPublicacionEnOtrasSemanas,
  tryAddCustomOption,
  tryAddCustomPeticion,
} from './utils/rules';
import {
  loadActualState,
  loadArrancados,
  saveActualState,
  saveArrancados,
} from './utils/storage';
import { applyImportedState, exportStateToExcel, parseExcelFile } from './utils/excel';
import {
  buildAnalisisPromptText,
  buildPublicacionPromptText,
  buildSemanaPromptText,
  copyToClipboard,
} from './utils/aiCopy';

import AjusteModal from './components/AjusteModal';
import ArrancadosModal from './components/ArrancadosModal';
import BuscadorModal from './components/BuscadorModal';
import CalendarioTab from './components/CalendarioTab';
import CompararIndicadoresModal from './components/CompararIndicadoresModal';
import ConfirmModal, { ConfirmAction } from './components/ConfirmModal';
import IndicadorModal from './components/IndicadorModal';
import IndicadoresTab from './components/IndicadoresTab';
import MisDatosModal from './components/MisDatosModal';
import NoCopiaModal from './components/NoCopiaModal';
import PedirIAModal from './components/PedirIAModal';
import PrimerosPasosModal from './components/PrimerosPasosModal';
import PublicacionModal from './components/PublicacionModal';
import TareaModal from './components/TareaModal';
import TareasTab from './components/TareasTab';

type FlowModalState =
  | { kind: 'cargar-unsaved' }
  | { kind: 'cargar-confirm' }
  | { kind: 'cero-unsaved' }
  | { kind: 'cero-confirm' }
  | { kind: 'cero-arrancados' }
  | { kind: 'arrancar' }
  | null;

interface OpenTareaState {
  existing?: Tarea;
  initialHuecoCodigo?: HuecoCodigo | '';
  initialTareaName?: string;
  initialFechaLimite?: string;
  fromPubModal?: boolean;
}

export default function App() {
  const [initialLoaded] = useState(() => {
    const loaded = loadActualState();
    const loadedArr = loadArrancados();
    return { loaded, loadedArr };
  });

  const [state, setState] = useState<AppState>(() => initialLoaded.loaded.state);
  const [arrancados, setArrancados] = useState<CalendarioArrancado[]>(
    () => initialLoaded.loadedArr.items
  );
  const [storageError, setStorageError] = useState<boolean>(
    () => initialLoaded.loaded.storageError || initialLoaded.loadedArr.storageError
  );
  const [showOpenReminder, setShowOpenReminder] = useState<boolean>(
    () => initialLoaded.loaded.state.hayCambiosSinDescargar
  );

  const [activeTab, setActiveTab] = useState<TabKey>('calendario');
  const [selectedWeek, setSelectedWeek] = useState<SemanaNum>(() => {
    const todayW = getWeekForDate(initialLoaded.loaded.state.misDatos.lunesInicio, getTodayISO());
    return todayW || 1;
  });

  // Modo consulta (Phase 3)
  const [viewingArrancado, setViewingArrancado] = useState<CalendarioArrancado | null>(null);
  const [enteredFromSearch, setEnteredFromSearch] = useState(false);

  // Modales
  const [showPrimerosPasos, setShowPrimerosPasos] = useState<boolean>(() =>
    isAppVacia(initialLoaded.loaded.state)
  );
  const [showMisDatos, setShowMisDatos] = useState(false);
  const [openHuecoCodigo, setOpenHuecoCodigo] = useState<HuecoCodigo | null>(null);
  const [openTareaModal, setOpenTareaModal] = useState<OpenTareaState | null>(null);
  const [openIndicadorIdx, setOpenIndicadorIdx] = useState<number | null>(null);
  const [openAjusteIdx, setOpenAjusteIdx] = useState<number | null>(null);
  const [showArrancados, setShowArrancados] = useState(false);
  const [showComparar, setShowComparar] = useState(false);
  const [showBuscador, setShowBuscador] = useState(false);
  const [openAIModal, setOpenAIModal] = useState<{
    mode: 'semana' | 'analisis';
    semana?: SemanaNum;
  } | null>(null);
  const [noCopiaText, setNoCopiaText] = useState<string | null>(null);
  const [flowModal, setFlowModal] = useState<FlowModalState>(null);

  // Menú "Más"
  const [masOpen, setMasOpen] = useState(false);
  const masContainerRef = useRef<HTMLDivElement>(null);
  const loadFileInputRef = useRef<HTMLInputElement>(null);

  // Estado persistente del buscador
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({
    query: '',
    canales: [],
    tipos: [],
    objetivos: [],
    enfoques: [],
    formatos: [],
    incluirArrancados: true,
  });

  // Toast temporal
  const [toast, setToast] = useState<{ text: string; tone: 'ok' | 'warn' | 'err' } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((text: string, tone: 'ok' | 'warn' | 'err' = 'ok') => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ text, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 4500);
  }, []);

  // Confirmación del navegador al cerrar o recargar con cambios sin descargar
  useEffect(() => {
    if (!state.hayCambiosSinDescargar) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [state.hayCambiosSinDescargar]);

  // Cerrar menú "Más" al pulsar fuera o con Escape
  useEffect(() => {
    if (!masOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (masContainerRef.current && !masContainerRef.current.contains(e.target as Node)) {
        setMasOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMasOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [masOpen]);

  const commitState = useCallback(
    (updater: AppState | ((prev: AppState) => AppState), markDirty = true) => {
      setState((prev) => {
        const nextRaw = typeof updater === 'function' ? updater(prev) : updater;
        const next: AppState = markDirty
          ? { ...nextRaw, hayCambiosSinDescargar: true }
          : nextRaw;
        const ok = saveActualState(next);
        setStorageError(!ok);
        return next;
      });
    },
    []
  );

  const commitArrancados = useCallback((nextItems: CalendarioArrancado[]) => {
    const sorted = [...nextItems].sort((a, b) => b.fechaInicio.localeCompare(a.fechaInicio));
    setArrancados(sorted);
    const ok = saveArrancados(sorted);
    setStorageError(!ok);
  }, []);

  const readOnly = viewingArrancado !== null;
  const activeState = viewingArrancado ? viewingArrancado.datos : state;

  // Cálculos de avisos (solo para calendario actual)
  const avisosCalendario = readOnly ? [] : getAvisosCalendario(activeState);
  const avisosTareas = readOnly ? [] : getAvisosTareas(activeState);
  const avisosIndicadores = readOnly ? [] : getAvisosIndicadores(activeState);

  // Capa superior de modales para Escape
  const topLayer = noCopiaText !== null
    ? 'noCopia'
    : flowModal !== null
      ? 'flow'
      : openAIModal !== null
        ? 'ai'
        : showComparar
          ? 'comparar'
          : openTareaModal !== null
            ? 'tarea'
            : openHuecoCodigo !== null
              ? 'hueco'
              : openIndicadorIdx !== null
                ? 'indicador'
                : openAjusteIdx !== null
                  ? 'ajuste'
                  : showMisDatos
                    ? 'misDatos'
                    : showArrancados
                      ? 'arrancados'
                      : showBuscador
                        ? 'buscador'
                        : showPrimerosPasos
                          ? 'primerosPasos'
                          : null;

  // Descargar mi calendario
  const handleDescargar = useCallback((): boolean => {
    const ok = exportStateToExcel(state);
    if (!ok) {
      showToast(TEXTOS.A_FALLA, 'err');
      return false;
    }
    setShowOpenReminder(false);
    commitState(
      (prev) => ({
        ...prev,
        hayCambiosSinDescargar: false,
        ultimaDescarga: new Date().toISOString(),
      }),
      false
    );
    showToast(TEXTOS.E_DESCARGADO, 'ok');
    return true;
  }, [commitState, showToast, state]);

  // Cargar mi calendario
  const handleStartCargar = () => {
    setMasOpen(false);
    if (state.hayCambiosSinDescargar) {
      setFlowModal({ kind: 'cargar-unsaved' });
    } else {
      setFlowModal({ kind: 'cargar-confirm' });
    }
  };

  const handleCargarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const res = await parseExcelFile(file);
    if (!res.ok) {
      showToast(TEXTOS.E_NO_ES_DE_LA_APP, 'err');
      return;
    }
    const nextState = applyImportedState(res.state);
    setShowOpenReminder(false);
    setShowPrimerosPasos(false);
    commitState(nextState, false);
    const todayW = getWeekForDate(nextState.misDatos.lunesInicio, getTodayISO());
    setSelectedWeek(todayW || 1);
  };

  // Empezar de cero
  const handleStartCero = () => {
    setMasOpen(false);
    if (state.hayCambiosSinDescargar) {
      setFlowModal({ kind: 'cero-unsaved' });
    } else {
      setFlowModal({ kind: 'cero-confirm' });
    }
  };

  const executeEmpezarDeCero = (borrarArrancados: boolean) => {
    const fresh = createEmptyAppState();
    setShowOpenReminder(false);
    commitState(fresh, false);
    if (borrarArrancados) {
      commitArrancados([]);
    }
    setSelectedWeek(1);
    setActiveTab('calendario');
    setShowPrimerosPasos(true);
    setFlowModal(null);
  };

  // Arrancar calendario
  const executeArrancar = () => {
    const downloaded = exportStateToExcel(state);
    if (!downloaded) {
      setFlowModal(null);
      showToast(TEXTOS.A_FALLA, 'err');
      return;
    }
    const { snapshot, nextState, nextLunes } = buildArrancarNextState(state);
    const fechaInicio = snapshot.misDatos.lunesInicio;
    const fechaFin = getCycleEndISO(fechaInicio);
    const newArrancado: CalendarioArrancado = {
      id: `arr-${fechaInicio}-${Date.now()}`,
      fechaInicio,
      fechaFin,
      guardadoEn: new Date().toISOString(),
      origen: 'Arrancado en esta app',
      datos: snapshot,
    };
    const nextArrancados = [
      newArrancado,
      ...arrancados.filter((a) => a.fechaInicio !== fechaInicio),
    ];
    commitArrancados(nextArrancados);
    commitState(nextState, false);
    setShowOpenReminder(false);
    setSelectedWeek(1);
    setFlowModal(null);
    const nextFin = getCycleEndISO(nextLunes);
    showToast(
      formatAHecho(formatShortDateEs(nextLunes), formatShortDateEs(nextFin)),
      'ok'
    );
  };

  // Guardar Primeros pasos / Mis datos
  const handleSavePrimerosPasos = (
    datos: Pick<MisDatos, 'proyecto' | 'tiempo' | 'frecuenciaRealista' | 'lunesInicio'>
  ) => {
    const hasAnyInput = Boolean(
      datos.proyecto ||
        datos.tiempo ||
        datos.frecuenciaRealista !== null ||
        datos.lunesInicio !== state.misDatos.lunesInicio
    );
    commitState((prev) => {
      const changedLunes = datos.lunesInicio !== prev.misDatos.lunesInicio;
      let base = prev;
      if (changedLunes) {
        base = changeLunesInicio(prev, datos.lunesInicio).nextState;
      }
      return {
        ...base,
        misDatos: {
          ...base.misDatos,
          proyecto: datos.proyecto,
          tiempo: datos.tiempo,
          frecuenciaRealista: datos.frecuenciaRealista,
          lunesInicio: datos.lunesInicio,
        },
      };
    }, hasAnyInput);
    const todayW = getWeekForDate(datos.lunesInicio, getTodayISO());
    setSelectedWeek(todayW || 1);
    setShowPrimerosPasos(false);
  };

  const handleSaveMisDatos = (
    datos: Pick<MisDatos, 'proyecto' | 'tiempo' | 'frecuenciaRealista' | 'lunesInicio'>
  ) => {
    let movedDates = false;
    commitState((prev) => {
      let base = prev;
      if (datos.lunesInicio !== prev.misDatos.lunesInicio) {
        const res = changeLunesInicio(prev, datos.lunesInicio);
        base = res.nextState;
        movedDates = res.movedTaskDates;
      }
      return {
        ...base,
        misDatos: {
          ...base.misDatos,
          proyecto: datos.proyecto,
          tiempo: datos.tiempo,
          frecuenciaRealista: datos.frecuenciaRealista,
          lunesInicio: datos.lunesInicio,
        },
      };
    }, true);
    const todayW = getWeekForDate(datos.lunesInicio, getTodayISO());
    if (todayW) setSelectedWeek(todayW);
    setShowMisDatos(false);
    if (movedDates) {
      showToast(TEXTOS.C_LUNES_MOVIDO, 'ok');
    }
  };

  // Opciones propias
  const handleAddCustomOption = (
    lista: ListaAmpliableKey,
    raw: string
  ): { status: 'added' | 'duplicate' | 'invalid'; value: string } => {
    let outcome: { status: 'added' | 'duplicate' | 'invalid'; value: string } = {
      status: 'invalid',
      value: '',
    };
    const res = tryAddCustomOption(state, lista, raw);
    outcome = { status: res.status, value: res.value };
    if (res.nextState !== state) {
      commitState(res.nextState, res.nextState.hayCambiosSinDescargar);
    }
    return outcome;
  };

  const handleRemoveOption = (lista: ListaAmpliableKey, opcion: string, isCustom: boolean) => {
    commitState((prev) => {
      if (isCustom) {
        return {
          ...prev,
          opcionesPropias: {
            ...prev.opcionesPropias,
            [lista]: prev.opcionesPropias[lista].filter((o) => o !== opcion),
          },
        };
      }
      return {
        ...prev,
        opcionesOcultas: {
          ...prev.opcionesOcultas,
          [lista]: [...prev.opcionesOcultas[lista], opcion],
        },
      };
    }, true);
  };

  const handleRecoverAlwaysOptions = (lista: ListaAmpliableKey) => {
    commitState(
      (prev) => ({
        ...prev,
        opcionesOcultas: {
          ...prev.opcionesOcultas,
          [lista]: [],
        },
      }),
      true
    );
  };

  const handleRemovePeticion = (lista: ListaPeticionesKey, peticion: string) => {
    commitState(
      (prev) => ({
        ...prev,
        opcionesPropias: {
          ...prev.opcionesPropias,
          [lista]: prev.opcionesPropias[lista].filter((p) => p !== peticion),
        },
      }),
      true
    );
  };

  // Publicaciones
  const handleSaveHueco = (
    hueco: Hueco,
    closeAfter: boolean,
    nextCodigo?: HuecoCodigo | null
  ) => {
    commitState(
      (prev) => ({
        ...prev,
        huecos: {
          ...prev.huecos,
          [hueco.codigo]: hueco,
        },
      }),
      true
    );
    if (closeAfter) {
      setOpenHuecoCodigo(null);
    } else if (nextCodigo) {
      setOpenHuecoCodigo(nextCodigo);
      const nextSem = Number(nextCodigo.slice(1, 2)) as SemanaNum;
      setSelectedWeek(nextSem);
    }
  };

  const handleCreateTaskFromPub = (draftHueco: Hueco) => {
    // R3: guarda la publicación con lo que hay en pantalla y abre panel de nueva tarea por encima
    const nextStatePreview: AppState = {
      ...state,
      huecos: {
        ...state.huecos,
        [draftHueco.codigo]: draftHueco,
      },
    };
    commitState(nextStatePreview, true);

    const firstTask = getPrimeraTareaFaltante(draftHueco.codigo, state.tareas);
    const fechaProp = getFechaLimitePropuesta(
      firstTask,
      draftHueco.codigo,
      state.misDatos.lunesInicio
    );
    setOpenTareaModal({
      initialHuecoCodigo: draftHueco.codigo,
      initialTareaName: firstTask,
      initialFechaLimite: fechaProp,
      fromPubModal: true,
    });
  };

  const handleCreateTaskFromTable = (codigo: HuecoCodigo) => {
    const firstTask = getPrimeraTareaFaltante(codigo, state.tareas);
    const fechaProp = getFechaLimitePropuesta(firstTask, codigo, state.misDatos.lunesInicio);
    setOpenTareaModal({
      initialHuecoCodigo: codigo,
      initialTareaName: firstTask,
      initialFechaLimite: fechaProp,
      fromPubModal: false,
    });
  };

  const handleRepeatInOtherWeeks = (draftHueco: Hueco) => {
    // Guardar el borrador actual primero y repetir en semanas vacías
    const withCurrent: AppState = {
      ...state,
      huecos: {
        ...state.huecos,
        [draftHueco.codigo]: draftHueco,
      },
      hayCambiosSinDescargar: true,
    };
    const res = repetirPublicacionEnOtrasSemanas(withCurrent, draftHueco);
    commitState(res.nextState, true);
    showToast(formatCRepetirHecho(res.copiadas, res.yaTenianAlgo), 'ok');
  };

  const handleVaciarHueco = (codigo: HuecoCodigo, borrarTareas: boolean) => {
    commitState(
      (prev) => ({
        ...prev,
        huecos: {
          ...prev.huecos,
          [codigo]: createEmptyHueco(codigo),
        },
        tareas: borrarTareas ? prev.tareas.filter((t) => t.huecoCodigo !== codigo) : prev.tareas,
      }),
      true
    );
    setOpenHuecoCodigo(null);
  };

  // Tareas
  const handleSaveTarea = (tarea: Tarea, isNew: boolean) => {
    const wasFromPub = Boolean(openTareaModal?.fromPubModal);
    commitState((prev) => {
      if (isNew) {
        return {
          ...prev,
          tareas: [...prev.tareas, tarea],
        };
      }
      return {
        ...prev,
        tareas: prev.tareas.map((t) => (t.codigo === tarea.codigo ? tarea : t)),
      };
    }, true);
    setOpenTareaModal(null);
    if (isNew && wasFromPub) {
      showToast(TEXTOS.C_TAREA_CREADA, 'ok');
    }
  };

  const handleDeleteTarea = (codigo: string) => {
    commitState(
      (prev) => ({
        ...prev,
        tareas: prev.tareas.filter((t) => t.codigo !== codigo),
      }),
      true
    );
    setOpenTareaModal(null);
  };

  const handleCycleTareaEstado = (codigo: string) => {
    commitState(
      (prev) => ({
        ...prev,
        tareas: prev.tareas.map((t) => {
          if (t.codigo !== codigo) return t;
          const idx = ESTADOS_TAREA_FIJOS.indexOf(t.estado);
          const nextEstado = ESTADOS_TAREA_FIJOS[(idx + 1) % ESTADOS_TAREA_FIJOS.length];
          return { ...t, estado: nextEstado };
        }),
      }),
      true
    );
  };

  // Indicadores, Ajustes y Revisión
  const handleSaveIndicador = (index: number, next: Indicador) => {
    commitState((prev) => {
      const copy = [...prev.indicadores] as AppState['indicadores'];
      copy[index] = next;
      return { ...prev, indicadores: copy };
    }, true);
    setOpenIndicadorIdx(null);
  };

  const handleSaveAjuste = (index: number, next: Ajuste) => {
    commitState((prev) => {
      const copy = [...prev.ajustes] as AppState['ajustes'];
      copy[index] = next;
      return { ...prev, ajustes: copy };
    }, true);
    setOpenAjusteIdx(null);
  };

  // Copiar para la IA
  const performCopy = async (text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      showToast(TEXTOS.G_COPIADO, 'ok');
    } else {
      setNoCopiaText(text);
    }
  };

  const handleCopySinglePubForAI = async (draftHueco: Hueco) => {
    const text = buildPublicacionPromptText(draftHueco, activeState);
    await performCopy(text);
  };

  const handleOpenCopyWeekAI = (sem: SemanaNum) => {
    const hasPubs = Object.values(activeState.huecos).some(
      (h) => h.codigo.startsWith(`S${sem}-`) && esPublicacion(h)
    );
    if (!hasPubs) {
      showToast(TEXTOS.C_SEMANA_VACIA, 'warn');
      return;
    }
    setOpenAIModal({ mode: 'semana', semana: sem });
  };

  const handleConfirmAICopy = async (opts: {
    peticionTexto: string;
    esSoloDatos: boolean;
    incluirPublicaciones: boolean;
    incluirAjustes: boolean;
    guardarCustom?: { lista: ListaPeticionesKey; texto: string };
  }) => {
    if (!openAIModal) return;
    if (opts.guardarCustom && !readOnly) {
      const res = tryAddCustomPeticion(
        state,
        opts.guardarCustom.lista,
        opts.guardarCustom.texto
      );
      if (res.nextState !== state) {
        commitState(res.nextState, true);
      }
    }

    const text =
      openAIModal.mode === 'semana'
        ? buildSemanaPromptText(activeState, openAIModal.semana || 1, opts.peticionTexto)
        : buildAnalisisPromptText(
            activeState,
            opts.peticionTexto,
            opts.esSoloDatos,
            opts.incluirPublicaciones,
            opts.incluirAjustes
          );

    setOpenAIModal(null);
    await performCopy(text);
  };

  // Navegación desde Buscador
  const handleSelectPubResult = (res: SearchPubResult) => {
    setShowBuscador(false);
    if (res.origenTipo === 'arrancado' && res.arrancadoId) {
      const found = arrancados.find((a) => a.id === res.arrancadoId);
      if (found) {
        setViewingArrancado(found);
        setEnteredFromSearch(true);
        setActiveTab('calendario');
        setSelectedWeek(res.semana);
        setOpenHuecoCodigo(res.hueco.codigo);
      }
      return;
    }
    setViewingArrancado(null);
    setEnteredFromSearch(false);
    setActiveTab('calendario');
    setSelectedWeek(res.semana);
    setOpenHuecoCodigo(res.hueco.codigo);
  };

  const handleSelectTaskResult = (res: SearchTaskResult) => {
    setShowBuscador(false);
    if (res.origenTipo === 'arrancado' && res.arrancadoId) {
      const found = arrancados.find((a) => a.id === res.arrancadoId);
      if (found) {
        setViewingArrancado(found);
        setEnteredFromSearch(true);
        setActiveTab('tareas');
        setOpenTareaModal({ existing: res.tarea });
      }
      return;
    }
    setViewingArrancado(null);
    setEnteredFromSearch(false);
    setActiveTab('tareas');
    setOpenTareaModal({ existing: res.tarea });
  };

  const exitConsultation = (reopenSearch = false) => {
    setViewingArrancado(null);
    setEnteredFromSearch(false);
    setOpenHuecoCodigo(null);
    setOpenTareaModal(null);
    setOpenIndicadorIdx(null);
    setOpenAjusteIdx(null);
    const todayW = getWeekForDate(state.misDatos.lunesInicio, getTodayISO());
    setSelectedWeek(todayW || 1);
    if (reopenSearch) {
      setShowBuscador(true);
    }
  };

  // Calcular textos de confirmar arrancar
  const arrancarActualStart = formatShortDateEs(state.misDatos.lunesInicio);
  const arrancarActualEnd = formatShortDateEs(getCycleEndISO(state.misDatos.lunesInicio));
  const arrancarNextStartISO = addDaysISO(state.misDatos.lunesInicio, 28);
  const arrancarNextStart = formatShortDateEs(arrancarNextStartISO);
  const arrancarNextEnd = formatShortDateEs(getCycleEndISO(arrancarNextStartISO));

  // Confirmación modal activa según flowModal
  const renderFlowModal = () => {
    if (!flowModal) return null;

    if (flowModal.kind === 'cargar-unsaved') {
      return (
        <ConfirmModal
          title={TEXTOS.E_CARGAR}
          message={TEXTOS.E_CAMBIOS}
          isTop={topLayer === 'flow'}
          onClose={() => setFlowModal(null)}
          actions={[
            { label: TEXTOS.C_CANCELAR, variant: 'secondary', onClick: () => setFlowModal(null) },
            {
              label: TEXTOS.E_SEGUIR_SIN,
              variant: 'secondary',
              onClick: () => setFlowModal({ kind: 'cargar-confirm' }),
            },
            {
              label: TEXTOS.E_DESCARGAR_ANTES,
              variant: 'primary',
              onClick: () => {
                if (handleDescargar()) {
                  setFlowModal({ kind: 'cargar-confirm' });
                }
              },
            },
          ]}
        />
      );
    }

    if (flowModal.kind === 'cargar-confirm') {
      return (
        <ConfirmModal
          title={TEXTOS.E_CARGAR}
          message={TEXTOS.E_CARGAR_CONFIRMA}
          isTop={topLayer === 'flow'}
          onClose={() => setFlowModal(null)}
          actions={[
            { label: TEXTOS.C_CANCELAR, variant: 'secondary', onClick: () => setFlowModal(null) },
            {
              label: TEXTOS.E_CARGAR,
              variant: 'primary',
              onClick: () => {
                setFlowModal(null);
                loadFileInputRef.current?.click();
              },
            },
          ]}
        />
      );
    }

    if (flowModal.kind === 'cero-unsaved') {
      return (
        <ConfirmModal
          title={TEXTOS.E_CERO}
          message={TEXTOS.E_CAMBIOS}
          isTop={topLayer === 'flow'}
          onClose={() => setFlowModal(null)}
          actions={[
            { label: TEXTOS.C_CANCELAR, variant: 'secondary', onClick: () => setFlowModal(null) },
            {
              label: TEXTOS.E_SEGUIR_SIN,
              variant: 'secondary',
              onClick: () => setFlowModal({ kind: 'cero-confirm' }),
            },
            {
              label: TEXTOS.E_DESCARGAR_ANTES,
              variant: 'primary',
              onClick: () => {
                if (handleDescargar()) {
                  setFlowModal({ kind: 'cero-confirm' });
                }
              },
            },
          ]}
        />
      );
    }

    if (flowModal.kind === 'cero-confirm') {
      return (
        <ConfirmModal
          title={TEXTOS.E_CERO}
          message={TEXTOS.E_CERO_CONFIRMA}
          isTop={topLayer === 'flow'}
          onClose={() => setFlowModal(null)}
          actions={[
            { label: TEXTOS.C_CANCELAR, variant: 'secondary', onClick: () => setFlowModal(null) },
            {
              label: TEXTOS.E_CERO,
              variant: 'danger',
              onClick: () => {
                if (arrancados.length > 0) {
                  setFlowModal({ kind: 'cero-arrancados' });
                } else {
                  executeEmpezarDeCero(false);
                }
              },
            },
          ]}
        />
      );
    }

    if (flowModal.kind === 'cero-arrancados') {
      return (
        <ConfirmModal
          title={TEXTOS.E_CERO}
          message={TEXTOS.E_CERO_ARRANCADOS}
          isTop={topLayer === 'flow'}
          onClose={() => setFlowModal(null)}
          actions={[
            { label: TEXTOS.C_CANCELAR, variant: 'secondary', onClick: () => setFlowModal(null) },
            {
              label: TEXTOS.E_CERO_NO,
              variant: 'secondary',
              onClick: () => executeEmpezarDeCero(false),
            },
            {
              label: TEXTOS.E_CERO_SI,
              variant: 'danger',
              onClick: () => executeEmpezarDeCero(true),
            },
          ]}
        />
      );
    }

    if (flowModal.kind === 'arrancar') {
      return (
        <ConfirmModal
          title={TEXTOS.A_CONFIRMA_TITULO}
          message={formatAConfirma(
            arrancarActualStart,
            arrancarActualEnd,
            arrancarNextStart,
            arrancarNextEnd
          )}
          isTop={topLayer === 'flow'}
          onClose={() => setFlowModal(null)}
          actions={[
            { label: TEXTOS.C_CANCELAR, variant: 'secondary', onClick: () => setFlowModal(null) },
            {
              label: TEXTOS.A_CONFIRMA_BOTON,
              variant: 'primary',
              onClick: executeArrancar,
            },
          ]}
        />
      );
    }

    return null;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fbfaf7] text-[#121212] pb-20 md:pb-8">
      {/* Input oculto para Cargar mi calendario */}
      <input
        ref={loadFileInputRef}
        type="file"
        accept=".xlsx,.xls"
        className="hidden"
        onChange={handleCargarFileChange}
      />

      {/* Franja superior fija en modo consulta o franja informativa normal */}
      {viewingArrancado ? (
        <div className="sticky top-0 z-40 bg-[#1e1d1b] text-[#fbfaf7] px-4 py-2.5 border-b border-[#2e2c29]">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium">
              {formatHConsulta(
                formatShortDateEs(viewingArrancado.fechaInicio),
                formatShortDateEs(viewingArrancado.fechaFin)
              )}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {enteredFromSearch && (
                <button
                  type="button"
                  onClick={() => exitConsultation(true)}
                  className="min-h-[44px] px-3.5 py-1.5 rounded-lg bg-[#2e2c29] hover:bg-[#5e5a52]/40 text-[#fbfaf7] border border-[#a39c8e]/40 text-sm font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <ArrowLeft className="w-4 h-4 shrink-0" />
                  <span>{TEXTOS.H_VOLVER_BUSQUEDA}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => exitConsultation(false)}
                className="min-h-[44px] px-3.5 py-1.5 rounded-lg bg-[#fbfaf7] text-[#121212] hover:bg-[#ede6d8] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                {TEXTOS.H_VOLVER}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-[#ede6d8] text-[#121212] border-b border-[#dcd2bf] px-4 py-2 text-xs sm:text-sm text-center">
          <div className="max-w-6xl mx-auto">{TEXTOS.G_FRANJA}</div>
        </div>
      )}

      {/* Franja de error de guardado */}
      {storageError && (
        <div className="bg-red-50 border-b border-red-300 text-red-900 px-4 py-2.5 text-sm">
          <div className="max-w-6xl mx-auto flex items-center gap-2 font-medium">
            <AlertTriangle className="w-4 h-4 shrink-0 text-red-700" />
            <span>{TEXTOS.G_ERROR_GUARDAR}</span>
          </div>
        </div>
      )}

      {/* Recordatorio al abrir si quedaron cambios sin descargar */}
      {!readOnly && showOpenReminder && state.hayCambiosSinDescargar && (
        <div className="bg-[#d4b46a]/25 border-b border-[#b8913f] text-[#121212] px-4 py-2.5">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium">{TEXTOS.E_FRANJA_ABRIR}</p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleDescargar}
                className="min-h-[44px] px-3.5 py-1.5 rounded-lg bg-[#b8913f] text-[#121212] text-sm font-semibold hover:bg-[#c9a24d] transition-colors"
              >
                {TEXTOS.E_DESCARGAR}
              </button>
              <button
                type="button"
                onClick={() => setShowOpenReminder(false)}
                aria-label="Cerrar recordatorio"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#121212] hover:bg-[#d4b46a]/30 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cabecera principal */}
      <header className="bg-white border-b border-[#dcd2bf]">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-[#1e1d1b] whitespace-nowrap shrink-0 tracking-tight">
              {TEXTOS.G_NOMBRE}
            </h1>

            {/* Pestañas en escritorio */}
            <nav className="hidden md:flex items-center gap-1.5" aria-label="Secciones principales">
              {(
                [
                  { id: 'calendario', label: 'Calendario' },
                  { id: 'tareas', label: 'Tareas' },
                  { id: 'indicadores', label: 'Indicadores' },
                ] as Array<{ id: TabKey; label: string }>
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[44px] px-3.5 lg:px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#1e1d1b] text-[#fbfaf7] border border-[#b8913f]'
                        : 'text-[#5e5a52] hover:text-[#121212] hover:bg-[#ede6d8] border border-transparent'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Barra de arriba derecha (oculta en modo consulta) */}
          {!readOnly && (
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              {state.hayCambiosSinDescargar && (
                <span className="hidden xl:inline text-xs font-semibold text-[#8c671f] whitespace-nowrap">
                  {TEXTOS.E_CAMBIOS}
                </span>
              )}

              <button
                type="button"
                onClick={handleDescargar}
                className={`min-h-[44px] px-3 sm:px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${
                  state.hayCambiosSinDescargar
                    ? 'bg-[#b8913f] text-[#121212] hover:bg-[#c9a24d]'
                    : 'bg-[#1e1d1b] text-[#fbfaf7] hover:bg-[#2e2c29]'
                }`}
              >
                <Download className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">{TEXTOS.E_DESCARGAR}</span>
                <span className="sm:hidden">Descargar</span>
              </button>

              <button
                type="button"
                onClick={handleStartCargar}
                className="hidden md:inline-flex min-h-[44px] px-3.5 py-2 rounded-lg border border-[#dcd2bf] bg-[#fbfaf7] text-sm font-medium text-[#121212] hover:bg-[#ede6d8] transition-colors items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Upload className="w-4 h-4 shrink-0 text-[#5e5a52]" />
                <span>{TEXTOS.E_CARGAR}</span>
              </button>

              {/* Menú Más */}
              <div ref={masContainerRef} className="relative">
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={masOpen}
                  onClick={() => setMasOpen((o) => !o)}
                  className="min-h-[44px] px-3 py-2 rounded-lg border border-[#dcd2bf] bg-[#fbfaf7] text-sm font-medium text-[#121212] hover:bg-[#ede6d8] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <MoreVertical className="w-4 h-4 shrink-0 text-[#5e5a52]" />
                  <span>{TEXTOS.E_MAS}</span>
                </button>

                {masOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-72 rounded-xl border border-[#dcd2bf] bg-white shadow-lg py-1.5 z-40"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleStartCargar}
                      className="md:hidden w-full min-h-[44px] px-4 py-2 text-left text-sm font-medium text-[#121212] hover:bg-[#ede6d8] flex items-center gap-2.5"
                    >
                      <Upload className="w-4 h-4 text-[#5e5a52] shrink-0" />
                      <span>{TEXTOS.E_CARGAR}</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMasOpen(false);
                        setShowArrancados(true);
                      }}
                      className="w-full min-h-[44px] px-4 py-2 text-left text-sm font-medium text-[#121212] hover:bg-[#ede6d8] flex items-center gap-2.5"
                    >
                      <FolderArchive className="w-4 h-4 text-[#5e5a52] shrink-0" />
                      <span>{formatHBoton(arrancados.length)}</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMasOpen(false);
                        setShowBuscador(true);
                      }}
                      className="w-full min-h-[44px] px-4 py-2 text-left text-sm font-medium text-[#121212] hover:bg-[#ede6d8] flex items-center gap-2.5"
                    >
                      <Search className="w-4 h-4 text-[#5e5a52] shrink-0" />
                      <span>{TEXTOS.B_BOTON}</span>
                    </button>

                    <div className="my-1.5 border-t border-[#dcd2bf]" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleStartCero}
                      className="w-full min-h-[44px] px-4 py-2 text-left text-sm font-medium text-red-700 hover:bg-red-50 flex items-center gap-2.5"
                    >
                      <Trash2 className="w-4 h-4 shrink-0" />
                      <span>{TEXTOS.E_CERO}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        {!readOnly && state.hayCambiosSinDescargar && (
          <div className="xl:hidden bg-[#d4b46a]/20 border-t border-[#b8913f] px-4 py-1.5 text-xs font-semibold text-[#121212] text-center">
            {TEXTOS.E_CAMBIOS}
          </div>
        )}
      </header>

      {/* Contenido principal */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        {activeTab === 'calendario' ? (
          <CalendarioTab
            state={activeState}
            selectedWeek={selectedWeek}
            onSelectWeek={setSelectedWeek}
            avisos={avisosCalendario}
            readOnly={readOnly}
            onOpenHueco={(codigo) => setOpenHuecoCodigo(codigo)}
            onOpenMisDatos={() => setShowMisDatos(true)}
            onOpenArrancar={() => setFlowModal({ kind: 'arrancar' })}
            onUpdateHuecoInline={(hueco) =>
              commitState(
                (prev) => ({
                  ...prev,
                  huecos: { ...prev.huecos, [hueco.codigo]: hueco },
                }),
                true
              )
            }
            onCreateTaskFromTable={handleCreateTaskFromTable}
            onCopyWeekForAI={handleOpenCopyWeekAI}
          />
        ) : activeTab === 'tareas' ? (
          <TareasTab
            state={activeState}
            avisos={avisosTareas}
            readOnly={readOnly}
            onOpenTarea={(codigo) => {
              const found = activeState.tareas.find((t) => t.codigo === codigo);
              if (found) setOpenTareaModal({ existing: found });
            }}
            onOpenNewTarea={() => setOpenTareaModal({})}
            onCycleEstado={handleCycleTareaEstado}
            onUpdateTareaInline={(tarea) =>
              commitState(
                (prev) => ({
                  ...prev,
                  tareas: prev.tareas.map((t) => (t.codigo === tarea.codigo ? tarea : t)),
                }),
                true
              )
            }
          />
        ) : (
          <IndicadoresTab
            state={activeState}
            avisos={avisosIndicadores}
            readOnly={readOnly}
            onUpdateMisDatosField={(field, value) =>
              commitState(
                (prev) => ({
                  ...prev,
                  misDatos: { ...prev.misDatos, [field]: value },
                }),
                true
              )
            }
            onOpenIndicador={(idx) => setOpenIndicadorIdx(idx)}
            onUpdateIndicadorInline={(idx, next) =>
              commitState((prev) => {
                const copy = [...prev.indicadores] as AppState['indicadores'];
                copy[idx] = next;
                return { ...prev, indicadores: copy };
              }, true)
            }
            onOpenAjuste={(idx) => setOpenAjusteIdx(idx)}
            onUpdateAjusteInline={(idx, next) =>
              commitState((prev) => {
                const copy = [...prev.ajustes] as AppState['ajustes'];
                copy[idx] = next;
                return { ...prev, ajustes: copy };
              }, true)
            }
            onUpdateRevision={(field, value) =>
              commitState(
                (prev) => ({
                  ...prev,
                  revision: { ...prev.revision, [field]: value },
                }),
                true
              )
            }
            onOpenAnalisisAI={() => setOpenAIModal({ mode: 'analisis' })}
          />
        )}
      </main>

      {/* Barra fija inferior en pantallas estrechas (<768px) */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#fbfaf7] border-t border-[#dcd2bf] grid grid-cols-3"
      >
        {(
          [
            { id: 'calendario', label: 'Calendario', Icon: CalendarDays },
            { id: 'tareas', label: 'Tareas', Icon: CheckSquare },
            { id: 'indicadores', label: 'Indicadores', Icon: TrendingUp },
          ] as Array<{ id: TabKey; label: string; Icon: React.ComponentType<{ className?: string }> }>
        ).map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => setActiveTab(id)}
              className={`min-h-[54px] py-1.5 px-2 flex flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-colors ${
                active
                  ? 'text-[#121212] bg-[#ede6d8] border-t-2 border-[#b8913f]'
                  : 'text-[#5e5a52] border-t-2 border-transparent'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Mensaje breve (toast) */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[60] max-w-md w-[calc(100%-2rem)]"
        >
          <div
            className={`rounded-xl px-4 py-3 shadow-lg border flex items-center gap-2.5 text-sm font-medium ${
              toast.tone === 'err'
                ? 'bg-red-50 border-red-300 text-red-900'
                : toast.tone === 'warn'
                  ? 'bg-[#ede6d8] border-[#b8913f] text-[#121212]'
                  : 'bg-[#1e1d1b] border-[#b8913f] text-[#fbfaf7]'
            }`}
          >
            {toast.tone === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#d4b46a]" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        </div>
      )}

      {/* Paneles modales */}
      {showPrimerosPasos && !readOnly && (
        <PrimerosPasosModal
          initialDatos={state.misDatos}
          isTop={topLayer === 'primerosPasos'}
          onStart={handleSavePrimerosPasos}
          onDismiss={() => setShowPrimerosPasos(false)}
        />
      )}

      {showMisDatos && !readOnly && (
        <MisDatosModal
          state={state}
          isTop={topLayer === 'misDatos'}
          onSaveDatos={handleSaveMisDatos}
          onRemoveOption={handleRemoveOption}
          onRecoverAlwaysOptions={handleRecoverAlwaysOptions}
          onRemovePeticion={handleRemovePeticion}
          onClose={() => setShowMisDatos(false)}
        />
      )}

      {openHuecoCodigo && (
        <PublicacionModal
          key={openHuecoCodigo}
          state={activeState}
          huecoCodigo={openHuecoCodigo}
          readOnly={readOnly}
          isTop={topLayer === 'hueco'}
          onSave={handleSaveHueco}
          onCreateTaskFromPub={handleCreateTaskFromPub}
          onRepeatInOtherWeeks={handleRepeatInOtherWeeks}
          onVaciar={handleVaciarHueco}
          onCopyForAI={handleCopySinglePubForAI}
          onAddCustomOption={handleAddCustomOption}
          onClose={() => setOpenHuecoCodigo(null)}
        />
      )}

      {openTareaModal && (
        <TareaModal
          key={openTareaModal.existing?.codigo || `new-${openTareaModal.initialHuecoCodigo || ''}`}
          state={activeState}
          existingTarea={openTareaModal.existing}
          initialHuecoCodigo={openTareaModal.initialHuecoCodigo}
          initialTareaName={openTareaModal.initialTareaName}
          initialFechaLimite={openTareaModal.initialFechaLimite}
          readOnly={readOnly}
          isTop={topLayer === 'tarea'}
          onSave={handleSaveTarea}
          onDelete={handleDeleteTarea}
          onAddCustomOption={handleAddCustomOption}
          onClose={() => setOpenTareaModal(null)}
        />
      )}

      {openIndicadorIdx !== null && (
        <IndicadorModal
          key={openIndicadorIdx}
          index={openIndicadorIdx}
          indicador={activeState.indicadores[openIndicadorIdx]}
          lunesInicio={activeState.misDatos.lunesInicio}
          readOnly={readOnly}
          isTop={topLayer === 'indicador'}
          onSave={handleSaveIndicador}
          onClose={() => setOpenIndicadorIdx(null)}
        />
      )}

      {openAjusteIdx !== null && (
        <AjusteModal
          key={openAjusteIdx}
          index={openAjusteIdx}
          ajuste={activeState.ajustes[openAjusteIdx]}
          state={activeState}
          readOnly={readOnly}
          isTop={topLayer === 'ajuste'}
          onSave={handleSaveAjuste}
          onAddCustomOption={handleAddCustomOption}
          onClose={() => setOpenAjusteIdx(null)}
        />
      )}

      {showArrancados && (
        <ArrancadosModal
          currentState={state}
          arrancados={arrancados}
          isTop={topLayer === 'arrancados'}
          onViewArrancado={(item) => {
            setShowArrancados(false);
            setViewingArrancado(item);
            setEnteredFromSearch(false);
            setActiveTab('calendario');
            setSelectedWeek(1);
          }}
          onRemoveArrancado={(id) =>
            commitArrancados(arrancados.filter((a) => a.id !== id))
          }
          onUpsertArrancado={(item) =>
            commitArrancados([
              item,
              ...arrancados.filter((a) => a.fechaInicio !== item.fechaInicio),
            ])
          }
          onOpenComparar={() => setShowComparar(true)}
          onClose={() => setShowArrancados(false)}
        />
      )}

      {showComparar && (
        <CompararIndicadoresModal
          currentState={state}
          arrancados={arrancados}
          isTop={topLayer === 'comparar'}
          onClose={() => setShowComparar(false)}
        />
      )}

      {showBuscador && (
        <BuscadorModal
          currentState={state}
          arrancados={arrancados}
          filters={searchFilters}
          onChangeFilters={setSearchFilters}
          onSelectPubResult={handleSelectPubResult}
          onSelectTaskResult={handleSelectTaskResult}
          isTop={topLayer === 'buscador'}
          onClose={() => setShowBuscador(false)}
        />
      )}

      {openAIModal && (
        <PedirIAModal
          mode={openAIModal.mode}
          state={activeState}
          readOnly={readOnly}
          isTop={topLayer === 'ai'}
          onConfirmCopy={handleConfirmAICopy}
          onClose={() => setOpenAIModal(null)}
        />
      )}

      {noCopiaText !== null && (
        <NoCopiaModal
          text={noCopiaText}
          isTop={topLayer === 'noCopia'}
          onClose={() => setNoCopiaText(null)}
        />
      )}

      {renderFlowModal()}
    </div>
  );
}
