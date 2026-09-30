import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import sitemap from '@astrojs/sitemap';

/* includeFiles no acepta globs ni directorios: hay que enumerar cada
   archivo, así que se listan los que haya en el momento del build. */
function filesIn(dir) {
	if (!existsSync(dir)) return [];
	return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const full = path.join(dir, entry.name);
		return entry.isDirectory() ? filesIn(full) : [`./${full}`];
	});
}

export default defineConfig({
	/* Con www: es el dominio que sirve de verdad —el desnudo redirige—,
	   así que las canónicas, los hreflang y el sitemap tienen que
	   apuntar ahí y no a una URL que rebota. */
	site: 'https://www.ggdtype.design',
	/* El sitemap solo lista lo público. Los casos protegidos y el login
	   ya son SSR, así que hoy no llegarían aquí de todos modos, pero el
	   filtro es explícito para que un caso nuevo no se cuele por olvido. */
	/* Español sin prefijo e inglés en /en/. No hay redirección por
	   Accept-Language: el cambio de idioma es siempre explícito. */
	i18n: {
		defaultLocale: 'es',
		locales: ['es', 'en'],
		routing: { prefixDefaultLocale: false },
	},
	/* La pantalla de contraseña ya no existe. Sus dos direcciones llevan a
	   la portada de su idioma, con 301 para que los enlaces viejos y lo
	   que hubiera indexado se muden a la portada. */
	redirects: {
		'/acceso': { status: 301, destination: '/' },
		'/en/access': { status: 301, destination: '/en/' },
	},
	integrations: [
		sitemap({
			/* Declara las alternativas hreflang de cada URL listada. */
			i18n: {
				defaultLocale: 'es',
				locales: { es: 'es-ES', en: 'en' },
			},
			/* El sitemap solo lista lo público e indexable, en los dos
			   idiomas: fuera los casos y la pantalla de acceso, que piden
			   contraseña, y fuera /otros-trabajos, que lleva noindex
			   mientras esté en construcción. */
			filter: (pagina) => {
				const { pathname } = new URL(pagina);
				const sinIdioma = pathname.replace(/^\/en(?=\/|$)/, '') || '/';
				return (
					!sinIdioma.startsWith('/casos/') &&
					!sinIdioma.startsWith('/cases/') &&
					!sinIdioma.startsWith('/acceso') &&
					!sinIdioma.startsWith('/access') &&
					!sinIdioma.startsWith('/api/') &&
					!sinIdioma.startsWith('/otros-trabajos') &&
					!sinIdioma.startsWith('/other-work')
				);
			},
		}),
	],
	/* Todo estático por defecto. Las rutas que necesitan servidor
	   (casos protegidos, login y assets privados) declaran
	   `export const prerender = false`. */
	adapter: vercel({
		/* Los assets privados no van en /public, así que hay que meterlos
		   a mano en el bundle de la función que los sirve. */
		/* Los optimizados primero: es lo que sirve la función. Los
		   originales siguen yendo, porque un artefacto recién añadido
		   todavía no tiene versión optimizada. */
		includeFiles: [...filesIn('private/media-min'), ...filesIn('private/media')],
	}),
	/* En producción /private no llega al estático, pero el dev server sí
	   sirve archivos del root: aquí se bloquea explícitamente. Lo mismo
	   con .env, que en dev se servía en claro con la contraseña dentro. */
	vite: {
		server: { fs: { deny: ['**/private/**', '**/.env', '**/.env.*'] } },
	},
});
