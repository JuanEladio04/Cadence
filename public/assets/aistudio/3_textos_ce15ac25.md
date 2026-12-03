# Mi almanaque de publicaciones · 3. Textos

Todos los textos que ve la persona, **literales**. `2_pantallas.md` los cita por su clave (por ejemplo, `[C-AYUDA]`).

**Para la IA que construye la app:** copia estos textos exactamente, sin reescribirlos. Lo que va entre corchetes se sustituye por el dato que corresponda (por ejemplo, `[fecha]` por «9 nov», `[N]` por un número). Ajusta el singular y el plural al número («1 tarea», «3 tareas»). Las peticiones fijas para la IA y la línea fija del análisis se guardan en `src/utils/constants.ts`.

---

## General

| Clave | Texto |
| --- | --- |
| G-NOMBRE | Mi almanaque de publicaciones |
| G-FRANJA | Lo que escribes se guarda solo en este navegador. Al acabar, pulsa Descargar mi calendario y guarda el archivo en tu carpeta. |
| G-ERROR-GUARDAR | No se ha podido guardar en este navegador. Descarga tu calendario ahora para no perder nada. |
| G-COPIADO | Copiado. Pégalo en tu chat de IA y pídele lo que necesites. |
| G-NO-COPIA | No he podido copiarlo solo. Selecciona el texto y cópialo. |
| G-TABLA | Ver como tabla |
| G-TARJETAS | Volver a tarjetas |

## Primeros pasos y Mis datos

| Clave | Texto |
| --- | --- |
| PP-TITULO | Primeros pasos |
| PP-BOTON | Empezar |
| MD-TITULO | Mis datos |
| MD-PROYECTO | Mi proyecto |
| MD-TIEMPO | Mi tiempo de verdad (días y rato) |
| MD-FRECUENCIA | Mi frecuencia realista: publicaciones por semana |
| MD-LUNES | Empiezo el lunes |
| MD-LUNES-AYUDA | Para planificar las 4 semanas siguientes, usa el botón Arrancar calendario. |

## Calendario

| Clave | Texto |
| --- | --- |
| C-TITULO | Mi calendario · del lunes [fecha] al domingo [fecha] |
| C-AYUDA | Rellena solo los días en que publicas. Canal, Tipo, Objetivo, Enfoque y Formato: elige con los botones. Objetivo: qué quieres que haga quien lo vea. Hora prevista: escríbela (por ejemplo, 21:00); es una suposición. |
| C-6030-TITULO | Mi 60/30/10 |
| C-6030-GUIA | Guía: 60 % valor · 30 % conexión · 10 % venta. No tiene que salir exacto. |
| C-SEMANA | Semana [N] · [fecha]-[fecha] |
| C-VACIA | + Añadir publicación |
| C-HOY | Hoy |
| C-ESTADO | Sin tareas · En marcha · Lista |
| C-PROGRESO | [hechas]/[total] tareas |
| C-AVISO-R1-MARCA | Falta canal o tipo |
| C-AVISO-R1 | Semana [N], [día]: falta canal o tipo. |
| C-AVISO-R2 | Semana [N]: tienes [X] publicaciones y tu frecuencia realista es [Y]. |
| C-AVISOS | Avisos |
| C-LUNES-MOVIDO | He movido también las fechas límite de tus tareas. |
| C-SEMANA-VACIA | Esta semana no tiene publicaciones. |

**Ayudas bajo los botones de Tipo y Objetivo**

| Clave | Opción | Texto |
| --- | --- | --- |
| C-TIPO-VALOR | Valor | Le enseñas algo o le resuelves un problema. |
| C-TIPO-CONEXION | Conexión | Te conoce: quién eres, cómo trabajas, tu día a día. |
| C-TIPO-VENTA | Venta | Le propones comprar, reservar o contratar. |
| C-OBJ-CONOZCAN | Que me conozcan | Que lo vea más gente. |
| C-OBJ-INTERACTUEN | Que interactúen | Que comenten, compartan o guarden. |
| C-OBJ-ESCRIBAN | Que me escriban | Que pregunten o pidan información. |
| C-OBJ-COMPREN | Que compren o contraten | Que den el paso. |

**Panel de una publicación**

