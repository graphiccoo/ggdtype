# Artefactos de los casos

Las imágenes y documentos de los casos van aquí, tal y como salen de
Figma. Son la fuente de verdad: nada los modifica.

Una carpeta por caso, con el mismo nombre con el que se habla de él:

    private/media/informe/    artefactos del caso de Informes
    private/media/perfiles/   artefactos del caso de Perfiles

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
nunca y que el dev server tiene bloqueado.
