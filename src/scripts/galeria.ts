import { repartir, type Colocacion } from '../lib/galeria';

/*
 * Filtro de la galería de otros trabajos.
 *
 * Un chip deja a la vista solo las piezas de su categoría y vuelve a
 * repartir las que quedan con las mismas reglas que el servidor
 * (lib/galeria.ts). El filtro va en la URL como ?c=categoria, con
 * replaceState: se puede compartir y recargar, pero no llena el
 * historial. «Todo» es la URL sin parámetro.
 *
 * Montaje en cada `astro:page-load`: la galería es un nodo nuevo en cada
 * visita, así que su listener se va con ella y no se acumulan.
 */
const PARAMETRO = 'c';

function colocar(pieza: HTMLElement, { columna, fila, alto }: Colocacion) {
	pieza.style.setProperty('--columna', columna === 'ambas' ? '1 / -1' : String(columna));
	pieza.style.setProperty('--fila', String(fila));
	pieza.style.setProperty('--filas', String(alto));
}

export function montarGaleria() {
	const galeria = document.querySelector<HTMLElement>('[data-galeria]');
	if (!galeria) return;

	const chips = [...galeria.querySelectorAll<HTMLButtonElement>('.galeria-chip')];
	const piezas = [...galeria.querySelectorAll<HTMLElement>('.pieza')];
	/* Solo valen las categorías que tienen chip: un ?c= que no existe, o
	   que se quedó sin piezas, es «Todo». */
	const filtros = new Set(chips.map((chip) => chip.dataset.filtro ?? ''));

	function aplicar(filtro: string) {
		chips.forEach((chip) => chip.setAttribute('aria-pressed', String(chip.dataset.filtro === filtro)));

		const visibles = piezas.filter((pieza) => {
			const visible = !filtro || pieza.dataset.categoria === filtro;
			pieza.hidden = !visible;
			return visible;
		});

		repartir(
			visibles.map((pieza) => ({
				ancho: Number(pieza.dataset.ancho),
				alto: Number(pieza.dataset.alto),
				doble: pieza.hasAttribute('data-doble'),
			})),
		).forEach((colocacion, i) => colocar(visibles[i], colocacion));
	}

	/* La URL, siempre con el filtro que se ve. Se conserva el estado que
	   guarda el router de Astro en la entrada del historial. */
	function anotar(filtro: string) {
		const url = new URL(window.location.href);
		if (filtro) url.searchParams.set(PARAMETRO, filtro);
		else url.searchParams.delete(PARAMETRO);
		if (url.href !== window.location.href) history.replaceState(history.state, '', url);
	}

	const pedido = new URL(window.location.href).searchParams.get(PARAMETRO) ?? '';
	const inicial = filtros.has(pedido) ? pedido : '';
	if (inicial) aplicar(inicial);
	anotar(inicial);

	galeria.addEventListener('click', (evento) => {
		const chip = (evento.target as Element | null)?.closest<HTMLButtonElement>('.galeria-chip');
		if (!chip || chip.getAttribute('aria-pressed') === 'true') return;
		const filtro = chip.dataset.filtro ?? '';
		aplicar(filtro);
		anotar(filtro);
	});
}
