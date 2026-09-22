import type { Artefacto } from './artefacto';

/*
 * Los artefactos del caso de Perfiles. Los cuatro interactivos —el
 * configurador y sus tres figuras— no están aquí: son componentes, y su
 * texto sale del diccionario.
 */
const plano = { expandible: true, sinLupa: true } as const;

export const ARTEFACTOS = {
	workspace: { archivo: 'perfiles/Artefacto_01.svg', ancho: 951, alto: 612, ...plano },
	capa: { archivo: 'perfiles/Artefacto_02.svg', ancho: 951, alto: 369, ...plano },
	redondeo: { archivo: 'perfiles/Artefacto_03.svg', ancho: 951, alto: 369, ...plano },
	cadena: { archivo: 'perfiles/Artefacto_04.svg', ancho: 951, alto: 900, ...plano },
	estados: { archivo: 'perfiles/Artefacto_12.svg', ancho: 1120, alto: 900, ...plano },
	varios: { archivo: 'perfiles/Artefacto_13.svg', ancho: 1400, alto: 900 },
} satisfies Record<string, Artefacto>;
