# Mi almanaque de publicaciones · 2. Pantallas

Cómo se ve y se usa la app, en **tres fases**. Va con `1_la_app.md` (datos, reglas y archivo) y `3_textos.md` (textos literales, que aquí se citan por su clave entre corchetes, por ejemplo `[C-AYUDA]`).

**Para la IA que construye la app:** en cada fase, construye **solo** lo de esa fase, sin cambiar lo que ya funciona de las anteriores. El modelo de datos de `1_la_app.md` se diseña completo desde la fase 1. Si algo de una fase necesita un botón que llega en una fase posterior, no lo pongas todavía.

---

## Común a todas las fases

**Estilo**
- Limpio y tranquilo: fondo claro, verde oscuro `#005448` para títulos, pestañas y botones principales; avisos en ámbar suave; letra grande y legible.
- Botones de al menos 44 píxeles de alto. Las opciones de una lista se eligen con **botones grandes** (una fila de botones por campo), no con listas desplegables. El botón elegido queda marcado; si se vuelve a tocar, se desmarca.

**Pantallas estrechas** (por debajo de 768 píxeles, como un móvil)
- Las pestañas pasan a una barra fija abajo.
- Los paneles ocupan toda la pantalla, con su barra de botones fija abajo.

**Paneles**
- Un panel se abre por encima de la pantalla. Si se abre un panel encima de otro, Escape cierra solo el de arriba.
- Botón principal a la derecha de su barra. Los botones que borran, discretos y separados de «Guardar».

**Avisos**
- Cada pestaña tiene arriba un recuadro `[C-AVISOS]` que solo aparece si hay alguno, con la lista de avisos de esa pestaña.
- Cada aviso se marca también en su tarjeta o línea con una marca ámbar.
- Al tocar un aviso del recuadro, se abre la tarjeta o la tarea a la que se refiere.

**Mensajes breves**
- Las confirmaciones de que algo ha ido bien (por ejemplo, `[C-TAREA-CREADA]`) salen unos segundos y desaparecen solas.

---

## FASE 1 · Planificar: Calendario y Tareas

### 1.1 Estructura

- **Arriba**, siempre visible: la franja `[G-FRANJA]`.
- **Cabecera**: a la izquierda, el nombre `[G-NOMBRE]` y las pestañas Calendario, Tareas e Indicadores. En esta fase, la pestaña Indicadores solo muestra: «Esta pestaña llega en la fase 2.»
- Si el navegador no deja guardar, franja roja suave `[G-ERROR-GUARDAR]`.

### 1.2 Primeros pasos

- Si la app está vacía (sin proyecto y sin ninguna publicación), lo primero que aparece es un panel `[PP-TITULO]` con `[MD-PROYECTO]`, `[MD-TIEMPO]`, `[MD-FRECUENCIA]` (número de 0 a 14) y `[MD-LUNES]` (selector de fecha que solo admite lunes; por defecto, el próximo lunes). Botón `[PP-BOTON]`.

### 1.3 Calendario

**Cabecera de la pestaña**
- Título `[C-TITULO]`.
- Botones, a la derecha: «Mis datos» (abre el panel `[MD-TITULO]` con los mismos campos de Primeros pasos) y `[G-TABLA]`.
- Ayuda `[C-AYUDA]`.
- Recuadro `[C-6030-TITULO]` en una línea compacta: cuántas publicaciones de Valor, Conexión y Venta, el total y el porcentaje de cada una (sin decimales; vacío si el total es 0), con la guía `[C-6030-GUIA]`.
- Recuadro de avisos (R1 y R2).

**Semanas**
- Cuatro botones para elegir semana, `[C-SEMANA]`, con cuántas publicaciones tiene cada una.
- Se abre la semana que contiene la fecha de hoy; si hoy queda fuera de las 4 semanas, la Semana 1.
- La semana de hoy lleva un punto en su botón: claro si es la semana elegida y verde `#005448` si no.

