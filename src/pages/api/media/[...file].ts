import type { APIRoute } from 'astro';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';
import { COOKIE, hasAccess } from '../../../lib/auth';

export const prerender = false;

/* Las imágenes de los casos protegidos viven fuera de /public para que
   el servidor estático no las sirva nunca por su cuenta. */
const ROOT = path.join(process.cwd(), 'private', 'media');

/*
 * Lo que genera `scripts/optimizar-svg.mjs` en cada build. Se sirve desde
 * aquí cuando existe, y si no, el export original: así un artefacto nuevo
 * funciona aunque todavía no haya pasado por el optimizador.
 */
const OPTIMIZADO = path.join(process.cwd(), 'private', 'media-min');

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

/*
 * Qué se comprime. Los artefactos son SVG, o sea texto, y comprimen
 * muchísimo: el más grande pasa de 16 MB a 4,6. Lo demás —PDF, PNG,
 * WebP— ya viene comprimido y volver a hacerlo solo gasta tiempo.
 */
const COMPRIMIBLES = new Set(['.svg']);

/* Calidad 5: con el artefacto de 16 MB da 4,6 MB en 365 ms, frente a
   4,4 MB en 1,7 s de la calidad 9. El salto de tamaño no paga la espera. */
const CALIDAD_BROTLI = 5;

/*
 * Lo comprimido se guarda en memoria, por instancia: comprimir es caro y
 * el mismo artefacto lo piden todos los lectores. La clave lleva la fecha
 * del fichero, así que sustituir un export invalida su entrada sola.
 *
 * El tope evita que una función con muchos artefactos se quede sin
 * memoria: al pasarse, se suelta lo más antiguo, que en un Map es lo
 * primero que se insertó.
 */
const TOPE_CACHE = 48 * 1024 * 1024;
const cache = new Map<string, Uint8Array>();
let pesoCache = 0;

function guardar(clave: string, datos: Uint8Array) {
	while (pesoCache + datos.byteLength > TOPE_CACHE && cache.size > 0) {
		const [viejo, valor] = cache.entries().next().value as [string, Uint8Array];
		cache.delete(viejo);
		pesoCache -= valor.byteLength;
	}
	cache.set(clave, datos);
	pesoCache += datos.byteLength;
}

/* El primero que acepte el navegador, por orden de preferencia nuestra. */
function codificacion(accept: string | null) {
	const acepta = (accept ?? '').toLowerCase();
	if (acepta.includes('br')) return 'br';
	if (acepta.includes('gzip')) return 'gzip';
	return null;
}

function comprimir(datos: Buffer, como: 'br' | 'gzip') {
	if (como === 'gzip') return new Uint8Array(gzipSync(datos, { level: 6 }));
	return new Uint8Array(
		brotliCompressSync(datos, {
			params: {
				[constants.BROTLI_PARAM_QUALITY]: CALIDAD_BROTLI,
				[constants.BROTLI_PARAM_SIZE_HINT]: datos.length,
			},
		}),
	);
}

export const GET: APIRoute = async ({ params, cookies, request }) => {
	if (!hasAccess(cookies.get(COOKIE)?.value)) {
		return new Response('Not found', { status: 404 });
	}

	const requested = params.file ?? '';
	const target = path.resolve(ROOT, requested);

	/* Corta cualquier intento de salir del directorio con ../ */
	if (target !== ROOT && !target.startsWith(ROOT + path.sep)) {
		return new Response('Not found', { status: 404 });
	}

	const extension = path.extname(target).toLowerCase();
	const type = TYPES[extension];
	if (!type) return new Response('Not found', { status: 404 });

	try {
		/* Se sirve la versión optimizada si existe; si no, el export tal
		   cual salió de Figma. */
		const optimizado = path.join(OPTIMIZADO, path.relative(ROOT, target));
		const version = await stat(optimizado).catch(() => null);
		const fichero = version?.isFile() ? optimizado : target;
		const info = version?.isFile() ? version : await stat(target);
		if (!info.isFile()) return new Response('Not found', { status: 404 });

		const como = COMPRIMIBLES.has(extension) ? codificacion(request.headers.get('accept-encoding')) : null;

		/*
		 * La identidad del fichero son su tamaño y su fecha: no hace falta
		 * leer 16 MB para calcularla. La codificación entra en la etiqueta
		 * porque el cuerpo cambia con ella, que es lo mismo que dice el
		 * `Vary`.
		 */
		const etag = `"${info.size.toString(36)}-${info.mtimeMs.toString(36)}${como ? `-${como}` : ''}"`;

		const comunes = {
			'Content-Type': type,
			/* Privado: nunca en cachés compartidas. */
			'Cache-Control': 'private, max-age=3600',
			ETag: etag,
			Vary: 'Accept-Encoding',
		};

		/* Ya lo tiene: a la hora, revalidar cuesta una cabecera y no una
		   descarga entera. */
		if (request.headers.get('if-none-match') === etag) {
			return new Response(null, { status: 304, headers: comunes });
		}

		if (!como) {
			return new Response(new Uint8Array(await readFile(fichero)), { headers: comunes });
		}

		const clave = `${fichero}|${info.mtimeMs}|${como}`;
		let cuerpo = cache.get(clave);
		if (!cuerpo) {
			cuerpo = comprimir(await readFile(fichero), como);
			guardar(clave, cuerpo);
		}

		/*
		 * Sin `Content-Length` a mano: lo pone el runtime sobre el cuerpo
		 * que de verdad se envía. Fijarlo al tamaño del fichero en disco
		 * era lo que impedía comprimir.
		 */
		return new Response(cuerpo, { headers: { ...comunes, 'Content-Encoding': como } });
	} catch {
		return new Response('Not found', { status: 404 });
	}
};
