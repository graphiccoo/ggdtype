/*
 * Los caminos del sitio, pedidos de verdad.
 *
 * Todo el sitio es estático y público: los casos se sirven sin sesión en
 * los dos idiomas. Esto pide cada página y comprueba lo que un build
 * limpio no demuestra: que los casos montan todas sus figuras y que cada
 * artefacto se sirve, que las direcciones de la antigua pantalla de
 * acceso redirigen, que el sitemap y las etiquetas de idioma dicen lo
 * mismo, y que ningún enlace saca al lector de su idioma.
 *
 *   node scripts/caminos.mjs                      → contra el dev server
 *   node scripts/caminos.mjs https://…            → contra un despliegue
 *
 * Las redirecciones con barra final viven en vercel.json: contra el dev
 * server las resuelve Astro, que normaliza la barra.
 *
 * El dev server no genera sitemap ni pone las cabeceras del CDN: contra
 * él, esas dos comprobaciones se omiten y se dice.
 */
const argumentos = process.argv.slice(2);
const base = (argumentos.find((a) => !a.startsWith('--')) ?? 'http://localhost:4321').replace(/\/+$/, '');

/* El dominio que declaran canónicas, hreflang y sitemap, pida quien pida. */
const SITIO = 'https://www.ggdtype.design';

const PAGINAS = {
	es: [
		'/',
		'/about',
		'/otros-trabajos',
		'/casos/perfiles',
		'/casos/pronto',
		'/casos/informes-automaticos',
		'/casos/type-specimen-generator',
		'/casos/pronto/sistema',
		'/casos/jarvis',
	],
	en: [
		'/en/',
		'/en/about',
		'/en/other-work',
		'/en/cases/profiles',
		'/en/cases/pronto',
		'/en/cases/automated-reports',
		'/en/cases/type-specimen-generator',
		'/en/cases/pronto/system',
		'/en/cases/jarvis',
	],
};

/* El visor del sistema de Pronto va con las páginas, pero no es un caso:
   no tiene figuras ni índice, y su SEO es el de una página de apoyo. */
const VISOR = { es: '/casos/pronto/sistema', en: '/en/cases/pronto/system' };
const CASOS = [...PAGINAS.es.slice(3), ...PAGINAS.en.slice(3)].filter((r) => !Object.values(VISOR).includes(r));
/* Las páginas públicas de cada idioma: la home, about y los casos. */
const PUBLICAS = ['/', '/about', '/en/', '/en/about', ...CASOS];

/*
 * El mapa de equivalencias, repetido aquí a propósito: si la prueba
 * importara el del sitio, comprobaría que el código es igual a sí mismo.
 * Estas son las rutas que se esperan, escritas a mano.
 */
const EQUIVALENTES = {
	'/': '/en/',
	'/about': '/en/about',
	'/otros-trabajos': '/en/other-work',
	'/casos/perfiles': '/en/cases/profiles',
	'/casos/pronto': '/en/cases/pronto',
	'/casos/informes-automaticos': '/en/cases/automated-reports',
	'/casos/type-specimen-generator': '/en/cases/type-specimen-generator',
	'/casos/jarvis': '/en/cases/jarvis',
};
const HACIA_ES = Object.fromEntries(Object.entries(EQUIVALENTES).map(([es, en]) => [en, es]));

/*
 * Lo que monta cada caso, igual en los dos idiomas. Si se añade o se
 * quita una figura, se cambia aquí: la cuenta existe para que una figura
 * que deja de montarse no pase inadvertida.
 *
 *   arañas     `.wz-arana` con su SVG ya dibujado en el HTML
 *   tarjetas   las tarjetas de módulo del configurador (`.wz-modulo`)
 *   figuras    `<figure class="artefacto-figura">`, estáticas o no
 *   artefactos las imágenes servidas desde /_astro/
 *   pdf        disparadores del visor
 *   vídeos     artefactos de vídeo, cada uno con WebM, MP4 y póster
 *   huecos     placeholders grises, artefactos que aún no tienen export
 *
 * `traducidos` son los archivos con variante `.en` exportada: la página
 * inglesa sirve esos y cae al español en el resto, y la española no
 * sirve ninguno.
 */
const MONTAJE = {
	perfiles: { arañas: 6, tarjetas: 11, figuras: 11, artefactos: 6, pdf: 0, vídeos: 0, huecos: 0, traducidos: 4 },
	informe: { arañas: 0, tarjetas: 0, figuras: 11, artefactos: 11, pdf: 1, vídeos: 0, huecos: 0, traducidos: 7 },
	tsg: { arañas: 0, tarjetas: 0, figuras: 4, artefactos: 2, pdf: 0, vídeos: 1, huecos: 0, traducidos: 1 },
	pronto: { arañas: 0, tarjetas: 0, figuras: 6, artefactos: 5, pdf: 0, vídeos: 0, huecos: 0, traducidos: 5 },
	/* Seis imágenes y la puerta del Jarvis de prueba, que es otra figura. */
	jarvis: { arañas: 0, tarjetas: 0, figuras: 7, artefactos: 6, pdf: 0, vídeos: 0, huecos: 0, traducidos: 5 },
};
const montajeDe = (ruta) =>
	/perfiles|profiles/.test(ruta)
		? MONTAJE.perfiles
		: /type-specimen-generator/.test(ruta)
			? MONTAJE.tsg
			: /pronto/.test(ruta)
				? MONTAJE.pronto
				: /jarvis/.test(ruta)
					? MONTAJE.jarvis
					: MONTAJE.informe;

/* Las dos direcciones de la pantalla de acceso, que ya no existe, con y
   sin barra final. */
const REDIRECCIONES = {
	'/acceso': '/',
	'/acceso/': '/',
	'/en/access': '/en/',
	'/en/access/': '/en/',
};

/* Direcciones que no existen, una por idioma y una bajo /casos, que es
   donde antes respondía la pantalla de acceso. */
const INEXISTENTES = { '/no-existe': 'es', '/casos/no-existe': 'es', '/en/no-existe': 'en' };

/* Donde vive el selector: la cabecera de la columna, que es la de las
   tres pestañas del menú. En los casos no está. */
const CON_SELECTOR = [...PAGINAS.es.slice(0, 3), ...PAGINAS.en.slice(0, 3)];

let fallos = 0;
const linea = (ok, texto) => {
	if (!ok) fallos += 1;
	console.log(`${ok ? '✓' : '✗'} ${texto}`);
};
const aviso = (texto) => console.log(`– ${texto}`);

const paginas = new Map();
async function html(ruta) {
	if (!paginas.has(ruta)) {
		const res = await fetch(base + ruta, { redirect: 'manual' });
		paginas.set(ruta, { estado: res.status, cuerpo: await res.text() });
	}
	return paginas.get(ruta);
}

const esDeIdioma = (ruta, idioma) =>
	idioma === 'en' ? ruta === '/en' || ruta.startsWith('/en/') : !(ruta === '/en' || ruta.startsWith('/en/'));

const enlacesDe = (cuerpo) =>
	[...cuerpo.matchAll(/<a\b[^>]*?href="([^"]+)"/g)]
		.map((m) => m[1])
		/* Anclas, correo y enlaces externos no cambian de idioma. Los CV
		   tampoco: son archivos, no páginas, y que cada idioma enlace el
		   suyo lo comprueba la sección del pie. */
		.filter((href) => href.startsWith('/') && !href.startsWith('//') && !href.startsWith('/cv/'))
		.map((href) => href.split('#')[0].split('?')[0])
		.filter(Boolean);

