/*
 * Los datos de la guía de Pronto, sacados de los mismos exports de Figma
 * que generan pronto-tokens.css: así la página no lleva valores escritos
 * a mano y, si cambia el archivo, cambian los dos a la vez.
 *
 * Lo que se muestra y en qué orden sigue los frames de la página PRONTO
 * REORDENADO, que son la referencia visual: la guía enseña el archivo
 * como era, con sus huecos, sin corregir nada.
 */
import exportFigma from './figma-export.json';
import libreria from './figma-libreria.json';

interface Variable {
	name: string;
	type: string;
	web: string | null;
	values: Record<string, unknown>;
}

const coleccion = (nombre: string) =>
	exportFigma.collections.find((c) => c.name === nombre)!.variables as Variable[];
const web = (codigo: string | null) => (codigo ?? '').replace(/^var\((--[^)]+)\)$/, '$1');

const primitivas = new Map(coleccion('Primitives').map((v) => [v.name, v.values.Value as string]));

/* ------------------------------------------------------------------ */
/* Paleta tonal                                                       */
/* ------------------------------------------------------------------ */

export type FamiliaColor =
	| 'primary'
	| 'secondary'
	| 'neutral'
	| 'error'
	| 'green'
	| 'yellow'
	| 'purple'
	| 'orange'
	| 'aqua'
	| 'pink'
	| 'brown';

export const FAMILIAS: FamiliaColor[] = [
	'primary',
	'secondary',
	'neutral',
	'error',
	'green',
	'yellow',
	'purple',
	'orange',
	'aqua',
	'pink',
	'brown',
];

/* Pasos que el frame de la paleta no enseña aunque existan como
   variable: neutral/40 y error/10, los dos que rompen su rampa. */
const FUERA_DEL_FRAME = new Set(['neutral/40', 'error/10']);

/* Luminancia relativa, para elegir el color del número sobre cada tono. */
function luminancia(hex: string) {
	const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
	const lineal = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
	return 0.2126 * lineal(r) + 0.7152 * lineal(g) + 0.0722 * lineal(b);
}
export const contraste = (a: string, b: string) => {
	const [x, y] = [luminancia(a), luminancia(b)].sort((m, n) => n - m);
	return (x + 0.05) / (y + 0.05);
};

export interface Tono {
	paso: string;
	hex: string;
	variable: string;
	/* El número va en blanco o en tinta según con cuál contraste más. */
	claro: boolean;
}

export function tonos(familia: FamiliaColor): Tono[] {
	return [...primitivas.entries()]
		.filter(([nombre]) => nombre.startsWith(`${familia}/`) && !FUERA_DEL_FRAME.has(nombre))
		.map(([nombre, hex]) => ({
			paso: nombre.split('/')[1],
			hex,
			variable: `--${nombre.replace('/', '-')}`,
			claro: contraste(hex, '#FFFFFF') < contraste(hex, '#131C2C'),
		}));
}

/* Las superficies: el frame las ordena de la más clara a la más oscura y
   cierra con el blanco. */
export const SUPERFICIES = [
	{ nombre: 'Surface', variable: 'surface/base' },
	{ nombre: 'Surface 1', variable: 'surface/1' },
	{ nombre: 'Surface 2', variable: 'surface/2' },
	{ nombre: 'Surface 3', variable: 'surface/3' },
	{ nombre: 'White', variable: 'base/white' },
].map((s) => ({ ...s, hex: primitivas.get(s.variable)!, css: `--${s.variable.replace('/', '-')}` }));

/* ------------------------------------------------------------------ */
/* Roles                                                              */
/* ------------------------------------------------------------------ */

const roles = new Map(coleccion('Color').map((v) => [v.name, v]));

/* El valor de un rol en un tema, resuelto hasta el hex. */
export function rol(nombre: string, modo: 'Light' | 'Dark') {
	const v = roles.get(nombre)!;
	const alias = (v.values[modo] as { alias: string }).alias;
	return { alias, hex: primitivas.get(alias)!, css: web(v.web) };
}

/* ------------------------------------------------------------------ */
/* Spacing                                                            */
/* ------------------------------------------------------------------ */

const spacing = coleccion('Spacing');
/* Solo los pasos con nombre en código: space/11 y space/14 se añadieron en
   Figma sin él y el frame del visor no los enseña en la escala. */
export const ESPACIADO = spacing
	.filter((v) => v.name.startsWith('space/') && v.web)
	.map((v) => ({ nombre: v.name, valor: v.values.Value as number, css: web(v.web) }));
