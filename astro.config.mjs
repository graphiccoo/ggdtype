import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import sitemap from '@astrojs/sitemap';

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
	/* Todo el sitio es estático: no queda ninguna ruta en servidor. El
	   adaptador se queda por las redirecciones, que traduce a reglas de
	   Vercel, y por la configuración de salida. */
	adapter: vercel(),
	/* El dev server sirve cualquier archivo del root. Los artefactos de
	   private/media y private/media-min tienen que servirlos —las páginas
	   los importan—, pero los originales de private/originales no se
	   sirven nunca, y .env tampoco. */
	vite: {
		server: { fs: { deny: ['**/private/originales/**', '**/.env', '**/.env.*'] } },
	},
});