const cuenta = (cuerpo, patron) => (cuerpo.match(patron) ?? []).length;

/* El dev server inyecta su cliente en cada página: así se sabe contra
   qué se está corriendo sin pedir un argumento más. */
const esDev = (await html('/')).cuerpo.includes('/@vite/client');

console.log(`\nPáginas — ${base}${esDev ? ' (dev server)' : ''}`);
for (const ruta of [...PAGINAS.es, ...PAGINAS.en]) {
	const { estado, cuerpo } = await html(ruta);
	const titulo = cuerpo.match(/<title>([^<]*)/)?.[1] ?? '';
	linea(estado === 200 && titulo !== '', `${ruta} → ${estado} · ${titulo || '(sin título)'}`);
}

/*
 * Los casos, sin sesión: su montaje contado, y cada artefacto pedido de
 * verdad —un renombrado a medias no se ve en el HTML, solo al servirlo—.
 */
console.log('\nCasos, sin sesión');
for (const ruta of CASOS) {
	const { estado, cuerpo } = await html(ruta);
	const { traducidos: enIngles, ...esperado } = montajeDe(ruta);
	const visto = {
		arañas: cuenta(cuerpo, /class="wz-arana[^"]*"[^>]*>\s*<svg/g),
		tarjetas: cuenta(cuerpo, /<article class="wz-modulo[ "]/g),
		figuras: cuenta(cuerpo, /<figure[^>]*class="[^"]*\bartefacto-figura\b/g),
		artefactos: cuenta(cuerpo, /<img[^>]*src="[^"]*\/(Artefacto_[^"]+)"/g),
		pdf: cuenta(cuerpo, /data-pdf="[^"]+"/g),
		vídeos: cuenta(cuerpo, /<video\b/g),
		huecos: cuenta(cuerpo, /class="[^"]*\bartefacto-placeholder\b/g),
	};
	const distinto = Object.keys(esperado).filter((k) => visto[k] !== esperado[k]);
	linea(
		estado === 200 && distinto.length === 0,
		`${ruta} → ${estado} · ${Object.entries(visto)
			.map(([k, n]) => `${n} ${k}`)
			.join(', ')}${distinto.length ? ` · se esperaba ${distinto.map((k) => `${esperado[k]} ${k}`).join(', ')}` : ''}`,
	);

	const medios = [
		...new Set([
			...[...cuerpo.matchAll(/<img[^>]*src="([^"]*\/Artefacto_[^"]+)"/g)].map((m) => m[1]),
			...[...cuerpo.matchAll(/data-pdf="([^"]+)"/g)].map((m) => m[1]),
			...[...cuerpo.matchAll(/<source[^>]*src="([^"]*\/Artefacto_[^"]+)"/g)].map((m) => m[1]),
			...[...cuerpo.matchAll(/<video[^>]*poster="([^"]*\/Artefacto_[^"]+)"/g)].map((m) => m[1]),
		]),
	];
	const rotos = [];
	const sinCache = [];
	for (const medio of medios) {
		const res = await fetch(base + medio, { method: 'HEAD' });
		if (res.status !== 200) rotos.push(`${medio} → ${res.status}`);
		if (!esDev && !/immutable/.test(res.headers.get('cache-control') ?? '')) sinCache.push(medio);
		/* Un vídeo se pide por rangos: sin 206 no se puede saltar ni empezar
		   a reproducir antes de bajarlo entero. */
		if (/\.(mp4|webm)$/.test(medio)) {
			const parcial = await fetch(base + medio, { headers: { Range: 'bytes=0-1023' } });
			await parcial.arrayBuffer();
			if (parcial.status !== 206) rotos.push(`${medio} → ${parcial.status} con Range, se esperaba 206`);
		}
	}
	/* El hash del build va detrás del idioma: `Artefacto_01.en.DSIP6eTr.svg`. */
	const traducidos = medios.filter((m) => /\/[^/]+\.en\./.test(m)).length;
	const traducidosEsperados = ruta.startsWith('/en/') ? enIngles : 0;
	linea(
		/* Tantos archivos como artefactos y PDF tenga el caso, y tres por
		   vídeo: uno que solo lleva placeholders no pide ninguno. */
		medios.length === esperado.artefactos + esperado.pdf + 3 * esperado.vídeos &&
			rotos.length === 0 &&
			sinCache.length === 0 &&
			traducidos === traducidosEsperados,
		`   ${medios.length} archivo(s) servidos, ${traducidos} en inglés${traducidos === traducidosEsperados ? '' : ` · se esperaban ${traducidosEsperados}`}${esDev ? '' : ', caché inmutable'}${rotos.length ? ' · ROTOS: ' + rotos.join(', ') : ''}${sinCache.length ? ' · SIN CACHÉ INMUTABLE: ' + sinCache.join(', ') : ''}`,
	);
}

/* Lo que no se publica nunca. */
/*
 * Los tokens del visor de Pronto: pronto-tokens.css tiene que estar al día
 * con los exports de Figma. Lo comprueba el propio generador.
 */
{
	const { spawnSync } = await import('node:child_process');
	const r = spawnSync(process.execPath, ['scripts/tokens-pronto.mjs', '--comprobar'], { encoding: 'utf8' });
	linea(r.status === 0, `pronto-tokens.css → ${(r.stdout || r.stderr).trim().split('\n').pop()}`);
}

{
	const ruta = '/private/originales/informe/Artefacto_08.svg';
	const res = await fetch(base + ruta, { method: 'HEAD' });
	linea(res.status !== 200, `${ruta} → ${res.status} — los originales no se sirven`);
}

/*
 * Idioma y SEO de cada caso: lang, canónica y hreflang contra el mapa
 * escrito arriba, siempre con www, y sin noindex.
 */
console.log('\nIdioma e índice de las páginas públicas');
for (const ruta of PUBLICAS) {
	const { cuerpo } = await html(ruta);
	const es = HACIA_ES[ruta] ?? ruta;
	const en = EQUIVALENTES[es];
	const idioma = ruta.startsWith('/en/') ? 'en' : 'es';
	const lang = cuerpo.match(/<html[^>]*\blang="([^"]+)"/)?.[1];
	const canonica = cuerpo.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
	const alternas = Object.fromEntries(
		[...cuerpo.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]),
	);
	const robots = cuerpo.match(/<meta name="robots" content="([^"]+)"/)?.[1];
	const errores = [];
	if (lang !== idioma) errores.push(`lang=${lang}`);
	if (canonica !== SITIO + ruta) errores.push(`canónica ${canonica}`);
	if (alternas.es !== SITIO + es) errores.push(`es ${alternas.es}`);
	if (alternas.en !== SITIO + en) errores.push(`en ${alternas.en}`);
	if (alternas['x-default'] !== SITIO + en) errores.push(`x-default ${alternas['x-default']}`);
	if (Object.keys(alternas).length !== 3) errores.push(`${Object.keys(alternas).length} hreflang`);
	if (robots) errores.push(`robots=${robots}`);
	linea(
		errores.length === 0,
		`${ruta} → lang ${lang} · canónica y hreflang es/en/x-default${robots ? '' : ' · indexable'}${errores.length ? ' · MAL: ' + errores.join(', ') : ''}`,
	);
}
/*
 * Otros trabajos: en construcción mientras su galería no tenga ninguna
 * pieza real. Se deduce del HTML servido, no de los datos locales, para
 * que valga igual contra un despliegue: una pieza real es una de la
 * galería sin `data-relleno`. Sin ninguna, las dos páginas llevan noindex
 * y quedan fuera del sitemap (más abajo); en cuanto hay una, las dos
 * salen a la vez de las dos cosas.
 */
