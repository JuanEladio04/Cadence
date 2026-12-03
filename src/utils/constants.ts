import type {
  DecisionAjuste,
  EstadoTarea,
  FrecuenciaIndicador,
  ObjetivoPublicacion,
  OrigenIndicador,
  PeticionFija,
  ResultadoAjuste,
  TipoIndicador,
  TipoPublicacion,
} from '../types';

export const STORAGE_KEY_ACTUAL = 'almanaque_calendario_actual_v1';
export const STORAGE_KEY_ARRANCADOS = 'almanaque_calendarios_arrancados_v1';

export const CANALES_SIEMPRE = ['Facebook', 'Instagram', 'LinkedIn', 'WhatsApp', 'Web', 'Email'] as const;
export const TIPOS_FIJOS: TipoPublicacion[] = ['Valor', 'Conexión', 'Venta'];
export const OBJETIVOS_FIJOS: ObjetivoPublicacion[] = [
  'Que me conozcan',
  'Que interactúen',
  'Que me escriban',
  'Que compren o contraten',
];
export const ENFOQUES_SIEMPRE = ['Didáctico', 'Práctico', 'Curiosidades', 'Emocional', 'Entre bastidores'] as const;
export const FORMATOS_SIEMPRE = ['Foto y texto', 'Cartel', 'Vídeo corto', 'Solo texto'] as const;
export const TAREAS_SIEMPRE = [
  'Escribir el texto',
  'Preparar la imagen',
  'Revisar con la lista de calidad',
  'Programar o publicar',
] as const;

export const ESTADOS_TAREA_FIJOS: EstadoTarea[] = ['Pendiente', 'En marcha', 'Hecho'];

export const TIPOS_INDICADOR_FIJOS: TipoIndicador[] = ['Alcance', 'Interacción', 'Conversión', 'Respuesta'];
export const ORIGENES_INDICADOR_FIJOS: OrigenIndicador[] = ['Estadística de la red', 'Apuntado a mano'];
export const FRECUENCIAS_INDICADOR_FIJOS: FrecuenciaIndicador[] = [
  'Cada semana',
  'Cada 2 semanas',
  'Al final de las 4 semanas',
];
export const RESULTADOS_AJUSTE_FIJOS: ResultadoAjuste[] = ['Sin revisar', 'Funciona', 'No funciona', 'No está claro'];
export const DECISIONES_AJUSTE_FIJOS: DecisionAjuste[] = ['Mantener', 'Mejorar', 'Cambiar', 'Sin decidir'];

export const OBJETIVO_A_TIPO_INDICADOR: Record<ObjetivoPublicacion, TipoIndicador> = {
  'Que me conozcan': 'Alcance',
  'Que interactúen': 'Interacción',
  'Que me escriban': 'Respuesta',
  'Que compren o contraten': 'Conversión',
};

export const OBJETIVO_EN_AVISO_R9: Record<ObjetivoPublicacion, string> = {
  'Que me conozcan': 'te conozcan',
  'Que interactúen': 'interactúen',
  'Que me escriban': 'te escriban',
  'Que compren o contraten': 'compren o contraten',
};

export const MAX_OPCION_LEN = 25;
export const MAX_PETICION_LEN = 500;

export const EXCEL_RECOGNITION_FIELD = 'Archivo de';
export const EXCEL_RECOGNITION_VALUE = 'Mi almanaque de publicaciones';

