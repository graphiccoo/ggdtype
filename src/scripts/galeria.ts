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
 * Montaje en cada `astro:page-load`: la galería es un nodo nuevo en cada
 * visita, así que sus listeners se van con ella y no se acumulan. El
 * observador de tamaño se desconecta antes del intercambio.
 */
const PARAMETRO = 'c';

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
	/* Solo valen las categorías que tienen chip: un ?c= que no existe, o
	   que se quedó sin piezas, es «Todo». */
	const filtros = new Set(chips.map((chip) => chip.dataset.filtro ?? ''));

	let filtro = '';
	let ancho = 0;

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

	function aplicar(nuevo: string) {
		filtro = nuevo;
		chips.forEach((chip) => chip.setAttribute('aria-pressed', String(chip.dataset.filtro === filtro)));
		piezas.forEach((pieza) => {
			pieza.hidden = !!filtro && pieza.dataset.categoria !== filtro;
		});
		colocar();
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
	aplicar(filtros.has(pedido) ? pedido : '');
	anotar();

	galeria.addEventListener('click', (evento) => {
		const chip = (evento.target as Element | null)?.closest<HTMLButtonElement>('.galeria-chip');
		if (!chip || chip.getAttribute('aria-pressed') === 'true') return;
		aplicar(chip.dataset.filtro ?? '');
		anotar();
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
