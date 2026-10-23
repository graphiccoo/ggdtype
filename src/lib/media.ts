import { POR_DEFECTO, type Idioma } from '../i18n/idiomas';

/*
 * La URL de un artefacto, en el idioma que toque.
 *
 * Los artefactos se sirven como estáticos del build: Vite copia cada
 * archivo a /_astro/ con el hash de su contenido en el nombre, así que
 * la caché puede ser inmutable —un export nuevo es otra URL— y la
 * compresión y el ETag los pone el CDN, como con cualquier estático.
 *
 * De cada SVG se sirve la versión de private/media-min, la que deja
 * `scripts/optimizar-svg.mjs` en el `prebuild`; los exports de Figma no
 * se tocan y no viajan al build. En dev, donde no corre el optimizador,
 * vale también el export tal cual: así un artefacto recién añadido se ve
 * sin reiniciar nada. Lo que no es SVG —el WebP, el PDF, los vídeos— va
 * sin optimizar, que ya viene comprimido.
 *
 * private/originales no se importa nunca: no llega al build.
 */

/* Las opciones van escritas en cada llamada: Vite las lee del código
   fuente al compilar y no admite pasarlas en una variable. */
const OPTIMIZADOS = import.meta.glob<string>('/private/media-min/**/*.svg', {
	eager: true,
	query: '?url',
	import: 'default',
});
const EXPORTS = import.meta.env.DEV
	? import.meta.glob<string>('/private/media/**/*.svg', { eager: true, query: '?url', import: 'default' })
	: {};
const OTROS = import.meta.glob<string>('/private/media/**/*.{avif,gif,jpeg,jpg,mp4,pdf,png,webm,webp}', {
	eager: true,
	query: '?url',
	import: 'default',
});

/* Por ruta relativa, `informe/Artefacto_01.svg`. Lo optimizado manda. */
const relativas = (glob: Record<string, string>, raiz: string) =>
	Object.entries(glob).map(([ruta, href]) => [ruta.slice(raiz.length), href] as const);

const URLS = new Map([
	...relativas(OTROS, '/private/media/'),
	...relativas(EXPORTS, '/private/media/'),
	...relativas(OPTIMIZADOS, '/private/media-min/'),
]);

/*
 * Los artefactos llevan el texto cocido en trazado, así que traducirlos
 * es exportar otro archivo desde Figma. Convenio: la variante vive al
 * lado del original con el idioma antes de la extensión —
 * `Artefacto_1.en.svg`— y aquí se sirve si existe.
 *
 * Si no existe, se sirve el español. Es deliberado: un caso en inglés se
 * puede publicar con sus artefactos todavía en español, y cada export
 * nuevo aparece solo, sin tocar código. Nunca hay un artefacto roto: si
 * falta también el español, falla el build y no la página.
 */
export function media(archivo: string, idioma: Idioma): string {
	if (idioma !== POR_DEFECTO) {
		const variante = URLS.get(archivo.replace(/(\.[^.]+)$/, `.${idioma}$1`));
		if (variante) return variante;
	}
	const original = URLS.get(archivo);
	if (!original) throw new Error(`Falta el artefacto private/media/${archivo}`);
	return original;
}

/* Para el caso de que un artefacto tenga dos páginas. */
export const medias = (archivos: string[], idioma: Idioma) =>
	archivos.map((archivo) => media(archivo, idioma));
