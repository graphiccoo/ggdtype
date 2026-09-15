/*
 * Animación del indicador de carga: las hederas que forman CARGANDO se
 * encienden en diagonal, se sostienen, se apagan en el mismo orden y el
 * ciclo vuelve a empezar.
 *
 * El avance lo lleva un requestAnimationFrame que solo toca las celdas que
 * cambian de estado en ese fotograma. El desvanecido lo hace el CSS.
 */

const ENCENDIDO = 1400;
const SOSTENIDO = 700;
const APAGADO = 900;
const PAUSA = 500;
const CICLO = ENCENDIDO + SOSTENIDO + APAGADO + PAUSA;

/* Lo expone quien decida un mínimo de permanencia en ciclos. Aquí no se
   fija ninguno: esta animación no sabe para qué carga se está usando. */
export const DURACION_CICLO = CICLO;

/* Cuánto manda la diagonal frente al azar. Con todo diagonal el frente
   avanza como un barrido limpio; el 28% de ruido lo deshilacha y se lee
   como partículas. */
const PESO_DIAGONAL = 0.72;
/* Las filas pesan más que las columnas: si no, con 63 columnas y 7 filas
   la diagonal quedaría casi vertical. */
const PESO_FILA = 1.6;

export interface AnimacionHederas {
	arrancar(): void;
	parar(): void;
	/*
	 * Resuelve cuando se cumple `minimoMs` desde el arranque y, además, la
	 * palabra no está a medio encender: si el instante cae dentro del
	 * barrido, se empuja al final de éste. El mínimo es un suelo, no un
	 * sumando —si ya se ha superado, no espera—, y el redondeo al final
	 * del barrido añade 1400ms como mucho.
	 *
	 * Sin animación en curso (reduced-motion, o ya parada) resuelve en el
	 * acto: quien pidió no moverse no espera a nada.
	 */
	esperarSuelo(minimoMs: number): Promise<void>;
}

export function crearAnimacionHederas(raiz: ParentNode): AnimacionHederas {
	const celdas = [...raiz.querySelectorAll<SVGElement>('.hedera-celda[data-viva]')];

	/* Orden de encendido, calculado una vez: el azar se congela aquí para
	   que el apagado recorra exactamente el mismo camino que el encendido. */
	const orden = celdas
		.map((celda) => {
			const fila = Number(celda.dataset.f);
			const columna = Number(celda.dataset.c);
			return { celda, peso: PESO_DIAGONAL * (columna + fila * PESO_FILA) };
		})
		.sort((a, b) => a.peso - b.peso);

	/* El ruido se aplica sobre el rango real de pesos, así que su efecto no
	   depende de cuántas columnas tenga la palabra. */
	const rango = (orden.at(-1)?.peso ?? 1) - (orden[0]?.peso ?? 0) || 1;
	orden.forEach((entrada) => {
		entrada.peso += (1 - PESO_DIAGONAL) * rango * Math.random();
	});
	orden.sort((a, b) => a.peso - b.peso);

	const total = orden.length;
	const estado = new Array<boolean>(total).fill(false);
	let frame = 0;
	let inicio = 0;
	let temporizador = 0;
	let resolverEspera: (() => void) | null = null;

	/* Cerrar o parar a media espera no debe dejarla colgada. */
	function cancelarEspera() {
		if (temporizador) {
			window.clearTimeout(temporizador);
			temporizador = 0;
		}
		resolverEspera?.();
		resolverEspera = null;
	}

	function aplicar(encendidasHasta: number, apagadasHasta: number) {
		for (let i = 0; i < total; i += 1) {
			const quiero = i < encendidasHasta && i >= apagadasHasta;
			if (quiero === estado[i]) continue;
			orden[i].celda.classList.toggle('esta-encendida', quiero);
			estado[i] = quiero;
		}
	}

	function paso(ahora: number) {
		const t = (ahora - inicio) % CICLO;

		let encendidas = total;
		let apagadas = 0;
		if (t < ENCENDIDO) {
			encendidas = Math.floor((t / ENCENDIDO) * total);
		} else if (t < ENCENDIDO + SOSTENIDO) {
			/* Todas encendidas. */
		} else if (t < ENCENDIDO + SOSTENIDO + APAGADO) {
			apagadas = Math.floor(((t - ENCENDIDO - SOSTENIDO) / APAGADO) * total);
		} else {
			apagadas = total;
		}

		aplicar(encendidas, apagadas);
		frame = requestAnimationFrame(paso);
	}

	return {
		arrancar() {
			/* Quien pidió no moverse ya ve la palabra entera por CSS. */
			if (frame || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
			inicio = performance.now();
			frame = requestAnimationFrame(paso);
		},
		esperarSuelo(minimoMs: number) {
			if (!frame) return Promise.resolve();

			const ahora = performance.now();
			let objetivo = Math.max(ahora, inicio + minimoMs);

			/* Si cae dentro del encendido, se espera a que la palabra esté
			   entera: nunca se corta a medio construir. */
			const fase = (objetivo - inicio) % CICLO;
			if (fase < ENCENDIDO) objetivo += ENCENDIDO - fase;

			const espera = objetivo - ahora;
			if (espera <= 0) return Promise.resolve();

			cancelarEspera();
			return new Promise<void>((resolver) => {
				resolverEspera = resolver;
				temporizador = window.setTimeout(() => {
					temporizador = 0;
					resolverEspera = null;
					resolver();
				}, espera);
			});
		},
		parar() {
			/* Pintar cinco lienzos de 11 megapíxeles y mantener un bucle vivo
			   se pelean por el mismo hilo. */
			cancelarEspera();
			if (!frame) return;
			cancelAnimationFrame(frame);
			frame = 0;
			aplicar(0, 0);
		},
	};
}