| Clave | Texto |
| --- | --- |
| C-GUARDAR | Guardar |
| C-GUARDAR-SIGUIENTE | Guardar e ir al día siguiente |
| C-CANCELAR | Cancelar |
| C-CREAR-TAREA | Crear tarea |
| C-TAREA-CREADA | Tarea creada. |
| C-REPETIR | Repetir en las otras semanas |
| C-REPETIR-HECHO | He copiado esta publicación en [N] semanas. La semana [N] ya tenía algo ese día y no la he tocado. |
| C-VACIAR | Vaciar este día |
| C-VACIAR-CONFIRMA | ¿Vacías este día? Se borra lo que tiene escrito. |
| C-VACIAR-TAREAS | Esta publicación tiene [N] tareas. ¿Qué hago con ellas? |
| C-VACIAR-BORRARLAS | Borrarlas también |
| C-VACIAR-DEJARLAS | Dejarlas |

## Tareas

| Clave | Texto |
| --- | --- |
| TA-TITULO | Mis tareas · lo que falta para cada publicación |
| TA-AYUDA | Crea las tareas desde el calendario con el botón Crear tarea, o añádelas aquí. Revisar con la lista de calidad va siempre antes de Programar o publicar. Ni nombres ni teléfonos de clientes. |
| TA-ESTADOS-TITULO | Mis estados |
| TA-FILTROS | Esta semana · Atrasadas · Todas |
| TA-OCULTAR | Ocultar hechas |
| TA-AÑADIR | Añadir tarea |
| TA-SIN-TAREAS | Todavía no tienes tareas. Créalas desde el Calendario con el botón Crear tarea de cada publicación. |
| TA-FILTRO-VACIO | No hay tareas en este filtro. |
| TA-OCULTAS | Tienes [N] tareas hechas ocultas. Apaga Ocultar hechas para verlas. |
| TA-RESPONSABLE-AYUDA | Yo, si trabajas sola o solo |
| TA-BORRAR | Borrar tarea |
| TA-BORRAR-CONFIRMA | ¿Borras esta tarea? |
| TA-ATRASADA | Atrasada |
| TA-AVISO-R5 | Esta publicación salió sin pasar la lista de calidad. |
| TA-AVISO-R6 | Esta tarea acaba después de la publicación. |
| TA-AVISO-R8 | Su publicación ya no está en el calendario. |
| TA-CALIDAD-BOTON | Ver la lista de calidad |
| TA-CALIDAD-FINAL | Cuando la hayas pasado entera, marca esta tarea como Hecho. |

**TA-CALIDAD · La lista de calidad** (sin casillas, tal cual):

```
LISTA DE CALIDAD · Antes de publicar
1. Ortografía y claridad. He pasado el corrector y lo he leído en voz alta: se entiende a la primera, una idea por frase.
2. Suena a mí. Sigue mi guía de estilo: mi tono, mi trato y mis criterios, sin palabras de mi lista «no» ni expresiones de robot.
3. Datos correctos y al día. Fechas, precios, horarios y direcciones comprobados. Nada inventado: ni datos, ni premios, ni opiniones de clientes.
4. Coherente con el resto. Si es parte de una campaña, el mismo mensaje, los mismos datos, la misma acción (pedida a la manera de cada canal) y la misma identidad visual que las demás piezas.
5. Cumple su objetivo. Se sabe para qué es y qué tiene que hacer quien lo lee: una sola llamada a la acción, clara.
6. Hecha para su canal. Extensión y forma de su canal, respira en el móvil y lleva mi sello. Si es una imagen: se lee, la vista va a lo importante, los datos clave están también en el texto y tiene texto alternativo.
7. Respetuosa y honesta. Lenguaje inclusivo y sin estereotipos; sin datos de otras personas; imágenes con derechos claros; lo generado con IA, revisado, y nada generado que se haga pasar por real.
```

## Indicadores

| Clave | Texto |
| --- | --- |
| I-TITULO | Mis indicadores · cómo sabré si mi plan funciona · del [fecha] al [fecha] |
| I-OBJETIVO | Mi objetivo con número y plazo |
| I-LUNES | Cada lunes, 5 minutos: mi día y mi hora |
| I-REVISION-DIA | Revisión de las 4 semanas: qué día |
| I-AYUDA | Apunta 3 o 4 indicadores ligados a tu objetivo. Tipo, De dónde sale y Cada cuánto: elige con los botones. Punto de partida: si no lo sabes, escribe no lo sé. La meta la pones tú. Cada lunes, apunta lo de la semana en su columna. Solo cifras: ni nombres ni mensajes de nadie. |
| I-MODO-INDICADORES | Mis indicadores |
| I-MODO-SEMANA | Apuntar la semana |
| I-SEMANA-ANTERIOR | Semana anterior: [dato] |
| I-SEMANA-ANTERIOR-VACIA | Semana anterior: sin dato |
| I-AJUSTES-TITULO | Mis ajustes (pruebas) |
| I-AJUSTES-AYUDA | Uno o dos ajustes. Cada uno, una prueba: un solo cambio, en un solo canal, con el día en que lo revisas. Cámbialo también en la pestaña Calendario. |
| I-REVISION-TITULO | Mi revisión de las 4 semanas |
| I-REVISION-1 | ¿He llegado a mi objetivo? ¿Cuánto me falta? |
| I-REVISION-2 | Qué mantengo |
| I-REVISION-3 | Qué cambio para las 4 semanas siguientes |
| I-AVISO-R9 | Tienes [N] publicaciones para que [objetivo] y ningún indicador de [tipo]. |