export const RADIOS = spacing
	.filter((v) => v.name.startsWith('radius/'))
	.map((v) => ({ nombre: v.name, valor: v.values.Value as number, css: web(v.web) }));

/* ------------------------------------------------------------------ */
/* Estilos de texto                                                   */
/* ------------------------------------------------------------------ */

interface EstiloFigma {
	name: string;
	font: { style: string };
	size: number;
	lineHeight: { unit: string; value?: number };
	letterSpacing: { unit: string; value: number };
	paragraphSpacing: number;
	textDecoration: string;
}

/* La misma clave que en el generador: el nombre corto, con la variante
   subrayada llamada igual en los dos juegos. */
const clave = (n: string) => n.split('/').pop()!.replace(/ Underline$/, ' Underlined');
const juego = new Map<string, EstiloFigma>();
for (const s of exportFigma.textStyles as EstiloFigma[]) juego.set(clave(s.name), s);
for (const s of libreria.libreriaTextStyles as EstiloFigma[]) juego.set(clave(s.name), s);

const PESO = { Regular: 'Regular', Medium: 'Medium', SemiBold: 'Semi Bold', Bold: 'Bold' } as Record<string, string>;
const porcentaje = (n: number) => `${+n.toFixed(2)} %`;

export interface FilaEstilo {
	nombre: string;
	clase: string;
	tamano: string;
	peso: string;
	interlineado: string;
	parrafo: string;
	interletraje: string;
}

function fila(nombre: string): FilaEstilo {
	const s = juego.get(nombre)!;
	const ls = s.letterSpacing;
	return {
		nombre,
		clase: `estilo-${nombre.toLowerCase().replace(/\s+/g, '-')}`,
		tamano: `${s.size} px`,
		peso: PESO[s.font.style] ?? s.font.style,
		interlineado: s.lineHeight.unit === 'PIXELS' ? `${s.lineHeight.value} px` : 'Auto',
		parrafo: s.paragraphSpacing ? `${s.paragraphSpacing} px` : '-',
		interletraje: ls.unit === 'PIXELS' ? `${+ls.value.toFixed(2)} px` : porcentaje(ls.value),
	};
}

/* Las cinco familias de la tabla, con sus filas en el orden del frame. */
export const ESTILOS = {
	heading: ['Heading 1', 'Heading 2', 'Heading 3', 'Heading 4', 'Heading 5'].map(fila),
	tagline: ['Tagline 1', 'Tagline 2'].map(fila),
	subtitle: [
		'Subtitle 1',
		'Subtitle 1 Highlight',
		'Subtitle 2',
		'Subtitle 2 Highlight',
		'Subtitle 2 Underlined',
	].map(fila),
	body: [
		'Big body',
		'Big body Highlight',
		'Body 1',
		'Body 1 Highlight',
		'Body 2',
		'Body 2 Highlight',
		'Body 3',
		'Body 3 Highlight',
	].map(fila),
	button: ['Large', 'Medium', 'Small'].map(fila),
};

/* Los nueve tamaños de la escala, del token font/size. */
export const TAMANOS = coleccion('Typography')
	.filter((v) => v.name.startsWith('font/size/'))
	.map((v) => v.values.Value as number)
	.sort((a, b) => b - a);

/* ------------------------------------------------------------------ */
/* Elevación                                                          */
/* ------------------------------------------------------------------ */

export const ELEVACION = [0, 1, 2, 3].map((nivel) => ({
	nivel,
	css: nivel ? `var(--elevation-${nivel})` : 'none',
}));

/* ------------------------------------------------------------------ */
/* Tokens: la tabla de ejemplo del frame                              */
/* ------------------------------------------------------------------ */

const FILAS_TOKENS = [
	'primary/primary',
	'primary/on-primary',
	'ui/background-subdued',
	'secondary/on-container',
	'ui/text-subdued',
	'ui/border',
	'error/error',
] as const;

export const TOKENS_COLOR = FILAS_TOKENS.map((nombre) => {
	const claro = rol(nombre, 'Light');
	const oscuro = rol(nombre, 'Dark');
	return { nombre, apunta: claro.alias, apuntaOscuro: oscuro.alias, hex: claro.hex, hexOscuro: oscuro.hex, css: claro.css };
});

export const TOKENS_DIRECTOS = ['space/4', 'radius/md'].map((nombre) => {
	const v = spacing.find((s) => s.name === nombre)!;
	return { nombre, valor: `${v.values.Value} px` };
});
