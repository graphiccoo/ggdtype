/*
 * Marca las navegaciones que cambian de tema de página.
 *
 * El fundido de claro a oscuro, y vuelta, lo hacen los tokens de color
 * con una transición CSS en el <html> (styles/tokens.css). Pero el
 * router de Astro, además, hace el fundido cruzado de la view transition
 * entre la foto de la página vieja y la nueva: juntos serían un doble
 * fundido. En esas navegaciones, y solo en esas, el <html> lleva
 * `data-cambio-tema` y el CSS quita el cruzado.
 *
 * El atributo se pone en el documento nuevo y no en el actual: el
 * intercambio copia los atributos del <html> entrante y borra los que
 * no trae. Se quita al acabar la view transition.
 */
export function vigilarCambioDeTema() {
	if (Reflect.get(window, '__ggdTema')) return;
	Reflect.set(window, '__ggdTema', true);

	document.addEventListener('astro:before-swap', (evento) => {
		const antes = document.documentElement.dataset.tema ?? '';
		const despues = evento.newDocument.documentElement.dataset.tema ?? '';
		if (antes === despues) return;

		evento.newDocument.documentElement.setAttribute('data-cambio-tema', '');
		evento.viewTransition.finished.finally(() => {
			document.documentElement.removeAttribute('data-cambio-tema');
		});
	});
}
