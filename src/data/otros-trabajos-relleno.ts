import type { ElementoGaleria } from '../lib/galeria-piezas';
import { CATEGORIAS } from './otros-trabajos';

/*
 * Piezas falsas para montar la galería sin imágenes: bloques del color de
 * superficie con la proporción de cada una.
 *
 * Solo en desarrollo. La página importa este módulo detrás de
 * `import.meta.env.DEV`, que en el build es `false` literal: la rama
 * desaparece y el módulo no llega ni a empaquetarse. Con la primera
 * pieza real deja de usarse también en desarrollo.
 */
const PROPORCIONES: [number, number, { marco?: boolean; doble?: boolean }?][] = [
	[4, 5],
	[3, 2],
	[1, 1],
	[16, 5],
	[3, 4],
	[4, 3, { marco: true }],
	[2, 3],
	[16, 9],
	[4, 5],
	[4, 3, { marco: true }],
	[21, 6, { doble: true }],
	[1, 1],
];

/* Las categorías, por turno: las cuatro tienen piezas y chip. */
export const relleno: ElementoGaleria[] = PROPORCIONES.map(([ancho, alto, extra = {}], i) => ({
	categoria: CATEGORIAS[i % CATEGORIAS.length],
	alt: { es: '', en: '' },
	ancho,
	alto,
	marco: !!extra.marco,
	doble: !!extra.doble,
}));
