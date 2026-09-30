# Backlog

Cosas detectadas y conscientemente aplazadas. Cada entrada lleva la fecha
en que se anotó y el porqué de dejarla fuera, para que retomarla no
obligue a reconstruir el razonamiento.

---

## 1 · Valores replicados entre JS y CSS

**Anotado:** 2026-09-15 · **Prioridad:** baja

Varias constantes viven a la vez en un módulo y en una hoja de estilos,
sin nada que las ate. El comentario de `home.ts:11` ya lo admite:
«mismo valor que en el CSS».

| Constante | Dónde se repite |
|---|---|
| `PANEL_HEIGHT = 489` (`home.ts`) | `height: 489px` (`index.astro`) |
| `FADE = 180` (`home.ts`) | `180ms` ×3 (`index.astro`) |
| `FADE = 200` (`expand.ts`) | `200ms` ×2 (`ExpandOverlay.astro`) |
| `FUNDIDO = 200` (`pdf-visor.ts`) | `200ms` (`VisorPdf.astro`) |

Cambiar uno y olvidar el otro no rompe nada visiblemente: descuadra la
animación, que es peor de detectar. El arreglo natural es que el CSS
declare custom properties y el JS las lea con `getComputedStyle`, pero
son cuatro sitios y un cambio de mecanismo.

---

## 2 · Nomenclatura mezclada, español e inglés

**Anotado:** 2026-09-15 · **Prioridad:** baja

El proyecto tiene dos capas de edad. Los archivos y clases nuevos van en
español; los antiguos, en inglés.

- **Archivos:** `CabeceraSitio`, `CargandoHederas`, `VisorPdf`,
  `hederas.ts`, `al-cargar-pagina.ts`, `home.ts` frente a
  `ExpandOverlay`, `expand.ts`, `hover.ts`, `scroll.ts`,
  `scroll-lock.ts`.
- **Clases CSS:** `hedera-reticula`, `pdf-paginas`, `cifra-descriptor`
  frente a `home-*`, `case-*`, `expand-*`, `back-to-top`.
- **Híbridos:** `artefacto-lienzo`, `artefacto-placeholder`.

Unificar es barato por decisión y caro por diff: toca casi todos los
archivos a la vez. Conviene hacerlo solo, sin mezclarlo con nada, para
que el commit sea revisable.
