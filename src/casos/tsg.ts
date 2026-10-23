import type { Artefacto } from './artefacto';

/*
 * Los artefactos con imagen del caso del Type Specimen Generator. La
 * figura de tarjetas no está aquí: es un componente y su texto vive en
 * cada página.
 */
export const ARTEFACTOS = {
	paneles: { archivo: 'tsg/Artefacto_01.svg', ancho: 694, alto: 370, expandible: true, sinLupa: true },
	/* Diagrama, como el árbol del informe: se amplía con lupa. */
	api: { archivo: 'tsg/Artefacto_04.svg', ancho: 710, alto: 340, expandible: true },
} satisfies Record<string, Artefacto>;

/*
 * Los vídeos del caso. `archivo` es la ruta sin extensión: de ella salen
 * el WebM, el MP4 y el póster (`-poster.webp`), que se exportan juntos.
 */
export const VIDEOS = {
	especimen: { archivo: 'tsg/Artefacto_02', ancho: 1250, alto: 958 },
};