export const TEXTOS = {
  // General
  G_NOMBRE: 'Mi almanaque de publicaciones',
  G_FRANJA:
    'Lo que escribes se guarda solo en este navegador. Al acabar, pulsa Descargar mi calendario y guarda el archivo en tu carpeta.',
  G_ERROR_GUARDAR:
    'No se ha podido guardar en este navegador. Descarga tu calendario ahora para no perder nada.',
  G_COPIADO: 'Copiado. Pégalo en tu chat de IA y pídele lo que necesites.',
  G_NO_COPIA: 'No he podido copiarlo solo. Selecciona el texto y cópialo.',
  G_TABLA: 'Ver como tabla',
  G_TARJETAS: 'Volver a tarjetas',

  // Primeros pasos y Mis datos
  PP_TITULO: 'Primeros pasos',
  PP_BOTON: 'Empezar',
  MD_TITULO: 'Mis datos',
  MD_PROYECTO: 'Mi proyecto',
  MD_TIEMPO: 'Mi tiempo de verdad (días y rato)',
  MD_FRECUENCIA: 'Mi frecuencia realista: publicaciones por semana',
  MD_LUNES: 'Empiezo el lunes',
  MD_LUNES_AYUDA: 'Para planificar las 4 semanas siguientes, usa el botón Arrancar calendario.',

  // Calendario
  C_AYUDA:
    'Rellena solo los días en que publicas. Canal, Tipo, Objetivo, Enfoque y Formato: elige con los botones. Objetivo: qué quieres que haga quien lo vea. Hora prevista: escríbela (por ejemplo, 21:00); es una suposición.',
  C_6030_TITULO: 'Mi 60/30/10',
  C_6030_GUIA: 'Guía: 60 % valor · 30 % conexión · 10 % venta. No tiene que salir exacto.',
  C_VACIA: '+ Añadir publicación',
  C_HOY: 'Hoy',
  C_ESTADO_SIN_TAREAS: 'Sin tareas',
  C_ESTADO_EN_MARCHA: 'En marcha',
  C_ESTADO_LISTA: 'Lista',
  C_AVISO_R1_MARCA: 'Falta canal o tipo',
  C_AVISOS: 'Avisos',
  C_LUNES_MOVIDO: 'He movido también las fechas límite de tus tareas.',
  C_SEMANA_VACIA: 'Esta semana no tiene publicaciones.',

  C_TIPO_AYUDA: {
    Valor: 'Le enseñas algo o le resuelves un problema.',
    Conexión: 'Te conoce: quién eres, cómo trabajas, tu día a día.',
    Venta: 'Le propones comprar, reservar o contratar.',
  } as Record<TipoPublicacion, string>,

  C_OBJ_AYUDA: {
    'Que me conozcan': 'Que lo vea más gente.',
    'Que interactúen': 'Que comenten, compartan o guarden.',
    'Que me escriban': 'Que pregunten o pidan información.',
    'Que compren o contraten': 'Que den el paso.',
  } as Record<ObjetivoPublicacion, string>,

  // Panel de una publicación
  C_GUARDAR: 'Guardar',
  C_GUARDAR_SIGUIENTE: 'Guardar e ir al día siguiente',
  C_CANCELAR: 'Cancelar',
  C_CREAR_TAREA: 'Crear tarea',
  C_TAREA_CREADA: 'Tarea creada.',
  C_REPETIR: 'Repetir en las otras semanas',
  C_VACIAR: 'Vaciar este día',
  C_VACIAR_CONFIRMA: '¿Vacías este día? Se borra lo que tiene escrito.',
  C_VACIAR_BORRARLAS: 'Borrarlas también', // Wait: literal is "Borrarlas también"
  C_VACIAR_DEJARLAS: 'Dejarlas',

  // Tareas
  TA_TITULO: 'Mis tareas · lo que falta para cada publicación',
  TA_AYUDA:
    'Crea las tareas desde el calendario con el botón Crear tarea, o añádelas aquí. Revisar con la lista de calidad va siempre antes de Programar o publicar. Ni nombres ni teléfonos de clientes.',
  TA_ESTADOS_TITULO: 'Mis estados',
  TA_FILTRO_SEMANA: 'Esta semana',
  TA_FILTRO_ATRASADAS: 'Atrasadas',
  TA_FILTRO_TODAS: 'Todas',
  TA_OCULTAR: 'Ocultar hechas',
  TA_ANADIR: 'Añadir tarea',
  TA_SIN_TAREAS:
    'Todavía no tienes tareas. Créalas desde el Calendario con el botón Crear tarea de cada publicación.',
  TA_FILTRO_VACIO: 'No hay tareas en este filtro.',
  TA_RESPONSABLE_AYUDA: 'Yo, si trabajas sola o solo',
  TA_BORRAR: 'Borrar tarea',
  TA_BORRAR_CONFIRMA: '¿Borras esta tarea?',
  TA_ATRASADA: 'Atrasada',
  TA_AVISO_R5: 'Esta publicación salió sin pasar la lista de calidad.',
  TA_AVISO_R6: 'Esta tarea acaba después de la publicación.',
  TA_AVISO_R8: 'Su publicación ya no está en el calendario.',
  TA_CALIDAD_BOTON: 'Ver la lista de calidad',
  TA_CALIDAD_FINAL: 'Cuando la hayas pasado entera, marca esta tarea como Hecho.',
  TA_CALIDAD: `LISTA DE CALIDAD · Antes de publicar
1. Ortografía y claridad. He pasado el corrector y lo he leído en voz alta: se entiende a la primera, una idea por frase.
2. Suena a mí. Sigue mi guía de estilo: mi tono, mi trato y mis criterios, sin palabras de mi lista «no» ni expresiones de robot.
3. Datos correctos y al día. Fechas, precios, horarios y direcciones comprobados. Nada inventado: ni datos, ni premios, ni opiniones de clientes.
4. Coherente con el resto. Si es parte de una campaña, el mismo mensaje, los mismos datos, la misma acción (pedida a la manera de cada canal) y la misma identidad visual que las demás piezas.
5. Cumple su objetivo. Se sabe para qué es y qué tiene que hacer quien lo lee: una sola llamada a la acción, clara.
6. Hecha para su canal. Extensión y forma de su canal, respira en el móvil y lleva mi sello. Si es una imagen: se lee, la vista va a lo importante, los datos clave están también en el texto y tiene texto alternativo.
7. Respetuosa y honesta. Lenguaje inclusivo y sin estereotipos; sin datos de otras personas; imágenes con derechos claros; lo generado con IA, revisado, y nada generado que se haga pasar por real.`,

  // Indicadores
  I_OBJETIVO: 'Mi objetivo con número y plazo',
  I_LUNES: 'Cada lunes, 5 minutos: mi día y mi hora',
  I_REVISION_DIA: 'Revisión de las 4 semanas: qué día',
  I_AYUDA:
    'Apunta 3 o 4 indicadores ligados a tu objetivo. Tipo, De dónde sale y Cada cuánto: elige con los botones. Punto de partida: si no lo sabes, escribe no lo sé. La meta la pones tú. Cada lunes, apunta lo de la semana en su columna. Solo cifras: ni nombres ni mensajes de nadie.',
  I_MODO_INDICADORES: 'Mis indicadores',
  I_MODO_SEMANA: 'Apuntar la semana',
  I_SEMANA_ANTERIOR_VACIA: 'Semana anterior: sin dato',
  I_AJUSTES_TITULO: 'Mis ajustes (pruebas)',
  I_AJUSTES_AYUDA:
    'Uno o dos ajustes. Cada uno, una prueba: un solo cambio, en un solo canal, con el día en que lo revisas. Cámbialo también en la pestaña Calendario.',
  I_REVISION_TITULO: 'Mi revisión de las 4 semanas',
  I_REVISION_1: '¿He llegado a mi objetivo? ¿Cuánto me falta?',
  I_REVISION_2: 'Qué mantengo',
  I_REVISION_3: 'Qué cambio para las 4 semanas siguientes',

  // Descargar, cargar y empezar de cero
  E_DESCARGAR: 'Descargar mi calendario',
  E_CAMBIOS: 'Tienes cambios sin descargar',
  E_DESCARGADO: 'Descargado. Guarda el archivo en tu carpeta.',
  E_FRANJA_ABRIR: 'La última vez hiciste cambios que no descargaste. Descárgalos ahora.',
  E_CARGAR: 'Cargar mi calendario',
  E_CARGAR_CONFIRMA: 'Esto sustituye lo que tienes ahora en la app. ¿Seguimos?',
  E_NO_ES_DE_LA_APP: 'Este archivo no es de Mi almanaque de publicaciones.',
  E_DESCARGAR_ANTES: 'Descargar antes',
  E_SEGUIR_SIN: 'Seguir sin descargar',
  E_CERO: 'Empezar de cero',
  E_CERO_CONFIRMA:
    '¿Empiezas de cero? Se borra todo lo que hay en la app: calendario, tareas, indicadores, Mis datos y tus opciones.',
  E_CERO_ARRANCADOS: '¿Borro también tus calendarios arrancados?',
  E_CERO_SI: 'Sí, borrar todo',
  E_CERO_NO: 'No, conservarlos',
  E_MAS: 'Más',

  // Arrancar calendario
  A_BOTON: 'Arrancar calendario',
  A_BOTON_AYUDA: 'Descarga este calendario y empieza el siguiente.',
  A_FRANJA: 'Tus 4 semanas han terminado. Es hora de arrancar el calendario.',
  A_CONFIRMA_TITULO: 'Arrancar calendario',
  A_CONFIRMA_BOTON: 'Descargar y arrancar',
  A_FALLA: 'No se ha podido descargar. No he tocado tus datos.',

  // Opciones propias
  O_ESCRIBE: {
    canal: 'Escribe tu canal',
    enfoque: 'Escribe tu enfoque',
    formato: 'Escribe tu formato',
    tarea: 'Escribe tu tarea',
  },
  O_ANADIR: 'Añadir',
  O_REPETIDA: 'Esa opción ya está en la lista.',
  O_TITULO: 'Mis opciones',
  O_RECUPERAR: 'Recuperar las de siempre',
  O_PETICIONES_VACIA: 'Todavía no has añadido peticiones. Se añaden con Otra, al pedir algo a la IA.',

  // Calendarios arrancados
  H_AÑADIR: 'Añadir calendarios arrancados',
  H_COMPARAR: 'Comparar mis indicadores',
  H_VACIO:
    'Todavía no tienes calendarios arrancados. Se guardan solos cada vez que pulsas Arrancar calendario.',
  H_ORIGEN_APP: 'Arrancado en esta app',
  H_ORIGEN_ARCHIVO: 'Importado de un archivo',
  H_VER: 'Ver',
  H_DESCARGAR: 'Descargar',
  H_QUITAR: 'Quitar',
  H_SUSTITUIR_SI: 'Sustituir',
  H_SUSTITUIR_NO: 'Mantener el que hay',
  H_ES_EL_ACTUAL:
    'Ese archivo es el de tu calendario actual. Si quieres sustituirlo, usa Cargar mi calendario.',
  H_VOLVER: 'Volver a mi calendario actual',
  H_VOLVER_BUSQUEDA: 'Volver a la búsqueda',
  H_CERRAR: 'Cerrar',
  H_COMPARAR_TITULO: 'Mis indicadores, calendario a calendario',
  H_COMPARAR_ACTUAL: 'Calendario actual',
  H_COMPARAR_NOTA:
    'Los indicadores se unen por su nombre. Si le cambias el nombre a uno, saldrá en filas distintas.',

  // Buscador
  B_BOTON: 'Buscar',
  B_CAMPO: 'Busca un tema, un sitio, una fecha...',
  B_QUITAR_FILTROS: 'Quitar filtros',
  B_ARRANCADOS: 'Buscar también en mis calendarios arrancados',
  B_VACIO: 'Escribe algo o elige un filtro.',
  B_SIN_RESULTADOS: 'No he encontrado nada.',
  B_GRUPOS_PUBLICACIONES: 'Publicaciones',
  B_GRUPOS_TAREAS: 'Tareas',
  B_ORIGEN_ACTUAL: 'Calendario actual',

  // Pedir a la IA
  IA_PUBLICACION: 'Copiar para la IA',
  IA_SEMANA: 'Copiar esta semana para la IA',
  IA_ANALISIS: 'Analizar mis datos con la IA',
  IA_PANEL_TITULO: '¿Qué quieres pedirle a la IA?',
  IA_COPIAR: 'Copiar',
  IA_CANCELAR: 'Cancelar',
  IA_OTRA: 'Otra',
  IA_GUARDARLA: 'Guardarla para otras veces',
  IA_INCLUIR_PUBLICACIONES: 'Incluir mis publicaciones',
  IA_INCLUIR_AJUSTES: 'Incluir mis ajustes',
} as const;

