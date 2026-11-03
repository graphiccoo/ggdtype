import { columnaDe, propiedadesLista, propiedadesPieza, repartir } from '../lib/galeria';

/*
 * Filtro de la galería de otros trabajos.
 *
 * Un chip deja a la vista solo las piezas de su categoría y vuelve a
 * repartir las que quedan con las mismas reglas que el servidor
 * (lib/galeria.ts). El filtro va en la URL como ?c=categoria, con
 * replaceState: se puede compartir y recargar, pero no llena el
 * historial. «Todo» es la URL sin parámetro.
 *
 * El reparto se hace con el ancho real de la galería, que encoge con la
 * ventana: el del servidor está hecho con el ancho completo, y en un
 * empate casi exacto entre columnas otro ancho podría elegir la otra. Se
 * repite al cambiar de ancho, y solo si cambia.
 *
 * Al pulsar un chip, el cambio se anima en tres tiempos:
 *  1. salida: lo que se ve se desvanece a la vez, sin moverse;
 *  2. reparto: con todo invisible, se filtra y se recoloca. La lista
 *     cambia de alto de golpe;
 *  3. entrada: lo que queda sube 16 px con un fundido, escalonado de
 *     arriba abajo según dónde ha caído cada pieza en pantalla. Solo lo
 *     que está en la ventana o justo debajo; lo demás ya está en su sitio.
 * La duración y la curva de la entrada son las del reveal de la carga
 * (--reveal-duration, --reveal-easing), leídas del CSS. Cada clic cancela
 * lo que haya en curso y sale desde la opacidad que tenga cada pieza en
 * ese momento. Las entradas no se quedan pegadas al terminar (sin `fill`
 * hacia delante): cancelar una deja la pieza en su estado final, así que
 * nada puede quedarse a medio fundir. Con movimiento reducido, el cambio
 * es instantáneo. Al cargar no se anima nada: ya está el reveal.
 *
 * Montaje en cada `astro:page-load`: la galería es un nodo nuevo en cada
 * visita, así que sus listeners se van con ella y no se acumulan. El
 * observador de tamaño se desconecta antes del intercambio.
 */
const PARAMETRO = 'c';

const SALIDA = 150;
const DESPLAZAMIENTO = 16;
const PASO = 50;
const TOPE = 300;
/* «Justo debajo» de la ventana: un cuarto de su alto. */
const MARGEN_ENTRADA = 0.25;

const movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)');

/* Milisegundos de un token de duración del CSS ('420ms' o '0.42s'). */
function ms(valor: string, porDefecto: number) {
	const numero = parseFloat(valor);
	if (Number.isNaN(numero)) return porDefecto;
	return valor.trim().endsWith('ms') ? numero : numero * 1000;
}

let observador: ResizeObserver | null = null;

const poner = (elemento: HTMLElement, propiedades: Record<string, string>) =>
	Object.entries(propiedades).forEach(([nombre, valor]) => elemento.style.setProperty(nombre, valor));

