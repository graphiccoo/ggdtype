/*
 * El montaje de un artefacto: qué archivo es, cuánto mide y cómo se
 * comporta al ampliarlo. Es lo mismo en los dos idiomas, así que vive
 * una sola vez por caso y las páginas solo ponen el texto.
 */
export interface Artefacto {
	/*
	 * Ruta dentro de private/media. Dos entradas cuando el artefacto son
	 * dos páginas enfrentadas.
	 *
	 * Convenio de nombres: `Artefacto_NN.svg`, con dos dígitos siempre y
	 * una letra detrás cuando un mismo artefacto son varias piezas
	 * (`_06a`, `_06b`). La traducción es el mismo nombre con `.en` antes
	 * de la extensión; ver `lib/media.ts`.
	 */
	archivo: string | string[];
	ancho: number;
	alto: number;
	/* Añade el botón de ampliar y abre el overlay compartido. */
	expandible?: boolean;
	/* Ampliar sin lupa: los exports planos no tienen nada que revelar. */
	sinLupa?: boolean;
	/* Aumento propio de la lupa, cuando el dibujo va a una escala menor. */
	zoom?: number;
	/* Intercalado entre párrafos en lugar de en la columna de artefactos. */
	enProsa?: boolean;
}