const OTROS = ['/otros-trabajos', EQUIVALENTES['/otros-trabajos']];
const piezasDe = (cuerpo) => ({
	reales: cuenta(cuerpo, /<li class="pieza[^"]*"(?![^>]*data-relleno)[^>]*>/g),
	relleno: cuenta(cuerpo, /<li class="pieza[^"]*"[^>]*data-relleno[^>]*>/g),
	hederas: /class="[^"]*\botros-hederas\b/.test(cuerpo),
});
const otrosEnConstruccion = (await Promise.all(OTROS.map(async (ruta) => piezasDe((await html(ruta)).cuerpo).reales))).every((n) => n === 0);
console.log(`\nOtros trabajos — ${otrosEnConstruccion ? 'en construcción, sin piezas reales' : 'con galería publicada'}`);
for (const ruta of OTROS) {
	const { cuerpo } = await html(ruta);
	const { reales, relleno, hederas } = piezasDe(cuerpo);
	const robots = cuerpo.match(/<meta name="robots" content="([^"]+)"/)?.[1];
	linea(
		otrosEnConstruccion ? robots === 'noindex' : !robots,
		`${ruta} → robots ${robots ?? '(ninguno)'} — ${otrosEnConstruccion ? 'fuera del índice mientras no haya piezas' : 'indexable, con piezas'}`,
	);
	/* Lo que se pinta: con piezas, la galería; sin ellas, el relleno en
	   desarrollo y las hederas en producción. El relleno no puede llegar
	   nunca a un build. */
	const bien = esDev
		? reales > 0 ? relleno === 0 && !hederas : relleno === 12 && !hederas
		: relleno === 0 && (reales > 0 ? !hederas : hederas);
	linea(
		bien,
		`${ruta} → ${reales} pieza(s) reales, ${relleno} de relleno, ${hederas ? 'con' : 'sin'} hederas${esDev ? ' (dev)' : ''}${bien ? '' : ` · se esperaba ${esDev ? (reales ? 'solo las reales' : '12 de relleno') : reales ? 'galería sin relleno' : 'hederas y nada de relleno'}`}`,
	);
}

/*
 * Tema de página: solo otros trabajos es oscura, y el atributo tiene que
 * venir en el <html> del servidor —si lo pusiera un script, la carga
 * directa pintaría al menos un fotograma en claro—. Ninguna otra lo lleva.
 */
console.log('\nTema oscuro desde el servidor');
for (const ruta of [...PAGINAS.es, ...PAGINAS.en]) {
	const { cuerpo } = await html(ruta);
	const raiz = cuerpo.match(/<html\b[^>]*>/)?.[0] ?? '';
	const tema = raiz.match(/\bdata-tema="([^"]*)"/)?.[1];
	const esperado = OTROS.includes(ruta) ? 'oscuro' : undefined;
	linea(tema === esperado, `${ruta} → ${tema ? `<html data-tema="${tema}">` : 'sin tema (claro)'}${tema === esperado ? '' : ` · se esperaba ${esperado ?? 'ninguno'}`}`);
}
/* El visor: fuera del índice, pero sus enlaces se siguen, como en otros
   trabajos. El flag es otro (sinIndexar) y el resultado, el mismo. */
for (const ruta of Object.values(VISOR)) {
	const { cuerpo } = await html(ruta);
	const robots = cuerpo.match(/<meta name="robots" content="([^"]+)"/)?.[1];
	linea(robots === 'noindex', `${ruta} → robots ${robots ?? '(ninguno)'} — fuera del índice, enlaces seguidos`);
}

/*
 * El pie del sitio: en los casos y en otros trabajos, una sola vez y
 * fuera del <article> o del <main> (es el contentinfo de la página), con
 * los tres enlaces de contacto y el CV del idioma, y un «Volver arriba»
 * que es un ancla a un #top que existe. En la portada, en Sobre mí (que
 * tiene su propio bloque de contacto) y en la 404, no.
 */
