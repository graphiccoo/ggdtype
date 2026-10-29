# Visor del sistema de Pronto · estado

Rama `pronto-visor`, rebasada sobre `main` en `64204fa` (el caso Pronto ya publicado, sin el visor). Sin merge ni push.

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

El bloque 2 (textos en inglés de los componentes) no tiene commit propio: las traducciones ya entraron con la fase 3 (`ce57844`). La tabla está más abajo.

Comprobado en el último commit (`8c02549`): `npm run check` sin errores, `scripts/caminos.mjs` en verde (incluida la comprobación de tokens), sin scroll horizontal a 1440, 1024, 768 y 390 en los dos idiomas, sin errores de JS, con teclado, sin JS y con movimiento reducido. Las arañas de Perfiles (las seis del HTML de cada idioma y la del paso 2 del configurador) salen idénticas byte a byte antes y después del cambio en `arana.ts`.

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

La página «PRONTO · Visor web» del archivo TKT-pronto recrea el visor en auto-layout, con variables, estilos «Visor/…» y los 15 componentes como componentes de Figma. Desde `8c02549`, el frame «Cuerpo» (nodo `4149:12148`) es la fuente de verdad del visor en maquetación, textos, orden, medidas y componentes; los valores del sistema siguen saliendo de `figma-export.json`.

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

### ⚑ Sin aplicar

1. La barra superior del frame (fuera de «Cuerpo») ha perdido el título y el interruptor y tiene «Lado izquierdo» duplicado. Parece a medias y está fuera del frame de referencia.
2. `space/11` y `space/14` no entran en la escala de Sizing del visor: el frame sigue enseñando diez pasos.

### Decidido por mí

1. El export (`tokens-pronto.figma.js`) solo trae las colecciones y estilos del sistema; Sitio, Visor y los estilos «Visor/…» son de la recreación. Por el límite de 48 KB de `use_figma`, se lanza en dos llamadas.
2. Las medidas nuevas se escriben con `clamp()` para que en móvil sigan bajando como antes; a 1440 dan el valor del frame.

### Diferencias que quedan con el frame (desajustes de la recreación, no cambios)

- Padding lateral 96 en Figma frente a 86,4 en la web, y otros redondeos a la escala (41 → 40, 43,2 → 40, 72 → 64 en la documentación de botones).
- Interlineados automáticos de Roboto: algunos párrafos parten distinto y Tipografía mide 67 px menos en la web; Sizing, 59 más.
- En Figma las tarjetas de Guías tienen la misma altura; en la web, cada una la suya.
- Líneas grises quitadas en Figma por regla (filas de tablas, línea bajo «Standard», interlineados), sombras sustituidas por estilos de elevación, radios sin variable y el marcador del buscador en Roboto: la web mantiene lo suyo.

## Decidido por mí

