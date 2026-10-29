# Visor del sistema de Pronto · estado

**Publicado** el 2026-10-29: `pronto-visor` entró en `main` por fast-forward (`64204fa..8fbf00b`) y Vercel lo desplegó en https://www.ggdtype.design/casos/pronto/sistema y https://www.ggdtype.design/en/cases/pronto/system. Detalle en «Publicación».

## Qué hay hecho

| Commit | Qué |
|---|---|
| `3b08590` | Trabajo en curso apartado de `caso-pronto`: `figma-export.json`, el flag `sinIndexar`, la ruta del visor y la variante enlace de `Puerta.astro`. |
| `8b69df7` | Fase 2. Tokens (`scripts/tokens-pronto.mjs` → `pronto-tokens.css`), la página con barra, interruptor Claro / Oscuro e índice, y la parte 01 (Color, Layout, Sizing, Tipografía, Elevación, Tokens). Tarjeta «Pronto en Figma» en la sección 5 del caso (movida a la 6 en `a64d858`). Roboto de 400 a 900 y slot `cabeza` en `BaseLayout` para precargarla. |
| `ce57844` | Fase 3. Los quince componentes y el patrón de cabecera. Parámetros opcionales `resultado` y `nota` en `src/lib/arana.ts`. Reescrituras sin dos puntos, «Radio button…», «Carga de archivos» / «File upload» y los grises y el azul de la guía subidos a AA. |
| `0c336d7` | Autorrevisión de la fase 3: medidas de los componentes ajustadas a sus frames. |
| `450681a` | Limpieza: el procedimiento de export de Figma (SVG y tokens con `use_figma`) en `private/media/README.md`, y `tokens-pronto.mjs --comprobar` dentro de `caminos.mjs`. |
| `7f70b5d` | Revisión: la muestra de la cabecera de página, fijada en claro en tema oscuro con su nota, y «Section messages» y «Page headers» en EN. |
| `a64d858` | La tarjeta «Pronto en Figma» pasa de la sección 5 al final de la sección 6 («Qué me llevo» / «What I take away»), tras su último párrafo y antes del «volver arriba». En la 5, el primer párrafo sigue directo con el 04 (24 px, la separación normal entre párrafo y figura). Un artefacto que cierra la prosa ya no suma sus 24 px de abajo (`.artefacto-en-prosa:last-child` en `artefacto.css`; solo pasa con esta tarjeta), así que la sección acaba como las demás. `caminos.mjs` comprueba la posición; probado que falla con la tarjeta en su sitio antiguo. |
| `8c02549` | Cambios del frame «Cuerpo» de la recreación en Figma (`PCTIUMrs0ImVqiETl3EyxK`, nodo `4149:12148`) llevados a la web. Detalle en «Recreación en Figma». |
| `cbbfe1c` | Fuera el interruptor Claro / Oscuro (marcado, script, textos ES / EN), la nota «… no tiene versión oscura definida» y el fijado en claro de Cabeceras. La guía va siempre en claro. |
| `39c3b01` | Márgenes y anchos del frame raíz «Visor web · 1440» (`4149:12134`): 96 a los lados a 1440, escalones por debajo, contenido fijo y centrado por encima, y los ajustes de medidas que no cuadraban. |
| `f61e883` | El contenido de los escenarios, centrado. |
| `e1aaaf8` | `space/11` y `space/14` salen de Spacing (a la colección «Visor» de Figma); export reimportado. |
| `4ff3f9e` | Color vuelve a 120 a los lados (en Figma y en la web), como la portadilla de Fundamentos: el 120 era cambio tuyo en el frame, no un error. 968 de contenido por encima de 1440. Detalle en «Color, otra vez a 120». |
| `db31b21` | La barra del visor dice solo «Pronto» (antes «Pronto en Figma» / «Pronto in Figma»), en la web y en el frame de Figma (`4149:12141`, sigue centrado). El `<title>` de la pestaña y la tarjeta del caso siguen con «Pronto en Figma» / «Pronto in Figma». |
| `e7a4012` | El botón «Abrir modal» va a la izquierda, alineado con los textos de la tarjeta (web y Figma). Check y guion del checkbox con la geometría del componente original y centrados en la caja (web y Figma). Detalle en «Modal y checkbox». |
| `e238dd9` | El círculo central de las arañas de Spider, sin relleno (antes blanco): se ve el fondo del escenario y queda su trazo. En Figma, el Vector del círculo de las tres variantes de Spider (`4179:12831`, `4179:12870`, `4179:12911`), sin relleno; las instancias lo heredan. Las arañas de Perfiles siguen con el disco blanco. |
| `8fbf00b` | Fuera el último comentario que hablaba del tema oscuro (casillas de Checkbox). Es el commit publicado. |

El bloque 2 (textos en inglés de los componentes) no tiene commit propio: las traducciones ya entraron con la fase 3 (`ce57844`). La tabla está más abajo.

Comprobado en `e238dd9`: `npm run check` sin errores, `scripts/caminos.mjs` en verde, sin scroll horizontal a 390, 768, 1024, 1440 y 1909 en los dos idiomas.

