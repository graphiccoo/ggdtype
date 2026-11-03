/*
 * Reparto de la galería de otros trabajos en dos columnas.
 *
 * El mismo código coloca las piezas en el servidor —el HTML llega ya
 * repartido y nada salta al cargar— y las vuelve a colocar en el cliente
 * cada vez que un filtro deja fuera unas cuantas.
 *
 * Reglas:
 *  - cada pieza va a la columna que en ese momento es más corta (a
 *    igualdad, la primera), así que el orden de lectura se conserva de
 *    arriba abajo y no por columnas, como haría `columns` de CSS;
 *  - una pieza doble ocupa las dos: cierra las columnas a la altura de la
 *    más larga y el reparto vuelve a empezar debajo.
 *
 * Las posiciones se dan en píxeles enteros, que es lo que la retícula de
 * filas de 1 px de la galería entiende. Redondear cada alto a lo sumo
 * mueve medio píxel la imagen, que va con `object-fit: cover`.
 */

/* Medidas del frame, en px. Las mismas que fija el CSS de la galería. */
export const COLUMNA = 258;
export const HUECO = 12;
export const DOBLE = COLUMNA * 2 + HUECO;

export interface Medidas {
	ancho: number;
	alto: number;
	doble?: boolean;
}

export interface Colocacion {
	/* 1 o 2; una doble va en las dos. */
	columna: 1 | 2 | 'ambas';
	/* Primera fila que ocupa, empezando en 1, como las líneas de la retícula. */
	fila: number;
	/* Cuántas filas de 1 px ocupa: su alto pintado. */
	alto: number;
}

export function repartir(piezas: Medidas[]): Colocacion[] {
	/* Dónde empieza la siguiente pieza de cada columna, en px desde arriba. */
	const fondo = [0, 0];

	return piezas.map(({ ancho, alto, doble }) => {
		if (doble) {
			const arriba = Math.max(...fondo);
			const altura = Math.round((DOBLE * alto) / ancho);
			fondo[0] = fondo[1] = arriba + altura + HUECO;
			return { columna: 'ambas', fila: arriba + 1, alto: altura };
		}

		const i = fondo[1] < fondo[0] ? 1 : 0;
		const arriba = fondo[i];
		const altura = Math.round((COLUMNA * alto) / ancho);
		fondo[i] = arriba + altura + HUECO;
		return { columna: i === 0 ? 1 : 2, fila: arriba + 1, alto: altura };
	});
}

/* Lo que la pieza lleva en su `style`: el CSS de la galería lo convierte
   en su sitio en la retícula. */
export function estiloDe({ columna, fila, alto }: Colocacion) {
	return `--columna: ${columna === 'ambas' ? '1 / -1' : columna}; --fila: ${fila}; --filas: ${alto}`;
}
