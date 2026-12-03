export type DiaKey =
  | 'lunes'
  | 'martes'
  | 'miercoles'
  | 'jueves'
  | 'viernes'
  | 'sabado'
  | 'domingo'
  | 'extra';

export type SemanaNum = 1 | 2 | 3 | 4;

export type HuecoCodigo = `S${SemanaNum}-${DiaKey}`;

export type TipoPublicacion = 'Valor' | 'Conexión' | 'Venta';

export type ObjetivoPublicacion =
  | 'Que me conozcan'
  | 'Que interactúen'
  | 'Que me escriban'
  | 'Que compren o contraten';

export type EstadoTarea = 'Pendiente' | 'En marcha' | 'Hecho';

export type EstadoPublicacion = 'Sin tareas' | 'En marcha' | 'Lista' | '';

export type TipoIndicador = 'Alcance' | 'Interacción' | 'Conversión' | 'Respuesta';

export type OrigenIndicador = 'Estadística de la red' | 'Apuntado a mano';

export type FrecuenciaIndicador =
  | 'Cada semana'
  | 'Cada 2 semanas'
  | 'Al final de las 4 semanas';

export type ResultadoAjuste = 'Sin revisar' | 'Funciona' | 'No funciona' | 'No está claro';

export type DecisionAjuste = 'Mantener' | 'Mejorar' | 'Cambiar' | 'Sin decidir';

export type ListaAmpliableKey = 'canal' | 'enfoque' | 'formato' | 'tarea';

export type ListaOcultableKey = ListaAmpliableKey;

export type ListaPeticionesKey = 'peticionSemana' | 'peticionAnalisis';

export interface MisDatos {
  proyecto: string;
  tiempo: string;
  frecuenciaRealista: number | null;
  lunesInicio: string; // YYYY-MM-DD
  objetivo: string;
  lunes5Minutos: string;
  revisionDia: string;
}

export interface Hueco {
  codigo: HuecoCodigo;
  canal: string;
  tipo: TipoPublicacion | '';
  objetivo: ObjetivoPublicacion | '';
  enfoque: string;
  formato: string;
  horaPrevista: string;
  tema: string;
  dondeEsta: string;
  fechaImportante: string;
}

export interface Tarea {
  codigo: string;
  tarea: string;
  detalle: string;
  huecoCodigo: HuecoCodigo | '';
  fechaLimite: string; // YYYY-MM-DD or ''
  estado: EstadoTarea;
  responsable: string;
}

export interface Indicador {
  indicador: string;
  tipo: TipoIndicador | '';
  deDondeSale: OrigenIndicador | '';
  dondeLoMiro: string;
  cadaCuanto: FrecuenciaIndicador | '';
  puntoDePartida: string;
  meta: string;
  semana1: string;
  semana2: string;
  semana3: string;
  semana4: string;
}

export interface Ajuste {
  queCambio: string;
  canal: string;
  enQuePublicaciones: string;
  porQue: string;
  comoSabre: string;
  cuandoReviso: string;
  resultado: ResultadoAjuste | '';
  decision: DecisionAjuste | '';
}

export interface Revision {
  llegadoObjetivo: string;
  queMantengo: string;
  queCambio: string;
}

export interface OpcionesPropias {
  canal: string[];
  enfoque: string[];
  formato: string[];
  tarea: string[];
  peticionSemana: string[];
  peticionAnalisis: string[];
}

export interface OpcionesOcultas {
  canal: string[];
  enfoque: string[];
  formato: string[];
  tarea: string[];
}

export interface AppState {
  misDatos: MisDatos;
  huecos: Record<HuecoCodigo, Hueco>;
  tareas: Tarea[];
  indicadores: [Indicador, Indicador, Indicador, Indicador];
  ajustes: [Ajuste, Ajuste, Ajuste];
  revision: Revision;
  opcionesPropias: OpcionesPropias;
  opcionesOcultas: OpcionesOcultas;
  hayCambiosSinDescargar: boolean;
  ultimaDescarga: string;
}

export type OrigenCalendarioArrancado = 'Arrancado en esta app' | 'Importado de un archivo';

export interface CalendarioArrancado {
  id: string;
  fechaInicio: string; // YYYY-MM-DD
  fechaFin: string; // YYYY-MM-DD
  guardadoEn: string; // ISO
  origen: OrigenCalendarioArrancado;
  datos: AppState;
}

export interface HuecoMeta {
  codigo: HuecoCodigo;
  semana: SemanaNum;
  diaKey: DiaKey;
  diaLabel: string;
  diaIndex: number; // 0..7
  fechaISO: string; // '' for extra
  fechaCorta: string; // '' for extra
}

export interface AvisoItem {
  id: string;
  regla: 'R1' | 'R2' | 'R5' | 'R6' | 'R8' | 'R9';
  mensaje: string;
  huecoCodigo?: HuecoCodigo;
  tareaCodigo?: string;
  semana?: SemanaNum;
}

export interface PeticionFija {
  id: string;
  titulo: string;
  texto: string;
}

export type TabKey = 'calendario' | 'tareas' | 'indicadores';
export type FiltroTareas = 'esta-semana' | 'atrasadas' | 'todas';
