/*
 * Los tokens de Pronto, de Figma a CSS.
 *
 * Lee los dos exports del archivo de Pronto y escribe
 * src/casos/pronto/tokens/pronto-tokens.css, que va al repo. No corre en
 * el build: los tokens cambian cuando cambia el archivo, y entonces se
 * regeneran a mano, como las fuentes con subset-fuentes.sh.
 *
 *   1. Con el MCP de Figma, `use_figma` sobre el archivo de Pronto con
 *      scripts/tokens-pronto.figma.js (solo lectura) y con la parte de
 *      la librería; los resultados sustituyen a figma-export.json y
 *      figma-libreria.json.
 *   2. node scripts/tokens-pronto.mjs
 *
 * Al terminar comprueba que cada colección del JSON tiene en el CSS las
 * mismas variables, y falla si no. `node scripts/tokens-pronto.mjs
 * --comprobar` solo compara, sin escribir: es lo que mira caminos.mjs.
 *
 * Qué sale:
 *  - todo bajo `.pronto`, para no pisar los tokens del sitio;
 *  - cada variable con el nombre de su code syntax WEB;
 *  - los roles de Color dos veces: claro en `.pronto` y oscuro en
 *    `.pronto[data-tema="oscuro"]`, apuntando a su primitiva con var(),
 *    como el alias en Figma;
 *  - los estilos de texto como `font` más interletraje, y una clase que
 *    los aplica; la elevación como box-shadow.
 *
 * Estilos de texto: manda la librería publicada, que es la que estaba
 * aplicada en los frames. Los que solo existen en local completan la
 * escala con sus valores locales. El interletraje en px se queda en px;
 * el que está en % pasa a em.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const DIR = 'src/casos/pronto/tokens';
const SALIDA = `${DIR}/pronto-tokens.css`;
const exp = JSON.parse(readFileSync(`${DIR}/figma-export.json`, 'utf8'));
const lib = JSON.parse(readFileSync(`${DIR}/figma-libreria.json`, 'utf8')).libreriaTextStyles;

const web = (codigo) => codigo.replace(/^var\((--[^)]+)\)$/, '$1');
/* Una variable sin nombre en código (codeSyntax WEB vacío) toma el de
   Figma con guiones: space/11 → --space-11. */
const webDe = (v) => (v.web ? web(v.web) : `--${v.name.replace(/\//g, '-')}`);
const coleccion = (nombre) => exp.collections.find((c) => c.name === nombre);

/* Valores sueltos de cada colección a CSS. */
const PESOS = { Regular: 400, Medium: 500, SemiBold: 600, 'Semi Bold': 600, Bold: 700 };
function valor(v, tipo, nombre) {
	if (tipo === 'COLOR') return v;
	if (tipo === 'FLOAT') return `${v}px`;
	if (tipo === 'STRING') {
		if (nombre === 'font/family') return `'${v}', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif`;
		if (nombre.startsWith('font/weight/')) return String(PESOS[v]);
		return `'${v}'`;
	}
	return String(v);
}

const lineas = [];
const cuenta = {};
const decl = (coleccionNombre, nombre, v) => {
	cuenta[coleccionNombre] = (cuenta[coleccionNombre] ?? 0) + 1;
	lineas.push(`  ${nombre}: ${v};`);
};

/* Primitivas: los valores. */
const prim = coleccion('Primitives');
const hexDe = new Map(prim.variables.map((v) => [web(v.web), v.values.Value]));
lineas.push('.pronto {', '  /* Primitives: la paleta tonal y las superficies. */');
for (const v of prim.variables) decl('Primitives', webDe(v), valor(v.values.Value, v.type, v.name));

lineas.push('', '  /* Spacing: escala y radios. */');
for (const v of coleccion('Spacing').variables) decl('Spacing', webDe(v), valor(v.values.Value, v.type, v.name));

lineas.push('', '  /* Typography: familia, pesos, tamaños, interlineados y espacios de párrafo. */');
for (const v of coleccion('Typography').variables) decl('Typography', webDe(v), valor(v.values.Value, v.type, v.name));

/*
 * Roles. Tres roles de Color, los ui/*, tienen el mismo nombre en código
 * que la primitiva a la que apuntan: `--ui-border: var(--ui-border)`
 * sería un ciclo y el navegador lo descartaría. Esos van con el valor de
 * la primitiva, que es el mismo, y lo dice un comentario.
 */
