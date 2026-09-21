import { crearAnimacionHederas } from './hederas';
import { createScrollLock } from './scroll-lock';

/*
 * Overlay UNDER CONSTRUCTION de la home. Devuelve la función que lo abre
 * desde un disparador, o null si la página no lo trae.
 *
 * showModal() da la trampa de foco y Esc; el cierre, venga de donde
 * venga, pasa por el evento `close`, y ahí se para la animación, se
 * suelta el scroll y el foco vuelve a quien abrió.
 */
export function montarObras(signal: AbortSignal) {
	const dialogo = document.querySelector<HTMLDialogElement>('dialog.obras');
	const cerrar = dialogo?.querySelector<HTMLButtonElement>('.obras-cerrar');
	if (!dialogo || !cerrar) return null;

	const hederas = crearAnimacionHederas(dialogo);
	const scroll = createScrollLock();
	let disparador: HTMLElement | null = null;

	dialogo.addEventListener(
		'close',
		() => {
			hederas.parar();
			scroll.unlock();
			disparador?.focus();
			disparador = null;
		},
		{ signal },
	);

	cerrar.addEventListener('click', () => dialogo.close(), { signal });

	/* Es de pantalla completa: un clic que cae en el propio diálogo es un
	   clic en el fondo, fuera de las hederas y del botón. */
	dialogo.addEventListener(
		'click',
		(evento) => {
			if (evento.target === dialogo) dialogo.close();
		},
		{ signal },
	);

	/* Salir de la home con el overlay abierto no debe dejar el bucle vivo.
	   El `close` llega tarde, con su listener ya retirado por el mismo
	   abort, así que la limpieza se hace aquí. */
	signal.addEventListener('abort', () => {
		if (!dialogo.open) return;
		dialogo.close();
		hederas.parar();
		scroll.unlock();
	});

	return (origen: HTMLElement) => {
		if (dialogo.open) return;
		disparador = origen;
		scroll.lock();
		dialogo.showModal();
		/* Con reduced-motion no arranca: el CSS ya lo muestra entero. */
		hederas.arrancar();
	};
}
