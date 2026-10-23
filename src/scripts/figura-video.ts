/*
 * Los artefactos de vídeo: se reproducen mientras están en pantalla y se
 * pausan al salir, con un botón propio en lugar de los controles nativos.
 *
 * Con el router de Astro el script no se vuelve a ejecutar al navegar,
 * así que el montaje va atado a `astro:page-load`. El observador y los
 * listeners mueren antes de cada swap: si no, quedaría un observador y un
 * vídeo vivo de la página anterior.
 */
let vigente: AbortController | null = null;

export function montarVideos() {
	vigente?.abort();
	vigente = null;

	const figuras = Array.from(document.querySelectorAll<HTMLElement>('[data-figura-video]'));
	if (!figuras.length) return;

	vigente = new AbortController();
	const { signal } = vigente;
	const menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');

	/* Lo que decide quien mira manda sobre la visibilidad: si lo ha
	   pausado, no vuelve a arrancar solo al reaparecer. */
	const pausadoAMano = new WeakSet<HTMLVideoElement>();

	const reproducir = (video: HTMLVideoElement) => {
		/* El navegador puede negarse; entonces se queda en el póster y el
		   botón ofrece reproducir, que es lo honesto. */
		video.play().catch(() => {});
	};

	const observador = new IntersectionObserver(
		(entradas) => {
			for (const entrada of entradas) {
				const video = entrada.target.querySelector('video');
				if (!video) continue;
				if (!entrada.isIntersecting) video.pause();
				else if (!menosMovimiento.matches && !pausadoAMano.has(video)) reproducir(video);
			}
		},
		{ threshold: 0.25 },
	);

	for (const figura of figuras) {
		const video = figura.querySelector('video');
		const boton = figura.querySelector<HTMLButtonElement>('.video-boton');
		if (!video || !boton) continue;

		video.controls = false;
		boton.hidden = false;

		const pintar = () => {
			const enMarcha = !video.paused;
			boton.classList.toggle('is-reproduciendo', enMarcha);
			boton.setAttribute('aria-label', (enMarcha ? boton.dataset.pausar : boton.dataset.reproducir) ?? '');
		};
		video.addEventListener('play', pintar, { signal });
		video.addEventListener('pause', pintar, { signal });
		pintar();

		boton.addEventListener(
			'click',
			() => {
				if (video.paused) {
					pausadoAMano.delete(video);
					reproducir(video);
				} else {
					pausadoAMano.add(video);
					video.pause();
				}
			},
			{ signal },
		);

		observador.observe(figura);
	}

	document.addEventListener(
		'astro:before-swap',
		() => {
			observador.disconnect();
			for (const figura of figuras) figura.querySelector('video')?.pause();
			vigente?.abort();
			vigente = null;
		},
		{ signal },
	);
	signal.addEventListener('abort', () => observador.disconnect());
}