export function montarGaleria() {
	observador?.disconnect();
	observador = null;

	const galeria = document.querySelector<HTMLElement>('[data-galeria]');
	if (!galeria) return;
	const caja = galeria.querySelector<HTMLElement>('.galeria-piezas');
	const lista = galeria.querySelector<HTMLElement>('.galeria-lista');
	if (!caja || !lista) return;

	const chips = [...galeria.querySelectorAll<HTMLButtonElement>('.galeria-chip')];
	const piezas = [...galeria.querySelectorAll<HTMLElement>('.pieza')];
	const anuncio = galeria.querySelector<HTMLElement>('[data-anuncio]');
	/* Solo valen las categorías que tienen chip: un ?c= que no existe, o
	   que se quedó sin piezas, es «Todo». */
	const filtros = new Set(chips.map((chip) => chip.dataset.filtro ?? ''));

	let filtro = '';
	let ancho = 0;
	/* Las animaciones en curso, y un turno por clic: una salida que
	   termina cuando ya hay otro clic detrás no reparte nada. */
	let animaciones: Animation[] = [];
	let turno = 0;

	/* Flecha y no `function`: así conserva el estrechamiento de `lista`. */
	const colocar = () => {
		const visibles = piezas.filter((pieza) => !pieza.hidden);
		const { colocaciones, alto } = repartir(
			visibles.map((pieza) => ({
				ancho: Number(pieza.dataset.ancho),
				alto: Number(pieza.dataset.alto),
				doble: pieza.hasAttribute('data-doble'),
			})),
			columnaDe(ancho),
		);
		colocaciones.forEach((colocacion, i) => poner(visibles[i], propiedadesPieza(colocacion)));
		poner(lista, propiedadesLista(alto));
	};

	function marcar(nuevo: string) {
		filtro = nuevo;
		chips.forEach((chip) => chip.setAttribute('aria-pressed', String(chip.dataset.filtro === filtro)));
	}

	function filtrar() {
		piezas.forEach((pieza) => {
			pieza.hidden = !!filtro && pieza.dataset.categoria !== filtro;
		});
		colocar();
	}

	function cancelar() {
		animaciones.forEach((animacion) => animacion.cancel());
		animaciones = [];
	}

	/* Lo que queda a la vista y cerca, de arriba abajo en pantalla (a
	   igual altura, de izquierda a derecha), cada una con su retraso. */
	function entrar() {
		const raiz = getComputedStyle(document.documentElement);
		const duracion = ms(raiz.getPropertyValue('--reveal-duration'), 420);
		const curva = raiz.getPropertyValue('--reveal-easing').trim() || 'ease';
		const limite = window.innerHeight * (1 + MARGEN_ENTRADA);

		animaciones = piezas
			.filter((pieza) => !pieza.hidden)
			.map((pieza) => ({ pieza, caja: pieza.getBoundingClientRect() }))
			.filter(({ caja }) => caja.bottom > 0 && caja.top < limite)
			.sort((a, b) => a.caja.top - b.caja.top || a.caja.left - b.caja.left)
			.map(({ pieza }, i) =>
				pieza.animate(
					[
						{ opacity: 0, transform: `translateY(${DESPLAZAMIENTO}px)` },
						{ opacity: 1, transform: 'none' },
					],
					{ duration: duracion, easing: curva, delay: Math.min(i * PASO, TOPE), fill: 'backwards' },
				),
			);
	}

	function cambiar(nuevo: string) {
		marcar(nuevo);
		const mio = ++turno;

		if (movimientoReducido.matches) {
			cancelar();
			filtrar();
			return;
		}

		/* Cada pieza visible sale desde donde esté ahora, que puede ser a
		   medio entrar o a medio salir de un clic anterior. */
		const salientes = piezas
			.filter((pieza) => !pieza.hidden)
			.map((pieza) => {
				const { opacity, transform } = getComputedStyle(pieza);
				return { pieza, opacidad: Number(opacity), transform };
			});
		cancelar();
		animaciones = salientes
			.filter(({ opacidad }) => opacidad > 0)
			.map(({ pieza, opacidad, transform }) =>
				pieza.animate(
					[
						{ opacity: opacidad, transform },
						{ opacity: 0, transform },
					],
					/* Lo que ya estaba a medio fundir tarda lo que le queda. */
					{ duration: SALIDA * opacidad, easing: 'linear', fill: 'forwards' },
				),
			);
		/* Las que estaban a 0 siguen a 0 hasta el reparto. */
		salientes
			.filter(({ opacidad }) => opacidad <= 0)
			.forEach(({ pieza }) => animaciones.push(pieza.animate({ opacity: [0, 0] }, { fill: 'forwards' })));

		Promise.all(animaciones.map((animacion) => animacion.finished)).then(
			() => {
				if (mio !== turno) return;
				/* En la misma tarea: se quita la salida, se reparte y empieza
				   la entrada, que arranca en 0. Ningún fotograma ve la
				   pieza entera en medio. */
				cancelar();
				filtrar();
				entrar();
			},
			/* Cancelada por otro clic, que ya se encarga. */
			() => {},
		);
	}

	/* Vacía primero y escribe en el siguiente fotograma: si el número es
	   el mismo que el anterior, también se anuncia. */
	function anunciar() {
		if (!anuncio) return;
		const n = piezas.filter((pieza) => !filtro || pieza.dataset.categoria === filtro).length;
		const texto = n === 1 ? anuncio.dataset.una : anuncio.dataset.varias?.replace('{n}', String(n));
		anuncio.textContent = '';
		requestAnimationFrame(() => {
			anuncio.textContent = texto ?? '';
		});
	}

	/* La URL, siempre con el filtro que se ve. Se conserva el estado que
	   guarda el router de Astro en la entrada del historial. */
	function anotar() {
		const url = new URL(window.location.href);
		if (filtro) url.searchParams.set(PARAMETRO, filtro);
		else url.searchParams.delete(PARAMETRO);
		if (url.href !== window.location.href) history.replaceState(history.state, '', url);
	}

	ancho = caja.clientWidth;
	const pedido = new URL(window.location.href).searchParams.get(PARAMETRO) ?? '';
	marcar(filtros.has(pedido) ? pedido : '');
	filtrar();
	anotar();

	galeria.addEventListener('click', (evento) => {
		const chip = (evento.target as Element | null)?.closest<HTMLButtonElement>('.galeria-chip');
		if (!chip || chip.getAttribute('aria-pressed') === 'true') return;
		cambiar(chip.dataset.filtro ?? '');
		anotar();
		anunciar();
	});

	observador = new ResizeObserver(() => {
		if (caja.clientWidth === ancho) return;
		ancho = caja.clientWidth;
		colocar();
	});
	observador.observe(caja);
}

export function desmontarGaleria() {
	observador?.disconnect();
	observador = null;
}