console.log('\nPie del sitio');
const CON_PIE = [...CASOS, ...OTROS];
const CORREO = 'mailto:graphiccoo@gmail.com';
const LINKEDIN = 'https://www.linkedin.com/in/guillermo-gonzalez-delgado-ggdtype/';
const PIES = /<footer\b[^>]*class="[^"]*\bpie-sitio\b[^"]*"[^>]*>([\s\S]*?)<\/footer>/g;
for (const ruta of CON_PIE) {
	const { cuerpo } = await html(ruta);
	const idioma = esDeIdioma(ruta, 'en') ? 'en' : 'es';
	const pies = [...cuerpo.matchAll(PIES)];
	if (pies.length !== 1) {
		linea(false, `${ruta} → ${pies.length} pies · se esperaba uno`);
		continue;
	}
	const [{ 1: dentro, index }] = pies;
	const cierre = Math.max(cuerpo.lastIndexOf('</main>', index), cuerpo.lastIndexOf('</article>', index));
	const fuera = cierre !== -1 && !/<(main|article)\b/.test(cuerpo.slice(cierre, index));
	const hrefs = [...dentro.matchAll(/<a\b[^>]*>/g)].map((m) => m[0]);
	const conHref = (h) => hrefs.find((a) => a.includes(`href="${h}"`));
	const cv = `/cv/CV_Guillermo_Gonzalez_Delgado_${idioma.toUpperCase()}.pdf`;
	const cvEstado = (await fetch(base + cv, { method: 'HEAD' })).status;
	const enlaces = !!conHref(CORREO) && /target="_blank"/.test(conHref(LINKEDIN) ?? '') && /\bdownload=/.test(conHref(cv) ?? '') && cvEstado === 200;
	const arriba = /href="#top"/.test(conHref('#top') ?? '') && /\bid="top"/.test(cuerpo);
	const texto = dentro.includes(idioma === 'en' ? 'Back to top' : 'Volver arriba');
	linea(
		fuera && enlaces && arriba && texto,
		`${ruta} → pie tras el ${cuerpo.slice(cierre + 2, cierre + 6) === 'main' ? '<main>' : '<article>'}${fuera ? '' : ' · DENTRO'} · correo, LinkedIn y ${cv} (${cvEstado})${enlaces ? '' : ' · ENLACES MAL'} · ancla a #top${arriba ? '' : ' · SIN DESTINO'}${texto ? '' : ' · IDIOMA MAL'}`,
	);
}
for (const ruta of [...PUBLICAS.filter((r) => !CON_PIE.includes(r)), ...Object.keys(INEXISTENTES)]) {
	const { cuerpo } = await html(ruta);
	linea(!PIES.test(cuerpo), `${ruta}${ruta in INEXISTENTES ? ' (404)' : ''} → sin pie`);
	PIES.lastIndex = 0;
}

console.log('\nSitemap');
{
	const indice = await fetch(`${base}/sitemap-index.xml`);
	if (esDev && indice.status !== 200) {
		aviso('omitido: el dev server no genera sitemap');
	} else {
		const hojas = [...(await indice.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
		const urls = [];
		for (const hoja of hojas) {
			const xml = await (await fetch(base + hoja)).text();
			urls.push(...[...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]));
		}
		const locs = urls.map((u) => u.match(/<loc>([^<]+)<\/loc>/)?.[1]);
		for (const ruta of PUBLICAS) {
			const entrada = urls.find((u) => u.includes(`<loc>${SITIO}${ruta}</loc>`));
			const es = HACIA_ES[ruta] ?? ruta;
			const alternas = Object.fromEntries(
				[...(entrada ?? '').matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]),
			);
			const bien =
				!!entrada &&
				alternas.es === SITIO + es &&
				alternas.en === SITIO + EQUIVALENTES[es] &&
				alternas['x-default'] === SITIO + EQUIVALENTES[es];
			linea(bien, `${ruta} → ${entrada ? 'listado, con es/en/x-default' : 'FALTA'}${entrada && !bien ? ' · alternativas MAL' : ''}`);
		}
		/* Juntas con el noindex: fuera las dos mientras no haya piezas,
		   dentro las dos, con sus alternativas, en cuanto las hay. */
		const otros = locs.filter((loc) => /otros-trabajos|other-work/.test(loc ?? ''));
		if (otrosEnConstruccion) {
			linea(otros.length === 0, `/otros-trabajos y /en/other-work → ${otros.length ? 'LISTADOS: ' + otros.join(', ') : 'fuera, en construcción'}`);
		} else {
			const listadas = OTROS.every((ruta) => locs.includes(SITIO + ruta));
			linea(listadas && otros.length === 2, `/otros-trabajos y /en/other-work → ${listadas ? 'listadas' : 'FALTAN'} (${otros.join(', ') || 'ninguna'})`);
		}
		const visor = locs.filter((loc) => /\/casos\/pronto\/sistema|\/cases\/pronto\/system/.test(loc ?? ''));
		linea(visor.length === 0, `${Object.values(VISOR).join(' y ')} → ${visor.length ? 'LISTADOS: ' + visor.join(', ') : 'fuera'}`);
		const sinWww = locs.filter((loc) => !loc?.startsWith(`${SITIO}/`));
		linea(sinWww.length === 0, `${locs.length} URL, todas en ${SITIO}${sinWww.length ? ' · FUERA: ' + sinWww.join(', ') : ''}`);
	}
}

/*
 * Sin raya larga en el <head> de ninguna página: título, descripción y
 * tarjeta social son texto que se lee fuera del sitio, en buscadores y
 * al compartir. Se miran las páginas de los dos idiomas y la de error;
 * los scripts y estilos no cuentan, que son código.
 */
console.log('\nRaya larga en el <head>');
for (const ruta of [...PAGINAS.es, ...PAGINAS.en, ...Object.keys(INEXISTENTES)]) {
	const res = await fetch(base + ruta);
	const cabeza = ((await res.text()).match(/<head[\s\S]*?<\/head>/)?.[0] ?? '').replace(
		/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g,
		'',
	);
	const con = [...cabeza.matchAll(/<title>([^<]*—[^<]*)<\/title>|<meta[^>]*content="([^"]*—[^"]*)"[^>]*>/g)].map(
		(m) => (m[1] ?? m[2]).trim(),
	);
	const sueltas = cuenta(cabeza, /—/g);
	linea(
		cabeza !== '' && sueltas === 0,
		`${ruta} → ${cabeza === '' ? 'SIN <head>' : sueltas ? `${sueltas} raya(s): ${[...new Set(con)].join(' | ')}` : 'sin raya larga'}`,
	);
}

console.log('\nrobots.txt');
{
	const res = await fetch(`${base}/robots.txt`);
	const sitemaps = [...(await res.text()).matchAll(/^Sitemap:\s*(\S+)/gim)].map((m) => m[1]);
	const esperado = `${SITIO}/sitemap-index.xml`;
	linea(
		res.status === 200 && sitemaps.length === 1 && sitemaps[0] === esperado,
		`/robots.txt → ${res.status} · Sitemap: ${sitemaps.join(', ') || '(ninguno)'}${sitemaps[0] === esperado ? '' : ` · se esperaba ${esperado}`}`,
	);
}

/*
 * El 404 propio: estado 404 y el HTML del sitio, no el genérico de la
 * plataforma. Es un solo archivo para los dos idiomas —el inglés lo pone
 * un script en /en/…—, así que aquí se comprueba que trae los dos textos;
 * que se vea en inglés se comprueba en el navegador.
 */
console.log('\nPágina no encontrada');
for (const [ruta, idioma] of Object.entries(INEXISTENTES)) {
	const res = await fetch(base + ruta, { redirect: 'manual' });
	const cuerpo = await res.text();
	const propia = cuerpo.includes('class="no-encontrada"');
	const bilingue = cuerpo.includes('Esta página no existe') && cuerpo.includes('This page does not exist');
	const robots = cuerpo.match(/<meta name="robots" content="([^"]+)"/)?.[1];
	const canonica = /<link rel="canonical"/.test(cuerpo);
	linea(
		res.status === 404 && propia && bilingue && robots === 'noindex' && !canonica,
		`${ruta} → ${res.status}${propia ? ' · 404 propio' : ' · NO ES EL PROPIO'}${bilingue ? ` · textos es/en, se verá en ${idioma}` : ' · FALTAN TEXTOS'}${robots === 'noindex' ? ' · noindex' : ' · SIN noindex'}${canonica ? ' · CON CANÓNICA' : ''}`,
	);
}

console.log('\nLa antigua pantalla de acceso');
for (const [origen, destino] of Object.entries(REDIRECCIONES)) {
	const res = await fetch(base + origen, { redirect: 'manual' });
	const location = res.headers.get('location');
	const llega = location ? new URL(location, base + origen).pathname : null;
	linea(res.status === 301 && llega === destino, `${origen} → ${res.status} ${llega ?? '(sin Location)'}`);
}

/*
 * Enlaces internos: el idioma solo vive en la URL, así que un enlace
 * escrito a mano saca al lector de su idioma sin que nada lo avise. Se
 * rastrean las páginas de cada idioma y se comprueba que ninguna enlaza
 * al otro, ni a la pantalla de acceso, que ya no existe. La única
 * excepción al idioma es el selector, que vive en las pestañas y cuyo
 * trabajo es justo ese.
 */
for (const [idioma, rutas] of Object.entries(PAGINAS)) {
	console.log(`\nEnlaces internos en ${idioma}`);
	for (const ruta of rutas) {
		const enlaces = enlacesDe((await html(ruta)).cuerpo);
		const permitido = CON_SELECTOR.includes(ruta);
		const fugas = enlaces.filter((href) => !esDeIdioma(href, idioma) && !permitido);
		const cruces = enlaces.filter((href) => !esDeIdioma(href, idioma) && permitido);
		const alAcceso = enlaces.filter((href) => href.replace(/\/+$/, '') in REDIRECCIONES);
		linea(
			enlaces.length > 0 && fugas.length === 0 && alAcceso.length === 0,
			`${ruta} → ${enlaces.length} enlaces${fugas.length ? ' · SE VAN DEL IDIOMA: ' + [...new Set(fugas)].join(', ') : ''}${alAcceso.length ? ' · AL ACCESO: ' + [...new Set(alAcceso)].join(', ') : ''}${cruces.length ? ' · selector: ' + [...new Set(cruces)].join(', ') : ''}`,
		);
	}
}