const roles = coleccion('Color');
const rol = (v, modo) => {
	const destino = v.values[modo].aliasWeb && web(v.values[modo].aliasWeb);
	const propio = web(v.web);
	if (destino === propio) return `${hexDe.get(destino)} /* mismo nombre que su primitiva */`;
	return `var(${destino})`;
};
lineas.push('', '  /* Color: los roles, tema claro. */');
for (const v of roles.variables) decl('Color', web(v.web), rol(v, 'Light'));

/* Estilos de texto. */
const local = exp.textStyles;
const nombreCorto = (n) => n.split('/').pop();
const clave = (n) => nombreCorto(n).replace(/ Underline$/, ' Underlined');
const porClave = new Map(local.map((s) => [clave(s.name), { ...s, origen: 'local' }]));
for (const s of lib) porClave.set(clave(s.name), { ...s, origen: 'libreria' });
const slug = (n) => clave(n).toLowerCase().replace(/\s+/g, '-');
const interletraje = (ls) => (ls.unit === 'PIXELS' ? `${+ls.value.toFixed(3)}px` : `${+(ls.value / 100).toFixed(4)}em`);
const interlineado = (lh) => (lh.unit === 'PIXELS' ? `${lh.value}px` : 'normal');
const estilos = [...porClave.values()];

lineas.push('', '  /* Estilos de texto: `font` e interletraje. */');
for (const s of estilos) {
	const id = slug(s.name);
	decl('Estilos de texto', `--estilo-${id}`, `${PESOS[s.font.style]} ${s.size}px / ${interlineado(s.lineHeight)} var(--font-family)`);
	lineas.push(`  --estilo-${id}-tracking: ${interletraje(s.letterSpacing)};`);
}

/* Elevación. En Figma el primer efecto de la lista es el de debajo; en
   box-shadow el primero va encima, así que se invierte el orden. */
lineas.push('', '  /* Elevación. */');
for (const s of exp.effectStyles) {
	const sombras = [...s.effects].reverse().map((e) => `${e.offset.x}px ${e.offset.y}px ${e.radius}px ${e.spread}px ${e.color}`);
	decl('Elevación', `--elevation-${nombreCorto(s.name).replace(/\D+/g, '')}`, sombras.join(', '));
}
lineas.push('}', '');

lineas.push('/* Color: los roles, tema oscuro. */', '.pronto[data-tema="oscuro"] {');
for (const v of roles.variables) {
	cuenta['Color (oscuro)'] = (cuenta['Color (oscuro)'] ?? 0) + 1;
	lineas.push(`  ${web(v.web)}: ${rol(v, 'Dark')};`);
}
lineas.push('}', '');

lineas.push('/* Las clases que aplican cada estilo de texto. */');
for (const s of estilos) {
	const id = slug(s.name);
	const extra = [];
	if (s.textDecoration === 'UNDERLINE') extra.push('  text-decoration: underline;');
	if (s.paragraphSpacing) extra.push(`  --estilo-parrafo: ${s.paragraphSpacing}px;`);
	lineas.push(`.pronto .estilo-${id} {`, `  font: var(--estilo-${id});`, `  letter-spacing: var(--estilo-${id}-tracking);`, ...extra, '}');
}

const css = `/*
 * Generado por scripts/tokens-pronto.mjs a partir de figma-export.json y
 * figma-libreria.json. No editar a mano: se regenera.
 */

${lineas.join('\n')}
`;

/* Lo que hay en el JSON, por colección, contra lo que salió. */
const esperado = {
	Primitives: prim.variables.length,
	Color: roles.variables.length,
	'Color (oscuro)': roles.variables.length,
	Spacing: coleccion('Spacing').variables.length,
	Typography: coleccion('Typography').variables.length,
	'Estilos de texto': new Set([...local.map((s) => clave(s.name)), ...lib.map((s) => clave(s.name))]).size,
	Elevación: exp.effectStyles.length,
};
const malos = Object.entries(esperado).filter(([k, n]) => cuenta[k] !== n);
const resumen = Object.entries(esperado).map(([k, n]) => `${k} ${cuenta[k] ?? 0}/${n}`).join(' · ');

if (process.argv.includes('--comprobar')) {
	const actual = readFileSync(SALIDA, 'utf8');
	if (actual !== css) {
		console.error(`pronto-tokens.css no está al día con el JSON: ejecuta node scripts/tokens-pronto.mjs`);
		process.exit(1);
	}
} else {
	writeFileSync(SALIDA, css);
}
console.log(resumen);
if (malos.length) {
	console.error('No cuadran:', malos.map(([k]) => k).join(', '));
	process.exit(1);
}
