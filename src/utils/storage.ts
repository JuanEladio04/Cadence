import type { AppState, CalendarioArrancado } from '../types';
import { STORAGE_KEY_ACTUAL, STORAGE_KEY_ARRANCADOS } from './constants';
import { createEmptyAppState, isStateCompletelyEmpty } from './rules';

export function loadActualState(): { state: AppState; storageError: boolean } {
  if (typeof window === 'undefined') {
    return { state: createEmptyAppState(), storageError: false };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_ACTUAL);
    if (!raw) {
      return { state: createEmptyAppState(), storageError: false };
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const base = createEmptyAppState(parsed.misDatos?.lunesInicio);
    const merged: AppState = {
      ...base,
      ...parsed,
      misDatos: { ...base.misDatos, ...(parsed.misDatos || {}) },
      huecos: { ...base.huecos, ...(parsed.huecos || {}) },
      tareas: Array.isArray(parsed.tareas) ? parsed.tareas : [],
      indicadores:
        Array.isArray(parsed.indicadores) && parsed.indicadores.length === 4
          ? (parsed.indicadores as AppState['indicadores'])
          : base.indicadores,
      ajustes:
        Array.isArray(parsed.ajustes) && parsed.ajustes.length === 3
          ? (parsed.ajustes as AppState['ajustes'])
          : base.ajustes,
      revision: { ...base.revision, ...(parsed.revision || {}) },
      opcionesPropias: { ...base.opcionesPropias, ...(parsed.opcionesPropias || {}) },
      opcionesOcultas: { ...base.opcionesOcultas, ...(parsed.opcionesOcultas || {}) },
      hayCambiosSinDescargar: Boolean(parsed.hayCambiosSinDescargar),
      ultimaDescarga: typeof parsed.ultimaDescarga === 'string' ? parsed.ultimaDescarga : '',
    };
    if (isStateCompletelyEmpty(merged)) {
      merged.hayCambiosSinDescargar = false;
    }
    return { state: merged, storageError: false };
  } catch {
    return { state: createEmptyAppState(), storageError: true };
  }
}

export function saveActualState(state: AppState): boolean {
  if (typeof window === 'undefined') return true;
  try {
    window.localStorage.setItem(STORAGE_KEY_ACTUAL, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function loadArrancados(): { items: CalendarioArrancado[]; storageError: boolean } {
  if (typeof window === 'undefined') {
    return { items: [], storageError: false };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_ARRANCADOS);
    if (!raw) return { items: [], storageError: false };
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { items: [], storageError: false };
    const sorted = [...parsed].sort((a, b) =>
      String(b.fechaInicio || '').localeCompare(String(a.fechaInicio || ''))
    );
    return { items: sorted, storageError: false };
  } catch {
    return { items: [], storageError: true };
  }
}

export function saveArrancados(items: CalendarioArrancado[]): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const sorted = [...items].sort((a, b) => b.fechaInicio.localeCompare(a.fechaInicio));
    window.localStorage.setItem(STORAGE_KEY_ARRANCADOS, JSON.stringify(sorted));
    return true;
  } catch {
    return false;
  }
}