Comprobado en `e1aaaf8`: `npm run check` sin errores, `scripts/caminos.mjs` en verde (incluida la comprobación de tokens), sin scroll horizontal a 390, 768, 1024, 1440 y 1909 en los dos idiomas, título de la barra centrado (desvío 0 px), sin interruptor ni notas en el DOM, y la tabla de medidas de «Medidas contra el frame raíz». En `8c02549`, sin scroll a 1440 y 390. Antes, en la fase 3: también a 1024 y 768, sin errores de JS, con teclado, sin JS y con movimiento reducido; las arañas de Perfiles, idénticas byte a byte tras el cambio en `arana.ts`.

## URLs locales

Servidor de desarrollo en `http://localhost:4321`.

- Caso ES: http://localhost:4321/casos/pronto
- Caso EN: http://localhost:4321/en/cases/pronto
- Visor ES: http://localhost:4321/casos/pronto/sistema
- Visor EN: http://localhost:4321/en/cases/pronto/system

## Textos de los componentes, ES / EN

Marcadas con ⚑ las que me hicieron dudar. Ya revisadas: dos cambiaron (marcadas «revisado») y el resto se queda como está. El contenido de dentro de los componentes es UI de Panorama y no se traduce; no está en la tabla.

| ES | EN |
|---|---|
| PARTE 02 · Componentes | PART 02 · Components |
| La biblioteca, organizada por propósito. Se muestran las piezas documentadas en su forma definitiva, con sus variantes y estados, tal como viven en la librería compartida con desarrollo. | The library, organised by purpose. The documented pieces are shown in their final form, with their variants and states, as they live in the library shared with development. |
| PARTE 03 · Patterns | PART 03 · Patterns |
| Composiciones recurrentes que combinan varios componentes para resolver una misma necesidad en toda la plataforma. | Recurring compositions that combine several components to meet the same need across the platform. |
| Componentes · Patrones (índice) | Components · Patterns |
| Acciones | Actions |
| Contenedores | Containers |
| Selección | Selection |
| Comunicación | Communication |
| Navegación | Navigation |
| Introducción de texto | Text input ⚑ (¿«Input»?) |
| Carga de archivos | File upload |
| Visualización de datos | Data visualisation |
| Estructura | Structure |
| Botones | Buttons |
| Botón primario en sus cinco estados (reposo, hover, foco, pulsado y deshabilitado) sobre fondo claro y fondo oscuro, con las especificaciones de padding para texto, texto + icono e icono. | Primary button in its five states (rest, hover, focus, pressed and disabled) on light and dark backgrounds, with padding specs for text, text + icon and icon. |
| Diálogo modal para confirmaciones y tareas puntuales sin salir de la pantalla. Se compone siempre de cabecera, contenido y pie, y varía en dos ejes independientes, el tamaño del contenedor y la disposición del aviso en pie o cabecera. | Modal dialog for confirmations and one-off tasks without leaving the screen. It always has a header, content and footer, and varies along two independent axes, the container size and whether the notice sits in the footer or the header. |
| Tamaños | Sizes |
| Tres anchos fijos según la densidad de la tarea. La altura se adapta al contenido. | Three fixed widths depending on how dense the task is. The height adapts to the content. |
| Grande · Mediano · Pequeño | Large · Medium · Small |
| Contenido | Content |
| La misma estructura admite tres disposiciones, según haga falta un aviso y dónde deba leerse. | The same structure allows three layouts, depending on whether a notice is needed and where it should be read. |
| solo acciones en el pie | actions only in the footer |
| aviso en el pie, junto a las acciones | notice in the footer, next to the actions ⚑ («notice» por «aviso») |
| aviso en la cabecera, junto al cierre | notice in the header, next to the close button |
| Abrir un modal | Open a modal |
| Cerrar (nombre accesible del cierre del modal) | Close |
| Tarjeta de contenido con cabecera, cuerpo y acciones, en cuatro estilos de contorno y relleno. Cada estilo se muestra en sus cinco estados. | Content card with header, body and actions, in four outline and fill styles. Each style is shown in its five states. |
| contorno · contorno + relleno · relleno · con sombra | outline · outline + fill · fill · with shadow |
| Chips de persona, con avatar opcional y botón para quitar, en tres tamaños y sus variantes de estilo. Se usan para mostrar y gestionar las personas seleccionadas. | Person chips, with an optional avatar and a remove button, in three sizes and their style variants. They're used to show and manage the people selected. |
| Mensajes en sección | Section messages (revisado) |
| Mensajes contextuales que aparecen dentro de una sección para informar, confirmar o advertir. Hay cinco variantes de color (azul, verde, amarillo, morado y rojo), en estados plegado y desplegado. | Contextual messages that appear inside a section to inform, confirm or warn. There are five colour variants (blue, green, yellow, purple and red), in collapsed and expanded states. |
| Indicador de progreso por pasos para procesos guiados, como el setup de un perfil o una evaluación. | Step-by-step progress indicator for guided processes, such as setting up a profile or an assessment. |
| Menús y listas | Menus and lists |
| Menú desplegable y sus ítems. Cada fila combina un texto principal con una descripción secundaria; el menú admite cabecera de contexto y selección. | Dropdown menu and its items. Each row combines a main text with a secondary description; the menu allows a context header and selection. |
| Menú · con y sin cabecera | Menu · with and without header |
| Casilla de verificación en sus estados sobre fondo claro y oscuro, incluyendo seleccionado, indeterminado y deshabilitado. | Checkbox in its states on light and dark backgrounds, including checked, indeterminate and disabled. |
| Sin marcar · Marcada · Indeterminada · Deshabilitada · Con error (nombres accesibles, ocultos) | Unchecked · Checked · Indeterminate · Disabled · With error |
| Botón de opción para selección única dentro de un grupo, en todos sus estados. | Radio button for a single choice within a group, in all its states. |
| Ejemplo de grupo de opciones (nombre del grupo, oculto) | Example option group ⚑ |
| Opción 1 · Opción 2 · Opción 3 · Opción deshabilitada (ocultos) | Option 1 · Option 2 · Option 3 · Disabled option |
| Fila de menú con interruptor, en sus dos estados, desactivado (false) y activado (true). | Menu row with a switch, in its two states, off (false) and on (true). |
| Botón circular que abre el emoji picker para asignar un icono, en sus cuatro estados (vacío, con icono, hover y seleccionado). | Round button that opens the emoji picker to assign an icon, in its four states (empty, with icon, hover and selected). |
| Campos de texto | Text fields |
| Campo de búsqueda del sistema. Los campos de texto completos viven dentro de los flujos documentados; aquí se muestra la pieza base. | The system's search field. The full text fields live inside the documented flows; here the base piece is shown. |
| Gráfico radar sobre un conjunto de variables, en sus tres estados. Vacío, con el rango del perfil y con el resultado del participante sobre ese rango. Es la visualización central de los informes y los perfiles. | Radar chart over a set of variables, in its three states. Empty, with the profile range and with the participant's result over that range. It's the central visualisation of the reports and the profiles. |
| Spider vacío · Spider con el rango del perfil · Spider con el resultado del participante sobre el rango (títulos accesibles) | Empty spider · Spider with the profile range · Spider with the participant's result over the range |
| Zona de arrastrar y soltar para subir archivos (Excel/CSV o imágenes). Se muestra en sus estados de interacción; los estados de carga (error, aviso, éxito) se resuelven con mensajes asociados. | Drag-and-drop area to upload files (Excel/CSV or images). It's shown in its interaction states; the upload states (error, warning, success) are handled with associated messages. |
| en reposo | at rest |
| Línea de 1 px que agrupa contenido y crea jerarquía. Se usa solo cuando el espacio en blanco no basta para separar. Tres colores sólidos y variantes con transparencia; tres usos según el anclaje. | A 1 px line that groups content and creates hierarchy. It's used only when white space isn't enough to separate. Three solid colours and variants with transparency; three uses depending on the anchor. |
| Colores · Usos | Colours · Uses |
| Separación fuerte entre secciones principales o elementos independientes; recorre todo el ancho. | Strong separation between main sections or independent elements; it runs the full width. |
| Separa contenido relacionado dentro de una sección; sangrado por la izquierda. | Separates related content within a section; indented from the left. |
| Inset con ancla | Inset with anchor ⚑ (¿«Anchored inset»?) |
| Para listas con icono o avatar. Alineado con el título, deja hueco al elemento de anclaje. | For lists with an icon or avatar. Aligned with the title, it leaves room for the anchor element. |
| Cabeceras | Page headers (revisado) |
| Cabecera de página con título, estado o guía rápida, y las acciones principales alineadas a la derecha. Da contexto y punto de entrada a las acciones de cada pantalla. | Page header with a title, status or quick guide, and the main actions aligned to the right. It gives context and an entry point to each screen's actions. |

