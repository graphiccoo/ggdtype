import { textosCliente } from './textos-cliente';
/*
 * El configurador dentro de su overlay.
 *
 * Mismo patrón que el visor de PDF del caso del informe: un <dialog>
 * modal —que ya trae atrapado el foco y el cierre con Esc—, el scroll de
 * fondo bloqueado y el foco de vuelta a la puerta al cerrar.
 *
 * El wizard se sirve en línea en la página y aquí se MUEVE dentro del
 * diálogo: así solo existe una copia en el DOM, y sin JS la página se
 * queda con los cuatro pasos apilados en vez de una puerta que no abre
 * nada.
 */
import { createScrollLock } from './scroll-lock';

export function montarVisorWizard() {
	const dialogo = document.querySelector<HTMLDialogElement>('[data-wz-dialogo]');
	const destino = dialogo?.querySelector<HTMLElement>('[data-wz-destino]');
	const puerta = document.querySelector<HTMLElement>('[data-wz-puerta]');
	const enLinea = document.querySelector<HTMLElement>('[data-wz-linea]');
	const wizard = enLinea?.querySelector<HTMLElement>('[data-wz]');
	const cerrar = dialogo?.querySelector<HTMLButtonElement>('[data-wz-cerrar]');
	if (!dialogo || !destino || !puerta || !enLinea || !wizard || !cerrar) return;

	/* El relevo: el artefacto pasa al diálogo y la puerta ocupa su sitio
	   en la columna. Los listeners del wizard viven en sus nodos, así que
	   moverlo no rompe nada. */
	destino.append(wizard);
	enLinea.remove();
	puerta.hidden = false;

	/* La X del propio wizard es la afordancia natural para cerrar, así
	   que aquí pasa a ser un botón de verdad. */
	const aspa = wizard.querySelector<HTMLElement>('.wz-cerrar');
	if (aspa && aspa.tagName !== 'BUTTON') {
		const boton = document.createElement('button');
		boton.type = 'button';
		boton.className = aspa.className;
		boton.innerHTML = aspa.innerHTML;
		boton.setAttribute('aria-label', textosCliente().cerrarConfigurador);
		aspa.replaceWith(boton);
		boton.addEventListener('click', () => cerrarVisor());
	}

	const scroll = createScrollLock();
	let origen: HTMLElement | null = null;

	const abrir = (disparador: HTMLElement) => {
		origen = disparador;
		scroll.lock();
		dialogo.showModal();
		cerrar.focus();
	};

	function cerrarVisor() {
		if (!dialogo!.open) return;
		dialogo!.close();
		scroll.unlock();
		destino!.scrollTop = 0;
		origen?.focus();
		origen = null;
	}

	document
		.querySelectorAll<HTMLElement>('[data-wz-abrir]')
		.forEach((boton) => boton.addEventListener('click', () => abrir(boton)));

	cerrar.addEventListener('click', () => cerrarVisor());

	/* Escape lo cierra por su cuenta; se intercepta para soltar el
	   scroll, igual que en el visor de PDF. */
	dialogo.addEventListener('cancel', (evento) => {
		evento.preventDefault();
		cerrarVisor();
	});
}
