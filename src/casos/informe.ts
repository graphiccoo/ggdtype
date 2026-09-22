import type { Artefacto } from './artefacto';

/*
 * Los artefactos del caso del informe, en el orden en que aparecen.
 * Compartidos por la versión española y la inglesa: si mañana se añade
 * uno, se añade aquí y las dos páginas lo montan igual.
 */
export const ARTEFACTOS = {
	lectores: { archivo: 'informe/Artefacto_1.svg', ancho: 874, alto: 732 },
	variabilidad: {
		archivo: 'informe/Artefacto_2.svg',
		ancho: 700,
		alto: 471,
		expandible: true,
		sinLupa: true,
	},
	arbol: { archivo: 'informe/Artefacto_3.svg', ancho: 694, alto: 412, expandible: true },
	redistribucion: {
		archivo: 'informe/Artefacto_4.svg',
		ancho: 694,
		alto: 532,
		expandible: true,
		sinLupa: true,
		enProsa: true,
	},
	journey: {
		archivo: 'informe/Artefacto_4.1.svg',
		ancho: 694,
		alto: 509,
		expandible: true,
		zoom: 1.25,
	},
	vacios: { archivo: 'informe/artefacto_5.svg', ancho: 694, alto: 325, enProsa: true },
	/* Dos páginas enfrentadas: el mismo informe lleno y a medias. */
	estados: {
		archivo: ['informe/Artefacto6_1.svg', 'informe/Artefacto6_2.svg'],
		ancho: 340,
		alto: 520,
		expandible: true,
	},
	catalogo: { archivo: 'informe/Artefacto_7.svg', ancho: 700, alto: 599, expandible: true },
	impreso: {
		archivo: 'informe/Artefacto_8.svg',
		ancho: 694,
		alto: 330,
		expandible: true,
		zoom: 1.6,
	},
	proceso: { archivo: 'informe/Artefacto_9.svg', ancho: 767, alto: 450 },
} satisfies Record<string, Artefacto>;

/* El PDF que abre el visor. Está en inglés, como el producto real, y no
   tiene variante traducida. */
export const PDF = '/api/media/informe/Informe_final.pdf';