export const C_VACIAR_BORRARLAS_TEXTO = 'Borrarlas también';

export const IA_LINEA_FIJA =
  'Usa solo estos datos. No inventes cifras ni medias. No me compares con valores normales ni con medias del sector: compárame solo conmigo. Son pocos datos: háblame de pistas, no de certezas. Si un dato no está, dímelo en vez de suponerlo.';

export const PETICIONES_SEMANA_FIJAS: PeticionFija[] = [
  {
    id: 'sem-solo-datos',
    titulo: 'Solo los datos',
    texto: '',
  },
  {
    id: 'sem-temas',
    titulo: 'Temas para los huecos vacíos',
    texto:
      'Propón dos temas para cada publicación que todavía no tiene tema, que encajen con su canal, tipo, objetivo, enfoque y formato.',
  },
  {
    id: 'sem-revisar',
    titulo: 'Revisar mi semana',
    texto:
      'Revisa si mi semana cumple el reparto 60/30/10 (60 % valor, 30 % conexión, 10 % venta) y si los objetivos y los enfoques están variados. Dime qué cambiarías y por qué, sin reescribir nada.',
  },
  {
    id: 'sem-borradores',
    titulo: 'Borradores de texto',
    texto:
      'Escribe un borrador del texto de cada publicación, adaptado a su canal y con una sola llamada a la acción. No inventes datos: si falta alguno, déjalo entre corchetes.',
  },
];

