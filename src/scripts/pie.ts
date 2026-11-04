import { animateScrollToTop, prefersReducedMotion } from './scroll';

/*
 * «Volver arriba» del pie del sitio.
 *
 * Solo se muestra si la página mide más de dos ventanas: se mide al
 * cargar y otra vez cuando cambia el alto del body (un filtro de la
 * galería, una imagen que llega) o el de la ventana.
 *
 * Al pulsarlo, el foco va al principio de la página —lo marcado con
 * `data-principio`: el título del caso, o el <main> en el resto— y el
 * scroll sube con recorrido, o de golpe con movimiento reducido.
 *
 * Montaje en cada `astro:page-load`: el body es nuevo en cada visita, así
 * que el enlace y su listener se van con él. El observador y el de la
 * ventana se quitan antes del intercambio.
 */
let observador: ResizeObserver | null = null;
let medir: (() => void) | null = null;

export function montarPie() {
	desmontarPie();

	const enlace = document.querySelector<HTMLAnchorElement>('[data-volver-arriba]');
	if (!enlace) return;

	medir = () => {
		enlace.toggleAttribute('data-largo', document.documentElement.scrollHeight > 2 * window.innerHeight);
	};
	medir();
	observador = new ResizeObserver(medir);
	observador.observe(document.body);
	window.addEventListener('resize', medir);

	enlace.addEventListener('click', (evento) => {
		/* El router respeta `defaultPrevented`: el ancla ya no salta. */
		evento.preventDefault();
		enfocarPrincipio();
		if (prefersReducedMotion()) window.scrollTo(0, 0);
		else animateScrollToTop();
	});
}

/*
 * El <main> no es enfocable de por sí, y no debe serlo siempre: un clic
 * en cualquier parte de la página se lo quedaría. Lo es mientras tiene
 * el foco. El título del caso ya lo es.
 */
function enfocarPrincipio() {
	const principio = document.querySelector<HTMLElement>('[data-principio]');
	if (!principio) return;
	if (!principio.hasAttribute('tabindex')) {
		principio.setAttribute('tabindex', '-1');
		principio.addEventListener('blur', () => principio.removeAttribute('tabindex'), { once: true });
	}
	/* Sin `preventScroll` el navegador saltaría arriba antes de animar. */
	principio.focus({ preventScroll: true });
}

export function desmontarPie() {
	observador?.disconnect();
	observador = null;
	if (medir) window.removeEventListener('resize', medir);
	medir = null;
}
