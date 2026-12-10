import type { Artefacto } from './artefacto';

/*
 * Los artefactos con imagen del caso de Jarvis. El Jarvis de prueba no
 * está aquí: es un componente (components/jarvis).
 */
export const ARTEFACTOS = {
	/* Foto de ambiente: sin ampliar y sin pie. */
	ipod: { archivo: 'jarvis/Artefacto_01.webp', ancho: 1420, alto: 798 },
	/* Los diagramas se exportan a 951 de ancho y en la columna se ven más
	   pequeños: se amplían para leer el detalle, sin lupa. */
	sistema: { archivo: 'jarvis/Artefacto_02.svg', ancho: 951, alto: 544, expandible: true, sinLupa: true },
	dia: { archivo: 'jarvis/Artefacto_03.svg', ancho: 951, alto: 474, expandible: true, sinLupa: true, enProsa: true },
	piezas: { archivo: 'jarvis/Artefacto_04.svg', ancho: 951, alto: 552, expandible: true, sinLupa: true },
	veredicto: { archivo: 'jarvis/Artefacto_05.svg', ancho: 951, alto: 426, expandible: true, sinLupa: true },
	/* Las tres cifras de la semana en paralelo, apaisada (16:9) para que
	   quepa dentro de su punto de la lista sin comérselo. */
	datos: {
		archivo: 'jarvis/Artefacto_07.svg',
		ancho: 1600,
		alto: 900,
		expandible: true,
		sinLupa: true,
	},
	semana: { archivo: 'jarvis/Artefacto_06.svg', ancho: 951, alto: 528, expandible: true, sinLupa: true, enProsa: true },
} satisfies Record<string, Artefacto>;