**Tarjetas**: 8 por semana (lunes a domingo y Extra), cada una con su día y su fecha.
- **Vacía:** `[C-VACIA]`.
- **Rellena:** canal, tipo, objetivo, tema (si lo hay), hora prevista (si la hay), el estado (R4, con un color distinto para cada uno), el progreso `[C-PROGRESO]` si tiene al menos una tarea, y la marca ámbar `[C-AVISO-R1-MARCA]` si es incompleta.
- **Hoy:** la tarjeta de hoy lleva un borde verde más grueso y la etiqueta `[C-HOY]`, aunque tenga un aviso.

**Panel de una publicación** (al tocar una tarjeta), de arriba abajo:
1. **Campos.**
   - Canal, Tipo, Objetivo, Enfoque y Formato, con botones grandes.
   - Debajo de los botones de Tipo y de Objetivo, la ayuda de cada opción (`[C-TIPO-…]` y `[C-OBJ-…]`).
   - Hora prevista, Tema o pieza, Dónde está (biblioteca) y Fecha que importa, con campos de texto.
2. **Fila de botones secundarios** (borde verde, fondo blanco): `[C-CREAR-TAREA]` y `[C-REPETIR]`.
3. `[C-VACIAR]`, discreto.
4. **Barra fija abajo:** `[C-GUARDAR]`, `[C-GUARDAR-SIGUIENTE]` y `[C-CANCELAR]`.

**Qué hace cada botón del panel**
- **Guardar:** guarda y cierra.
- **Guardar e ir al día siguiente:** guarda y abre el panel del día siguiente (después del domingo va a Extra; después de Extra, al lunes de la semana siguiente).
- **Cancelar:** cierra sin guardar.
- **Crear tarea** (regla R3; solo activo con Canal y Tipo elegidos):
  - Guarda la publicación con lo que hay en pantalla. Tiene que funcionar a la primera, también en un día que estaba vacío.
  - Abre por encima el panel de nueva tarea (1.4), con la publicación ya elegida, la primera de las cuatro tareas de siempre que le falte y su fecha límite propuesta.
  - Al guardar o cancelar la tarea, se vuelve al panel de la publicación, que sigue abierto. Al guardar, `[C-TAREA-CREADA]`.
- **Repetir en las otras semanas:** copia Canal, Tipo, Objetivo, Enfoque, Formato y Hora prevista al mismo día de las demás semanas. No copia el tema, ni dónde está, ni la fecha que importa, y no toca los días que ya tienen algo. Después, `[C-REPETIR-HECHO]`.
- **Vaciar este día:** pide `[C-VACIAR-CONFIRMA]`. Si la publicación tiene tareas, pregunta `[C-VACIAR-TAREAS]`, con `[C-VACIAR-BORRARLAS]` y `[C-VACIAR-DEJARLAS]` (si se dejan, las avisará R8).

**Cambiar el lunes de inicio** (desde Mis datos): se recalculan las fechas sin borrar nada y se muestra `[C-LUNES-MOVIDO]` si se han movido fechas límite.

**Ver como tabla**
- La tabla completa y editable de los 32 huecos, en 4 bloques por semana, con las columnas de `1_la_app.md` (4.3) y una columna con el botón «Crear tarea» en cada publicación (abre el mismo panel; al terminar se vuelve a la tabla).
- En el móvil, la tabla se desplaza de lado y las columnas Semana, Fecha y Día quedan fijas a la izquierda.
- El botón cambia a `[G-TARJETAS]`.

### 1.4 Tareas

**Cabecera de la pestaña**
- Título `[TA-TITULO]`, ayuda `[TA-AYUDA]` y botón `[G-TABLA]`.
- `[TA-ESTADOS-TITULO]` en una línea compacta: Pendientes, En marcha, Hechas y Atrasadas.
- Recuadro de avisos (R5, R6 y R8).

**Filtros**
- Tres botones `[TA-FILTROS]`: «Esta semana» (el que aparece al abrir: tareas con fecha límite en la semana de hoy), «Atrasadas» y «Todas».
- Interruptor `[TA-OCULTAR]`, apagado al abrir, que se combina con los filtros. No afecta a la tabla.
- Orden: por fecha límite; las tareas sin fecha, al final.

