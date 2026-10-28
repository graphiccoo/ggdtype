import type { Artefacto, ArtefactoApilado } from './artefacto';

/*
 * Los artefactos del caso de Pronto. El 01 son dos piezas apiladas: la
 * familia Primary con sus roles y, debajo, las otras diez familias.
 */
export const ARTEFACTOS = {
	color: {
		piezas: [
			{ archivo: 'pronto/Artefacto_01.svg', ancho: 951, alto: 600 },
			{ archivo: 'pronto/Artefacto_01b.svg', ancho: 951, alto: 325 },
		],
		expandible: true,
		sinLupa: true,
		enProsa: true,
	},
} satisfies Record<string, ArtefactoApilado>;

/*
 * Los que aún no tienen export: huecos grises con las medidas tentativas
 * del marco, 694 de ancho y un alto a ojo. Cuando llegue cada archivo,
 * pasa a `ARTEFACTOS` y la página cambia `Artefacto` por
 * `ArtefactoImagen`.
 */
type Hueco = Pick<Artefacto, 'ancho' | 'alto' | 'enProsa'>;

export const HUECOS = {
	/* Será interactiva, con un botón para alternar antes y después. */
	tipografia: { ancho: 694, alto: 480 },
	azul: { ancho: 694, alto: 320 },
	componentes: { ancho: 694, alto: 480, enProsa: true },
} satisfies Record<string, Hueco>;