1. **Dos puntos que no estaban en tu lista.** Tipografía, «…según su función: Heading, Tagline…», pasa a paréntesis («…según su función (Heading, Tagline, Subtitle, Body y Button)»), y lo mismo en EN. Modal, «…en dos ejes independientes: el tamaño…», pasa a coma. Mismo criterio que tus reescrituras.
2. **Grises de la guía a `neutral/30`.** El siguiente paso de la rampa, `neutral/40`, es más claro que `neutral/50` (el error de la rampa) y no llega a AA; el primer tono de verdad más oscuro es `neutral/30` (9,3:1). Sube más de lo justo, pero no hay otro en esa rampa.
3. **Mismo criterio de contraste para otros dos textos de la documentación.** «Roboto» en la tarjeta de la familia (el mismo azul que «CAPA 1», a `primary/40`) y la etiqueta del grupo «Visualización de datos» (`aqua/30` a `aqua/20`).
4. **Muestras a tamaño real.** Varias tarjetas de Figma enseñan la documentación de la librería reducida (botones al 78,5 %, cards al 65,7 %, mensajes al 63,9 %); se ha deshecho la reducción.
5. **Botones.** El de «Rest» es un botón de verdad (hover, foco con teclado y pulsado toman los estados del archivo) y el de «Disabled», uno deshabilitado; Hover, Focused y Pressed se enseñan fijos. La fila oscura es fija, como en el frame: el botón usa primitivas, no roles, así que el tema no lo cambia.
6. **Toggle estático.** El archivo solo dibuja el interruptor apagado (en la fila `true`); no hay estado encendido que enseñar, así que no se inventa.
7. **Checkbox y radio.** Interactivos y nativos; sus variantes «dark mode» se aplican con el interruptor de tema en vez de pintarse aparte. Les puse nombres accesibles ocultos (están en la tabla).
8. **Modal.** El Mediano se pinta a 850, que es lo que mide el frame, con su rótulo de 700. Los anchos son máximos: en pantallas estrechas el modal Grande se encoge al escenario. El modal de verdad usa el ancho del Mediano.
9. **Iconos redibujados.** Los iconos de Material, Clarity y Akar de los componentes van como SVG en línea con la misma forma, tamaño y color, en vez de exportarlos uno a uno.
10. **Foto de los tags.** Es tu foto; uso `/images/avatar.webp`, la del sitio, en vez de exportar la del archivo.
11. **Valores de muestra del Spider.** Rango y resultado aproximados al dibujo del frame (escala 1 a 5).
12. **Lo que sigue a los roles.** Donde el archivo enlaza un rol (borde de Media Drop, texto de la cabecera, azul y fondo de los mensajes) se usa el rol y cambia con el tema; el resto son primitivas o valores sueltos y no cambian. En oscuro, el texto de la cabecera quedaba casi ilegible sobre `surface/2`, que no tiene modo oscuro; desde `7f70b5d` esa muestra se fija en claro (ver «Muestras fijadas en claro»).
13. **Bordes morados discontinuos.** Los que salen en las capturas de Figma alrededor de los conjuntos de variantes son de la interfaz de Figma, no del diseño; no se reproducen.
14. **Lighthouse con movimiento reducido.** Con la animación de entrada, Chrome sin interfaz no detecta el LCP; todas las pasadas se hacen con `--force-prefers-reduced-motion`, antes y después, para que sean comparables.

## Muestras fijadas en claro

Una muestra que usa un rol sin modo oscuro se queda en claro aunque el interruptor esté en Oscuro (`class="pronto" data-tema="claro"` en su contenedor, que vuelve a los roles claros), y en oscuro lleva debajo la nota «<rol> no tiene versión oscura definida.» / «<role> has no dark version defined.». Solo donde el texto bajaría de 3:1 en oscuro.

Medido con un script que recorre cada texto visible de la guía (modal abierto incluido) y calcula su contraste con el fondo efectivo en los dos temas, en ES y EN:

| Muestra | Rol sin oscuro | Contraste en oscuro sin fijar | Fijada |
|---|---|---|---|
| Patrones · Cabeceras (la cabecera de página entera) | `surface/2` (fondo), con el texto en `secondary/on-container`, que sí cambia | 1,1:1 (14,8:1 en claro) | Sí |

Ninguna otra muestra baja de 3:1 al pasar a oscuro, así que el resto se queda como estaba. Revisados también Green, Yellow, Surface, `primary/text`, `primary/general-background`, `secondary/text`, `secondary/dark-divider` y `ui/*`: donde aparecen, el texto no baja de 3:1 en oscuro. Lo que sigue por debajo de 3:1 (el botón deshabilitado, 1,5 y 1,9:1, y el hueco de contenido del modal, 2,95:1) lo está igual en los dos temas: no lo causa el tema y no se toca.

La nota solo se ve con el tema oscuro activo; sin JS el visor está en claro y no aparece.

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

El SEO del visor es bajo por el `noindex`, que es lo buscado. Lo de Perfiles es ruido: en la fase 3 no cambió nada de lo que carga (mismo peso, mismas arañas), y al repetirlo salieron 91, 87 y 87, con dos tiempos de pintado que se alternan.

## Qué falta para publicar el visor

1. Que revises la lista de «Decidido por mí» (la tabla ES / EN ya está revisada).
2. El anillo de foco en Safari (bloqueado arriba).
3. Repasar el visor en tu navegador contra Figma, sobre todo en tema oscuro, donde se ve el archivo tal cual salvo la cabecera fijada en claro.
4. Merge de `pronto-visor` en `main` y push, cuando lo ordenes. Al publicarse, la tarjeta «Pronto en Figma» aparece al final de la sección 6 del caso; después, pasar `caminos.mjs` contra https://www.ggdtype.design (noindex del visor, fuera del sitemap, tarjeta con su `target` y en su sitio).
