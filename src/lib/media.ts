import { existsSync } from 'node:fs';
import path from 'node:path';
import { POR_DEFECTO, type Idioma } from '../i18n/idiomas';

/*
 * La URL de un artefacto protegido, en el idioma que toque.
 *
 * Los artefactos llevan el texto cocido en trazado, así que traducirlos
 * es exportar otro archivo desde Figma. Convenio: la variante vive al
 * lado del original con el idioma antes de la extensión —
 * `Artefacto_1.en.svg`— y aquí se sirve si existe.
 *
 * Si no existe, se sirve el español. Es deliberado: un caso en inglés se
 * puede publicar con sus artefactos todavía en español, y cada export
 * nuevo aparece solo, sin tocar código. Nunca hay un artefacto roto.
 */
const RAIZ = path.join(process.cwd(), 'private', 'media');

export function media(archivo: string, idioma: Idioma): string {
	if (idioma !== POR_DEFECTO) {
		const variante = archivo.replace(/(\.[^.]+)$/, `.${idioma}$1`);
		if (existsSync(path.join(RAIZ, variante))) return `/api/media/${variante}`;
	}
	return `/api/media/${archivo}`;
}

/* Para el caso de que un artefacto tenga dos páginas. */
export const medias = (archivos: string[], idioma: Idioma) =>
	archivos.map((archivo) => media(archivo, idioma));
