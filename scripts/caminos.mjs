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
	es: ['/', '/about', '/otros-trabajos', '/casos/perfiles', '/casos/informes-automaticos'],
	en: ['/en/', '/en/about', '/en/other-work', '/en/cases/profiles', '/en/cases/automated-reports'],
};
const CASOS = [...PAGINAS.es.slice(3), ...PAGINAS.en.slice(3)];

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
	'/casos/informes-automaticos': '/en/cases/automated-reports',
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
 *
 * `traducidos` son los archivos con variante `.en` exportada: la página
 * inglesa sirve esos y cae al español en el resto, y la española no
 * sirve ninguno.
 */
const MONTAJE = {
	perfiles: { arañas: 6, tarjetas: 11, figuras: 11, artefactos: 6, pdf: 0, traducidos: 4 },
	informe: { arañas: 0, tarjetas: 0, figuras: 11, artefactos: 11, pdf: 1, traducidos: 7 },
};
const montajeDe = (ruta) => (/perfiles|profiles/.test(ruta) ? MONTAJE.perfiles : MONTAJE.informe);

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
		/* Anclas, correo y enlaces externos no cambian de idioma. */
		.filter((href) => href.startsWith('/') && !href.startsWith('//'))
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
		]),
	];
	const rotos = [];
	const sinCache = [];
	for (const medio of medios) {
		const res = await fetch(base + medio, { method: 'HEAD' });
		if (res.status !== 200) rotos.push(`${medio} → ${res.status}`);
		if (!esDev && !/immutable/.test(res.headers.get('cache-control') ?? '')) sinCache.push(medio);
	}
	/* El hash del build va detrás del idioma: `Artefacto_01.en.DSIP6eTr.svg`. */
	const traducidos = medios.filter((m) => /\/[^/]+\.en\./.test(m)).length;
	const traducidosEsperados = ruta.startsWith('/en/') ? enIngles : 0;
	linea(
		medios.length > 0 && rotos.length === 0 && sinCache.length === 0 && traducidos === traducidosEsperados,
		`   ${medios.length} archivo(s) servidos, ${traducidos} en inglés${traducidos === traducidosEsperados ? '' : ` · se esperaban ${traducidosEsperados}`}${esDev ? '' : ', caché inmutable'}${rotos.length ? ' · ROTOS: ' + rotos.join(', ') : ''}${sinCache.length ? ' · SIN CACHÉ INMUTABLE: ' + sinCache.join(', ') : ''}`,
	);
}

/* Lo que no se publica nunca. */
{
	const ruta = '/private/originales/informe/Artefacto_08.svg';
	const res = await fetch(base + ruta, { method: 'HEAD' });
	linea(res.status !== 200, `${ruta} → ${res.status} — los originales no se sirven`);
}

/*
 * Idioma y SEO de cada caso: lang, canónica y hreflang contra el mapa
 * escrito arriba, siempre con www, y sin noindex.
 */
console.log('\nIdioma e índice de los casos');
for (const ruta of CASOS) {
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
	if (alternas['x-default'] !== SITIO + es) errores.push(`x-default ${alternas['x-default']}`);
	if (Object.keys(alternas).length !== 3) errores.push(`${Object.keys(alternas).length} hreflang`);
	if (robots) errores.push(`robots=${robots}`);
	linea(
		errores.length === 0,
		`${ruta} → lang ${lang} · canónica y hreflang es/en/x-default${robots ? '' : ' · indexable'}${errores.length ? ' · MAL: ' + errores.join(', ') : ''}`,
	);
}
{
	const { cuerpo } = await html('/otros-trabajos');
	const robots = cuerpo.match(/<meta name="robots" content="([^"]+)"/)?.[1];
	linea(robots === 'noindex', `/otros-trabajos → robots ${robots ?? '(ninguno)'} — sigue fuera del índice`);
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
		for (const ruta of CASOS) {
			const entrada = urls.find((u) => u.includes(`<loc>${SITIO}${ruta}</loc>`));
			const es = HACIA_ES[ruta] ?? ruta;
			const alternas = Object.fromEntries(
				[...(entrada ?? '').matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]),
			);
			const bien =
				!!entrada &&
				alternas.es === SITIO + es &&
				alternas.en === SITIO + EQUIVALENTES[es] &&
				alternas['x-default'] === SITIO + es;
			linea(bien, `${ruta} → ${entrada ? 'listado, con es/en/x-default' : 'FALTA'}${entrada && !bien ? ' · alternativas MAL' : ''}`);
		}
		const fuera = locs.filter((loc) => /otros-trabajos|other-work/.test(loc ?? ''));
		linea(fuera.length === 0, `/otros-trabajos y /en/other-work → ${fuera.length ? 'LISTADOS: ' + fuera.join(', ') : 'fuera'}`);
		const sinWww = locs.filter((loc) => !loc?.startsWith(`${SITIO}/`));
		linea(sinWww.length === 0, `${locs.length} URL, todas en ${SITIO}${sinWww.length ? ' · FUERA: ' + sinWww.join(', ') : ''}`);
	}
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
 * página en el idioma de la home, sin rodeos.
 */
console.log('\nFilas de casos en la portada');
for (const portada of ['/', '/en/']) {
	const { cuerpo } = await html(portada);
	const filas = [...cuerpo.matchAll(/<a[^>]*class="home-row"[^>]*href="([^"]+)"|<a[^>]*href="([^"]+)"[^>]*class="home-row"/g)].map(
		(m) => m[1] ?? m[2],
	);
	const esperadas = portada === '/' ? PAGINAS.es.slice(3) : PAGINAS.en.slice(3);
	const bien = esperadas.every((ruta) => filas.includes(ruta)) && filas.length === esperadas.length;
	linea(bien, `${portada} → ${filas.join(', ') || '(ninguna)'}${bien ? '' : ` · se esperaba ${esperadas.join(', ')}`}`);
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

console.log(fallos ? `\n${fallos} fallo(s)\n` : '\nTodo en orden\n');
process.exit(fallos ? 1 : 0);
