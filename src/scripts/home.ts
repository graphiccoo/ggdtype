import { createGracePeriod } from './hover';

/*
 * Lista de proyectos de la home: resaltado que sigue a la fila y panel de
 * vista previa. Vive en un módulo y no en un <script> inline porque el
 * router de Astro re-ejecuta los inline en cada navegación y no los
 * módulos: así el montaje ocurre una sola vez y lo gobierna
 * `astro:page-load`.
 */

const GRACE = 250; /* margen para cruzar los 48px hasta el panel */
const FADE = 280; /* salida del panel: mismo valor que en el CSS */
const RELEVO = 140; /* salida de la portada al cambiar de fila: ídem */
const PANEL_HEIGHT = 489; /* mismo valor que en el CSS */
const FICHA_SEPARACION = 32; /* de la ilustración a la ficha de debajo: ídem */
const EDGE = 24; /* aire mínimo hasta el borde inferior del viewport */

/*
 * Con el router de Astro el script no se vuelve a ejecutar al navegar,
 * así que el montaje va en una función atada a `astro:page-load`. Los
 * listeners de `window` no mueren con el DOM: se cuelgan de un
 * AbortController que se corta antes de cada swap, para que volver a
 * la home no los vaya acumulando.
 */
let vigente: AbortController | null = null;

