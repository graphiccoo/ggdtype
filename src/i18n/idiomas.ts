/*
 * Los idiomas del sitio. El español es el idioma por defecto y la fuente
 * de verdad del contenido: vive sin prefijo, tal y como estaban las URL
 * antes de que existiera el inglés, que cuelga de /en/.
 */
export const IDIOMAS = ['es', 'en'] as const;

export type Idioma = (typeof IDIOMAS)[number];

export const POR_DEFECTO: Idioma = 'es';

/* Lo que se escribe en <html lang> y en og:locale. */
export const ATRIBUTO_LANG: Record<Idioma, string> = { es: 'es', en: 'en' };
export const OG_LOCALE: Record<Idioma, string> = { es: 'es_ES', en: 'en_US' };

/* La etiqueta del selector. */
export const ETIQUETA: Record<Idioma, string> = { es: 'ES', en: 'EN' };

/* El prefijo de cada idioma en la URL. El del idioma por defecto es
   vacío a propósito: no hay /es/. */
export const PREFIJO: Record<Idioma, string> = { es: '', en: '/en' };

/*
 * Qué idioma es una ruta. Se decide por el prefijo y nunca por el
 * navegador: no hay redirección automática por Accept-Language, el
 * cambio de idioma es siempre explícito.
 */
export function idiomaDe(url: URL | string): Idioma {
	const pathname = typeof url === 'string' ? url : url.pathname;
	return pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'es';
}
