/*
 * Visor de PDF propio, sobre PDF.js.
 *
 * El visor nativo del navegador no se puede gobernar: su barra, sus
 * miniaturas y su botón de descarga no se ocultan de forma fiable. Aquí
 * renderizamos las páginas a canvas y montamos la interfaz nosotros.
 *
 * Contrato: cualquier elemento con `data-pdf="<url>"` abre el visor con
 * ese documento. La librería se carga solo al abrirlo, así que no pesa
 * nada en la carga inicial de la página.
 */

import { crearAnimacionHederas, DURACION_CICLO } from './hederas';

const CDN = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build';

/* Alto máximo de cada canvas, en px CSS. Este documento es una sola
   página de 2,4 metros: a ancho completo pasaría de los 8.000px y
   rebasaría el límite de área de canvas de Safari. Se parte en franjas. */
const FRANJA = 2000;

/* Más de 2x no aporta nitidez visible y multiplica el área por cuatro. */
const DPR_MAX = 2;

/*
 * Ciclos completos que el indicador permanece como mínimo. En una
 * conexión rápida el PDF llega en menos de un segundo y sin este suelo
 * la palabra asomaría y se iría en un parpadeo. Es un suelo, no un
 * sumando: una carga lenta no espera nada de más.
 *
 * Vive aquí y no en `hederas.ts` a propósito: el mínimo es de este
 * visor, no de la animación, que no sabe qué está cargando.
 */
const MIN_CICLOS = 1;
const MIN_EN_PANTALLA = MIN_CICLOS * DURACION_CICLO;

/* Relevo entre el indicador y el documento. */
const FUNDIDO = 200;

let libreria: Promise<any> | null = null;

function cargarPdfJs() {
	if (libreria) return libreria;
	libreria = import(/* @vite-ignore */ `${CDN}/pdf.min.mjs`).then((mod) => {
		mod.GlobalWorkerOptions.workerSrc = `${CDN}/pdf.worker.min.mjs`;
		return mod;
	});
	return libreria;
}

