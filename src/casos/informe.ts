import { POR_DEFECTO } from '../i18n/idiomas';
import { media } from '../lib/media';
import type { Artefacto } from './artefacto';

/*
 * Los artefactos del caso del informe, en el orden en que aparecen.
 * Compartidos por la versión española y la inglesa: si mañana se añade
 * uno, se añade aquí y las dos páginas lo montan igual.
 */
export const ARTEFACTOS = {
	lectores: { archivo: 'informe/Artefacto_01.svg', ancho: 874, alto: 732 },
	variabilidad: {
		archivo: 'informe/Artefacto_02.svg',
		ancho: 700,
		alto: 471,
		expandible: true,
		sinLupa: true,
	},
	arbol: { archivo: 'informe/Artefacto_03.svg', ancho: 694, alto: 412, expandible: true },
	redistribucion: {
		archivo: 'informe/Artefacto_04.svg',
		ancho: 694,
		alto: 532,
		expandible: true,
		sinLupa: true,
		enProsa: true,
	},
	journey: {
		archivo: 'informe/Artefacto_04b.svg',
		ancho: 694,
		alto: 509,
		expandible: true,
		zoom: 1.25,
	},
	vacios: { archivo: 'informe/Artefacto_05.svg', ancho: 694, alto: 325, enProsa: true },
	/* Dos páginas enfrentadas: el mismo informe lleno y a medias. */
	estados: {
		archivo: ['informe/Artefacto_06a.svg', 'informe/Artefacto_06b.svg'],
		ancho: 340,
		alto: 520,
		expandible: true,
	},
	catalogo: { archivo: 'informe/Artefacto_07.svg', ancho: 700, alto: 599, expandible: true },
	/*
	 * La vista general del impreso va en ráster y no en SVG: son las 12
	 * páginas del informe en miniatura, 28.628 letras dibujadas que
	 * pesaban 16 MB y que nadie lee ahí —para leerlas está el visor, que
	 * abre el PDF entero—. En WebP a 2x del marco, 1388×660, son 96 KB.
	 * Se rasteriza desde el SVG, que se guarda en private/originales,
	 * fuera de lo que viaja al servidor, y escalando el dibujo: la
	 * versión anterior tenía el lienzo a 4x con el dibujo a 1x, y se
	 * pintaba a un cuarto en la esquina del marco.
	 */
	impreso: {
		archivo: 'informe/Artefacto_08.webp',
		ancho: 694,
		alto: 330,
		expandible: true,
		zoom: 1.6,
	},
	/* Se amplía, sin lupa: es un esquema plano, no hay nada que revelar
	   dentro de sus trazos. */
	proceso: {
		archivo: 'informe/Artefacto_09.svg',
		ancho: 767,
		alto: 450,
		expandible: true,
		sinLupa: true,
	},
} satisfies Record<string, Artefacto>;

/* El PDF que abre el visor. Está en inglés, como el producto real, y no
   tiene variante traducida: es el mismo en las dos páginas. */
export const PDF = media('informe/Informe_final.pdf', POR_DEFECTO);
