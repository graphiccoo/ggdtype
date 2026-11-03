/*
 * Las piezas de la galería de otros trabajos, en el orden en que se ven.
 *
 * Las imágenes viven en src/assets/otros-trabajos/ y aquí se nombran por
 * su archivo: las medidas salen de la propia imagen al compilar, así que
 * no se escriben a mano. Si falta el archivo o un alt en cualquiera de
 * los dos idiomas, el build se para y dice cuál (lib/galeria-piezas.ts).
 */

/*
 * Las categorías, en el orden de sus chips. Es la única lista: el tipo
 * sale de aquí, y los rótulos del diccionario se declaran contra él, así
 * que una categoría nueva no compila hasta que tiene rótulo en los dos
 * idiomas. Una categoría sin piezas no saca chip.
 */
export const CATEGORIAS = ['tipografia', 'marca', 'grafico', 'web'] as const;

export type Categoria = (typeof CATEGORIAS)[number];

export interface Pieza {
	/* Nombre del archivo dentro de src/assets/otros-trabajos/. */
	archivo: string;
	categoria: Categoria;
	alt: { es: string; en: string };
	/* La imagen va sobre un fondo de color (--marco-galeria), al 78 % del
	   ancho: para capturas que no llevan fondo propio. */
	marco?: true;
	/* Ocupa las dos columnas. Cierra las columnas de encima y el reparto
	   vuelve a empezar debajo. */
	ancho?: 'doble';
}

export const piezas: Pieza[] = [];

/*
 * Mientras no haya ninguna pieza real, la sección sigue en construcción:
 * en producción se ven las hederas, la página lleva noindex y queda fuera
 * del sitemap, en los dos idiomas. Las tres cosas cuelgan de este valor
 * —el mapa de rutas lo lee para el noindex y el sitemap, y la página para
 * elegir qué pinta—, así que con la primera pieza cambian juntas y no
 * hay que tocar nada más. El relleno de desarrollo no cuenta.
 */
export const enConstruccion = piezas.length === 0;