En `I-AVISO-R9`, `[objetivo]` es: «te conozcan», «interactúen», «te escriban» o «compren o contraten».

## Descargar, cargar y empezar de cero

| Clave | Texto |
| --- | --- |
| E-DESCARGAR | Descargar mi calendario |
| E-CAMBIOS | Tienes cambios sin descargar |
| E-DESCARGADO | Descargado. Guarda el archivo en tu carpeta. |
| E-FRANJA-ABRIR | La última vez hiciste cambios que no descargaste. Descárgalos ahora. |
| E-CARGAR | Cargar mi calendario |
| E-CARGAR-CONFIRMA | Esto sustituye lo que tienes ahora en la app. ¿Seguimos? |
| E-NO-ES-DE-LA-APP | Este archivo no es de Mi almanaque de publicaciones. |
| E-DESCARGAR-ANTES | Descargar antes |
| E-SEGUIR-SIN | Seguir sin descargar |
| E-CERO | Empezar de cero |
| E-CERO-CONFIRMA | ¿Empiezas de cero? Se borra todo lo que hay en la app: calendario, tareas, indicadores, Mis datos y tus opciones. |
| E-CERO-ARRANCADOS | ¿Borro también tus calendarios arrancados? |
| E-CERO-SI | Sí, borrar todo |
| E-CERO-NO | No, conservarlos |
| E-MAS | Más |

## Arrancar calendario

| Clave | Texto |
| --- | --- |
| A-BOTON | Arrancar calendario |
| A-BOTON-AYUDA | Descarga este calendario y empieza el siguiente. |
| A-FRANJA | Tus 4 semanas han terminado. Es hora de arrancar el calendario. |
| A-CONFIRMA-TITULO | Arrancar calendario |
| A-CONFIRMA | Vas a descargar las 4 semanas del [fecha] al [fecha] y empezar las del [fecha] al [fecha]. Después de descargar, se vacían el calendario, las tareas, los datos de cada semana de los indicadores, los ajustes y la revisión. Se conservan Mis datos, tus opciones y tus indicadores. |
| A-CONFIRMA-BOTON | Descargar y arrancar |
| A-FALLA | No se ha podido descargar. No he tocado tus datos. |
| A-HECHO | Calendario nuevo: tus 4 semanas van del [fecha] al [fecha]. Guarda en tu carpeta el archivo que acabas de descargar. |

## Opciones propias

| Clave | Texto |
| --- | --- |
| O-ESCRIBE | Escribe tu canal · Escribe tu enfoque · Escribe tu formato · Escribe tu tarea |
| O-AÑADIR | Añadir |
| O-REPETIDA | Esa opción ya está en la lista. |
| O-TITULO | Mis opciones |
| O-QUITAR-CONFIRMA | ¿Quitas [opción] de la lista de [lista]? |
| O-EN-USO | Se usa en [N] publicaciones. Cámbialas antes de quitarla. |
| O-RECUPERAR | Recuperar las de siempre |
| O-PETICIONES-VACIA | Todavía no has añadido peticiones. Se añaden con Otra, al pedir algo a la IA. |

## Calendarios arrancados