/*
 * El panel de portadas de la home: la fila de cada caso lleva a su
 * página en el idioma de la home, sin rodeos, y en este orden: los tres
 * casos de Panorama seguidos y los proyectos personales al final.
 */
const ORDEN_FILAS = {
	'/': ['/casos/informes-automaticos', '/casos/perfiles', '/casos/pronto', '/casos/jarvis', '/casos/type-specimen-generator'],
	'/en/': ['/en/cases/automated-reports', '/en/cases/profiles', '/en/cases/pronto', '/en/cases/jarvis', '/en/cases/type-specimen-generator'],
};
console.log('\nFilas de casos en la portada');
for (const portada of ['/', '/en/']) {
	const { cuerpo } = await html(portada);
	const filas = [...cuerpo.matchAll(/<a[^>]*class="home-row"[^>]*href="([^"]+)"|<a[^>]*href="([^"]+)"[^>]*class="home-row"/g)].map(
		(m) => m[1] ?? m[2],
	);
	const esperadas = ORDEN_FILAS[portada];
	const bien = filas.join() === esperadas.join();
	linea(bien, `${portada} → ${filas.join(', ') || '(ninguna)'}${bien ? '' : ` · se esperaba ${esperadas.join(', ')}`}`);

	/* Ninguna fila abre un overlay: todas son enlaces y la página no
	   monta ningún diálogo para ellas. */
	const todas = cuenta(cuerpo, /class="home-row"/g);
	const dialogos = cuenta(cuerpo, /<dialog\b/g);
	const sinEnlace = todas - filas.length;
	linea(
		todas > 0 && sinEnlace === 0 && dialogos === 0 && !/data-obras|aria-haspopup/.test(cuerpo),
		`${portada} → ${todas} filas, todas enlaces${sinEnlace ? ` · ${sinEnlace} SIN ENLACE` : ''}${dialogos ? ` · ${dialogos} DIÁLOGO(S)` : ', ningún overlay'}`,
	);

	/* La portada de Pronto: su abstracción sobre el aura violeta, emparejada
	   con su fila por la ruta del idioma. */
	const rutaPronto = portada === '/' ? '/casos/pronto' : '/en/cases/pronto';
	const caja = cuerpo.match(new RegExp(`data-para="${rutaPronto}"[\\s\\S]*?<p class="portada-titulo[^>]*>([^<]*)`));
	const tituloPronto = portada === '/' ? 'Pronto, el sistema de diseño de Panorama' : 'Pronto, Panorama&#39;s design system';
	const conAura = !!caja && /class="portada portada-pronto/.test(caja[0]);
	const conSvg = !!caja && /<img[^>]*src="[^"]*Portada_Pronto[^"]*\.svg/.test(caja[0]);
	const titulo = caja?.[1].trim();
	linea(
		conAura && conSvg && (titulo === tituloPronto || titulo === tituloPronto.replace('&#39;', "'")),
		`${portada} → portada de Pronto${conAura ? ' · aura violeta' : ' · SIN portada-pronto'}${conSvg ? ' · Portada_Pronto.svg' : ' · SIN SVG'} · «${titulo ?? '(sin título)'}»`,
	);
}

/*
 * La clave con la que se persiste la cabecera. Tiene que ser la misma en
 * las seis pestañas y en los dos idiomas: si cambiara con el idioma, al
 * cruzar ES ↔ EN el nodo se remontaría y la animación del selector se
 * cortaría a mitad. Aquí se comprueba la condición estática; que el nodo
 * sobreviva de verdad se ve en el navegador.
 */
console.log('\nCabecera persistida');
{
	const claves = [];
	for (const ruta of CON_SELECTOR) {
		const nodo = (await html(ruta)).cuerpo.match(/<div[^>]*class="cabecera"[^>]*>/)?.[0];
		const clave = nodo?.match(/data-astro-transition-persist="([^"]+)"/)?.[1] ?? null;
		claves.push(clave);
		linea(!!clave, `${ruta} → ${clave ?? 'FALTA la cabecera persistida'}`);
	}
	const unica = new Set(claves.filter(Boolean)).size === 1;
	linea(
		unica,
		unica
			? `la clave es la misma en los dos idiomas: "${claves[0]}" — el nodo sobrevive al cruce`
			: `CLAVES DISTINTAS: ${[...new Set(claves)].join(', ')} — el nodo se remontaría al cruzar`,
	);
}

/*
 * El selector: dónde aparece y a dónde lleva. Tiene que estar en las tres
 * pestañas de cada idioma, faltar en los casos, y apuntar a la página
 * equivalente, nunca a la portada.
 */
