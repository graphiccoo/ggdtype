/*
 * La araña del módulo. Una función que recibe ejes y devuelve el SVG
 * como cadena: la usa el servidor para pintar las arañas del paso 4 y el
 * cliente para redibujar la del paso 2 mientras se mueven los rangos. Un
 * solo dibujo, dos consumidores.
 *
 * Devuelve markup en vez de nodos porque es lo único que sirve en los
 * dos lados sin arrastrar el DOM al build.
 *
 * La rejilla es de círculos concéntricos y el centro va tapado por un
 * disco blanco, como en los frames del diseño: la banda queda en forma
 * de anillo y no en un pincho que converge en el centro.
 */

export interface EjeArana {
	nombre: string;
	/* Marca el eje que se está tocando, para que la etiqueta se
	   encuentre a la primera. Lo usa la figura de una sola variable. */
	destacado?: boolean;
	/* Sin min/max el eje se dibuja pelado: es el caso de Open average,
	   donde los rangos no aplican. */
	min?: number;
	max?: number;
	/* Opcionales, para la guía del sistema de Pronto; Perfiles no los usa
	   y su dibujo no cambia. `resultado` pinta el punto del participante
	   en ese eje; `nota` sustituye al rango bajo el nombre, para enseñar
	   el texto de muestra del componente («-», «[Profile: min / max]»). */
	resultado?: number;
	nota?: string;
}

export interface OpcionesArana {
	escalaMin: number;
	escalaMax: number;
	/* Texto del <title>, que es lo que anuncia un lector de pantalla. */
	titulo: string;
}

/*
 * El lienzo es más ancho que alto: las etiquetas de los ejes laterales
 * son las que piden sitio, y si el viewBox fuera cuadrado se cortarían
 * al llegar al borde.
 */
const ANCHO = 450;
const ALTO = 270;
const CENTRO_X = ANCHO / 2;
const CENTRO_Y = ALTO / 2;
const RADIO = 100;
/* Aire entre el borde de la rejilla y la etiqueta. */
const SEPARACION_ETIQUETA = 12;
/* Disco blanco del centro, en proporción al radio. */
const HUECO = 0.3;

/* Los rangos se enseñan cortos: 2, 3.2, 1.5. Dos decimales fijos harían
   ruido en una etiqueta que se lee de un vistazo. */
const corto = (valor: number) => String(Number(valor.toFixed(2)));

/* Escapa lo que va dentro del SVG: los nombres de variable son datos. */
const escapar = (texto: string) =>
	texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* El primer eje apunta hacia arriba y el resto gira en sentido horario,
   que es como se lee la araña en el diseño. */
const angulo = (indice: number, total: number) => (indice / total) * Math.PI * 2 - Math.PI / 2;

interface Punto {
	x: number;
	y: number;
}

function punto(indice: number, total: number, radio: number): Punto {
	const a = angulo(indice, total);
	return { x: CENTRO_X + Math.cos(a) * radio, y: CENTRO_Y + Math.sin(a) * radio };
}

const redondear = (valor: number) => Math.round(valor * 100) / 100;

const poligono = (puntos: Punto[]) =>
	puntos.map(({ x, y }) => `${redondear(x)},${redondear(y)}`).join(' ');

/* Recorrido cerrado, para poder encadenar dos en un mismo path. */
const trazo = (puntos: Punto[]) =>
	puntos.map(({ x, y }, i) => `${i === 0 ? 'M' : 'L'}${redondear(x)},${redondear(y)}`).join(' ') + 'Z';

export function arana(ejes: EjeArana[], opciones: OpcionesArana): string {
	const { escalaMin, escalaMax, titulo } = opciones;
	const total = ejes.length;
	const recorrido = escalaMax - escalaMin || 1;

	/* De puntuación a radio: el mínimo de la escala cae en el borde del
	   hueco y el máximo en el borde de la rejilla. */
	const radioDe = (valor: number) => {
		const proporcion = (Math.min(Math.max(valor, escalaMin), escalaMax) - escalaMin) / recorrido;
		return RADIO * (HUECO + proporcion * (1 - HUECO));
	};

	/* Anillos: uno por paso entero de la escala. */
	const anillos: string[] = [];
	for (let valor = Math.ceil(escalaMin) + 1; valor <= escalaMax; valor++) {
		anillos.push(
			`<circle class="arana-anillo" cx="${CENTRO_X}" cy="${CENTRO_Y}" r="${redondear(radioDe(valor))}" />`,
		);
	}

	/* La banda solo existe si todos los ejes traen rango. */
	const conRangos = ejes.every((eje) => typeof eje.min === 'number' && typeof eje.max === 'number');

	let banda = '';
	if (conRangos) {
		const maximos = ejes.map((eje, i) => punto(i, total, radioDe(eje.max as number)));
		const minimos = ejes.map((eje, i) => punto(i, total, radioDe(eje.min as number)));
		/* Un solo path con los dos recorridos y `evenodd`: el interior de
		   mínimos se descuenta del de máximos y queda la banda. */
		banda =
			`<path class="arana-banda" fill-rule="evenodd" d="${trazo(maximos)} ${trazo([...minimos].reverse())}" />` +
			`<polygon class="arana-linea" points="${poligono(maximos)}" />` +
			`<polygon class="arana-linea" points="${poligono(minimos)}" />`;
	}

	const etiquetas = ejes
		.map((eje, i) => {
			const p = punto(i, total, RADIO + SEPARACION_ETIQUETA);
			/* Alineación según el lado en el que cae la etiqueta, para que
			   el texto no se monte sobre el dibujo. */
			const dx = p.x - CENTRO_X;
			const anclaje = Math.abs(dx) < 8 ? 'middle' : dx > 0 ? 'start' : 'end';
			const rango =
				typeof eje.nota === 'string'
					? `<tspan class="arana-rango" x="${redondear(p.x)}" dy="12">${escapar(eje.nota)}</tspan>`
					: typeof eje.min === 'number' && typeof eje.max === 'number'
						? `<tspan class="arana-rango" x="${redondear(p.x)}" dy="12">[${corto(eje.min)} / ${corto(eje.max)}]</tspan>`
						: '';
			const clase = eje.destacado ? 'arana-etiqueta is-destacada' : 'arana-etiqueta';
			return `<text class="${clase}" x="${redondear(p.x)}" y="${redondear(p.y)}" text-anchor="${anclaje}" dominant-baseline="middle">${escapar(eje.nombre)}${rango}</text>`;
		})
		.join('');

	/* El resultado del participante: un punto por eje, encima de todo. */
	const resultados = ejes
		.map((eje, i) => {
			if (typeof eje.resultado !== 'number') return '';
			const p = punto(i, total, radioDe(eje.resultado));
			return `<circle class="arana-resultado" cx="${redondear(p.x)}" cy="${redondear(p.y)}" r="3" />`;
		})
		.join('');

	return (
		`<svg class="arana" viewBox="0 0 ${ANCHO} ${ALTO}" role="img" aria-label="${escapar(titulo)}" xmlns="http://www.w3.org/2000/svg">` +
		`<g class="arana-rejilla">${anillos.join('')}</g>` +
		banda +
		`<circle class="arana-hueco" cx="${CENTRO_X}" cy="${CENTRO_Y}" r="${redondear(RADIO * HUECO)}" />` +
		resultados +
		etiquetas +
		`</svg>`
	);
}
