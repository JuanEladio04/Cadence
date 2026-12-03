import type { DiaKey, HuecoCodigo, HuecoMeta, SemanaNum } from '../types';

const MESES_CORTOS = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

export const DIA_KEYS: DiaKey[] = [
  'lunes',
  'martes',
  'miercoles',
  'jueves',
  'viernes',
  'sabado',
  'domingo',
  'extra',
];

export const DIA_LABELS: Record<DiaKey, string> = {
  lunes: 'lunes',
  martes: 'martes',
  miercoles: 'miércoles',
  jueves: 'jueves',
  viernes: 'viernes',
  sabado: 'sábado',
  domingo: 'domingo',
  extra: 'Extra',
};

export function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function formatLocalISO(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function isValidISODate(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d, 12, 0, 0, 0);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export function getTodayISO(): string {
  return formatLocalISO(new Date());
}

export function addDaysISO(iso: string, days: number): string {
  const dt = parseLocalDate(iso);
  dt.setDate(dt.getDate() + days);
  return formatLocalISO(dt);
}

export function diffDaysISO(aISO: string, bISO: string): number {
  const a = parseLocalDate(aISO).getTime();
  const b = parseLocalDate(bISO).getTime();
  return Math.round((a - b) / (1000 * 60 * 60 * 24));
}

export function isMondayISO(iso: string): boolean {
  if (!isValidISODate(iso)) return false;
  return parseLocalDate(iso).getDay() === 1;
}

export function getNextMondayISO(baseDate: Date = new Date()): string {
  const dt = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), 12, 0, 0, 0);
  const day = dt.getDay(); // 0 Sun .. 6 Sat
  // Próximo lunes: si es lunes (1), devuelve ese lunes o el siguiente?
  // En planificación semanal, si hoy es lunes se usa hoy (0 días) o si es mar-dom, el próximo lunes (1..6 días).
  const offset = day === 1 ? 0 : day === 0 ? 1 : 8 - day;
  dt.setDate(dt.getDate() + offset);
  return formatLocalISO(dt);
}

export function formatShortDateEs(iso: string): string {
  if (!iso || !isValidISODate(iso)) return '';
  const dt = parseLocalDate(iso);
  return `${dt.getDate()} ${MESES_CORTOS[dt.getMonth()]}`;
}

export function formatYearFromISO(iso: string): string {
  if (!iso || !isValidISODate(iso)) return '';
  return iso.slice(0, 4);
}

export function formatCompactRangeEs(startISO: string, endISO: string): string {
  if (!isValidISODate(startISO) || !isValidISODate(endISO)) return '';
  const d1 = parseLocalDate(startISO);
  const d2 = parseLocalDate(endISO);
  if (d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth()) {
    return `${d1.getDate()}-${d2.getDate()} ${MESES_CORTOS[d1.getMonth()]}`;
  }
  return `${d1.getDate()} ${MESES_CORTOS[d1.getMonth()]}-${d2.getDate()} ${MESES_CORTOS[d2.getMonth()]}`;
}

export function getCycleEndISO(lunesInicio: string): string {
  return addDaysISO(lunesInicio, 27); // S4 domingo
}

export function getWeekBounds(lunesInicio: string, semana: SemanaNum): { startISO: string; endISO: string } {
  const startISO = addDaysISO(lunesInicio, (semana - 1) * 7);
  const endISO = addDaysISO(startISO, 6);
  return { startISO, endISO };
}

export function getWeekForDate(lunesInicio: string, targetISO: string): SemanaNum | null {
  if (!isValidISODate(lunesInicio) || !isValidISODate(targetISO)) return null;
  const diff = diffDaysISO(targetISO, lunesInicio);
  if (diff < 0 || diff > 27) return null;
  return (Math.floor(diff / 7) + 1) as SemanaNum;
}

export function getAllHuecoCodigos(): HuecoCodigo[] {
  const list: HuecoCodigo[] = [];
  for (const s of [1, 2, 3, 4] as SemanaNum[]) {
    for (const d of DIA_KEYS) {
      list.push(`S${s}-${d}`);
    }
  }
  return list;
}

export function parseHuecoCodigo(codigo: HuecoCodigo): { semana: SemanaNum; diaKey: DiaKey; diaIndex: number } {
  const [sPart, dPart] = codigo.split('-') as [`S${SemanaNum}`, DiaKey];
  const semana = Number(sPart.slice(1)) as SemanaNum;
  const diaIndex = DIA_KEYS.indexOf(dPart);
  return { semana, diaKey: dPart, diaIndex };
}

export function getHuecoMeta(codigo: HuecoCodigo, lunesInicio: string): HuecoMeta {
  const { semana, diaKey, diaIndex } = parseHuecoCodigo(codigo);
  const diaLabel = DIA_LABELS[diaKey];
  if (diaKey === 'extra') {
    return {
      codigo,
      semana,
      diaKey,
      diaLabel,
      diaIndex,
      fechaISO: '',
      fechaCorta: '',
    };
  }
  const offset = (semana - 1) * 7 + diaIndex;
  const fechaISO = addDaysISO(lunesInicio, offset);
  return {
    codigo,
    semana,
    diaKey,
    diaLabel,
    diaIndex,
    fechaISO,
    fechaCorta: formatShortDateEs(fechaISO),
  };
}

export function getNextHuecoCodigo(codigo: HuecoCodigo): HuecoCodigo | null {
  const all = getAllHuecoCodigos();
  const idx = all.indexOf(codigo);
  if (idx === -1 || idx + 1 >= all.length) return null;
  return all[idx + 1];
}