**Lista**
- Cada tarea es una línea con: nombre de la tarea, detalle (si lo hay), su publicación debajo en letra pequeña («S1 · lunes 9 nov · Instagram · tema»), la fecha límite, la marca `[TA-ATRASADA]` si toca (R7), una marca ámbar si tiene aviso y, a la derecha, su estado.
- El estado se cambia tocándolo: Pendiente › En marcha › Hecho › Pendiente.
- Botón `[TA-AÑADIR]`.
- Mensajes:
  - sin ninguna tarea: `[TA-SIN-TAREAS]`;
  - filtro vacío: `[TA-FILTRO-VACIO]`;
  - todo oculto por el interruptor: `[TA-OCULTAS]`.

**Panel de una tarea** (al tocar la línea fuera del estado, con «Añadir tarea» o desde «Crear tarea»)
- **Tarea:** botones grandes.
- **Detalle:** texto.
- **Para qué publicación:** lista con las publicaciones, en orden de fecha, escritas así: «S1 · lunes 9 nov · Instagram · [tema]»; en Extra, «S1 · Extra · Instagram · [tema]». Puede quedar vacía.
- **Fecha límite:** selector de fecha, con un botón para quitarla.
  - Si la persona cambia la Tarea, la fecha propuesta (R3) cambia con ella, hasta que la toca a mano.
- **Estado:** botones.
- **Responsable:** texto, con la ayuda `[TA-RESPONSABLE-AYUDA]` dentro del campo.
- **Lista de calidad:** si la Tarea es «Revisar con la lista de calidad», debajo de los campos va un desplegable `[TA-CALIDAD-BOTON]` con la lista `[TA-CALIDAD]` y, debajo, `[TA-CALIDAD-FINAL]`.
- **Botones:** `[C-GUARDAR]`, `[C-CANCELAR]` y, si la tarea ya existe, `[TA-BORRAR]` (con `[TA-BORRAR-CONFIRMA]`).

**Ver como tabla:** todas las tareas, editables.

### 1.5 Comprobación de la fase 1

- Rellenar dos días.
- Crear una tarea desde uno de ellos.
- Recargar la página: todo sigue ahí.

---

## FASE 2 · Medir y guardar: Indicadores, Excel y ciclos

### 2.1 Indicadores

**Cabecera de la pestaña**
- Título `[I-TITULO]` y botón `[G-TABLA]`.
- Tres campos de texto: `[I-OBJETIVO]`, `[I-LUNES]` y `[I-REVISION-DIA]`.
- Ayuda `[I-AYUDA]`.
- Recuadro de avisos (R9, `[I-AVISO-R9]`).
- Dos botones de modo: `[I-MODO-INDICADORES]` y `[I-MODO-SEMANA]`.

**Modo «Mis indicadores»**
- Una tarjeta por indicador (los 4), con su nombre, tipo, meta y los datos de las semanas que haya.
- Al tocarla se abre un panel con todos sus campos. Tipo, De dónde sale y Cada cuánto, con botones grandes. Semana 1 a 4 llevan debajo sus fechas (R10).

**Modo «Apuntar la semana»**
- Se elige la semana (con sus fechas).
- Aparece una línea por indicador con su nombre, punto de partida, meta y un campo para el dato de esa semana.
- En las semanas 2, 3 y 4, junto al campo, `[I-SEMANA-ANTERIOR]` o `[I-SEMANA-ANTERIOR-VACIA]`. En la Semana 1 no se añade nada.

**Mis ajustes**
- Debajo, `[I-AJUSTES-TITULO]` con la ayuda `[I-AJUSTES-AYUDA]`.
- Una tarjeta por ajuste (los 3), que se edita en un panel (Canal, Resultado y Decisión, con botones grandes).

**Revisión**
- Al final, `[I-REVISION-TITULO]`, con tres cuadros de texto amplios: `[I-REVISION-1]`, `[I-REVISION-2]` y `[I-REVISION-3]`.

