import type { Artefacto } from './artefacto';

/*
 * Los artefactos con imagen del caso del Type Specimen Generator. Los
 * placeholders y la figura de tarjetas no están aquí: son componentes y
 * su texto vive en cada página.
 */
export const ARTEFACTOS = {
	paneles: { archivo: 'tsg/Artefacto_01.svg', ancho: 694, alto: 370, expandible: true, sinLupa: true },
} satisfies Record<string, Artefacto>;

/*
 * Los vídeos del caso. `archivo` es la ruta sin extensión: de ella salen
 * el WebM, el MP4 y el póster (`-poster.webp`), que se exportan juntos.
 */
export const VIDEOS = {
	especimen: { archivo: 'tsg/Artefacto_02', ancho: 1250, alto: 958 },
};