| Clave | Texto |
| --- | --- |
| H-BOTON | Calendarios arrancados ([N]) |
| H-AÑADIR | Añadir calendarios arrancados |
| H-COMPARAR | Comparar mis indicadores |
| H-VACIO | Todavía no tienes calendarios arrancados. Se guardan solos cada vez que pulsas Arrancar calendario. |
| H-FILA | Del [fecha] al [fecha] de [año] · [origen] · [N] publicaciones |
| H-ORIGEN | Arrancado en esta app · Importado de un archivo |
| H-VER | Ver |
| H-DESCARGAR | Descargar |
| H-QUITAR | Quitar |
| H-QUITAR-CONFIRMA | ¿Quitas el calendario del [fecha] al [fecha]? Si no tienes su Excel guardado, lo perderás. |
| H-SUSTITUIR | Ya tienes el calendario del [fecha] al [fecha]. ¿Lo sustituyo? |
| H-SUSTITUIR-SI | Sustituir |
| H-SUSTITUIR-NO | Mantener el que hay |
| H-ES-EL-ACTUAL | Ese archivo es el de tu calendario actual. Si quieres sustituirlo, usa Cargar mi calendario. |
| H-RESUMEN | He añadido [N] calendarios y sustituido [N]. He mantenido [N] que ya tenías. [N] archivos no son de Mi almanaque de publicaciones. |
| H-CONSULTA | Estás viendo el calendario del [fecha] al [fecha]. Solo para consultar. |
| H-VOLVER | Volver a mi calendario actual |
| H-VOLVER-BUSQUEDA | Volver a la búsqueda |
| H-CERRAR | Cerrar |
| H-COMPARAR-TITULO | Mis indicadores, calendario a calendario |
| H-COMPARAR-ACTUAL | Calendario actual |
| H-COMPARAR-NOTA | Los indicadores se unen por su nombre. Si le cambias el nombre a uno, saldrá en filas distintas. |

En `H-RESUMEN`, solo se escriben las partes con algún número distinto de cero.

## Buscador

| Clave | Texto |
| --- | --- |
| B-BOTON | Buscar |
| B-CAMPO | Busca un tema, un sitio, una fecha... |
| B-QUITAR-FILTROS | Quitar filtros |
| B-ARRANCADOS | Buscar también en mis calendarios arrancados |
| B-VACIO | Escribe algo o elige un filtro. |
| B-SIN-RESULTADOS | No he encontrado nada. |
| B-RECUENTO | [N] publicaciones y [N] tareas |
| B-GRUPOS | Publicaciones · Tareas |
| B-ORIGEN | Calendario actual · Calendario del [fecha] al [fecha] |

## Pedir a la IA

| Clave | Texto |
| --- | --- |
| IA-PUBLICACION | Copiar para la IA |
| IA-SEMANA | Copiar esta semana para la IA |
| IA-ANALISIS | Analizar mis datos con la IA |
| IA-PANEL-TITULO | ¿Qué quieres pedirle a la IA? |
| IA-COPIAR | Copiar |
| IA-CANCELAR | Cancelar |
| IA-OTRA | Otra |
| IA-GUARDARLA | Guardarla para otras veces |
| IA-INCLUIR-PUBLICACIONES | Incluir mis publicaciones |
| IA-INCLUIR-AJUSTES | Incluir mis ajustes |

**Peticiones fijas para la semana** (título · texto):

1. **Solo los datos** · (sin texto: solo se copia la semana)
2. **Temas para los huecos vacíos** · Propón dos temas para cada publicación que todavía no tiene tema, que encajen con su canal, tipo, objetivo, enfoque y formato.
3. **Revisar mi semana** · Revisa si mi semana cumple el reparto 60/30/10 (60 % valor, 30 % conexión, 10 % venta) y si los objetivos y los enfoques están variados. Dime qué cambiarías y por qué, sin reescribir nada.
4. **Borradores de texto** · Escribe un borrador del texto de cada publicación, adaptado a su canal y con una sola llamada a la acción. No inventes datos: si falta alguno, déjalo entre corchetes.

**Peticiones fijas para el análisis** (título · texto):

1. **Solo los datos** · (sin texto: solo se copian los datos)
2. **¿Voy camino de mi objetivo?** · Compara cada indicador con su punto de partida y su meta, y dime si voy camino de mi objetivo. Si haces una cuenta, enséñamela.
3. **¿Qué parece funcionar?** · Relaciona mis resultados con mis publicaciones: qué canal, tipo, objetivo, enfoque, formato u hora parecen ir mejor. En cada conclusión, di de qué datos sale.
4. **Propón ajustes** · Propón 2 ajustes para mis próximas 4 semanas, como pruebas. Cada uno, un solo cambio en un solo canal: qué cambio, por qué (de qué dato sale; si no hay, dime que es una suposición) y cómo sabré si funciona.

**IA-LINEA-FIJA · Línea fija del análisis** (se añade al final de todas las peticiones de análisis, menos «Solo los datos», también de las que escriba la persona):

> Usa solo estos datos. No inventes cifras ni medias. No me compares con valores normales ni con medias del sector: compárame solo conmigo. Son pocos datos: háblame de pistas, no de certezas. Si un dato no está, dímelo en vez de suponerlo.
