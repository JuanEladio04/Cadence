import type { AppState, Hueco, SemanaNum } from '../types';
import { IA_LINEA_FIJA } from './constants';
import {
  formatShortDateEs,
  getAllHuecoCodigos,
  getCycleEndISO,
  getHuecoMeta,
  getWeekBounds,
  parseHuecoCodigo,
} from './dates';
import { esPublicacion } from './rules';

export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function buildPublicacionPromptText(hueco: Hueco, state: AppState): string {
  const { lunesInicio, proyecto } = state.misDatos;
  const meta = getHuecoMeta(hueco.codigo, lunesInicio);
  const lines: string[] = ['Mi publicación'];

  if (proyecto.trim()) {
    lines.push(`Mi proyecto: ${proyecto.trim()}`);
  }
  if (meta.diaKey === 'extra') {
    lines.push(`Fecha: Extra, semana ${meta.semana}`);
  } else {
    const fechaText = `${meta.diaLabel} ${meta.fechaCorta}`;
    lines.push(
      hueco.horaPrevista.trim()
        ? `Fecha: ${fechaText}, ${hueco.horaPrevista.trim()}`
        : `Fecha: ${fechaText}`
    );
  }
  if (hueco.canal) lines.push(`Canal: ${hueco.canal}`);
  if (hueco.tipo) lines.push(`Tipo: ${hueco.tipo}`);
  if (hueco.objetivo) lines.push(`Objetivo: ${hueco.objetivo}`);
  if (hueco.enfoque) lines.push(`Enfoque: ${hueco.enfoque}`);
  if (hueco.formato) lines.push(`Formato: ${hueco.formato}`);
  if (hueco.tema.trim()) lines.push(`Tema: ${hueco.tema.trim()}`);
  if (hueco.fechaImportante.trim()) lines.push(`Fecha que importa: ${hueco.fechaImportante.trim()}`);

  return lines.join('\n');
}

function formatHuecoInlineParts(h: Hueco, lunesInicio: string, includeWeek: boolean): string {
  const meta = getHuecoMeta(h.codigo, lunesInicio);
  const parts: string[] = [];
  if (includeWeek) {
    parts.push(`Semana ${meta.semana}`);
  }
  if (meta.diaKey === 'extra') {
    parts.push('Extra');
  } else {
    parts.push(`${meta.diaLabel} ${meta.fechaCorta}`);
  }
  if (h.horaPrevista.trim()) parts.push(h.horaPrevista.trim());
  if (h.canal) parts.push(h.canal);
  if (h.tipo) parts.push(h.tipo);
  if (h.objetivo) parts.push(h.objetivo);
  if (h.enfoque) parts.push(h.enfoque);
  if (h.formato) parts.push(h.formato);
  if (h.tema.trim()) parts.push(`Tema: ${h.tema.trim()}`);
  if (h.fechaImportante.trim()) parts.push(`Fecha que importa: ${h.fechaImportante.trim()}`);
  return `- ${parts.join(' · ')}`;
}

export function buildSemanaPromptText(
  state: AppState,
  semana: SemanaNum,
  peticionTexto: string
): string {
  const { lunesInicio, proyecto } = state.misDatos;
  const { startISO, endISO } = getWeekBounds(lunesInicio, semana);
  const lines: string[] = [
    `Mi semana de publicaciones (del lunes ${formatShortDateEs(startISO)} al domingo ${formatShortDateEs(endISO)})`,
  ];

  if (proyecto.trim()) {
    lines.push(`Mi proyecto: ${proyecto.trim()}`);
  }

  for (const codigo of getAllHuecoCodigos()) {
    const parsed = parseHuecoCodigo(codigo);
    if (parsed.semana !== semana) continue;
    const h = state.huecos[codigo];
    if (!h || !esPublicacion(h)) continue;
    lines.push(formatHuecoInlineParts(h, lunesInicio, false));
  }

  const datosBlock = lines.join('\n');
  const peticion = peticionTexto.trim();
  if (!peticion) return datosBlock;
  return `${peticion}\n\n${datosBlock}`;
}