async function selectorDe(ruta) {
	const nav = (await html(ruta)).cuerpo.match(/<nav class="idiomas"[\s\S]*?<\/nav>/)?.[0];
	if (!nav) return null;
	return Object.fromEntries([...nav.matchAll(/href="([^"]+)"[^>]*hreflang="(\w+)"/g)].map((m) => [m[2], m[1]]));
}

console.log('\nSelector de idioma');
for (const ruta of CON_SELECTOR) {
	const sel = await selectorDe(ruta);
	const esperado = EQUIVALENTES[ruta] ?? HACIA_ES[ruta];
	const otro = HACIA_ES[ruta] !== undefined ? 'es' : 'en';
	const destino = sel?.[otro];
	linea(
		!!sel && destino === esperado,
		`${ruta} → ${sel ? `${otro}: ${destino}` : 'FALTA el selector'}${sel && destino !== esperado ? ` · se esperaba ${esperado}` : ''}`,
	);
}
for (const ruta of CASOS) {
	const sel = await selectorDe(ruta);
	linea(!sel, `${ruta} → sin selector${sel ? ' · APARECE y no debería' : ''}`);
}

/*
 * Type Specimen Generator: lo propio de un caso escrito con la regla de
 * no usar raya larga. Su texto no la lleva en ningún idioma, y monta sus
 * siete secciones con cuatro pies, uno por artefacto, y la figura de
 * tarjetas trae sus cuatro tarjetas.
 */
console.log('\nType Specimen Generator');
for (const ruta of CASOS.filter((r) => r.endsWith('/type-specimen-generator'))) {
	const { cuerpo } = await html(ruta);
	const secciones = cuenta(cuerpo, /<h2 /g);
	const pies = cuenta(cuerpo, /<figcaption class="caption"/g);
	const tarjetas = cuenta(cuerpo, /<li class="tarjeta"/g);
	/* El texto de la página; la cabecera ya la mira el bloque del <head>. */
	const cuerpoHtml = cuerpo.match(/<body[\s\S]*<\/body>/)?.[0] ?? cuerpo;
	const texto = cuerpoHtml.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
	const rayas = cuenta(texto, /—/g);
	linea(
		secciones === 7 && pies === 4 && tarjetas === 4 && rayas === 0,
		`${ruta} → ${secciones} secciones, ${pies} pies, ${tarjetas} tarjetas${secciones === 7 && pies === 4 && tarjetas === 4 ? '' : ' · se esperaban 7, 4 y 4'} · ${rayas ? `${rayas} raya(s) larga(s) en el texto` : 'sin raya larga en el texto'}`,
	);
}

/*
 * Pronto: seis secciones con seis pies, uno por figura, cuatro de ellas
 * entre párrafos. El 00 va en la sección 1, entre el párrafo de la
 * consistencia y el del bloque del informe, y es la imagen prioritaria de
 * la página. El 01 y el 01b son dos figuras seguidas, sin prosa en medio,
 * y se difieren. Cada una con su lienzo, su pie, su alt y su botón de
 * ampliar sin lupa. En inglés, todas son el export traducido. Sin raya
 * larga en el texto.
 */
console.log('\nPronto');
for (const ruta of CASOS.filter((r) => r.endsWith('/pronto'))) {
	const { cuerpo } = await html(ruta);
	const secciones = cuenta(cuerpo, /<h2 /g);
	const pies = cuenta(cuerpo, /<figcaption class="caption"/g);
	const enProsa = cuenta(cuerpo, /<figure[^>]*class="[^"]*\bartefacto-en-prosa\b/g);
	const cuerpoHtml = cuerpo.match(/<body[\s\S]*<\/body>/)?.[0] ?? cuerpo;
	const texto = cuerpoHtml.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
	const rayas = cuenta(texto, /—/g);
	const bien = secciones === 6 && pies === 6 && enProsa === 4;
	linea(
		bien && rayas === 0,
		`${ruta} → ${secciones} secciones, ${pies} pies, ${enProsa} entre párrafos${bien ? '' : ' · se esperaban 6, 6 y 4'} · ${rayas ? `${rayas} raya(s) larga(s) en el texto` : 'sin raya larga en el texto'}`,
	);

	/* Las cinco figuras con imagen, en orden: el 00 entre sus dos párrafos
	   de la sección 1, el 01b justo detrás del 01, sin nada en medio, y
	   después el 03 y el 04. */
	const ingles = ruta.startsWith('/en/');
	/* Sin otro `<figure` dentro: los comentarios del CSS en línea nombran
	   la etiqueta, y la coincidencia empezaría allí. */
	const figuras = [...cuerpo.matchAll(/<figure\b[^>]*>(?:(?!<\/figure>|<figure\b)[\s\S])*?<\/figure>/g)].filter((m) =>
		/<img\b[^>]*src="[^"]*\/Artefacto_/.test(m[0]),
	);
	const seguidas =
		figuras.length === 5 && /^\s*$/.test(cuerpo.slice(figuras[1].index + figuras[1][0].length, figuras[2].index));
	const antes = figuras[0] ? cuerpo.slice(0, figuras[0].index) : '';
	const despues = figuras[0] ? cuerpo.slice(figuras[0].index + figuras[0][0].length) : '';
	const enSuSitio =
		cuenta(antes, /<h2 /g) === 1 &&
		/<strong>(Consistencia|Consistency)\.<\/strong>[^<]*<\/p>\s*$/.test(antes) &&
		/^\s*<p>\s*(En un solo bloque del informe|In a single block of the report)/.test(despues);
	const atributo = (img, nombre) => img.match(new RegExp(`\\b${nombre}="([^"]*)"`))?.[1];
	const vistas = figuras.map(({ 0: figura }) => {
		const img = figura.match(/<img\b[^>]*>/)[0];
		return {
			archivo: atributo(img, 'src')?.split('/').pop().replace(/\.[\w-]{8}(\.\w+)$/, '$1'),
			medidas: `${atributo(img, 'width')}×${atributo(img, 'height')}`,
			carga: `${atributo(img, 'loading')}/${atributo(img, 'decoding')}${atributo(img, 'fetchpriority') ? '/' + atributo(img, 'fetchpriority') : ''}`,
			alt: !!atributo(img, 'alt'),
			pie: /<figcaption class="caption"/.test(figura),
			lienzos: cuenta(figura, /class="artefacto-lienzo"/g),
			ampliable: /data-expandable/.test(figura) && /data-no-zoom/.test(figura),
		};
	});
	const comun = { alt: true, pie: true, lienzos: 1, ampliable: true };
	const esperadas = [
		{ archivo: `Artefacto_00${ingles ? '.en' : ''}.svg`, medidas: '951×593', carga: 'eager/sync/high', ...comun },
		{ archivo: `Artefacto_01${ingles ? '.en' : ''}.svg`, medidas: '951×600', carga: 'lazy/async', ...comun },
		{ archivo: `Artefacto_01b${ingles ? '.en' : ''}.svg`, medidas: '951×325', carga: 'lazy/async', ...comun },
		{ archivo: `Artefacto_03${ingles ? '.en' : ''}.svg`, medidas: '951×391', carga: 'lazy/async', ...comun },
		{ archivo: `Artefacto_04${ingles ? '.en' : ''}.svg`, medidas: '951×490', carga: 'lazy/async', ...comun },
	];
	const figurasBien = seguidas && enSuSitio && JSON.stringify(vistas) === JSON.stringify(esperadas);
	linea(
		figurasBien,
		`${ruta} → ${vistas.map((v) => `${v.archivo} ${v.medidas} ${v.carga}${v.alt ? '' : ' SIN ALT'}${v.pie ? '' : ' SIN PIE'}`).join(' · ') || '(sin imágenes)'}${enSuSitio ? ', el 00 en su sitio' : ' · EL 00 FUERA DE SITIO'}${seguidas ? ', 01 y 01b seguidas' : ' · 01 Y 01b NO SEGUIDAS'}${figurasBien ? ', cada una con su lienzo, su pie y ampliable sin lupa' : ` · se esperaba ${esperadas.map((p) => `${p.archivo} ${p.medidas} ${p.carga}`).join(' · ')}, una figura cada una, ampliables y sin lupa`}`,
	);

	/* La tarjeta «Pronto en Figma»: un enlace al visor de su idioma, en
	   otra pestaña, y con el aviso en el nombre accesible. */
	const puerta = cuerpo.match(/<a class="puerta"[^>]*>[\s\S]*?<\/a>/)?.[0] ?? '';
	const destino = puerta.match(/href="([^"]+)"/)?.[1];
	const aviso = ingles ? '(opens in a new tab)' : '(se abre en una pestaña nueva)';
	const tarjetaBien =
		destino === VISOR[ingles ? 'en' : 'es'] &&
		/target="_blank"/.test(puerta) &&
		/rel="noopener"/.test(puerta) &&
		puerta.includes(aviso);
	linea(
		tarjetaBien,
		`${ruta} → tarjeta ${puerta ? `a ${destino}` : 'NO ESTÁ'}${/target="_blank"/.test(puerta) ? ', pestaña nueva' : ' · SIN target'}${puerta.includes(aviso) ? ', con el aviso' : ' · SIN AVISO'}`,
	);

	/* Dónde va: al final de la sección 6, justo después de su último
	   párrafo y como lo último de la prosa. La sección 5 no la lleva: su
	   primer párrafo sigue directo con el 04. */
	const tramos = cuerpo.split(/<section class="seccion"/);
	const s5 = tramos[5] ?? '';
	const s6 = (tramos[6] ?? '').split('</section>')[0];
	const cierre = ingles ? 'We were doing something right.' : 'Algo estábamos haciendo bien.';
	const alFinal = new RegExp(
		`${cierre.replace(/\./g, '\\.')}</p><div class="artefacto-en-prosa"><a class="puerta"[\\s\\S]*?</a></div></div></div>$`,
	).test(s6);
	const s5Sin = !s5.includes('class="puerta"');
	const s5Seguido = /^[\s\S]*?<\/p><figure class="artefacto-figura artefacto-en-prosa"[^>]*><div class="artefacto-lienzo"><img src="[^"]*Artefacto_04/.test(
		s5,
	);
	linea(
		alFinal && s5Sin && s5Seguido,
		`${ruta} → tarjeta ${alFinal ? 'al final de la sección 6, tras su último párrafo' : 'NO ESTÁ AL FINAL DE LA SECCIÓN 6'}${s5Sin ? '' : ' · SIGUE EN LA SECCIÓN 5'}${s5Seguido ? ', y en la 5 el primer párrafo va directo al 04' : ' · EN LA 5 EL PRIMER PÁRRAFO NO VA DIRECTO AL 04'}`,
	);

	/* El 02, el bloque del informe en HTML. Sin JavaScript llegan los dos
	   estados, cada uno en inglés, y el selector viene escondido con sus
	   dos botones y el primero pulsado. */
	const tipo = cuerpo.match(/<figure\b[^>]*data-tipo\b[^>]*>(?:(?!<\/figure>)[\s\S])*<\/figure>/)?.[0] ?? '';
	const bloques = [...tipo.matchAll(/<div class="bt"[^>]*data-estado="(antes|despues)"[^>]*lang="en"/g)].map((m) => m[1]);
	const enIngles = cuenta(tipo, /Detailed Results for Flexibility/g);
	const selector = tipo.match(/<div class="tipo-selector"[^>]*>[\s\S]*?<\/div>/)?.[0] ?? '';
	const pulsados = [...selector.matchAll(/<button\b[^>]*aria-pressed="(true|false)"[^>]*data-valor="(\w+)"/g)].map((m) => `${m[2]}=${m[1]}`);
	const tipoBien =
		bloques.join(',') === 'antes,despues' &&
		enIngles === 2 &&
		/role="group"/.test(selector) &&
		/\bhidden\b/.test(selector) &&
		pulsados.join(',') === 'antes=true,despues=false';
	linea(
		tipoBien,
		`${ruta} → 02: ${bloques.length} estado(s) en el HTML (${bloques.join(', ') || 'ninguno'}), ${enIngles === 2 ? 'los dos en inglés' : `«Detailed Results for Flexibility» ${enIngles} vez/veces`} · selector ${selector ? `con ${pulsados.join(' ') || 'sin botones'}` : 'NO ESTÁ'}${tipoBien ? ', escondido hasta que hay JS' : ''}`,
	);
}