## Recreación en Figma

La página «PRONTO · Visor web» del archivo TKT-pronto recrea el visor en auto-layout, con variables, estilos «Visor/…» y los 15 componentes como componentes de Figma. Desde `39c3b01`, el frame raíz «Visor web · 1440» (nodo `4149:12134`, barra incluida) es la fuente de verdad del visor en maquetación, textos, orden, medidas y componentes; los valores del sistema siguen saliendo de `figma-export.json`.

### Medidas contra el frame raíz (`39c3b01`, `f61e883`, `e1aaaf8`)

Medido a 1440 con `use_figma` (solo lectura, `absoluteBoundingBox`, paddings y gaps de cada contenedor) y en la web con `getBoundingClientRect` y `getComputedStyle`, emparejando contenedores por nombre hasta tres niveles. Tolerancia, 1 px.

| Sección | Antes, contenedores que no cuadraban | Después | Lo que queda |
|---|---|---|---|
| Barra | 1 | 1 | «Volver al caso» 117 frente a 115: Geist dibujado por Figma y por Chrome |
| Índice | 7 | 5 | Enlaces de 35 frente a 34,5 (interlineado de Geist); el alto total del índice en Figma es el de la columna |
| Color | 3 | 2 | Paletas 1200 frente a 1189 (1 px por fila de muestras) |
| Layout | 7 | 0 | |
| Sizing | 20 | 0 | |
| Tipografía | 33 | 9 | Tablas de Estilos de 1 a 4 px más altas en la web (interlineado normal de Roboto) y emparejamiento desplazado entre tablas |
| Elevación | 10 | 0 | |
| Tokens | 4 | 0 | |
| Botones | 9 | 1 | Chip del grupo a 1 px (ancho del título) |
| Modal | 26 | 2 | Chip a 1 px; escenario 6 px más bajo (textos de los modales) |
| Cards | 15 | 5 | Cards de 80 en la web frente a 82 en dos muestras de Figma |
| Tags | 26 | 4 | Tags a 1 px por el ancho de los textos |
| Mensajes en sección | 20 | 0 | |
| Stepper, Menús y listas, Checkbox, Radio, Toggle, Component picker, Campos de texto | 52 | 0 | |
| Spider | 7 | 5 | Cada araña 250,5 en Figma frente a 246,6 (el SVG importado en Figma mide 417 x 250,5) |
| Media Drop | 10 | 1 | Chip a 1 px |
| Dividers | 6 | 3 | 2 px en la segunda lista (interlineado) |
| Cabeceras | 4 | 0 | |
| Total | 258 de 290 | 38 de 291 | Ninguno por encima de 12 px |