export const PETICIONES_ANALISIS_FIJAS: PeticionFija[] = [
  {
    id: 'ana-solo-datos',
    titulo: 'Solo los datos',
    texto: '',
  },
  {
    id: 'ana-camino',
    titulo: '¿Voy camino de mi objetivo?',
    texto:
      'Compara cada indicador con su punto de partida y su meta, y dime si voy camino de mi objetivo. Si haces una cuenta, enséñamela.',
  },
  {
    id: 'ana-funciona',
    titulo: '¿Qué parece funcionar?',
    texto:
      'Relaciona mis resultados con mis publicaciones: qué canal, tipo, objetivo, enfoque, formato u hora parecen ir mejor. En cada conclusión, di de qué datos sale.',
  },
  {
    id: 'ana-ajustes',
    titulo: 'Propón ajustes',
    texto:
      'Propón 2 ajustes para mis próximas 4 semanas, como pruebas. Cada uno, un solo cambio en un solo canal: qué cambio, por qué (de qué dato sale; si no hay, dime que es una suposición) y cómo sabré si funciona.',
  },
];

// Format helpers for template strings from 3_textos.md
export function formatPlural(n: number, singular: string, plural: string): string {
  return `${n} ${n === 1 ? singular : plural}`;
}

export function formatCTitulo(inicioCorta: string, finCorta: string): string {
  return `Mi calendario · del lunes ${inicioCorta} al domingo ${finCorta}`;
}