/*
 * El CV de cada idioma: el enlace de «Sobre mí» lo descarga —sin pestaña
 * nueva— y apunta al PDF de su idioma, que se sirve como PDF de verdad.
 */
console.log('\nCV en «Sobre mí»');
for (const [ruta, sufijo] of [['/about', 'ES'], ['/en/about', 'EN']]) {
	const { cuerpo } = await html(ruta);
	const archivo = `CV_Guillermo_Gonzalez_Delgado_${sufijo}.pdf`;
	const esperado = `/cv/${archivo}`;
	const enlace = [...cuerpo.matchAll(/<a\b[^>]*\bdownload\b[^>]*>/g)].map((m) => m[0]).find((a) => a.includes('href="/cv/'));
	const href = enlace?.match(/href="([^"]+)"/)?.[1];
	const descarga = enlace?.match(/download="([^"]+)"/)?.[1];
	const pestana = enlace ? /target=/.test(enlace) : false;
	const res = href ? await fetch(base + href) : null;
	const tipo = res?.headers.get('content-type') ?? '';
	const firma = res ? Buffer.from(await res.arrayBuffer()).subarray(0, 5).toString() : '';
	linea(
		href === esperado && descarga === archivo && !pestana && res?.status === 200 && tipo.startsWith('application/pdf') && firma === '%PDF-',
		`${ruta} → ${href ?? 'SIN ENLACE'}${href && href !== esperado ? ` · se esperaba ${esperado}` : ''}${descarga === archivo ? ' · download' : ' · SIN download'}${pestana ? ' · CON target' : ''} · ${res?.status ?? '-'} ${tipo || '(sin tipo)'}${firma === '%PDF-' ? '' : ' · NO ES UN PDF'}`,
	);
}

/*
 * Que cada artefacto se vea entero, no solo que se sirva. Esto solo lo
 * sabe un navegador, así que se abre cada caso en Chrome y, por cada
 * marco, se miran dos cosas:
 *
 *   - la caja: las imágenes cubren el ancho útil del marco, el que deja
 *     su padding;
 *   - el dibujo: dentro de cada archivo, lo pintado está centrado y
 *     ocupa al menos la mitad de cada eje.
 *
 * La segunda es la que importa. La vista del impreso tuvo una vez un
 * lienzo a 4x con el dibujo a 1x: la caja ocupaba el marco y el archivo
 * cargaba, pero las páginas salían a un cuarto en la esquina. No se exige
 * que el dibujo llegue al borde, porque hay artefactos con un margen
 * blanco de diseño; se exige que los márgenes estén compensados, y un
 * dibujo encogido hacia una esquina deja uno de cada par mucho mayor que
 * el otro. Se toma como pintado lo que no es transparente y, si el
 * archivo es opaco, lo que no es blanco.
 *
 * Chrome se busca en CHROME_PATH o en su sitio de macOS. Sin él, la
 * comprobación falla; `--sin-navegador` la omite a propósito.
 */
