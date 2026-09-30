/*
 * Optimiza los artefactos para servirlos, sin tocar los originales.
 *
 * Los SVG salen de Figma con el texto convertido a trazados y coordenadas
 * absolutas de 3 y 4 decimales: el 99% de cada fichero son atributos `d`.
 * SVGO los pasa a coordenadas relativas y comandos abreviados, que es de
 * donde sale más de la mitad del peso, sin tocar el dibujo.
 *
 * Los originales se quedan intactos en private/media: son el export de
 * Figma y la fuente de verdad. Lo optimizado va a private/media-min, que
 * es lo que `src/lib/media.ts` mete en el build.
 *
 *   npm run build   → lo ejecuta `prebuild`
 *   node scripts/optimizar-svg.mjs --forzar   → rehace todo
 */
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { optimize } from 'svgo';

const RAIZ = new URL('../private/media/', import.meta.url).pathname;
const DESTINO = new URL('../private/media-min/', import.meta.url).pathname;
const forzar = process.argv.includes('--forzar');

/*
 * Precisión por defecto y sus excepciones. Tres decimales no se notan en
 * ningún artefacto de los que hay, pero el árbol de secciones del informe
 * tiene rótulos de 5px y ahí conviene no apurar: se le deja la precisión
 * original. La regla vive aquí para que subirla a un artefacto nuevo sea
 * una línea y no una discusión.
 */
const PRECISION = 3;
const EXCEPCIONES = new Map([['informe/Artefacto_03.svg', 5], ['informe/Artefacto_03.en.svg', 5]]);

/* SVGO 4 ya no borra el viewBox en su preset, que es lo que mantiene la
   proporción y el sitio que ocupa cada artefacto: no hay que protegerlo. */
const configuracion = (precision) => ({
	multipass: true,
	floatPrecision: precision,
	plugins: [
		{
			name: 'preset-default',
			params: {
				overrides: {
					/*
					 * Todo lo que reestructura `defs` y contenedores va
					 * apagado. En los artefactos con capturas de producto
					 * borraba piezas: primero un `pattern` con su `use` —el
					 * logo del panel lateral, que desapareció del dibujo— y
					 * después una `mask`. Lo cazó `verificar-svg.mjs`.
					 *
					 * No cuesta nada: comprobado fichero a fichero, el ahorro
					 * es idéntico con y sin estos cinco. Lo que adelgaza los
					 * artefactos es la conversión de los trazados, que es otra
					 * cosa y sigue activa.
					 */
					cleanupIds: false,
					removeUselessDefs: false,
					removeHiddenElems: false,
					removeEmptyContainers: false,
					collapseGroups: false,
				},
			},
		},
	],
});

async function* svgs(dir, base = '') {
	for (const entrada of await readdir(dir, { withFileTypes: true })) {
		const completa = path.join(dir, entrada.name);
		const relativa = path.posix.join(base, entrada.name);
		if (entrada.isDirectory()) yield* svgs(completa, relativa);
		else if (entrada.name.endsWith('.svg')) yield { completa, relativa };
	}
}

const kb = (n) => `${Math.round(n / 1024)} KB`;

let entran = 0;
let salen = 0;
let hechos = 0;
let saltados = 0;

for await (const { completa, relativa } of svgs(RAIZ)) {
	const destino = path.join(DESTINO, relativa);
	const origen = await stat(completa);

	/* Incremental: si lo optimizado es más nuevo que el export, no se
	   rehace. Cambiar un artefacto solo recompila ese. */
	if (!forzar) {
		const previo = await stat(destino).catch(() => null);
		if (previo && previo.mtimeMs >= origen.mtimeMs) {
			entran += origen.size;
			salen += previo.size;
			saltados += 1;
			continue;
		}
	}

	const contenido = await readFile(completa, 'utf8');
	const precision = EXCEPCIONES.get(relativa) ?? PRECISION;
	const { data } = optimize(contenido, { ...configuracion(precision), path: completa });

	await mkdir(path.dirname(destino), { recursive: true });
	await writeFile(destino, data);

	entran += origen.size;
	salen += Buffer.byteLength(data);
	hechos += 1;
	console.log(
		`  ${relativa.padEnd(34)} ${kb(origen.size).padStart(8)} → ${kb(Buffer.byteLength(data)).padStart(8)}` +
			`  (−${Math.round((1 - Buffer.byteLength(data) / origen.size) * 100)}%)${precision !== PRECISION ? `  precisión ${precision}` : ''}`,
	);
}

console.log(
	`\nSVG optimizados: ${hechos} nuevos, ${saltados} ya estaban al día · ` +
		`${kb(entran)} → ${kb(salen)} (−${Math.round((1 - salen / entran) * 100)}%)\n`,
);
