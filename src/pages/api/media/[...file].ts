import type { APIRoute } from 'astro';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { COOKIE, hasAccess } from '../../../lib/auth';

export const prerender = false;

/* Las imágenes de los casos protegidos viven fuera de /public para que
   el servidor estático no las sirva nunca por su cuenta. */
const ROOT = path.join(process.cwd(), 'private', 'media');

const TYPES: Record<string, string> = {
	'.avif': 'image/avif',
	'.gif': 'image/gif',
	'.jpeg': 'image/jpeg',
	'.jpg': 'image/jpeg',
	'.pdf': 'application/pdf',
	'.png': 'image/png',
	'.svg': 'image/svg+xml',
	'.webp': 'image/webp',
};

export const GET: APIRoute = async ({ params, cookies }) => {
	if (!hasAccess(cookies.get(COOKIE)?.value)) {
		return new Response('Not found', { status: 404 });
	}

	const requested = params.file ?? '';
	const target = path.resolve(ROOT, requested);

	/* Corta cualquier intento de salir del directorio con ../ */
	if (target !== ROOT && !target.startsWith(ROOT + path.sep)) {
		return new Response('Not found', { status: 404 });
	}

	const type = TYPES[path.extname(target).toLowerCase()];
	if (!type) return new Response('Not found', { status: 404 });

	try {
		const info = await stat(target);
		if (!info.isFile()) return new Response('Not found', { status: 404 });

		return new Response(new Uint8Array(await readFile(target)), {
			headers: {
				'Content-Type': type,
				'Content-Length': String(info.size),
				/* Privado: nunca en cachés compartidas. */
				'Cache-Control': 'private, max-age=3600',
			},
		});
	} catch {
		return new Response('Not found', { status: 404 });
	}
};