Cambios en la web, por regla. Lo que era cambio tuyo en Figma (anchos de texto, márgenes, escala) lo sigue la web; lo que era un error mío al recrear se corrige en Figma.

| Qué | Figma | Web antes | Web ahora |
|---|---|---|---|
| Padding lateral de las secciones | 96 (120 la portadilla de Fundamentos y Color) | `clamp(24px, 6vw, 96px)`, 86,4 | 96 y 120 |
| Color | 120 a los lados | 120 | 120, como la portadilla (`4ff3f9e`). En `39c3b01` lo pasé a 96 en los dos sitios por error: el 120 era cambio tuyo |
| Más ancho que 1440 | | el contenido crecía | se queda en 1016 (968 la portadilla y Color) y se centra en su columna |
| Por debajo de 1440 | | clamp continuo | 64 por debajo de 1440, 48 por debajo de 1024, 24 a 760 o menos (la portadilla y Color, 96, 64 y 24); compactas, 64, 48 y 24 |
| Índice | padding 32 / 24, enlaces 8 x 12 | 32 16 32 24, enlaces 6 x 10 | 32 / 24, 8 x 12 |
| Barra | sin línea debajo | línea `neutral-300` | sin línea |
| Escenario | 40 | 43,2 | 40 (16 a 760 o menos) |
| Doc de Botones | 64 | 72 | 64 |
| Mensaje en sección | 24 a la izquierda | 16 | 24 |
| Cabecera y sus botones | 24; botones 8 x 12 | 22; 7 x 11 | 24; 8 x 12 |
| Lista de Dividers | 40 a los lados | 0 (el reinicio de `ul` lo anulaba) | 40 |
| Textos de sección | 704 (881 en Elevación y Tokens) | 880 | 704 y 881 |
| Texto de la portadilla de Fundamentos, de «Variables semánticas», del bloque de Estilos y de los pesos | 704 | 820 o sin límite | 704 |
| Texto de las portadillas de Componentes y Patrones | 821 | 820 | 821 |
| Estilos | 24 entre cabeza y tabla | 16 | 24 |
| Guías | misma altura, 24 hasta el ejemplo, 8 dentro | cada una la suya, 20, 6 | misma altura, 24, 8 |
| Interlineados | filas de 38 | 34 más la línea | 38, la línea sin alto |
| Tokens | filas de 49 | 52 (la muestra inline estiraba la línea) | 49 |

### Color, otra vez a 120 (`4ff3f9e`)

El 120 de Color era un cambio tuyo en el frame y en `39c3b01` lo traté como error. Deshecho en los dos sitios:

- Figma: el frame «Color» (`4150:12127`) vuelve a `space/14` (120) a izquierda y derecha, la misma variable que la portadilla de Fundamentos (`4149:12204`). Arriba y abajo siguen en `space/10` (64).
- Web: Color recupera `is-ancha`, y la regla de la portadilla (`.vs-banda.is-ancha`) se comparte con `.vs-seccion.is-ancha`. A 1440, 120; por debajo, los escalones de la portadilla (96, 64, 24); por encima, 968 de contenido centrado.

Medido a 1440 (Figma con `absoluteBoundingBox` y paddings; web con `getBoundingClientRect` y `getComputedStyle`, ES y EN iguales). x desde el borde izquierdo de la guía.

| Contenedor | Figma x · ancho · alto | Web x · ancho · alto | |
|---|---|---|---|
| Portadilla · Fundamentos | 0 · 1208 · 280, padding 72 / 120 / 64 | 0 · 1208 · 280, padding 72 / 120 / 64 | ✓ |
| Portadilla · Parte y título | 120 · 968 · 64 | 120 · 968 · 64 | ✓ |
| Portadilla · Texto | 120 · 704 · 56 | 120 · 704 · 56 | ✓ |
| Color | 0 · 1208 · 2618, padding 64 / 120, 64 entre bloques | 0 · 1208 · 2610, padding 64 / 120, 64 | ✓ ancho; −8 de alto |
| Color · Encabezado | 120 · 968 · 169 | 120 · 968 · 168,9 | ✓ |
| Color · Capas | 120 · 968 · 148 | 120 · 968 · 148,2 | ✓ |
| Color · Bloque Paleta tonal | 120 · 968 · 1283 | 120 · 968 · 1273 | ✓ ancho; −10 de alto |
| Color · Bloque Surface | 120 · 968 · 203 | 120 · 968 · 204 | ✓ |
| Color · Bloque Variables semánticas | 120 · 968 · 431 | 120 · 968 · 432 | ✓ |

Cuadran en x y en ancho. Los 10 px del bloque de la paleta (y los 8 de Color) son la diferencia que ya estaba anotada: las paletas miden 1200 en Figma y 1189 en la web, 1 px por fila de muestras. El alto de Color en la web es el mismo antes y después del cambio (2610,1). A 1920, portadilla y Color llevan 360 a cada lado y 968 de contenido; Layout, 336 y 1016.

### Modal y checkbox (`e7a4012`)