export function initVisorPdf() {
	const disparadores = document.querySelectorAll<HTMLElement>('[data-pdf]');
	if (disparadores.length === 0) return;

	const dialogo = document.querySelector<HTMLDialogElement>('.pdf');
	const paginas = dialogo?.querySelector<HTMLElement>('.pdf-paginas');
	const cargando = dialogo?.querySelector<HTMLElement>('.pdf-cargando');
	const fallo = dialogo?.querySelector<HTMLElement>('.pdf-error');
	const cerrar = dialogo?.querySelector<HTMLButtonElement>('.pdf-cerrar');
	if (!dialogo || !paginas || !cargando || !fallo || !cerrar) return;

	const hederas = crearAnimacionHederas(cargando);

	function mostrarCargando() {
		cargando!.classList.remove('se-va');
		cargando!.hidden = false;
		/* Tapa el documento mientras dure: las hederas no se pintan nunca
		   sobre las páginas. */
		dialogo!.classList.add('esta-cargando');
		hederas.arrancar();
	}

	/* El relevo: en el mismo instante se destapa el documento y arranca el
	   fundido de las hederas, así que los 200ms son el único momento en
	   que conviven. La animación sigue viva durante el fundido, que si no
	   la palabra se congelaría al irse. */
	async function retirarCargando() {
		if (cargando!.hidden) return;
		dialogo!.classList.remove('esta-cargando');
		cargando!.classList.add('se-va');
		await new Promise((listo) => window.setTimeout(listo, FUNDIDO));
		cargando!.hidden = true;
		cargando!.classList.remove('se-va');
		hederas.parar();
	}

	/* Sin fundido ni esperas: se cierra el visor y no hay relevo que hacer. */
	function cortarCargando() {
		hederas.parar();
		cargando!.hidden = true;
		cargando!.classList.remove('se-va');
		dialogo!.classList.remove('esta-cargando');
	}

	let origen: HTMLElement | null = null;
	let pintado = '';
	let overflowPrevio = '';
	let paddingPrevio = '';

	function bloquearScroll() {
		const hueco = window.innerWidth - document.documentElement.clientWidth;
		overflowPrevio = document.body.style.overflow;
		paddingPrevio = document.body.style.paddingRight;
		document.body.style.overflow = 'hidden';
		if (hueco > 0) document.body.style.paddingRight = `${hueco}px`;
	}

	function liberarScroll() {
		document.body.style.overflow = overflowPrevio;
		document.body.style.paddingRight = paddingPrevio;
	}

	/* Una franja por canvas: se renderiza la misma página desplazando el
	   origen, en vez de pedir un canvas de 8.000px que el navegador
	   rechazaría o serviría recortado. */
	async function pintar(url: string, ancho: number, alPrimerLienzo: () => void | Promise<void>) {
		let primero = true;
		const pdfjs = await cargarPdfJs();
		const doc = await pdfjs.getDocument(url).promise;
		const dpr = Math.min(window.devicePixelRatio || 1, DPR_MAX);

		for (let n = 1; n <= doc.numPages; n += 1) {
			const pagina = await doc.getPage(n);
			const base = pagina.getViewport({ scale: 1 });
			const vista = pagina.getViewport({ scale: ancho / base.width });

			for (let y = 0; y < vista.height; y += FRANJA) {
				const alto = Math.min(FRANJA, vista.height - y);
				const lienzo = document.createElement('canvas');
				lienzo.width = Math.round(ancho * dpr);
				lienzo.height = Math.round(alto * dpr);
				lienzo.style.width = `${ancho}px`;
				lienzo.style.height = `${alto}px`;
				paginas!.appendChild(lienzo);

				await pagina.render({
					canvasContext: lienzo.getContext('2d'),
					viewport: vista,
					transform: [dpr, 0, 0, dpr, 0, -y * dpr],
				}).promise;

				/* El relevo arranca con la primera franja, no al final: las
				   otras cuatro siguen pintándose por debajo. Sin `await`,
				   que si no el suelo del indicador frenaría el pintado. */
				if (primero) {
					primero = false;
					void alPrimerLienzo();
				}
			}
		}

		/* Si pintó algo, el relevo ya está en marcha y es quien retira el
		   indicador cuando toque. */
		return !primero;
	}

	async function abrir(disparador: HTMLElement) {
		const url = disparador.dataset.pdf;
		if (!url) return;

		origen = disparador;
		bloquearScroll();
		dialogo!.showModal();
		cerrar!.focus();

		/* El ancho se mide con el diálogo ya abierto: antes no tiene caja. */
		const ancho = paginas!.clientWidth;
		const clave = `${url}@${ancho}`;
		if (pintado === clave) return;

		paginas!.replaceChildren();
		fallo!.hidden = true;
		mostrarCargando();
		let huboFranja = false;
		try {
			huboFranja = await pintar(url, ancho, async () => {
				await hederas.esperarSuelo(MIN_EN_PANTALLA);
				await retirarCargando();
			});
			pintado = clave;
		} catch (error) {
			/* Tragarse la excepción deja el fallo sin diagnóstico posible:
			   el usuario ve el aviso y en la consola queda la causa. */
			console.error('[visor pdf] no se ha podido pintar el documento:', error);
			await retirarCargando();
			fallo!.hidden = false;
			return;
		}
		/* Sin ninguna franja no hay relevo que espere al suelo, así que el
		   indicador se retira aquí. Si la hubo, NO se toca: el suelo puede
		   seguir corriendo y cortarlo aquí lo dejaría sin efecto. */
		if (!huboFranja) cortarCargando();
	}

	function cerrarVisor() {
		if (!dialogo!.open) return;
		/* Cerrar a media carga no debe dejar el bucle corriendo de fondo ni
		   una espera colgada. El render en vuelo termina solo y repuebla
		   `.pdf-paginas`. */
		cortarCargando();
		dialogo!.close();
		liberarScroll();
		paginas!.scrollTop = 0;
		origen?.focus();
		origen = null;
	}

	disparadores.forEach((d) => d.addEventListener('click', () => abrir(d)));
	cerrar.addEventListener('click', cerrarVisor);
	/* Escape lo cierra por su cuenta; se intercepta para soltar el scroll. */
	dialogo.addEventListener('cancel', (evento) => {
		evento.preventDefault();
		cerrarVisor();
	});
}
