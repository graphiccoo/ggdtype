import type { Artefacto } from './artefacto';

/*
 * Los artefactos del caso de Pronto. El 00 es el diagrama de Venn de la
 * sección 1. El 01 y el 01b son dos figuras seguidas: la familia Primary
 * con sus roles y, debajo, las otras diez familias.
 */
const plano = { expandible: true, sinLupa: true, enProsa: true } as const;

export const ARTEFACTOS = {
	venn: { archivo: 'pronto/Artefacto_00.svg', ancho: 951, alto: 593, ...plano },
	color: { archivo: 'pronto/Artefacto_01.svg', ancho: 951, alto: 600, ...plano },
	familias: { archivo: 'pronto/Artefacto_01b.svg', ancho: 951, alto: 325, ...plano },
} satisfies Record<string, Artefacto>;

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
