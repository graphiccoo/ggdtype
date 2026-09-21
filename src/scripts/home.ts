import { createGracePeriod } from './hover';
import { montarObras } from './obras';

/*
 * Lista de proyectos de la home: resaltado que sigue a la fila y panel de
 * vista previa. Vive en un módulo y no en un <script> inline porque el
 * router de Astro re-ejecuta los inline en cada navegación y no los
 * módulos: así el montaje ocurre una sola vez y lo gobierna
 * `astro:page-load`.
 */

const GRACE = 200; /* margen para cruzar el hueco de 11px hasta el panel */
const FADE = 180; /* entrada/salida del panel */
const PANEL_HEIGHT = 489; /* mismo valor que en el CSS */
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
	const open = document.querySelector<HTMLAnchorElement>('.home-preview-open');
	const close = document.querySelector<HTMLButtonElement>('.home-preview-close');
	const mobile = window.matchMedia('(max-width: 760px)');

	/* Fuera de la home no hay nada que montar. */
	if (!work || !list || !highlight || !panel || !name || !open) return;

	vigente = new AbortController();
	const { signal } = vigente;

	/* El caso sin página llega como texto; con JS pasa a ser un <button>
	   que abre el overlay. Va antes de recoger las filas para que el
	   resaltado y el panel lo traten como a las demás. */
	const abrirObras = montarObras(signal);
	if (abrirObras) {
		document.querySelectorAll<HTMLElement>('span.home-row[data-obras]').forEach((texto) => {
			const boton = document.createElement('button');
			/* Todos los atributos, no solo la clase: los estilos con scope
			   de Astro piden también su `data-astro-cid-*`. */
			for (const { name: nombre, value: valor } of texto.attributes) {
				boton.setAttribute(nombre, valor);
			}
			boton.type = 'button';
			boton.setAttribute('aria-haspopup', 'dialog');
			boton.append(...texto.childNodes);
			boton.addEventListener('click', () => abrirObras(boton), { signal });
			texto.replaceWith(boton);
		});
	}

	const rows = Array.from(document.querySelectorAll<HTMLElement>('.home-row'));

	let activeIndex = -1;
	let visible = false;
	let panelOpen = false;
	let hideTimer = 0;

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
		name.textContent = row.dataset.title ?? '';
		/* El caso en obras no tiene ruta: su portada se empareja por la
		   clave `obras`, y "Abrir" lo intercepta más abajo. */
		const href = row.getAttribute('href') ?? '#';
		const clave = row.hasAttribute('data-obras') ? 'obras' : href;
		open.href = href;
		portadas.forEach((caso) => {
			caso.hidden = caso.dataset.para !== clave;
		});
	};

	/* Alinea con la fila, salvo que eso saque el panel por debajo del
	   viewport: entonces sube solo lo justo. Nunca por encima del borde
	   superior, así que si la ventana es más baja que el panel se
	   prioriza que se vea la cabecera. */
	const clampY = (desired: number) => {
		const top = work.getBoundingClientRect().top;
		const height = panel.offsetHeight || PANEL_HEIGHT;
		const lowest = window.innerHeight - EDGE - height - top;
		return Math.min(desired, Math.max(lowest, EDGE - top));
	};

	const setPanelY = (index: number, animate: boolean) => {
		const y = `${clampY(rowBox(index).y)}px`;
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

	const openPanel = (index: number) => {
		window.clearTimeout(hideTimer);
		fill(rows[index]);

		/* Ya abierto: solo se traslada a la fila nueva, con la misma
		   transición que el resaltado. La opacidad no se toca. */
		setPanelY(index, true);
		if (panelOpen) return;

		/* Primera apertura: se coloca antes de mostrarse, así que
		   aparece ya alineado en vez de viajar desde otra fila. */
		panel.hidden = false;
		panelOpen = true;
		const portada = portadaActiva();
		portada
			?.querySelectorAll<HTMLElement>('.portada-abstraccion, .portada-titulo')
			.forEach((capa) => (capa.style.willChange = ''));
		portada?.classList.add('is-visible');
		void panel.offsetHeight; /* fija el estado inicial antes de animar */
		panel.classList.add('is-open');
	};

	const closePanel = () => {
		if (!panelOpen) return;
		panelOpen = false;
		panel.classList.remove('is-open');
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

	rows.forEach((row, index) => {
		row.addEventListener('mouseenter', () => activate(index), { signal });
		row.addEventListener('mouseleave', scheduleClose, { signal });
		row.addEventListener('focus', () => activate(index), { signal });
		row.addEventListener('blur', scheduleClose, { signal });
	});

	/* El panel forma parte de la zona viva: entrar en él cancela la gracia. */
	panel.addEventListener('mouseenter', () => gracia.hold(), { signal });
	panel.addEventListener('mouseleave', scheduleClose, { signal });
	panel.addEventListener('focusin', () => gracia.hold(), { signal });
	panel.addEventListener('focusout', scheduleClose, { signal });

	/* "Abrir" sobre el caso en obras abre su overlay, no navega a "#". */
	open.addEventListener(
		'click',
		(evento) => {
			const fila = rows[activeIndex];
			if (!abrirObras || !fila?.hasAttribute('data-obras')) return;
			evento.preventDefault();
			abrirObras(fila);
		},
		{ signal },
	);

	close?.addEventListener(
		'click',
		() => {
			gracia.hold();
			activeIndex = -1;
			hideHighlight();
			closePanel();
		},
		{ signal },
	);

	window.addEventListener(
		'resize',
		() => {
			if (panelOpen && activeIndex >= 0) setPanelY(activeIndex, false);
		},
		{ signal },
	);

	/* Los temporizadores en vuelo tocarían nodos ya desechados. */
	signal.addEventListener('abort', () => {
		gracia.hold();
		window.clearTimeout(hideTimer);
	});
}

/* Antes de cada swap: los listeners de `window` y los temporizadores no
   se van con el DOM, así que hay que soltarlos a mano. */
export function desmontarHome() {
	vigente?.abort();
	vigente = null;
}