**Ver como tabla:** las tablas de indicadores y de ajustes, editables.

### 2.2 Barra de arriba

**Ordenador**
- A la derecha de la cabecera, en este orden:
  1. `[E-DESCARGAR]`.
  2. `[E-CARGAR]`.
  3. Un botón `[E-MAS]` que despliega un menú. En esta fase, el menú solo tiene `[E-CERO]`, en rojo suave.

**Móvil**
- Arriba, solo `[E-DESCARGAR]` y `[E-MAS]`.
- El menú tiene `[E-CARGAR]` y `[E-CERO]`.

**El menú «Más»**
- Se cierra al elegir una opción, al pulsar fuera o con Escape.
- Se puede usar con el teclado.

### 2.3 Descargar y cargar

- **Descargar mi calendario:** descarga el Excel (`1_la_app.md`, apartado 6). Después, `[E-DESCARGADO]`.
- **Cargar mi calendario:** abre el selector de archivos.
  - Antes de cargar, pregunta `[E-CARGAR-CONFIRMA]`.
  - Si el archivo no es de la app, muestra `[E-NO-ES-DE-LA-APP]` y no borra nada.

### 2.4 Recordatorio de descarga

- **Mientras haya cambios sin descargar:** el botón `[E-DESCARGAR]` se pone en ámbar y, al lado, aparece `[E-CAMBIOS]`.
- **Al abrir la app,** si quedaron cambios sin descargar: franja ámbar `[E-FRANJA-ABRIR]`, con el botón de descarga y una X para cerrarla.
- **En «Empezar de cero» y «Cargar mi calendario»,** si hay cambios sin descargar, la confirmación ofrece `[E-DESCARGAR-ANTES]`, `[E-SEGUIR-SIN]` y `[C-CANCELAR]`. «Descargar antes» descarga y luego sigue con la acción.
- **Al cerrar o recargar la pestaña** con cambios sin descargar: aviso estándar del navegador.
- Sin avisos que salten cada cierto tiempo.

### 2.5 Arrancar calendario

- **Botón:** `[A-BOTON]` en la cabecera del Calendario, a la izquierda de «Mis datos» y `[G-TABLA]`, con la ayuda `[A-BOTON-AYUDA]` al pasar el ratón.
- **Franja de fin de ciclo:** si hoy es posterior al último domingo de las 4 semanas, en el Calendario aparece `[A-FRANJA]`, con el botón.
- **Confirmación:** título `[A-CONFIRMA-TITULO]`, texto `[A-CONFIRMA]` y solo dos botones: `[A-CONFIRMA-BOTON]` y `[C-CANCELAR]`.
- **Qué hace:** `1_la_app.md`, apartado 5.3. Si falla la descarga, `[A-FALLA]`; si va bien, `[A-HECHO]` y se abre la Semana 1.
- **En Mis datos,** junto a `[MD-LUNES]`, la ayuda pequeña `[MD-LUNES-AYUDA]`.

### 2.6 Empezar de cero

- Desde el menú «Más».
- Pide `[E-CERO-CONFIRMA]`, después de la pregunta de descargar si hay cambios sin descargar.

### 2.7 Opciones propias

**Añadir.** En Canal, Enfoque, Formato y Tarea, al tocar «Otro» («Otra»):
- Se abre debajo un campo pequeño `[O-ESCRIBE]` con el botón `[O-AÑADIR]`.
- La opción nueva aparece como un botón más, justo antes de «Otro», ya elegida.
- Si está repetida, muestra `[O-REPETIDA]` y elige la que ya existe.

**Mis opciones.** En el panel de Mis datos, un apartado `[O-TITULO]`, con cada lista ampliable:
- Cada opción lleva un botón para quitarla, salvo las que no se pueden quitar, que salen sin botón.
- Antes de quitar, confirmación `[O-QUITAR-CONFIRMA]`.
- Si la opción está en uso, `[O-EN-USO]`.
- Debajo de la lista, `[O-RECUPERAR]` si hay alguna de siempre oculta.

Las listas de peticiones llegan en la fase 3.