const COBERTURA_MINIMA = 0.5;
const DESCOMPENSACION_MAXIMA = 0.15;
if (argumentos.includes('--sin-navegador')) {
	console.log('\nArtefactos en el navegador');
	aviso('omitido a propósito (--sin-navegador)');
} else {
	console.log('\nArtefactos en el navegador: caja y dibujo');
	const { default: puppeteer } = await import('puppeteer-core');
	const chrome = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
	let navegador = null;
	try {
		navegador = await puppeteer.launch({ executablePath: chrome, headless: 'new' });
	} catch {
		linea(false, `no se pudo abrir Chrome en ${chrome} (CHROME_PATH lo cambia, --sin-navegador lo omite)`);
	}
	if (navegador) {
		const pestaña = await navegador.newPage();
		await pestaña.setViewport({ width: 1440, height: 900 });
		for (const ruta of CASOS) {
			await pestaña.goto(base + ruta, { waitUntil: 'networkidle0' });
			const marcos = await pestaña.evaluate(async () => {
				const imagenes = [...document.querySelectorAll('.artefacto-figura .artefacto-lienzo img')];
				/* Sin esperar al scroll: todas cargan ya. */
				imagenes.forEach((img) => (img.loading = 'eager'));
				await Promise.all(imagenes.map((img) => img.decode().catch(() => {})));

				const dibujo = (img) => {
					const ancho = img.naturalWidth;
					const alto = img.naturalHeight;
					if (!ancho || !alto) return null;
					/* Con un lado de 800px basta para ver dónde acaba lo pintado. */
					const escala = Math.min(1, 800 / Math.max(ancho, alto));
					const w = Math.max(1, Math.round(ancho * escala));
					const h = Math.max(1, Math.round(alto * escala));
					const lienzo = Object.assign(document.createElement('canvas'), { width: w, height: h });
					const ctx = lienzo.getContext('2d', { willReadFrequently: true });
					ctx.drawImage(img, 0, 0, w, h);
					const { data } = ctx.getImageData(0, 0, w, h);
					let opaco = true;
					for (let i = 3; i < data.length; i += 4) if (data[i] < 255) { opaco = false; break; }
					let x0 = w, y0 = h, x1 = -1, y1 = -1;
					for (let y = 0; y < h; y += 1) {
						for (let x = 0; x < w; x += 1) {
							const i = (y * w + x) * 4;
							const pintado = opaco
								? data[i] < 250 || data[i + 1] < 250 || data[i + 2] < 250
								: data[i + 3] > 0;
							if (!pintado) continue;
							if (x < x0) x0 = x;
							if (x > x1) x1 = x;
							if (y < y0) y0 = y;
							if (y > y1) y1 = y;
						}
					}
					if (x1 < 0) return { ancho: 0, alto: 0, izquierda: 0, derecha: 1, arriba: 0, abajo: 1 };
					return {
						ancho: (x1 - x0 + 1) / w,
						alto: (y1 - y0 + 1) / h,
						izquierda: x0 / w,
						derecha: (w - x1 - 1) / w,
						arriba: y0 / h,
						abajo: (h - y1 - 1) / h,
					};
				};

				/* El 02 de Pronto no es un archivo exportado sino HTML: sus
				   iconos no tienen que llenar el marco. */
				return [...document.querySelectorAll('.artefacto-figura:not([data-tipo]) .artefacto-lienzo')]
					.map((marco) => {
						const imgs = [...marco.querySelectorAll('img')];
						if (imgs.length === 0) return null;
						const estilo = getComputedStyle(marco);
						const caja = marco.getBoundingClientRect();
						const util = caja.width - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight);
						const rects = imgs.map((img) => img.getBoundingClientRect());
						const cubierto = Math.max(...rects.map((r) => r.right)) - Math.min(...rects.map((r) => r.left));
						return {
							nombre: imgs.map((img) => img.src.split('/').pop().replace(/\.[\w-]{8}(\.\w+)$/, '$1')).join(' + '),
							util: Math.round(util),
							cubierto: Math.round(cubierto),
							dibujos: imgs.map(dibujo),
						};
					})
					.filter(Boolean);
			});

			const malos = [];
			for (const marco of marcos) {
				if (Math.abs(marco.util - marco.cubierto) > 1) malos.push(`${marco.nombre}: caja ${marco.cubierto} de ${marco.util}px`);
				marco.dibujos.forEach((d, i) => {
					const nombre = marco.nombre.split(' + ')[i];
					if (!d) malos.push(`${nombre}: no se pudo leer`);
					else {
						const pct = (n) => `${Math.round(n * 100)}%`;
						const pequeño = d.ancho < COBERTURA_MINIMA || d.alto < COBERTURA_MINIMA;
						const ladeado =
							Math.abs(d.izquierda - d.derecha) > DESCOMPENSACION_MAXIMA ||
							Math.abs(d.arriba - d.abajo) > DESCOMPENSACION_MAXIMA;
						if (pequeño || ladeado)
							malos.push(
								`${nombre}: dibujo al ${pct(d.ancho)} × ${pct(d.alto)} del archivo, márgenes ${pct(d.izquierda)}/${pct(d.derecha)} y ${pct(d.arriba)}/${pct(d.abajo)}`,
							);
					}
				});
			}
			/* Un caso que aún solo tiene placeholders no tiene marcos con
			   imagen que medir; la tabla de montaje dice cuántos se esperan. */
			const sinImagenes = montajeDe(ruta).artefactos === 0;
			linea(
				(marcos.length > 0 || sinImagenes) && malos.length === 0,
				`${ruta} → ${marcos.length} marco(s)${malos.length ? ' · ' + malos.join(' · ') : marcos.length ? ', todos llenos' : ', solo placeholders'}`,
			);
		}

		/*
		 * El selector del 02 de Pronto, ya con JavaScript: un solo bloque,
		 * y al pulsar Después cambian el estado, los botones, la línea de
		 * datos y la altura. Se cuentan las combinaciones distintas de peso,
		 * tamaño, interlineado e interletraje del bloque en cada estado.
		 */
		console.log('\nPronto: el selector del artefacto 02');
		for (const ruta of CASOS.filter((r) => r.endsWith('/pronto'))) {
			await pestaña.goto(base + ruta, { waitUntil: 'networkidle0' });
			const estado = () =>
				pestaña.evaluate(() => {
					const figura = document.querySelector('[data-tipo]');
					const bloque = figura?.querySelector('[data-bt]');
					if (!bloque) return null;
					const combinaciones = new Set();
					for (const el of bloque.querySelectorAll('*')) {
						if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
						const c = getComputedStyle(el);
						combinaciones.add(`${c.fontWeight}/${c.fontSize}/${c.lineHeight}/${c.letterSpacing}`);
					}
					/* Las alturas, sin escalar: con zoom 1 el bloque se maqueta a su
					   tamaño real, que es lo que se compara con Figma. */
					const escala = figura.querySelector('.tipo-escala');
					escala.style.zoom = '1';
					const alto = bloque.getBoundingClientRect().height;
					escala.style.zoom = '';
					return {
						bloques: figura.querySelectorAll('[data-bt]').length,
						estado: bloque.dataset.estado,
						pulsado: figura.querySelector('[aria-pressed="true"]')?.dataset.valor,
						linea: figura.querySelector('[data-tipo-linea]')?.textContent.trim(),
						visible: !figura.querySelector('[data-tipo-selector]').hidden,
						combinaciones: combinaciones.size,
						alto,
						/* La figura, como las demás: mismo ancho de lienzo y sin
						   desbordarlo. */
						lienzo: Math.round(figura.querySelector('.artefacto-lienzo').getBoundingClientRect().width),
						otros: [...new Set([...document.querySelectorAll('.artefacto-figura:not([data-tipo]) .artefacto-lienzo')].map((l) => Math.round(l.getBoundingClientRect().width)))],
						desborda: figura.querySelector('.artefacto-lienzo').scrollWidth > figura.querySelector('.artefacto-lienzo').clientWidth,
					};
				});
			await pestaña.evaluate(() => document.fonts.ready);
			const antes = await estado();
			await pestaña.click('[data-tipo] [data-valor="despues"]');
			await new Promise((r) => setTimeout(r, 500));
			const despues = await estado();
			const bien =
				antes?.bloques === 1 &&
				antes.visible &&
				antes.estado === 'antes' &&
				antes.pulsado === 'antes' &&
				antes.combinaciones === 14 &&
				despues?.estado === 'despues' &&
				despues.pulsado === 'despues' &&
				despues.combinaciones === 9 &&
				despues.linea !== antes.linea &&
				Math.round(antes.alto) === 729 &&
				Math.round(despues.alto) === 772 &&
				antes.otros.length === 1 &&
				antes.otros[0] === antes.lienzo &&
				!antes.desborda;
			linea(
				bien,
				antes && despues
					? `${ruta} → antes ${antes.combinaciones} combinaciones y ${Math.round(antes.alto)}px, después ${despues.combinaciones} y ${Math.round(despues.alto)}px sin escalar (×${(despues.alto / antes.alto).toFixed(3)}) · lienzo ${antes.lienzo}px, los otros ${antes.otros.join('/')}${antes.desborda ? ', DESBORDA' : ''}${bien ? ' · cambian estado, botón pulsado y línea de datos' : ' · se esperaban 14 y 9, 729 y 772, el mismo lienzo que las demás y el cambio de estado'}`
					: `${ruta} → sin el artefacto 02`,
			);
		}
		await navegador.close();
	}
}

console.log(fallos ? `\n${fallos} fallo(s)\n` : '\nTodo en orden\n');
process.exit(fallos ? 1 : 0);