export function formatCSemana(n: number, inicioCorta: string, finCorta: string): string {
  return `Semana ${n} · ${inicioCorta}-${finCorta}`;
}

export function formatCProgreso(hechas: number, total: number): string {
  return `${hechas}/${total} ${total === 1 ? 'tarea' : 'tareas'}`;
}

export function formatITitulo(inicioCorta: string, finCorta: string): string {
  return `Mis indicadores · cómo sabré si mi plan funciona · del ${inicioCorta} al ${finCorta}`;
}

export function formatTAOcultas(n: number): string {
  return n === 1
    ? 'Tienes 1 tarea hecha oculta. Apaga Ocultar hechas para verla.'
    : `Tienes ${n} tareas hechas ocultas. Apaga Ocultar hechas para verlas.`;
}

export function formatCVaciarTareas(n: number): string {
  return `Esta publicación tiene ${formatPlural(n, 'tarea', 'tareas')}. ¿Qué hago con ellas?`;
}

export function formatCRepetirHecho(copiadas: number, yaTenianAlgo: number[]): string {
  const base = `He copiado esta publicación en ${formatPlural(copiadas, 'semana', 'semanas')}.`;
  if (yaTenianAlgo.length === 0) return base;
  if (yaTenianAlgo.length === 1) {
    return `${base} La semana ${yaTenianAlgo[0]} ya tenía algo ese día y no la he tocado.`;
  }
  const lista =
    yaTenianAlgo.length === 2
      ? `${yaTenianAlgo[0]} y ${yaTenianAlgo[1]}`
      : `${yaTenianAlgo.slice(0, -1).join(', ')} y ${yaTenianAlgo[yaTenianAlgo.length - 1]}`;
  return `${base} Las semanas ${lista} ya tenían algo ese día y no las he tocado.`;
}

