/*
 * Alfabeto de las hederas y composición de la retícula.
 *
 * Cada letra es una matriz de 7x7. Los trazos tienen 2 módulos de grosor,
 * así que se leen a tamaño pequeño. Se escriben como dibujo para poder
 * corregirlas mirándolas.
 *
 * T e I son la excepción al grosor: con 7 columnas un fuste de 2 no queda
 * centrado, así que el suyo es de 3.
 */
const LETRAS: Record<string, string[]> = {
	A: ['0111110', '1111111', '1100011', '1111111', '1111111', '1100011', '1100011'],
	C: ['0111110', '1111111', '1100000', '1100000', '1100000', '1111111', '0111110'],
	D: ['1111100', '1111110', '1100111', '1100011', '1100111', '1111110', '1111100'],
	E: ['1111111', '1111111', '1100000', '1111100', '1100000', '1111111', '1111111'],
	G: ['0111110', '1111111', '1100000', '1101111', '1100111', '1111111', '0111110'],
	I: ['1111111', '1111111', '0011100', '0011100', '0011100', '1111111', '1111111'],
	N: ['1100011', '1110011', '1111011', '1111111', '1101111', '1100111', '1100011'],
	O: ['0111110', '1111111', '1100011', '1100011', '1100011', '1111111', '0111110'],
	R: ['1111110', '1111111', '1100011', '1111111', '1111110', '1100111', '1100011'],
	S: ['0111111', '1111111', '1110000', '0111110', '0000111', '1111111', '1111110'],
	T: ['1111111', '1111111', '0011100', '0011100', '0011100', '0011100', '0011100'],
	U: ['1100011', '1100011', '1100011', '1100011', '1100011', '1111111', '0111110'],
};

const ALTO_LETRA = 7;
const ANCHO_LETRA = 7;
/* Una columna entre letras y una fila entre líneas. */
const SEPARACION = 1;

export interface Reticula {
	filas: number;
	columnas: number;
	/* Celdas que forman el texto: las que se encienden. */
	viva: boolean[][];
}

const anchoDe = (linea: string) => linea.length * ANCHO_LETRA + (linea.length - 1) * SEPARACION;

/*
 * Compone una o varias líneas sobre una sola retícula. La línea más larga
 * fija el ancho; las demás se centran sobre ella. Con una sola línea no
 * hay desplazamiento, así que CARGANDO ocupa las mismas celdas de siempre.
 */
export function componerReticula(lineas: string[]): Reticula {
	const columnas = Math.max(...lineas.map(anchoDe));
	const filas = lineas.length * ALTO_LETRA + (lineas.length - 1) * SEPARACION;
	const viva: boolean[][] = Array.from({ length: filas }, () => Array(columnas).fill(false));

	lineas.forEach((linea, numero) => {
		const arriba = numero * (ALTO_LETRA + SEPARACION);
		const sangria = Math.floor((columnas - anchoDe(linea)) / 2);

		linea.split('').forEach((letra, indice) => {
			const matriz = LETRAS[letra];
			if (!matriz) throw new Error(`No hay matriz de hederas para la letra "${letra}"`);
			const izquierda = sangria + indice * (ANCHO_LETRA + SEPARACION);
			matriz.forEach((trazo, fila) => {
				trazo.split('').forEach((modulo, columna) => {
					if (modulo === '1') viva[arriba + fila][izquierda + columna] = true;
				});
			});
		});
	});

	return { filas, columnas, viva };
}
