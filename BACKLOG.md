# Backlog

Cosas detectadas y conscientemente aplazadas. Cada entrada lleva la fecha
en que se anotó y el porqué de dejarla fuera, para que retomarla no
obligue a reconstruir el razonamiento.

---

## 1 · Los slugs bajo `/casos` son enumerables desde fuera

**Anotado:** 2026-09-15 · **Prioridad:** media

En producción, una ruta inexistente bajo `/casos` devuelve el formulario
de acceso con estado **404**, mientras que un caso real lo devuelve con
**200**. El cuerpo es idéntico salvo el `value` del campo oculto
`redirect`, que solo repite la ruta pedida; lo que delata cuáles existen
es el código de estado.

```
/casos/informes-automaticos  ->  HTTP 200 · formulario
/casos/no-existe             ->  HTTP 404 · formulario
```

La causa está en las rutas que genera `@astrojs/vercel`: el comodín final
`{"src": "^/.*$", "dest": "_render", "status": 404}` estampa el 404 antes
de que el middleware reescriba a `/acceso`. En local no existe ese
comodín, así que allí ambas dan 200 y el problema no se ve.

**Arreglo previsto:** un `src/pages/casos/[...ruta].astro` con
`export const prerender = false`, para que cualquier ruta bajo `/casos`
case con una ruta real y no caiga en el comodín. El middleware la
reescribiría a `/acceso` con 200, indistinguible de un caso existente.

**Por qué no se hizo en el momento:** es routing pegado a la lógica de
protección, y el cambio que lo destapó ya estaba desplegado y verificado.
Se prefirió no encadenar dos cambios de acceso en el mismo empujón.

**Mientras tanto:** la protección funciona — ningún caso se sirve sin
contraseña. Lo que se filtra es qué slugs existen, no su contenido. De
ahí la nota en `src/data/projects.ts`: los slugs no deben contener
nombres reales de clientes ni de productos.

---

## 2 · Valores replicados entre JS y CSS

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

## 3 · Nomenclatura mezclada, español e inglés

**Anotado:** 2026-09-15 · **Prioridad:** baja

El proyecto tiene dos capas de edad. Los archivos y clases nuevos van en
español; los antiguos, en inglés.

- **Archivos:** `CabeceraSitio`, `CargandoHederas`, `VisorPdf`,
  `hederas.ts`, `al-cargar-pagina.ts`, `home.ts` frente a
  `ExpandOverlay`, `expand.ts`, `hover.ts`, `scroll.ts`,
  `scroll-lock.ts`.
- **Clases CSS:** `hedera-reticula`, `pdf-paginas`, `cifra-descriptor`,
  `acceso-*` frente a `home-*`, `case-*`, `expand-*`, `back-to-top`.
- **Híbridos:** `artefacto-lienzo`, `artefacto-placeholder`.

Unificar es barato por decisión y caro por diff: toca casi todos los
archivos a la vez. Conviene hacerlo solo, sin mezclarlo con nada, para
que el commit sea revisable.
