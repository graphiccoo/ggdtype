import { IDIOMAS, idiomaDe, type Idioma } from '../i18n/idiomas';
import { equivalente } from '../i18n/rutas';
import { textos } from '../i18n/t';

/*
 * El selector de idioma, ya en pantalla.
 *
 * Vive dentro del nodo que sobrevive a la navegación, así que no se
 * vuelve a renderizar: sus enlaces y su estado se reescriben aquí, sin
 * tocar el nodo, que es lo que evitaría el parpadeo.
 *
 * Dos momentos:
 *  - al hacer clic, se marca el idioma pedido en el acto, para que la
 *    pieza blanca arranque sin esperar a que llegue la página;
 *  - al llegar la página, manda la URL: si no coincidieran, gana ella.
 *
 * Y un tercero: al intercambiar la página, el nodo persistido cambia de
 * sitio en el árbol, y mover un nodo cancela la transición que tuviera en
 * curso —la pieza llegaba de golpe a los 90ms en vez de recorrer sus
 * 220—. Se guarda dónde estaba y se retoma el viaje desde ahí.
 *
 * Sin JavaScript nada de esto ocurre y tampoco hace falta: cada carga
 * completa llega del servidor con el estado ya pintado.
 */

const fondoDe = () => document.querySelector<HTMLElement>('.idioma-fondo');

/* Dónde está la pieza ahora mismo, en píxeles. */
const posicion = (fondo: HTMLElement) =>
	new DOMMatrix(getComputedStyle(fondo).transform).m41;

const marcar = (nav: HTMLElement, idioma: Idioma) => {
	nav.dataset.activo = idioma;
	IDIOMAS.forEach((otro) => {
		const enlace = nav.querySelector<HTMLAnchorElement>(`a[hreflang="${otro}"]`);
		if (!enlace) return;
		const activo = otro === idioma;
		enlace.classList.toggle('is-activo', activo);
		if (activo) enlace.setAttribute('aria-current', 'true');
		else enlace.removeAttribute('aria-current');
	});
};

/* El estado que dice la URL: el bueno. */
export function sincronizarSelector(ruta: string = window.location.pathname) {
	const nav = document.querySelector<HTMLElement>('.idiomas');
	if (!nav) return;

	const actual = idiomaDe(ruta);
	const t = textos(actual);
	marcar(nav, actual);

	IDIOMAS.forEach((idioma) => {
		const enlace = nav.querySelector<HTMLAnchorElement>(`a[hreflang="${idioma}"]`);
		if (!enlace) return;

		const { href, traducida } = equivalente(ruta, idioma);
		enlace.href = href;

		/* Esa página no existe en el otro idioma: el enlace lleva a su
		   portada y el title lo explica, en lugar de fingir que sí. */
		const aviso = actual === 'es' ? t.idioma.soloEnEspanol : t.idioma.soloEnIngles;
		if (traducida) enlace.removeAttribute('title');
		else enlace.setAttribute('title', aviso);
	});
}

export function montarSelectorIdioma() {
	/* El viaje interrumpido por el swap: se anota dónde iba… */
	let interrumpido: number | null = null;

	document.addEventListener('astro:before-swap', () => {
		const fondo = fondoDe();
		interrumpido = fondo ? posicion(fondo) : null;
	});

	/* …y se retoma desde ahí. Colocarla sin transición, forzar el cálculo
	   de estilo y devolverla al valor del CSS hace que la transición
	   arranque de nuevo desde el punto exacto en el que se quedó, en vez
	   de aparecer ya colocada. */
	document.addEventListener('astro:after-swap', () => {
		const fondo = fondoDe();
		if (!fondo || interrumpido === null) return;

		const destino = posicion(fondo);
		if (Math.round(destino) === Math.round(interrumpido)) {
			interrumpido = null;
			return;
		}

		fondo.style.transition = 'none';
		fondo.style.transform = `translateX(${interrumpido}px)`;
		void fondo.offsetWidth; /* fuerza el cálculo antes de soltar */
		fondo.style.transition = '';
		fondo.style.transform = '';
		interrumpido = null;
	});

	/*
	 * Delegado en `document`, que nunca se sustituye: el propio selector
	 * sí puede irse en un cambio de idioma, y un listener suyo se habría
	 * ido con él. En captura, para adelantarse al router de Astro.
	 */
	document.addEventListener(
		'click',
		(evento) => {
			const destino = evento.target as Element | null;
			const enlace = destino?.closest?.('.idioma');
			if (!(enlace instanceof HTMLAnchorElement)) return;

			const nav = enlace.closest<HTMLElement>('.idiomas');
			const idioma = enlace.getAttribute('hreflang') as Idioma | null;
			if (!nav || !idioma || nav.dataset.activo === idioma) return;

			/* Optimista: la página tardará lo que tarde, pero el selector
			   responde ya. Si la navegación no llegara a ocurrir, el
			   siguiente `astro:page-load` lo devuelve a su sitio. */
			marcar(nav, idioma);
		},
		{ capture: true },
	);

	sincronizarSelector();
}
