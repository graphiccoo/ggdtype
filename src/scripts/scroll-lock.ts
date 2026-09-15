/*
 * Bloqueo del scroll de fondo mientras hay un diálogo abierto.
 *
 * Es una fábrica, igual que `createGracePeriod`, y no un par de funciones
 * sueltas: cada overlay guarda su propio estado previo. Con estado
 * compartido, abrir uno sobre otro restauraría el valor equivocado al
 * cerrar el segundo.
 */
export function createScrollLock() {
	let previousOverflow = '';
	let previousPadding = '';

	return {
		/* Se compensa el ancho de la barra de scroll para que bloquearla no
		   desplace la página por debajo del overlay. */
		lock() {
			const gutter = window.innerWidth - document.documentElement.clientWidth;
			previousOverflow = document.body.style.overflow;
			previousPadding = document.body.style.paddingRight;
			document.body.style.overflow = 'hidden';
			if (gutter > 0) document.body.style.paddingRight = `${gutter}px`;
		},
		unlock() {
			document.body.style.overflow = previousOverflow;
			document.body.style.paddingRight = previousPadding;
		},
	};
}
