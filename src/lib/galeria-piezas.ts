import type { ImageMetadata } from 'astro';
import { piezas, type Categoria } from '../data/otros-trabajos';

/*
 * Las piezas de la galería listas para pintar: cada entrada de los datos
 * con su imagen importada, de la que salen las medidas.
 *
 * Solo en el servidor. Aquí se valida lo que el tipo no puede asegurar:
 * que el archivo existe y que ningún alt está vacío. Si algo falla, el
 * build se para con la lista entera de problemas, no con el primero.
 */
export interface ElementoGaleria {
	categoria: Categoria;
	alt: { es: string; en: string };
	ancho: number;
	alto: number;
	marco: boolean;
	doble: boolean;
	/* Sin imagen, la pieza es de relleno: solo existe en desarrollo. */
	imagen?: ImageMetadata;
}

const CARPETA = '/src/assets/otros-trabajos/';

const IMAGENES = import.meta.glob<ImageMetadata>('/src/assets/otros-trabajos/*.{png,jpg,jpeg,webp,avif,gif,tiff}', {
	eager: true,
	import: 'default',
});

export function piezasGaleria(): ElementoGaleria[] {
	const errores: string[] = [];

	const elementos = piezas.map((pieza, i) => {
		const donde = `piezas[${i}] (${pieza.archivo || 'sin archivo'})`;
		const imagen = IMAGENES[CARPETA + pieza.archivo];
		if (!imagen) errores.push(`${donde}: no existe src/assets/otros-trabajos/${pieza.archivo}`);
		for (const idioma of ['es', 'en'] as const) {
			if (!pieza.alt?.[idioma]?.trim()) errores.push(`${donde}: falta el alt en ${idioma}`);
		}
		return {
			categoria: pieza.categoria,
			alt: pieza.alt,
			ancho: imagen?.width ?? 1,
			alto: imagen?.height ?? 1,
			marco: !!pieza.marco,
			doble: pieza.ancho === 'doble',
			imagen,
		};
	});

	if (errores.length) {
		throw new Error(`Galería de otros trabajos (src/data/otros-trabajos.ts):\n  - ${errores.join('\n  - ')}`);
	}
	return elementos;
}
