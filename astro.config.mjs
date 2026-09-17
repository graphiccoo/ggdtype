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
	site: 'https://ggdtype.design',
	/* El sitemap solo lista lo público. Los casos protegidos y el login
	   ya son SSR, así que hoy no llegarían aquí de todos modos, pero el
	   filtro es explícito para que un caso nuevo no se cuele por olvido. */
	integrations: [
		sitemap({
			filter: (pagina) => {
				const { pathname } = new URL(pagina);
				return (
					!pathname.startsWith('/casos/') &&
					!pathname.startsWith('/acceso') &&
					!pathname.startsWith('/api/')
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
		includeFiles: filesIn('private/media'),
	}),
	/* En producción /private no llega al estático, pero el dev server sí
	   sirve archivos del root: aquí se bloquea explícitamente. Lo mismo
	   con .env, que en dev se servía en claro con la contraseña dentro. */
	vite: {
		server: { fs: { deny: ['**/private/**', '**/.env', '**/.env.*'] } },
	},
});
