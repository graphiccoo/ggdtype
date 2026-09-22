/*
 * Los seis caminos, pedidos de verdad.
 *
 * Las páginas de caso son SSR: fallan al servirse, no al compilar, así
 * que un build limpio no prueba nada. Esto pide cada ruta en los dos
 * idiomas, sin sesión y con ella, y además comprueba que un artefacto
 * protegido no se sirve a quien no ha entrado.
 *
 *   node scripts/caminos.mjs                      → contra el dev server
 *   node scripts/caminos.mjs https://…            → contra producción
 *
 * La contraseña sale de .env (local). Sin ella se ejecuta solo la mitad
 * sin sesión, que es la que protege, y se avisa.
 */
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const base = (process.argv[2] ?? 'http://localhost:4321').replace(/\/+$/, '');

const PUBLICAS = ['/', '/en/'];
const CASOS = [
	'/casos/perfiles',
	'/casos/informes-automaticos',
	'/en/cases/profiles',
	'/en/cases/automated-reports',
];
/* Uno cualquiera, para ver que sin sesión no se sirve. Con sesión se
   comprueban todos los de las cuatro páginas, uno a uno. */
const MEDIA = '/api/media/perfiles/Artefacto_01.svg';

function cookie() {
	try {
		const env = readFileSync(new URL('../.env', import.meta.url), 'utf8');
		const pw = env.match(/^PORTFOLIO_PASSWORD=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
		if (!pw) return null;
		return `ggdtype_access=${createHash('sha256').update(`ggdtype:${pw}`).digest('hex')}`;
	} catch {
		return null;
	}
}

async function pedir(ruta, galleta) {
	const res = await fetch(base + ruta, {
		headers: galleta ? { cookie: galleta } : {},
		redirect: 'manual',
	});
	const cuerpo = res.headers.get('content-type')?.includes('text/html') ? await res.text() : '';
	const titulo = cuerpo.match(/<title>([^<]*)/)?.[1] ?? '';
	/* Los artefactos de la página, para pedirlos después uno a uno: un
	   renombrado a medias no se ve en el HTML, solo al servirlos. */
	const medios = [...new Set(cuerpo.match(/\/api\/media\/[^"']+/g) ?? [])];
	return { estado: res.status, titulo, medios, esAcceso: /Acceso|Access/.test(titulo) };
}

let fallos = 0;
const linea = (ok, texto) => {
	if (!ok) fallos += 1;
	console.log(`${ok ? '✓' : '✗'} ${texto}`);
};

console.log(`\nSin sesión — ${base}`);
for (const ruta of PUBLICAS) {
	const r = await pedir(ruta);
	linea(r.estado === 200 && !r.esAcceso, `${ruta} → ${r.estado} · ${r.titulo}`);
}
for (const ruta of CASOS) {
	const r = await pedir(ruta);
	linea(r.esAcceso, `${ruta} → ${r.estado} · ${r.titulo || '(sin título)'} — pide contraseña`);
}
{
	const r = await pedir(MEDIA);
	linea(r.estado === 404, `${MEDIA} → ${r.estado} — artefacto no servido`);
}

const galleta = cookie();
if (!galleta) {
	console.log('\nCon sesión — omitido: no hay PORTFOLIO_PASSWORD en .env');
} else {
	console.log('\nCon sesión');
	for (const ruta of CASOS) {
		const r = await pedir(ruta, galleta);
		linea(r.estado === 200 && !r.esAcceso, `${ruta} → ${r.estado} · ${r.titulo}`);

		/* Todos los artefactos de esa página, pedidos de verdad. */
		const rotos = [];
		for (const medio of r.medios) {
			const m = await pedir(medio, galleta);
			if (m.estado !== 200) rotos.push(`${medio} → ${m.estado}`);
		}
		linea(
			r.medios.length > 0 && rotos.length === 0,
			`   ${r.medios.length} artefacto(s)${rotos.length ? ': ' + rotos.join(', ') : ' servidos'}`,
		);
	}
}

/*
 * Enlaces internos: el idioma solo vive en la URL, así que un enlace
 * escrito a mano saca al lector de su idioma sin que nada lo avise. Se
 * rastrean las seis páginas de cada idioma y se comprueba que ninguna
 * enlaza al otro. La única excepción es el selector, que vive en la
 * portada y su trabajo es justo ese.
 */
const PAGINAS = {
	es: ['/', '/about', '/otros-trabajos', '/casos/perfiles', '/casos/informes-automaticos'],
	en: ['/en/', '/en/about', '/en/other-work', '/en/cases/profiles', '/en/cases/automated-reports'],
};

const esDeIdioma = (ruta, idioma) =>
	idioma === 'en' ? ruta === '/en' || ruta.startsWith('/en/') : !(ruta === '/en' || ruta.startsWith('/en/'));

async function enlacesDe(ruta, galleta) {
	const res = await fetch(base + ruta, { headers: galleta ? { cookie: galleta } : {} });
	const html = await res.text();
	return [...html.matchAll(/<a\b[^>]*?href="([^"]+)"/g)]
		.map((m) => m[1])
		/* Anclas, correo y enlaces externos no cambian de idioma. Las
		   rutas de /api tampoco: son las mismas para los dos. */
		.filter((href) => href.startsWith('/') && !href.startsWith('/api/'))
		.map((href) => href.split('#')[0].split('?')[0])
		.filter(Boolean);
}

if (galleta) {
	for (const [idioma, rutas] of Object.entries(PAGINAS)) {
		console.log(`\nEnlaces internos desde ${idioma === 'es' ? 'la portada española' : '/en/'}`);
		/* La sexta es la pantalla de acceso, que se sirve en la ruta del
		   caso cuando no hay sesión: se pide sin galleta a propósito. */
		const conAcceso = [...rutas, { ruta: rutas[3], sinSesion: true }];
		for (const entrada of conAcceso) {
			const ruta = typeof entrada === 'string' ? entrada : entrada.ruta;
			const sinSesion = typeof entrada === 'object';
			const enlaces = await enlacesDe(ruta, sinSesion ? null : galleta);
			/* El selector solo está en la portada, y solo ahí se permite
			   cruzar de idioma. */
			const permitido = ruta === '/' || ruta === '/en/';
			const fugas = enlaces.filter((href) => !esDeIdioma(href, idioma) && !permitido);
			const cruces = enlaces.filter((href) => !esDeIdioma(href, idioma) && permitido);
			linea(
				enlaces.length > 0 && fugas.length === 0,
				`${ruta}${sinSesion ? ' (pantalla de acceso)' : ''} → ${enlaces.length} enlaces${fugas.length ? ' · SE VAN DEL IDIOMA: ' + [...new Set(fugas)].join(', ') : ''}${cruces.length ? ' · selector: ' + [...new Set(cruces)].join(', ') : ''}`,
			);
		}
	}
}

console.log(fallos ? `\n${fallos} fallo(s)\n` : '\nTodo en orden\n');
process.exit(fallos ? 1 : 0);