### 2.8 Comprobación de la fase 2

- Aparece el aviso de R9.
- Descargar el Excel, pulsar «Empezar de cero» y cargarlo: todo vuelve.
- El botón de descarga se pone en ámbar al cambiar algo.

---

## FASE 3 · Extras (opcional)

### 3.1 Menú «Más» completo

- **Ordenador**, en este orden:
  1. `[H-BOTON]`.
  2. `[B-BOTON]`, con un icono de lupa.
  3. Una línea separadora.
  4. `[E-CERO]`, en rojo suave.
- **Móvil:** el mismo menú, con `[E-CARGAR]` al principio.

### 3.2 Calendarios arrancados

**Cómo se llenan**
- Se guardan solos al arrancar el calendario (`1_la_app.md`, 5.3).

**Panel `[H-BOTON]`**
- Arriba, los botones `[H-AÑADIR]` y `[H-COMPARAR]` (activo si hay al menos uno).
- Una fila por calendario, `[H-FILA]`, con los botones `[H-VER]`, `[H-DESCARGAR]` y `[H-QUITAR]` (este último con `[H-QUITAR-CONFIRMA]`).
- Si no hay ninguno: `[H-VACIO]`.

**Añadir calendarios arrancados**
- Permite elegir uno o varios Excel a la vez.
- Las preguntas `[H-SUSTITUIR]` (botones `[H-SUSTITUIR-SI]` y `[H-SUSTITUIR-NO]`) se resuelven una tras otra.
- Si un archivo es del calendario actual, avisa con `[H-ES-EL-ACTUAL]`.
- Al final, `[H-RESUMEN]`.

**Ver (modo consulta)**
- Toda la app pasa a mostrar ese calendario con las mismas pestañas, en solo lectura.
- **Arriba, una franja fija** de otro color (gris azulado), `[H-CONSULTA]`, con el botón `[H-VOLVER]`.
- **Campos y botones:** los campos salen desactivados y se ocultan los botones que cambian datos (Crear tarea, Repetir, Vaciar, Guardar, Añadir tarea, cambiar estado, Arrancar calendario, Mis datos y editar indicadores y ajustes).
- **Tarjetas:**
  - Las tarjetas vacías muestran solo el día y no se pueden tocar.
  - Las que tienen contenido abren su panel en solo lectura, con un único botón `[H-CERRAR]`.
- **Lo que no se muestra:** avisos, marcas ámbar, la franja de fin de ciclo, el recordatorio de descarga ni Primeros pasos.
- **Barra de arriba:** se ocultan Descargar, Cargar y Más.
- **Lo que sí funciona:** «Ver como tabla», en solo lectura, y los botones de copiar para la IA.
- **Al entrar,** el Calendario se abre en la Semana 1.

**Comparar mis indicadores**
- Tabla `[H-COMPARAR-TITULO]`, con una fila por indicador.
  - Los indicadores se unen por su nombre, sin distinguir mayúsculas ni tildes.
  - Se ignoran los que no tienen nombre.
  - Si un calendario tiene dos con el mismo nombre, se usa el que tenga datos.
- Una columna por calendario arrancado, del más antiguo al más reciente, con sus fechas, y al final `[H-COMPARAR-ACTUAL]`.
- En cada celda, el último dato apuntado y debajo, en pequeño, la meta. Si no hay, un guion.
- La primera columna queda fija y la tabla se desplaza de lado.
- Debajo, la nota `[H-COMPARAR-NOTA]`.

**Empezar de cero:** si hay calendarios arrancados, después de `[E-CERO-CONFIRMA]` pregunta `[E-CERO-ARRANCADOS]`, con `[E-CERO-SI]`, `[E-CERO-NO]` y `[C-CANCELAR]`.

### 3.3 Buscador

**Dónde**
- Se abre desde `[B-BOTON]`, en el menú «Más», como un panel.