- **«Abrir modal»**, a la izquierda: empieza en x 409 a 1440, igual que los subtítulos y los rótulos de la tarjeta (65 a 390). En Figma, «Muestra accion» (`4171:12331`) pasa a `primaryAxisAlignItems` MIN.
- **Check y guion**, con la geometría del componente original («Check box def», `43:17307`, en la página PRONTO): el check es su trazado (relleno y trazo de 1, 8,89 x 7,06) y el guion, 10 x 1,5; los dos con el centro en el de la caja de 16. En la web van como máscara sobre la caja entera (`inset: -1px`), así que se ajustan a píxeles junto con el borde y no por separado. En Figma, el Vector de «Estado=Marcada» (`4176:12896`) toma el trazado original con relleno ligado a la misma variable que el trazo, y el Guion (`4176:12905`) pasa a 10 x 1,5 en 3 / 7,25. Las instancias del frame lo heredan.

Hueco entre el interior del borde y la marca, medido en píxeles pintados en Chrome (izquierda / derecha / arriba / abajo):

| | Antes | Después |
|---|---|---|
| Check a 1× | 3 / 3 / 3 / 4 | 2 / 2 / 3 / 3 |
| Check a 2× | 3 / 3 / 3,5 / 4,5 | 1,5 / 2 / 2,5 / 2,5 |
| Check a 4× | 3 / 3 / 3,75 / 4,5 | 1,75 / 1,75 / 2,75 / 2,75 |
| Guion a 1440 (1×–4×) | 3 / 3 / 7 / 6 | 2 / 2 / 6 / 6 (6,25 / 6,25 a 4×) |

El medio píxel de la izquierda del check a 2× es el suavizado de la punta.

### Saltos de línea y diferencias de alto

Tipografía (−67), Sizing (+59), Color (−33) y Layout (−25) venían de tres cosas:

1. Los textos que en Figma van a 704 (tu cambio) en la web iban a 880 u 820: menos líneas y menos alto. Corregido en la web.
2. Sizing: en la recreación copié las filas de espacio sin su alto mínimo de la web (34 con 6 entre filas) y Figma las dejó en 24 con 8. Como 24 y 8 están en la escala y es lo que enseña el frame, la web pasa a 24 y 8 y en Figma los textos se centran en la fila, como en la web.
3. Interlineado automático de Roboto: Figma y Chrome lo calculan con 1 o 2 px de diferencia en algunos textos. Es lo que queda en la tabla (Tipografía, Cards, Spider, Dividers) y no se corrige: fijar interlineados a mano para cuadrar 1 px cambiaría los estilos de texto del sistema.

### Centrado en los escenarios

Todo lo que va dentro de un escenario o de un panel de muestra va centrado en horizontal, en Figma (`counterAxisAlignItems` CENTER en los 16 escenarios y paneles verticales; Tags y el panel de Menús, `primaryAxisAlignItems` CENTER) y en la web. Los títulos, chips y textos de la cabeza de cada tarjeta siguen a la izquierda, y también los rótulos y subtítulos de dentro del escenario («Small · …», «Standard», los títulos de Modal): son texto de cabecera, no muestra.

- Cambian: Modal (los modales de 500, 750 y 790; el botón «Abrir modal» también, hasta que en `e7a4012` pasó a la izquierda), Tags, Mensajes en sección, Stepper, Menús y listas y Component picker.
- Ya estaban centrados o llenan el ancho, sin cambio: Botones, Cards, Checkbox, Radio, Toggle, Campos de texto, Spider, Media Drop, Dividers y Cabeceras.
- Component picker: el bloque se centra, pero sus filas siguen alineadas entre sí a la izquierda para que los iconos queden en columna.

### Cambios en Figma de esta ronda

- Barra: fuera la copia invisible de «Lado izquierdo» (opacidad 0). El título es absoluto, centrado en la barra con restricción Center, sin relleno.
- Cabeceras: fuera el envoltorio «Muestra fijada en claro» con la nota oculta, y la cabecera ya no fuerza el modo Light.
- Color: 96 a los lados, con `space/12`. Deshecho en `4ff3f9e`: vuelve a 120, con `space/14`.
- `space/11` (72) y `space/14` (120): nuevas en la colección «Visor» (alcance Gap), los tres paddings superiores de las portadillas y los laterales de la portadilla de Fundamentos van a ellas, y las de Spacing se borran (Spacing vuelve a 15). En la web, `--vs-space-11` y `--vs-space-14` en `pronto-visor.css`.
- Líneas devueltas, con `ui/border`: filas de las seis tablas (trazo superior de 1 que ocupa alto, como el borde de la web), separadores de Interlineados (trazo interior sin alto), línea inferior de la cabecera del esqueleto. La línea bajo «Standard» de Botones, un rectángulo de 1 con `neutral/90`, como `.pt-doc-linea`. Los bordes de botones y campos ya coincidían: en la web el botón no lleva borde y el buscador tampoco; Checkbox, Radio, Media Drop, Modal, Divider, Menú y Stepper ya tenían su trazo.
- Sizing: los textos de cada fila, centrados en vertical.

### ⚑ Sin aplicar

Nada de esta ronda. Los dos puntos de la anterior (la barra a medias y `space/11` / `space/14` en Spacing) quedan resueltos arriba.

### Cambios del frame aplicados (`8c02549`)

