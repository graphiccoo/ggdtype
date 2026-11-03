/*
 * Reparto de la galería de otros trabajos en dos columnas.
 *
 * El mismo código coloca las piezas en el servidor —el HTML llega ya
 * repartido y nada salta al cargar— y las vuelve a colocar en el cliente
 * cada vez que un filtro deja fuera unas cuantas o cambia el ancho.
 *
 * Reglas:
 *  - cada pieza va a la columna que en ese momento es más corta (a
 *    igualdad, la primera), así que el orden de lectura se conserva de
 *    arriba abajo y no por columnas, como haría `columns` de CSS;
 *  - una pieza doble ocupa todo el ancho: cierra las columnas a la altura
 *    de la más larga y el reparto vuelve a empezar debajo.
 *
 * La galería tiene el ancho de los artefactos de los casos y encoge con
 * la ventana como ellos, así que las posiciones no se dan en píxeles:
 * cada distancia vertical es `columna × a + hueco × b`, y el CSS la
 * resuelve con el ancho de columna que haya en ese momento. Con eso el
 * HTML del servidor vale a cualquier ancho. Lo único que depende del
 * ancho es qué columna es más corta en un empate casi exacto; para eso
 * el cliente reparte de nuevo con el ancho real.
 */

/* Hueco entre columnas y entre piezas, en px. El mismo que
   `--galeria-hueco` en el CSS de la galería. */
export const HUECO = 12;

export interface Medidas {
	ancho: number;
	alto: number;
	doble?: boolean;
}

/* Una distancia vertical: `columna × a + hueco × b`. */
export interface Distancia {
	a: number;
	b: number;
}

export interface Colocacion {
	/* 0 o 1; una doble empieza en la 0 y ocupa las dos. */
	columna: 0 | 1;
	doble: boolean;
	arriba: Distancia;
}

const px = ({ a, b }: Distancia, columna: number) => columna * a + HUECO * b;

/* El ancho de cada columna para un ancho de galería. */
export const columnaDe = (galeria: number) => (galeria - HUECO) / 2;

/*
 * Reparte con un ancho de columna dado, en px: solo decide qué columna es
 * más corta. Devuelve dónde empieza cada pieza y el alto total, los dos
 * como distancias.
 */
export function repartir(piezas: Medidas[], columna: number) {
	/* Dónde empieza la siguiente pieza de cada columna. */
	const fondo: Distancia[] = [
		{ a: 0, b: 0 },
		{ a: 0, b: 0 },
	];

	const colocaciones: Colocacion[] = piezas.map(({ ancho, alto, doble = false }) => {
		const proporcion = alto / ancho;

		if (doble) {
			const arriba = px(fondo[1], columna) > px(fondo[0], columna) ? fondo[1] : fondo[0];
			/* Mide dos columnas y un hueco de ancho: su alto es eso por la
			   proporción, más el hueco de debajo. */
			const debajo = { a: arriba.a + 2 * proporcion, b: arriba.b + proporcion + 1 };
			fondo[0] = fondo[1] = debajo;
			return { columna: 0, doble, arriba };
		}

		const i = px(fondo[1], columna) < px(fondo[0], columna) ? 1 : 0;
		const arriba = fondo[i];
		fondo[i] = { a: arriba.a + proporcion, b: arriba.b + 1 };
		return { columna: i, doble, arriba };
	});

	/* El alto total es el de la columna más larga, sin el hueco de debajo
	   de su última pieza. Sin piezas, cero. */
	const final = px(fondo[1], columna) > px(fondo[0], columna) ? fondo[1] : fondo[0];
	const alto = colocaciones.length ? { a: final.a, b: final.b - 1 } : { a: 0, b: 0 };

	return { colocaciones, alto };
}

/* Cuatro decimales: de sobra para el píxel y no alarga el HTML. */
const corto = (n: number) => String(Math.round(n * 1e4) / 1e4);

/* Las propiedades que el CSS convierte en la posición de una pieza. */
export function propiedadesPieza({ columna, arriba }: Colocacion): Record<string, string> {
	return { '--x': String(columna), '--ya': corto(arriba.a), '--yb': corto(arriba.b) };
}

/* Y las del alto de la lista entera. */
export function propiedadesLista(alto: Distancia): Record<string, string> {
	return { '--alto-a': corto(alto.a), '--alto-b': corto(alto.b) };
}

export const enLinea = (propiedades: Record<string, string>) =>
	Object.entries(propiedades)
		.map(([nombre, valor]) => `${nombre}: ${valor}`)
		.join('; ');