**El panel**
- Campo de texto `[B-CAMPO]`.
  - Busca a partir de 2 letras, sin distinguir mayúsculas ni tildes, y por partes de palabra.
  - En las publicaciones busca en: Tema o pieza, Dónde está, Fecha que importa, Hora prevista, Canal, Tipo, Objetivo, Enfoque y Formato.
  - En las tareas busca en: Tarea, Detalle y Responsable.
- Filtros con botones: Canal, Tipo, Objetivo, Enfoque y Formato.
  - Dentro de un filtro vale cualquiera de las opciones marcadas; entre filtros, tienen que cumplirse todos.
  - Las tareas se filtran por su publicación; las que no tienen publicación solo salen al buscar por texto sin filtros.
  - Botón `[B-QUITAR-FILTROS]`.
- Interruptor `[B-ARRANCADOS]`, encendido por defecto.

**Resultados**
- Arriba, el recuento `[B-RECUENTO]`.
- Dos grupos, `[B-GRUPOS]`, ordenados de lo más reciente a lo más antiguo.
- Cada resultado lleva su origen `[B-ORIGEN]` en pequeño, y el texto buscado sale en negrita.
- Mensajes: sin texto ni filtros, `[B-VACIO]`; sin resultados, `[B-SIN-RESULTADOS]`.

**Al tocar un resultado**
- **Si es del calendario actual:** se cierra el buscador, se va a su pestaña y a su semana, y se abre su panel.
- **Si es de un calendario arrancado:** se abre en modo consulta, en su semana, con el panel en solo lectura. La franja de consulta lleva además `[H-VOLVER-BUSQUEDA]`, que vuelve a abrir el buscador con el mismo texto, filtros y resultados.

### 3.4 Pedir a la IA

**Copiar para la IA (una publicación)**
- Botón `[IA-PUBLICACION]` en la fila de botones secundarios del panel de una publicación, activo con Canal y Tipo.
- Copia el texto de `1_la_app.md`, apartado 7, sin petición. Después muestra `[G-COPIADO]`.
- Si el navegador no deja copiar, el texto aparece en un recuadro ya seleccionado, con `[G-NO-COPIA]` y `[H-CERRAR]`.

**Copiar esta semana para la IA**
- Botón secundario `[IA-SEMANA]`, debajo de las 8 tarjetas.
- Si la semana no tiene publicaciones, muestra `[C-SEMANA-VACIA]` y no abre nada.
- Si las tiene, abre el panel de peticiones con las peticiones fijas para la semana (`3_textos.md`).

**Analizar mis datos con la IA**
- Botón `[IA-ANALISIS]` en la cabecera de Indicadores, junto a `[G-TABLA]`.
- Abre el panel de peticiones con las peticiones fijas para el análisis y dos casillas marcadas por defecto: `[IA-INCLUIR-PUBLICACIONES]` e `[IA-INCLUIR-AJUSTES]`.
- Las peticiones de análisis llevan siempre al final la línea fija `[IA-LINEA-FIJA]`, menos «Solo los datos».

**El panel de peticiones `[IA-PANEL-TITULO]`**
- Muestra la lista de peticiones: las fijas, las que haya guardado la persona y, la última, `[IA-OTRA]`. Cada una con su título y, debajo, en pequeño, su texto completo.
- Al elegir «Otra» aparece:
  - un cuadro de texto, de hasta 500 caracteres;
  - la casilla `[IA-GUARDARLA]`, marcada por defecto.
- Botones `[IA-COPIAR]` y `[IA-CANCELAR]`.
  - «Copiar» copia la petición, una línea en blanco y los datos.
  - Si la casilla de «Otra» está marcada, además guarda la petición en su lista: «Petición de semana» o «Petición de análisis».
- En modo consulta, la casilla no aparece y nunca se guarda.

**Mis opciones:** se añaden las dos listas de peticiones.
- Muestran solo las añadidas por la persona, con su título corto y su botón para quitarlas.
- Si no hay ninguna: `[O-PETICIONES-VACIA]`.

### 3.5 Comprobación de la fase 3

- Arrancar el calendario: aparece en `[H-BOTON]`.
- «Ver» ese calendario y volver.
- Copiar una semana con una petición y pegarla en el chat de IA.