| Sección | Cambio |
|---|---|
| Portadillas | Fuera «PARTE 01» y «PARTE 03» («PARTE 02» sigue). Padding 72 arriba y 64 abajo. Fundamentos, 120 a los lados. Título 56/64 sin interletraje negativo; la etiqueta, interletraje 1. |
| Color | Fuera el antetítulo. Padding 64 / 120. 64 entre bloques. «Capa 1/2» en vez de «CAPA 1/2», sin interletraje. Usos de Yellow, Purple, Orange, Aqua, Pink y Brown, «Data». |
| Layout, Sizing | Fuera el antetítulo. Padding 64 arriba y abajo. |
| Tipografía | Fuera el antetítulo. Padding 64 arriba y abajo, 64 entre bloques; encabezado y familia a 32. Pesos a 16 del texto. Estilos: cabeza y primera tabla a 32, tablas a 64; filas de Heading, Tagline y Subtitle con 24 arriba y abajo. Guías a 24 del título; Interlineado, lista a 24 del texto. |
| Elevación, Tokens | Fuera el antetítulo. |
| Tarjetas (Componentes y Patrones) | Padding 64 arriba y abajo. |
| Estilos Visor | Título de sección 40/52,9 sin interletraje; texto de sección 15/25; texto de capa 12/18,1; Visor/Color/Superficie en Regular (nombres de superficie, «Título» del ejemplo, niveles de elevación y primera columna de Tokens). |
| Tokens del sistema | Nuevas `space/11` (72) y `space/14` (120) en Spacing, sin nombre en código: el generador les da `--space-11` y `--space-14`. |

Textos nuevos en inglés: «Capa 1» → «Layer 1», «Capa 2» → «Layer 2», «Data» → «Data».

### Decidido por mí (frame «Cuerpo», `8c02549`)

1. El export (`tokens-pronto.figma.js`) solo trae las colecciones y estilos del sistema; Sitio, Visor y los estilos «Visor/…» son de la recreación. Por el límite de 48 KB de `use_figma`, se lanza en dos llamadas (Primitives en una, el resto en otra).
2. Desde `39c3b01` las medidas ya no van con `clamp()`: a 1440 son las del frame y por debajo bajan a escalones de la escala.

### Diferencias que quedan con el frame

- Las de interlineado de la tabla de medidas (1 a 12 px).
- Sombras sustituidas por estilos de elevación, radios sin variable y el marcador del buscador en Roboto: la web mantiene lo suyo.

## Decidido por mí

1. **Dos puntos que no estaban en tu lista.** Tipografía, «…según su función: Heading, Tagline…», pasa a paréntesis («…según su función (Heading, Tagline, Subtitle, Body y Button)»), y lo mismo en EN. Modal, «…en dos ejes independientes: el tamaño…», pasa a coma. Mismo criterio que tus reescrituras.
2. **Grises de la guía a `neutral/30`.** El siguiente paso de la rampa, `neutral/40`, es más claro que `neutral/50` (el error de la rampa) y no llega a AA; el primer tono de verdad más oscuro es `neutral/30` (9,3:1). Sube más de lo justo, pero no hay otro en esa rampa.
3. **Mismo criterio de contraste para otros dos textos de la documentación.** «Roboto» en la tarjeta de la familia (el mismo azul que «CAPA 1», a `primary/40`) y la etiqueta del grupo «Visualización de datos» (`aqua/30` a `aqua/20`).
4. **Muestras a tamaño real.** Varias tarjetas de Figma enseñan la documentación de la librería reducida (botones al 78,5 %, cards al 65,7 %, mensajes al 63,9 %); se ha deshecho la reducción.
5. **Botones.** El de «Rest» es un botón de verdad (hover, foco con teclado y pulsado toman los estados del archivo) y el de «Disabled», uno deshabilitado; Hover, Focused y Pressed se enseñan fijos. La fila oscura es fija, como en el frame: el botón usa primitivas, no roles.
6. **Toggle estático.** El archivo solo dibuja el interruptor apagado (en la fila `true`); no hay estado encendido que enseñar, así que no se inventa.
7. **Checkbox y radio.** Interactivos y nativos, en sus variantes claras (desde `cbbfe1c` no hay tema oscuro). Les puse nombres accesibles ocultos (están en la tabla).
8. **Modal.** El Mediano se pinta a 850, que es lo que mide el frame, con su rótulo de 700. Los anchos son máximos: en pantallas estrechas el modal Grande se encoge al escenario. El modal de verdad usa el ancho del Mediano.
9. **Iconos redibujados.** Los iconos de Material, Clarity y Akar de los componentes van como SVG en línea con la misma forma, tamaño y color, en vez de exportarlos uno a uno.
10. **Foto de los tags.** Es tu foto; uso `/images/avatar.webp`, la del sitio, en vez de exportar la del archivo.
11. **Valores de muestra del Spider.** Rango y resultado aproximados al dibujo del frame (escala 1 a 5).
12. **Lo que sigue a los roles.** Donde el archivo enlaza un rol (borde de Media Drop, texto de la cabecera, azul y fondo de los mensajes) se usa el rol, en su valor claro; el resto son primitivas o valores sueltos.
13. **Bordes morados discontinuos.** Los que salen en las capturas de Figma alrededor de los conjuntos de variantes son de la interfaz de Figma, no del diseño; no se reproducen.
14. **Lighthouse con movimiento reducido.** Con la animación de entrada, Chrome sin interfaz no detecta el LCP; todas las pasadas se hacen con `--force-prefers-reduced-motion`, antes y después, para que sean comparables.

