import type { Artefacto } from './artefacto';

/*
 * Los artefactos del caso de Pronto. El 00 es el diagrama de Venn de la
 * sección 1. El 01 y el 01b son dos figuras seguidas: la familia Primary
 * con sus roles y, debajo, las otras diez familias. El 03, el azul antes y
 * después, cierra la sección 4 en su columna de figuras. Todos se amplían
 * sin lupa.
 */
const ampliable = { expandible: true, sinLupa: true } as const;
const plano = { ...ampliable, enProsa: true } as const;

export const ARTEFACTOS = {
	venn: { archivo: 'pronto/Artefacto_00.svg', ancho: 951, alto: 593, ...plano },
	color: { archivo: 'pronto/Artefacto_01.svg', ancho: 951, alto: 600, ...plano },
	familias: { archivo: 'pronto/Artefacto_01b.svg', ancho: 951, alto: 325, ...plano },
	azul: { archivo: 'pronto/Artefacto_03.svg', ancho: 951, alto: 391, ...ampliable },
} satisfies Record<string, Artefacto>;

/*
 * El 02 no es una imagen: es el bloque del informe reconstruido en HTML,
 * con un selector Antes | Después. Va en la columna normal: su tarjeta
 * mide 820 y, con 16 de margen blanco alrededor, se reduce hasta caber en
 * el lienzo como cualquier imagen. No se amplía.
 */
export const TIPOGRAFIA = { ancho: 820, margen: 16 } as const;

/*
 * Los que aún no tienen export: huecos grises con las medidas tentativas
 * del marco, 694 de ancho y un alto a ojo. Cuando llegue cada archivo,
 * pasa a `ARTEFACTOS` y la página cambia `Artefacto` por
 * `ArtefactoImagen`.
 */
type Hueco = Pick<Artefacto, 'ancho' | 'alto' | 'enProsa'>;

export const HUECOS = {
	componentes: { ancho: 694, alto: 480, enProsa: true },
} satisfies Record<string, Hueco>;
