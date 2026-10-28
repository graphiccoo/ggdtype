/*
 * El visor del sistema de Pronto: interruptor de tema e índice.
 *
 * Sin JavaScript la guía se lee entera en tema claro, con el índice como
 * enlaces de ancla. Aquí se añade:
 *  - el interruptor Claro | Oscuro, que pone `data-tema` en la guía y con
 *    él cambian a la vez todos los roles de color (pronto-tokens.css);
 *  - aria-current en el enlace de la sección que se está leyendo;
 *  - en móvil, el índice plegado al entrar y que se pliega al elegir;
 *  - el modal de verdad, en un <dialog>: Escape lo cierra (es nativo) y
 *    el foco vuelve al botón que lo abrió;
 *  - la casilla indeterminada, que solo existe desde JavaScript.
 */

type Tema = 'claro' | 'oscuro';

const movil = () => window.matchMedia('(max-width: 760px)').matches;

function montarTema(guia: HTMLElement) {
	const selector = document.querySelector<HTMLElement>('[data-vs-tema]');
	if (!selector) return;
	const botones = [...selector.querySelectorAll<HTMLButtonElement>('button[data-valor]')];

	const poner = (tema: Tema) => {
		botones.forEach((boton) => {
			const activo = boton.dataset.valor === tema;
			boton.classList.toggle('is-activo', activo);
			boton.setAttribute('aria-pressed', String(activo));
		});
		selector.dataset.activo = tema;
		if (tema === 'oscuro') guia.dataset.tema = 'oscuro';
		else delete guia.dataset.tema;
	};

	botones.forEach((boton) => boton.addEventListener('click', () => poner(boton.dataset.valor as Tema)));
	selector.hidden = false;
}

function montarIndice() {
	const indice = document.querySelector<HTMLDetailsElement>('[data-vs-indice]');
	const enlaces = new Map(
		[...document.querySelectorAll<HTMLAnchorElement>('[data-vs-enlace]')].map((a) => [a.dataset.vsEnlace!, a]),
	);
	const secciones = [...document.querySelectorAll<HTMLElement>('[data-vs-seccion]')];
	if (!indice || secciones.length === 0) return;

	if (movil()) indice.open = false;
	indice.addEventListener('click', (evento) => {
		if (movil() && (evento.target as Element).closest('[data-vs-enlace]')) indice.open = false;
	});

	/* La sección actual es la última cuyo comienzo ya ha pasado bajo la
	   barra. Se recalcula al desplazarse, en el siguiente fotograma. */
	let marcada: string | null = null;
	const marcar = () => {
		const tope = (document.querySelector<HTMLElement>('.vs-barra')?.offsetHeight ?? 0) + 24;
		let actual = secciones[0];
		for (const s of secciones) if (s.getBoundingClientRect().top <= tope) actual = s;
		if (actual.id === marcada) return;
		marcada = actual.id;
		enlaces.forEach((a, id) => {
			if (id === actual.id) a.setAttribute('aria-current', 'true');
			else a.removeAttribute('aria-current');
		});
	};

	let pendiente = 0;
	const alDesplazar = () => {
		if (pendiente) return;
		pendiente = requestAnimationFrame(() => {
			pendiente = 0;
			marcar();
		});
	};
	window.addEventListener('scroll', alDesplazar, { passive: true });
	window.addEventListener('resize', alDesplazar);
	marcar();

	/* Con el router, al salir del visor la ventana sigue: se sueltan. */
	document.addEventListener(
		'astro:before-swap',
		() => {
			window.removeEventListener('scroll', alDesplazar);
			window.removeEventListener('resize', alDesplazar);
		},
		{ once: true },
	);
}

function montarModal() {
	const abrir = document.querySelector<HTMLElement>('[data-pt-modal-abrir]');
	const dialogo = document.querySelector<HTMLDialogElement>('[data-pt-modal]');
	const boton = abrir?.querySelector('button');
	if (!abrir || !dialogo || !boton) return;

	abrir.hidden = false;
	/* El modal hereda el tema de la guía al abrirse: vive dentro de ella. */
	boton.addEventListener('click', () => dialogo.showModal());
	dialogo
		.querySelectorAll('[data-pt-modal-cerrar]')
		.forEach((cerrar) => cerrar.addEventListener('click', () => dialogo.close()));
	/* Clic en el fondo: el propio <dialog> es el fondo. */
	dialogo.addEventListener('click', (evento) => {
		if (evento.target === dialogo) dialogo.close();
	});
	dialogo.addEventListener('close', () => boton.focus());
}

export function montarVisorSistema() {
	const guia = document.querySelector<HTMLElement>('[data-vs-guia]');
	if (!guia || guia.dataset.vsListo) return;
	guia.dataset.vsListo = '';
	montarTema(guia);
	montarIndice();
	montarModal();
	guia.querySelectorAll<HTMLInputElement>('[data-pt-mixta]').forEach((casilla) => {
		casilla.indeterminate = true;
	});
}