export function montarHome() {
	vigente?.abort();
	vigente = null;

	const work = document.querySelector<HTMLElement>('.home-work');
	const highlight = document.querySelector<HTMLElement>('.home-highlight');
	const list = document.querySelector<HTMLElement>('.home-list');
	const panel = document.querySelector<HTMLElement>('.home-preview');
	const name = document.querySelector<HTMLElement>('.home-preview-name');
	const card = document.querySelector<HTMLAnchorElement>('.home-preview-portada');
	const mobile = window.matchMedia('(max-width: 760px)');

	/* Fuera de la home no hay nada que montar. */
	if (!work || !list || !highlight || !panel || !card) return;

	vigente = new AbortController();
	const { signal } = vigente;

	const rows = Array.from(document.querySelectorAll<HTMLElement>('.home-row'));

	let activeIndex = -1;
	let visible = false;
	let panelOpen = false;
	let hideTimer = 0;
	let relevoTimer = 0;

	/* Geometría real de la fila, medida en el momento. Sigue a la
	   tipografía —incluido el cambio de métricas al cargar la fuente— y
	   admite filas de altos distintos, cosa que un paso fijo no hacía. */
	const rowBox = (index: number) => {
		const box = rows[index].getBoundingClientRect();
		return { y: box.top - list.getBoundingClientRect().top, height: box.height };
	};

	/* Aparece con fade en su sitio; una vez visible, se desliza. */
	const moveHighlight = (index: number) => {
		const box = rowBox(index);
		/* El alto no está en la transición, así que no anima: cambia en seco. */
		highlight.style.height = `${box.height}px`;
		const y = `translateY(${box.y}px)`;
		if (visible) {
			highlight.style.transform = y;
			return;
		}
		highlight.style.transition = 'none';
		highlight.style.transform = y;
		void highlight.offsetHeight; /* fuerza reflow antes de reactivar */
		highlight.style.transition = '';
		highlight.classList.add('is-visible');
		visible = true;
	};

	/* Se desvanece donde esté: no vuelve deslizando a ninguna parte. */
	const hideHighlight = () => {
		highlight.classList.remove('is-visible');
		visible = false;
	};

	/* Una portada por caso, todas en el DOM; aquí se elige cuál se ve. */
	const portadas = Array.from(panel.querySelectorAll<HTMLElement>('.home-preview-caso'));

	const fill = (row: HTMLElement) => {
		if (name) name.textContent = row.dataset.title ?? '';
		const href = row.getAttribute('href') ?? '#';
		card.href = href;
		portadas.forEach((caso) => {
			caso.hidden = caso.dataset.para !== href;
		});
	};

	/* Alinea con la fila, salvo que eso saque el panel por debajo del
	   viewport: entonces sube solo lo justo. Nunca por encima del borde
	   superior, así que si la ventana es más baja que el panel se
	   prioriza que se vea la cabecera. */
	const clampY = (desired: number) => {
		const top = work.getBoundingClientRect().top;
		const height = altoConFicha();
		const lowest = window.innerHeight - EDGE - height - top;
		return Math.min(desired, Math.max(lowest, EDGE - top));
	};

	/* Cuando la ficha va debajo de la ilustración (sin sitio a su
	   derecha, mismo corte que en el CSS), cuenta para centrar: si no, se
	   saldría por abajo. Se mide la del caso visible. */
	const fichaAbajo = window.matchMedia('(max-width: 1423px)');
	const altoConFicha = () => {
		const alto = panel.offsetHeight || PANEL_HEIGHT;
		if (!fichaAbajo.matches) return alto;
		const ficha = panel.querySelector<HTMLElement>('.home-preview-caso:not([hidden]) .home-ficha');
		return alto + (ficha ? FICHA_SEPARACION + ficha.offsetHeight : 0);
	};

	/* Siempre en el mismo sitio, centrado en la ventana: el panel no
	   sigue a la fila. Pero nunca más arriba que el saludo de la
	   cabecera: con ventanas bajas o con la ficha debajo, el centrado lo
	   subiría por encima de todo lo demás. */
	const saludo = document.querySelector<HTMLElement>('.home-saludo');
	const setPanelY = (animate: boolean) => {
		const workTop = work.getBoundingClientRect().top;
		const centrado = (window.innerHeight - altoConFicha()) / 2 - workTop;
		const tope = saludo ? saludo.getBoundingClientRect().top - workTop : -Infinity;
		const y = `${Math.round(clampY(Math.max(centrado, tope)))}px`;
		if (animate) {
			panel.style.setProperty('--preview-y', y);
			return;
		}
		/* Al redimensionar se recoloca en seco: una transición de 180ms
		   persiguiendo cada evento de resize se vería como un retardo. */
		panel.style.transition = 'none';
		panel.style.setProperty('--preview-y', y);
		void panel.offsetHeight;
		panel.style.transition = '';
	};

	/* La entrada se dispara al mostrarse el panel, no al cargar. Quitar
	   y poner la clase reinicia la animación, así que puede repetirse
	   tantas veces como se abra. */
	/* La que esté visible en ese momento: el panel tiene una por caso. */
	const portadaActiva = () =>
		portadas.find((caso) => !caso.hidden)?.querySelector<HTMLElement>('.portada') ?? null;

	/* `filter` obliga al navegador a mantener una capa de composición: se
	   suelta en cuanto termina la animación. Delegado en el panel, que no
	   cambia, en vez de en una portada concreta, que sí. */
	panel.addEventListener(
		'animationend',
		(evento) => {
			(evento.target as HTMLElement).style.willChange = 'auto';
		},
		{ signal },
	);

	/* Muestra la portada de la fila y arranca su entrada. Quitar y poner
	   la clase reinicia la animación, así que se repite en cada apertura y
	   en cada cambio de fila. */
	const mostrarPortada = (index: number) => {
		portadaActiva()?.classList.remove('is-visible');
		fill(rows[index]);
		const portada = portadaActiva();
		portada
			?.querySelectorAll<HTMLElement>('.portada-abstraccion, .portada-titulo')
			.forEach((capa) => (capa.style.willChange = ''));
		void portada?.offsetHeight;
		portada?.classList.add('is-visible');
	};

	/*
	 * De una fila a otra con el panel abierto. El papel ya está limpio y
	 * el panel no se mueve: la portada de antes se funde (`saliendo`) y la
	 * nueva entra con su color y su dibujo, como en la primera apertura
	 * pero sin la espera del borrado (`relevo`). Si se cruzan varias filas
	 * seguidas, solo entra la última.
	 */
	const relevar = (index: number) => {
		window.clearTimeout(relevoTimer);
		panel.classList.add('saliendo');
		relevoTimer = window.setTimeout(() => {
			mostrarPortada(index);
			panel.classList.add('relevo');
			panel.classList.remove('saliendo');
		}, RELEVO);
	};

	const openPanel = (index: number) => {
		window.clearTimeout(hideTimer);

		if (panelOpen) {
			relevar(index);
			return;
		}

		/* Primera apertura: se coloca antes de mostrarse, así que aparece
		   ya en su sitio. */
		window.clearTimeout(relevoTimer);
		panel.classList.remove('saliendo', 'relevo');
		panel.hidden = false;
		panelOpen = true;
		mostrarPortada(index);
		/* Ya visible para poder medir la ficha, y aún sin `is-open`, así
		   que no se ve el salto. */
		setPanelY(false);
		void panel.offsetHeight; /* fija el estado inicial antes de animar */
		panel.classList.add('is-open');
	};

	const closePanel = () => {
		if (!panelOpen) return;
		panelOpen = false;
		window.clearTimeout(relevoTimer);
		panel.classList.remove('is-open', 'saliendo');
		portadaActiva()?.classList.remove('is-visible');
		hideTimer = window.setTimeout(() => {
			panel.hidden = true;
		}, FADE);
	};

	/* Cruzar los 11px entre la fila y el panel no debe cerrar la zona: la
	   misma gracia que usa el botón Expand de los artefactos. */
	const gracia = createGracePeriod(GRACE, () => {
		activeIndex = -1;
		hideHighlight();
		closePanel();
	});

	const activate = (index: number) => {
		if (mobile.matches) return;
		gracia.hold();
		if (index === activeIndex && panelOpen) return;
		if (index !== activeIndex) {
			activeIndex = index;
			moveHighlight(index);
		}
		openPanel(index);
	};

	const scheduleClose = () => {
		if (mobile.matches) return;
		gracia.release();
	};

	/* Al devolver el foco a la fila, su `focus` no debe volver a abrir el
	   panel que se está cerrando. */
	let returningFocus = false;

	rows.forEach((row, index) => {
		row.addEventListener('mouseenter', () => activate(index), { signal });
		row.addEventListener('mouseleave', scheduleClose, { signal });
		row.addEventListener(
			'focus',
			() => {
				if (!returningFocus) activate(index);
			},
			{ signal },
		);
		row.addEventListener('blur', scheduleClose, { signal });
	});

	/* El panel forma parte de la zona viva: entrar en él cancela la gracia. */
	panel.addEventListener('mouseenter', () => gracia.hold(), { signal });
	panel.addEventListener('mouseleave', scheduleClose, { signal });
	panel.addEventListener('focusin', () => gracia.hold(), { signal });
	panel.addEventListener('focusout', scheduleClose, { signal });

	/* Cierre pedido por el usuario, con Escape: sin gracia,
	   y el resaltado se va con el panel. Si el foco va a quedarse dentro
	   de un panel oculto, vuelve antes a la fila que lo abrió: si no,
	   caería al body y el siguiente Tab empezaría desde arriba. */
	const dismiss = (returnFocus: boolean) => {
		const row = rows[activeIndex];
		if (row && returnFocus) {
			returningFocus = true;
			row.focus({ preventScroll: true });
			returningFocus = false;
		}
		gracia.hold();
		activeIndex = -1;
		hideHighlight();
		closePanel();
	};

	/* El panel sale al señalar o enfocar una fila, así que tiene que poder
	   descartarse sin mover ni el puntero ni el foco (WCAG 1.4.13). Con el
	   panel cerrado, Escape queda libre para lo que sea. */
	document.addEventListener(
		'keydown',
		(evento) => {
			if (evento.key !== 'Escape' || !panelOpen) return;
			dismiss(panel.contains(document.activeElement));
		},
		{ signal },
	);

	window.addEventListener(
		'resize',
		() => {
			if (panelOpen && activeIndex >= 0) setPanelY(false);
		},
		{ signal },
	);

	/* Los temporizadores en vuelo tocarían nodos ya desechados. */
	signal.addEventListener('abort', () => {
		gracia.hold();
		window.clearTimeout(hideTimer);
		window.clearTimeout(relevoTimer);
	});
}

/* Antes de cada swap: los listeners de `window` y los temporizadores no
   se van con el DOM, así que hay que soltarlos a mano. */
export function desmontarHome() {
	vigente?.abort();
	vigente = null;
}