export function buildAnalisisPromptText(
  state: AppState,
  peticionTexto: string,
  esSoloDatos: boolean,
  incluirPublicaciones: boolean,
  incluirAjustes: boolean
): string {
  const { lunesInicio, proyecto, objetivo } = state.misDatos;
  const finISO = getCycleEndISO(lunesInicio);
  const lines: string[] = [];

  if (proyecto.trim()) {
    lines.push(`Mi proyecto: ${proyecto.trim()}`);
  }
  if (objetivo.trim()) {
    lines.push(`Mi objetivo: ${objetivo.trim()}`);
  }
  lines.push(`Mis 4 semanas: del ${formatShortDateEs(lunesInicio)} al ${formatShortDateEs(finISO)}`);

  const indicadoresConNombre = state.indicadores.filter((i) => i.indicador.trim() !== '');
  if (indicadoresConNombre.length > 0) {
    lines.push('Mis indicadores:');
    for (const ind of indicadoresConNombre) {
      const parts: string[] = [ind.indicador.trim()];
      if (ind.tipo) parts.push(ind.tipo);
      if (ind.deDondeSale) parts.push(ind.deDondeSale);
      if (ind.cadaCuanto) parts.push(ind.cadaCuanto);
      if (ind.puntoDePartida.trim()) parts.push(`punto de partida: ${ind.puntoDePartida.trim()}`);
      if (ind.meta.trim()) parts.push(`meta: ${ind.meta.trim()}`);
      parts.push(`semana 1: ${ind.semana1.trim() || 'sin dato'}`);
      parts.push(`semana 2: ${ind.semana2.trim() || 'sin dato'}`);
      parts.push(`semana 3: ${ind.semana3.trim() || 'sin dato'}`);
      parts.push(`semana 4: ${ind.semana4.trim() || 'sin dato'}`);
      lines.push(`- ${parts.join(' · ')}`);
    }
  }

  if (incluirPublicaciones) {
    const pubs = getAllHuecoCodigos()
      .map((c) => state.huecos[c])
      .filter((h) => h && esPublicacion(h));
    if (pubs.length > 0) {
      lines.push('Mis publicaciones de estas 4 semanas:');
      for (const h of pubs) {
        lines.push(formatHuecoInlineParts(h, lunesInicio, true));
      }
    }
  }

  if (incluirAjustes) {
    const ajustesConContenido = state.ajustes.filter((a) => a.queCambio.trim() !== '');
    if (ajustesConContenido.length > 0) {
      lines.push('Mis ajustes:');
      for (const aj of ajustesConContenido) {
        const parts: string[] = [aj.queCambio.trim()];
        if (aj.canal) parts.push(`canal: ${aj.canal}`);
        if (aj.enQuePublicaciones.trim()) parts.push(`en: ${aj.enQuePublicaciones.trim()}`);
        if (aj.porQue.trim()) parts.push(`por qué: ${aj.porQue.trim()}`);
        if (aj.comoSabre.trim()) parts.push(`cómo sabré si funciona: ${aj.comoSabre.trim()}`);
        if (aj.cuandoReviso.trim()) parts.push(`lo reviso: ${aj.cuandoReviso.trim()}`);
        if (aj.resultado) parts.push(`resultado: ${aj.resultado}`);
        if (aj.decision) parts.push(`decisión: ${aj.decision}`);
        lines.push(`- ${parts.join(' · ')}`);
      }
    }
  }

  const datosBlock = lines.join('\n');
  if (esSoloDatos) {
    return datosBlock;
  }

  const peticion = peticionTexto.trim();
  const fullPeticion = peticion ? `${peticion}\n${IA_LINEA_FIJA}` : IA_LINEA_FIJA;
  return `${fullPeticion}\n\n${datosBlock}`;
}