## Sin tema oscuro

Desde `cbbfe1c` el visor no tiene interruptor: la guía va siempre en claro. `pronto-tokens.css` sigue generando el bloque `.pronto[data-tema="oscuro"]` (lo genera `tokens-pronto.mjs` y lo comprueba `caminos.mjs`), pero nada lo activa. La comparación Light / Dark de «Variables semánticas» lleva sus hex escritos, sacados del export, y la tabla de Tokens enseña los valores claros. Con eso desaparecen la nota «… no tiene versión oscura definida» y el fijado en claro de Cabeceras (`7f70b5d`).

## Bloqueado

- **Anillo de foco en Safari.** Safari rechaza la automatización («Allow remote automation» desactivado). Si la casilla está marcada, hace falta `safaridriver --enable` con contraseña de administrador. Pendiente desde antes; lo dejamos para el final.

## Errores del archivo de origen (sin corregir)

Variables y roles:

1. `error/10` = `#EFF3FA` (igual que `neutral/95`); rompe la rampa, y `error/on-container` claro apunta a él (1,16:1).
2. `neutral/40` = `#8891A5` (igual que `secondary/60`), más claro que `neutral/50`.
3. `green/90` = `#00FEDD`, más saturado que el resto de la rampa.
4. `green/container` es `green/30` (oscuro) con `on-container` `green/10`: 1,83:1 en los dos temas.
5. Sin modo oscuro: Green, Yellow, Surface, `primary/text`, `primary/general-background`, `secondary/text`, `secondary/dark-divider` y los tres `ui/*`.
6. Green y Orange no tienen paso 99.
7. Valores duplicados: `primary/95` = `secondary/95`; `secondary/99` = `neutral/99` = `surface/base`.
8. Los roles `ui/*` se llaman en código igual que su primitiva (`--ui-border` apunta a `--ui-border`).

Estilos de texto:

9. Los 23 estilos locales no se aplican en ninguna parte de la página; todo usa la librería publicada.
10. Mismo estilo con dos nombres: «Subtitle 2 Underline» / «Underlined»; «Heading/Small Heading/Heading 5» / «Heading/Heading 5».
11. Interletraje en px en la librería y en % en local (Button/Medium, Heading 5).
12. En la tarjeta de interlineados, el par 20 px / 28 px no está en los tokens.

Frames de la guía:

13. El frame de la paleta no enseña `neutral/40` ni `error/10`.
14. Colores escritos a mano que no son variables: `#1E2536` y `#2E3950` (menú del esqueleto), `#1A1C22` (tarjeta del tema oscuro), `#E8EEFF`, `#EEDCFF`, `#CDF7EC` y `#FFE7E1` (etiquetas de grupo).
15. Textos de la documentación por debajo de AA (los subí, ver «Decidido por mí»).

Componentes:

16. Modal: el Mediano está rotulado 700 pero mide 850; las tres disposiciones miden 750. El título y los avisos (`#272F3E`) y el hueco de contenido (`#E6F7FF`, `#91D5FF`, `#1890FF`) son valores sueltos.
17. Botones: la especificación «Text» dice «Padding top/bottom: 24 px», pero el botón dibujado lleva 8. La descripción habla de fondo claro y oscuro y la card lo cumple con una fila oscura fija, sin variantes de tema.
18. Cards: Simple y Filled llaman «Rest» al primer estado y Outlined filled y Elevated «Default».
19. Tags: 23 variantes; falta Size=small, X=false, Secondary, Profile image=True. «small» en minúscula frente a «Big» y «Medium».
20. Mensajes: usan variables de la librería antigua (Verde 60 y 99, Yellow 80 y 95, Purple 30, Error 50 y 95, «Primary/Mid Primary 1», «Surface/Surface 1»); Verde 99 (`#F3FFFA`) no existe en las locales. Valores de variante «information»/«Information» y «success»/«Success».
21. Stepper: solo el estado base; sus colores (`#F5F7FB`, `#3F4759`, `#565E71`, `#A3ABC0`) van sueltos aunque coinciden con tokens.
22. Menú: propiedad «Tittle». Texto de muestra «asessors» (corregido en pantalla a «assessors», como pediste).
23. Toggle: la fila `true` dibuja el interruptor apagado; no hay estado encendido. Mezcla un componente local con una instancia de librería con nombre antiguo.
24. Component picker: tres nomenclaturas para los mismos estados (descripción, rótulos y variantes); el fondo `#FBFDFF` va suelto.
25. Campos de texto: solo la pieza base, sin foco ni error dibujados.
26. Spider: propiedad «type_congif» y «type_congif4»; anillos en `#B5BED1` (Gray 6, librería antigua).
27. Media Drop: estaba en el grupo «Introducción de texto» (ahora «Carga de archivos»); el borde del hover usa «Primary» de la librería antigua (`#005BBD`), que no es el `primary/primary` local (`#1075E1`).
28. Radio y Checkbox: «Dark mode=Yes» frente a «dark mode=yes».

## Pares por debajo de AA (sin corregir)

