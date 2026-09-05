const DURATION = 700;

/* Ease-in-out cúbico: arranca lento, acelera y frena al llegar. */
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export const prefersReducedMotion = () =>
	window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Sube al principio de la página con recorrido visible. Si el usuario
   interactúa durante el trayecto, se cancela y recupera el control. */
export function animateScrollToTop() {
	const from = window.scrollY;
	if (from === 0) return;

	const startTime = performance.now();
	let frame = 0;

	const cancel = () => {
		cancelAnimationFrame(frame);
		stopListening();
	};

	/* Se ignoran las repeticiones de una tecla ya pulsada: si el enlace se
	   activó con Enter, su propio autorepeat cancelaría la animación. */
	const onKeydown = (keyEvent: KeyboardEvent) => {
		if (!keyEvent.repeat) cancel();
	};

	const startListening = () => {
		window.addEventListener('wheel', cancel, { passive: true });
		window.addEventListener('touchstart', cancel, { passive: true });
		window.addEventListener('pointerdown', cancel, { passive: true });
		window.addEventListener('keydown', onKeydown);
	};

	const stopListening = () => {
		window.removeEventListener('wheel', cancel);
		window.removeEventListener('touchstart', cancel);
		window.removeEventListener('pointerdown', cancel);
		window.removeEventListener('keydown', onKeydown);
	};

	const step = (now: number) => {
		const t = Math.min((now - startTime) / DURATION, 1);
		window.scrollTo(0, from * (1 - ease(t)));
		if (t < 1) {
			frame = requestAnimationFrame(step);
		} else {
			stopListening();
		}
	};

	startListening();
	frame = requestAnimationFrame(step);
}

const normalize = (path: string) => path.replace(/\/+$/, '') || '/';

/*
 * Los enlaces que apuntan a la página actual no navegan ni recargan.
 * Se marcan con aria-current y, como único efecto, suben arriba.
 * Genérico: compara rutas, no textos ni clases.
 */
export function disableCurrentPageLinks(selector: string) {
	const here = normalize(window.location.pathname);

	document.querySelectorAll<HTMLAnchorElement>(selector).forEach((link) => {
		const href = link.getAttribute('href');
		/* Los placeholders (#) y las anclas internas no son "la página actual". */
		if (!href || href.startsWith('#')) return;

		const target = new URL(href, window.location.href);
		const isHere =
			target.origin === window.location.origin && normalize(target.pathname) === here;

		if (!isHere) {
			link.removeAttribute('aria-current');
			return;
		}

		link.setAttribute('aria-current', 'page');
		link.addEventListener('click', (event) => {
			event.preventDefault();
			if (prefersReducedMotion()) {
				window.scrollTo(0, 0);
				return;
			}
			animateScrollToTop();
		});
	});
}
