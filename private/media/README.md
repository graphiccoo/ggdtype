# Artefactos de los casos

Las imágenes y documentos de los casos van aquí, tal y como salen de
Figma. Son la fuente de verdad: nada los modifica.

Una carpeta por caso, con el mismo nombre con el que se habla de él:

    private/media/informe/    artefactos del caso de Informes
    private/media/perfiles/   artefactos del caso de Perfiles
    private/media/pronto/     artefactos del caso de Pronto
    private/media/tsg/        artefactos del caso del Type Specimen Generator

No se enlazan por su ruta. Las páginas los piden a `src/lib/media.ts`
con la ruta relativa, y el build los copia a `/_astro/` con el hash del
contenido en el nombre, con caché inmutable:

    media('perfiles/Artefacto_01.svg', 'es')  ->  /_astro/Artefacto_01.<hash>.svg

De cada SVG viaja la versión optimizada que deja
`scripts/optimizar-svg.mjs` en `private/media-min/`, nunca el export. La
traducción es el mismo nombre con el idioma antes de la extensión
(`Artefacto_01.en.svg`); si no existe, se sirve el español.

Formatos: avif, gif, jpg, jpeg, pdf, png, svg, webp.

Lo que no debe publicarse va en `private/originales/`, que no se importa
nunca y que el dev server tiene bloqueado. Esa carpeta tampoco se
versiona: los originales de trabajo (el SVG completo del Artefacto_08
del informe, el vídeo del TSG en .mov) se quedan solo en el disco de
quien los tiene. La excepción es `private/originales/fuentes/`, que sí
está en el repo porque `scripts/subset-fuentes.sh` saca de ahí los
subsets de `public/fonts/`.

## Exportar desde Figma

Cada artefacto es un frame de la página del portfolio en Figma, con el
nombre del archivo que tendrá aquí (`Artefacto_03`, `Artefacto_03.en`).

1. Exportar el frame como SVG, con «Outline text» activado: el texto va
   trazado, sin fuentes que el navegador tenga que cargar, y sin
   rásteres dentro.
2. Guardarlo en la carpeta del caso con su nombre exacto. Si ya existía,
   comprobar que de verdad se ha sustituido (la fecha y el tamaño
   cambian); un export que no llega a sobrescribir deja el viejo.
3. Comprobar que el `viewBox` es el del frame, y pasar
   `node scripts/optimizar-svg.mjs` y `node scripts/verificar-svg.mjs`:
   el segundo compara píxel a píxel el export con su versión optimizada.
4. `node scripts/caminos.mjs` mira, además, que el dibujo llene su marco
   en el navegador.

## Los tokens de Pronto, con use_figma

El visor del sistema de Pronto no usa exports de imagen: lee los tokens
del archivo de Figma de Pronto (fileKey `PCTIUMrs0ImVqiETl3EyxK`). Se
sacan con la herramienta `use_figma` del MCP de Figma, en modo de solo
lectura, sin tocar el archivo:

1. Ejecutar con `use_figma` la primera parte de
   `scripts/tokens-pronto.figma.js`. Lo que devuelve sustituye a
   `src/casos/pronto/tokens/figma-export.json` (variables locales,
   estilos de texto y de elevación).
2. Ejecutar la segunda parte, la comentada al final del mismo archivo.
   Lo que devuelve sustituye a `src/casos/pronto/tokens/figma-libreria.json`
   (los estilos de texto de la librería publicada que usan los frames).
3. `node scripts/tokens-pronto.mjs` regenera
   `src/casos/pronto/tokens/pronto-tokens.css` y comprueba que cada
   colección del JSON tiene en el CSS las mismas variables.
4. `node scripts/caminos.mjs` vuelve a comprobarlo con
   `tokens-pronto.mjs --comprobar`: falla si el CSS no está al día con
   el JSON.

