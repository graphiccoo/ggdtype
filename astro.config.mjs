import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import sitemap from '@astrojs/sitemap';
import { idiomaDe } from './src/i18n/idiomas.ts';
import { alternativas } from './src/i18n/rutas.ts';

const SITIO = 'https://www.ggdtype.design';

/* En construcción: pública, pero con noindex y fuera del sitemap. */
const EN_CONSTRUCCION = '/otros-trabajos';

export default defineConfig({
	/* Con www: es el dominio que sirve de verdad —el desnudo redirige—,
	   así que las canónicas, los hreflang y el sitemap tienen que
	   apuntar ahí y no a una URL que rebota. */
	site: SITIO,
	/* Español sin prefijo e inglés en /en/. No hay redirección por
	   Accept-Language: el cambio de idioma es siempre explícito. */
	i18n: {
		defaultLocale: 'es',
		locales: ['es', 'en'],
		routing: { prefixDefaultLocale: false },
	},
	/* La pantalla de contraseña ya no existe. Sus dos direcciones llevan a
	   la portada de su idioma, con 301 para que los enlaces viejos y lo
	   que hubiera indexado se muden a la portada. Las mismas con barra
	   final van en vercel.json: aquí Astro las normaliza y chocan. */
	redirects: {
		'/acceso': { status: 301, destination: '/' },
		'/en/access': { status: 301, destination: '/en/' },
	},
	integrations: [
		sitemap({
			/*
			 * El sitemap solo lista lo que está en el mapa de rutas —lo que
			 * no está no tiene canónica ni alternativas que declarar—, y de
			 * ahí fuera /otros-trabajos, que lleva noindex mientras esté en
			 * construcción.
			 */
			filter: (pagina) => {
				const entrada = alternativas(new URL(pagina).pathname);
				return !!entrada && entrada.es !== EN_CONSTRUCCION;
			},
			/*
			 * Cada URL, con la misma dirección y las mismas alternativas que
			 * declara su HTML: la canónica sin barra final y los hreflang es,
			 * en y x-default, sacados del mismo mapa. Las alternativas por
			 * prefijo que genera la integración no sirven aquí: suponen que
			 * el slug es el mismo en los dos idiomas, y los casos no lo son.
			 */
			serialize: (item) => {
				const { pathname } = new URL(item.url);
				const entrada = alternativas(pathname);
				const absoluta = (ruta) => new URL(ruta, SITIO).href;
				return {
					...item,
					url: absoluta(entrada[idiomaDe(pathname)]),
					links: [
						{ lang: 'es', url: absoluta(entrada.es) },
						...(entrada.en ? [{ lang: 'en', url: absoluta(entrada.en) }] : []),
						{ lang: 'x-default', url: absoluta(entrada.es) },
					],
				};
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
