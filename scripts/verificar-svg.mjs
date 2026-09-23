/*
 * Compara cada artefacto optimizado con su original, píxel a píxel.
 *
 * No se comparan al tamaño de la página sino al del overlay de
 * ampliación, que es donde se ven a mayor escala y donde una precisión
 * baja se notaría: el overlay llega a ocupar casi toda la ventana, así
 * que se renderiza a 2x del ancho del viewBox, con un suelo de 1400px.
 *
 *   node scripts/verificar-svg.mjs            → todos
 *   node scripts/verificar-svg.mjs informe    → solo los que casen
 */
import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { PNG } from 'pngjs';

const RAIZ = new URL('../private/media/', import.meta.url).pathname;
const MIN = new URL('../private/media-min/', import.meta.url).pathname;
const TRABAJO = '/tmp/verificar-svg';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const filtro = process.argv[2];

/*
 * Umbrales. Por debajo de `DELTA_TOLERADO` es antialiasing, no pérdida de
 * dibujo: los artefactos limpios se mueven entre 40 y 55 en unos pocos
 * píxeles de borde.
 *
 * `DELTA_GRAVE` está para lo otro: cuando desaparece algo, el píxel no se
 * desvía, cambia entero. Así se cazó que SVGO borraba el logo del panel
 * lateral en el artefacto del workspace.
 */
const DELTA_TOLERADO = 32;
const DELTA_GRAVE = 96;
const PORCENTAJE_TOLERADO = 0.5;

async function* svgs(dir, base = '') {
	for (const entrada of await readdir(dir, { withFileTypes: true })) {
		const completa = path.join(dir, entrada.name);
		const relativa = path.posix.join(base, entrada.name);
		if (entrada.isDirectory()) yield* svgs(completa, relativa);
		else if (entrada.name.endsWith('.svg')) yield relativa;
	}
}

const render = (svg, destino, ancho, alto) =>
	new Promise((resolver, rechazar) => {
		const chrome = spawn(CHROME, [
			'--headless',
			'--disable-gpu',
			'--hide-scrollbars',
			'--default-background-color=FFFFFF',
			`--screenshot=${destino}`,
			`--window-size=${ancho},${alto}`,
			`file://${svg}`,
		]);
		chrome.on('exit', (codigo) => (codigo === 0 ? resolver() : rechazar(new Error(`Chrome ${codigo}`))));
	});

const leerPng = async (ruta) => PNG.sync.read(await readFile(ruta));

await mkdir(TRABAJO, { recursive: true });
let fallos = 0;
let revisados = 0;

for await (const relativa of svgs(RAIZ)) {
	if (filtro && !relativa.includes(filtro)) continue;

	const original = path.join(RAIZ, relativa);
	const optimizado = path.join(MIN, relativa);
	const contenido = await readFile(original, 'utf8');
	const caja = contenido.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
	if (!caja) {
		console.log(`? ${relativa}: sin viewBox, no se compara`);
		continue;
	}

	/* Al tamaño del overlay: 2x del ancho natural, mínimo 1400. */
	const escala = Math.max(2, 1400 / Number(caja[1]));
	const ancho = Math.round(Number(caja[1]) * escala);
	const alto = Math.round(Number(caja[2]) * escala);

	const nombre = relativa.replace(/[\/.]/g, '_');
	const pngA = `${TRABAJO}/${nombre}_a.png`;
	const pngB = `${TRABAJO}/${nombre}_b.png`;
	await render(original, pngA, ancho, alto);
	await render(optimizado, pngB, ancho, alto);

	const a = await leerPng(pngA);
	const b = await leerPng(pngB);
	let distintos = 0;
	let gordos = 0;
	let peor = 0;
	for (let i = 0; i < a.data.length; i += 4) {
		const d = Math.max(
			Math.abs(a.data[i] - b.data[i]),
			Math.abs(a.data[i + 1] - b.data[i + 1]),
			Math.abs(a.data[i + 2] - b.data[i + 2]),
		);
		if (d === 0) continue;
		distintos += 1;
		peor = Math.max(peor, d);
		if (d > DELTA_TOLERADO) gordos += 1;
	}

	/* Y la comprobación barata que no depende de umbrales: lo optimizado
	   tiene que conservar las mismas piezas que el original. */
	const piezas = (texto) =>
		['<image', '<pattern', '<use', '<mask', '<clipPath', '<filter'].map(
			(t) => `${t}:${texto.split(t).length - 1}`,
		).join(' ');
	const piezasA = piezas(contenido);
	const piezasB = piezas(await readFile(optimizado, 'utf8'));

	const total = a.width * a.height;
	const porcentaje = (gordos / total) * 100;
	const bien = porcentaje <= PORCENTAJE_TOLERADO && peor <= DELTA_GRAVE && piezasA === piezasB;
	if (!bien) fallos += 1;
	revisados += 1;

	console.log(
		`${bien ? '✓' : '✗'} ${relativa.padEnd(34)} ${ancho}×${alto} · ` +
			`distintos ${((distintos / total) * 100).toFixed(2)}% · ` +
			`por encima de ${DELTA_TOLERADO}: ${gordos} (${porcentaje.toFixed(3)}%) · peor delta ${peor}`,
	);
	if (piezasA !== piezasB) console.log(`   piezas perdidas:\n     original:   ${piezasA}\n     optimizado: ${piezasB}`);
	if (!bien) await writeFile(`${TRABAJO}/REVISAR_${nombre}.txt`, `${pngA}\n${pngB}\n`);
}

console.log(`\n${revisados} artefactos comparados · ${fallos} con pérdida visible\n`);
process.exit(fallos ? 1 : 0);
