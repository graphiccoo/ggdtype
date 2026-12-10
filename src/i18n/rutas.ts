import { POR_DEFECTO, idiomaDe, type Idioma } from './idiomas';
import { enConstruccion as otrosTrabajosEnConstruccion } from '../data/otros-trabajos';

/*
 * El mapa de rutas equivalentes: única fuente de verdad del i18n.
 *
 * De aquí salen el selector de idioma, las etiquetas hreflang y lo que
 * el sitemap declara como alternativas. Si una página no tiene todavía
 * traducción, se deja su idioma sin entrada y todo lo demás se entera
 * por el mismo sitio, en vez de por una lista paralela que se olvida.
 *
 * Las rutas se escriben sin barra final, salvo la raíz de cada idioma.
 */
export interface Equivalencia {
	es: string;
	/* Sin `en` todavía: esa página solo existe en español. */
	en?: string;
	/* Pública y enlazada, pero fuera del índice: fuera del sitemap en los
	   dos idiomas y con noindex (sus enlaces se siguen). Es para páginas
	   de apoyo, como el visor del sistema de Pronto. */
	sinIndexar?: boolean;
	/* En construcción: lo mismo que sinIndexar mientras lo esté; el
	   nombre dice por qué. La página lo declara además a su layout. */
	enConstruccion?: boolean;
}

export const RUTAS: Equivalencia[] = [
	{ es: '/', en: '/en/' },
	{ es: '/about', en: '/en/about' },
	/* En construcción hasta que la galería tenga su primera pieza real:
	   entonces sale del noindex y entra en el sitemap, en los dos idiomas
	   a la vez. Lo decide src/data/otros-trabajos.ts. */
	{ es: '/otros-trabajos', en: '/en/other-work', enConstruccion: otrosTrabajosEnConstruccion },
	{ es: '/casos/informes-automaticos', en: '/en/cases/automated-reports' },
	{ es: '/casos/perfiles', en: '/en/cases/profiles' },
	{ es: '/casos/pronto', en: '/en/cases/pronto' },
	{ es: '/casos/pronto/sistema', en: '/en/cases/pronto/system', sinIndexar: true },
	{ es: '/casos/type-specimen-generator', en: '/en/cases/type-specimen-generator' },
	{ es: '/casos/jarvis', en: '/en/cases/jarvis' },
];

const normalizar = (pathname: string) => pathname.replace(/\/+$/, '') || '/';

/* `/en` y `/en/` son la misma página; la raíz de cada idioma es el
   único sitio donde la barra final cuenta como parte del nombre. */
const raizDe = (idioma: Idioma) => (idioma === POR_DEFECTO ? '/' : `/${idioma}/`);

function entradaDe(pathname: string): Equivalencia | undefined {
	const ruta = normalizar(pathname);
	return RUTAS.find(
		(entrada) => normalizar(entrada.es) === ruta || (entrada.en && normalizar(entrada.en) === ruta),
	);
}

/*
 * A dónde lleva el selector de idioma desde esta página.
 *
 * Fallback, documentado en un solo sitio: si la página no existe en el
 * idioma pedido, se va a la portada de ese idioma —nunca a un 404, y
 * nunca en silencio: `traducida` es false y quien lo pinta avisa de que
 * ese contenido solo está en el otro idioma.
 */
export function equivalente(pathname: string, destino: Idioma) {
	const entrada = entradaDe(pathname);
	const href = entrada?.[destino];
	if (href) return { href, traducida: true };
	return { href: raizDe(destino), traducida: false };
}

/*
 * Las alternativas de esta página, para hreflang. Solo las que existen
 * de verdad: declarar una traducción que no está es mentir al buscador.
 * Devuelve undefined si la página no está en el mapa.
 */
export function alternativas(pathname: string): Equivalencia | undefined {
	return entradaDe(pathname);
}

/* Si la página va fuera del índice: sin sitemap y con noindex. Una página
   en construcción lo está por eso mismo, así que cuenta igual. */
export function sinIndexar(entrada: Equivalencia | undefined): boolean {
	return !!entrada && (!!entrada.sinIndexar || !!entrada.enConstruccion);
}

export { idiomaDe };