| Tema | Par | Contraste |
|---|---|---|
| Claro | `neutral/on-neutral` sobre `neutral/neutral` | 3,16:1 |
| Claro | `error/on-container` sobre `error/container` | 1,16:1 |
| Claro | `aqua/on-aqua` sobre `aqua/aqua` | 2,16:1 |
| Claro | `aqua/on-container` sobre `aqua/container` | 3,49:1 |
| Oscuro | `aqua/on-container` sobre `aqua/container` | 3,35:1 |
| Claro | `pink/on-pink` sobre `pink/pink` | 3,61:1 |
| Oscuro | `brown/on-brown` sobre `brown/brown` | 4,43:1 |
| Los dos | `green/on-container` sobre `green/container` | 1,83:1 |
| Los dos | `primary/mid-text` sobre `surface/surface` | 4,40:1 |
| Los dos | `secondary/text` sobre `surface/surface` | 4,37:1 |

Además, Lighthouse marca en el visor valores de componentes del archivo: el botón deshabilitado (`neutral/80` sobre `surface/2`; los deshabilitados están exentos), el hueco de contenido del modal (`#1890FF` sobre `#E6F7FF`), el «or» de Media Drop (`secondary/50` sobre blanco) y ocho números de muestras de la paleta en los que ni blanco ni tinta llegan a 4,5:1 (`secondary/50`, `neutral/50`, `error/50`, `yellow/50`, `purple/60`, `orange/50`, `aqua/30`, `brown/80`).

## Lighthouse móvil

Build de producción servida en local, tres pasadas y la mediana, con movimiento reducido.

| Página | Momento | Rend. | Accesib. | Buenas pr. | SEO | FCP | LCP | CLS | Peso |
|---|---|---|---|---|---|---|---|---|---|
| Visor | Antes de la fase 3 | 100 | 96 | 100 | 66 | 1210 ms | 1660 ms | 0 | 108 KB |
| Visor | Después de la fase 3 | 99 | 96 | 100 | 69 | 1357 ms | 1807 ms | 0 | 118 KB |
| /casos/perfiles | Antes de la fase 3 | 91 | 91 | 100 | 100 | 1212 ms | 3459 ms | 0 | 487 KB |
| /casos/perfiles | Después de la fase 3 | 87 | 91 | 100 | 100 | 1732 ms | 3986 ms | 0 | 487 KB |
| Visor | Antes de publicar, local (`8fbf00b`) | 94 | 96 | 100 | 69 | 2179 ms | 2704 ms | 0 | 273 KB |
| /casos/pronto | Antes de publicar, local (`8fbf00b`) | 87 | 100 | 100 | 100 | 2180 ms | 3755 ms | 0 | 707 KB |
| Visor | Publicado, producción (`8fbf00b`) | 100 | 96 | 100 | 69 | 1047 ms | 1496 ms | 0 | 122 KB |

Las dos filas locales de `8fbf00b` salen de la build servida con `python3 -m http.server`, que no comprime: por eso pesan y tardan más que las de antes y que producción, donde Vercel sirve comprimido. Producción con Lighthouse 12, tres pasadas iguales. La accesibilidad del visor (96) la resta solo el contraste de los números sobre las muestras de la paleta, que son los colores del sistema tal cual. El SEO del visor es bajo por el `noindex`, que es lo buscado. Lo de Perfiles es ruido: en la fase 3 no cambió nada de lo que carga (mismo peso, mismas arañas), y al repetirlo salieron 91, 87 y 87, con dos tiempos de pintado que se alternan.

## Publicación

Antes de publicar, en `pronto-visor`: Color a 120 en Figma y en la web, la tarjeta al final de la sección 6 en los dos idiomas, sin interruptor ni notas de versión oscura ni su JS (quedaba un comentario, quitado en `8fbf00b`). Árbol limpio, rebase sobre `main` sin cambios (ya salía de `64204fa`), `npm run check` con 0 errores, 0 avisos y 0 sugerencias, y `scripts/caminos.mjs` en verde en local con `tokens-pronto.mjs --comprobar`.

Merge por fast-forward y push: `main` en `8fbf00b`. Desplegado en unos 40 s.

En producción:

| Comprobación | Resultado |
|---|---|
| `caminos.mjs https://www.ggdtype.design` | Todo en orden, 150 ✓ |
| Tarjeta en /casos/pronto y /en/cases/pronto | Al final de la sección 6 («Qué me llevo» / «What I take away»), a /casos/pronto/sistema y /en/cases/pronto/system, `target="_blank"`, `rel="noopener"` |
| /casos/pronto/sistema y /en/cases/pronto/system | 200, `noindex`, fuera del sitemap |
| «Volver al caso» / «Back to the case» | /casos/pronto y /en/cases/pronto |
| Enlaces del visor | 23 en cada idioma, ninguno sale del suyo |
| Índice | Marca Color, Tipografía, Modal y Spider al llegar a cada una |
| Modal | Se abre, Escape lo cierra y el foco vuelve a «Abrir modal» |
| Scroll horizontal | Ninguno a 1440 ni a 390, en los dos idiomas |
| Roboto | Se carga en el visor, Perfiles y Pronto (ES y EN); no en la home (ES y EN) |
| Consola | Sin errores de JS en ninguna de esas páginas |

## Pendiente después de publicar

Lo que quedaba abierto en la lista de antes de publicar sigue abierto:

1. Que revises la lista de «Decidido por mí» (la tabla ES / EN ya está revisada).
2. El anillo de foco en Safari (bloqueado arriba).
3. Repasar el visor en tu navegador contra el frame raíz de Figma, sobre todo los escalones de margen por debajo de 1440, que el frame no dibuja.