export function formatAConfirma(
  inicioActual: string,
  finActual: string,
  inicioSig: string,
  finSig: string
): string {
  return `Vas a descargar las 4 semanas del ${inicioActual} al ${finActual} y empezar las del ${inicioSig} al ${finSig}. Después de descargar, se vacían el calendario, las tareas, los datos de cada semana de los indicadores, los ajustes y la revisión. Se conservan Mis datos, tus opciones y tus indicadores.`;
}

export function formatAHecho(inicioSig: string, finSig: string): string {
  return `Calendario nuevo: tus 4 semanas van del ${inicioSig} al ${finSig}. Guarda en tu carpeta el archivo que acabas de descargar.`;
}

export function formatHBoton(n: number): string {
  return `Calendarios arrancados (${n})`;
}

export function formatHFila(
  inicioCorta: string,
  finCorta: string,
  anio: string,
  origen: string,
  numPublicaciones: number
): string {
  return `Del ${inicioCorta} al ${finCorta} de ${anio} · ${origen} · ${formatPlural(numPublicaciones, 'publicación', 'publicaciones')}`;
}

export function formatHQuitarConfirma(inicioCorta: string, finCorta: string): string {
  return `¿Quitas el calendario del ${inicioCorta} al ${finCorta}? Si no tienes su Excel guardado, lo perderás.`;
}

export function formatHSustituir(inicioCorta: string, finCorta: string): string {
  return `Ya tienes el calendario del ${inicioCorta} al ${finCorta}. ¿Lo sustituyo?`;
}

export function formatHConsulta(inicioCorta: string, finCorta: string): string {
  return `Estás viendo el calendario del ${inicioCorta} al ${finCorta}. Solo para consultar.`;
}

export function formatHResumen(
  anadidos: number,
  sustituidos: number,
  mantenidos: number,
  invalidos: number
): string {
  const parts: string[] = [];
  if (anadidos > 0 && sustituidos > 0) {
    parts.push(
      `He añadido ${formatPlural(anadidos, 'calendario', 'calendarios')} y sustituido ${sustituidos}.`
    );
  } else if (anadidos > 0) {
    parts.push(`He añadido ${formatPlural(anadidos, 'calendario', 'calendarios')}.`);
  } else if (sustituidos > 0) {
    parts.push(`He sustituido ${formatPlural(sustituidos, 'calendario', 'calendarios')}.`);
  }
  if (mantenidos > 0) {
    parts.push(`He mantenido ${mantenidos} que ya tenías.`);
  }
  if (invalidos > 0) {
    parts.push(
      invalidos === 1
        ? '1 archivo no es de Mi almanaque de publicaciones.'
        : `${invalidos} archivos no son de Mi almanaque de publicaciones.`
    );
  }
  return parts.join(' ');
}

export function formatBRecuento(pubs: number, tareas: number): string {
  return `${formatPlural(pubs, 'publicación', 'publicaciones')} y ${formatPlural(tareas, 'tarea', 'tareas')}`;
}

export function formatBOrigenCalendario(inicioCorta: string, finCorta: string): string {
  return `Calendario del ${inicioCorta} al ${finCorta}`;
}

export function formatOQuitarConfirma(opcion: string, listaNombre: string): string {
  return `¿Quitas ${opcion} de la lista de ${listaNombre}?`;
}

export function formatOEnUso(n: number, elemento: 'publicaciones' | 'tareas' | 'elementos'): string {
  if (elemento === 'tareas') {
    return `Se usa en ${formatPlural(n, 'tarea', 'tareas')}. Cámbialas antes de quitarla.`;
  }
  if (elemento === 'elementos') {
    return `Se usa en ${formatPlural(n, 'elemento', 'elementos')}. Cámbialos antes de quitarla.`;
  }
  return `Se usa en ${formatPlural(n, 'publicación', 'publicaciones')}. Cámbialas antes de quitarla.`;
}
