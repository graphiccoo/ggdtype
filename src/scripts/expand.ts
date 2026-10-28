import { createGracePeriod } from './hover';
import { textosCliente } from './textos-cliente';
import { createScrollLock } from './scroll-lock';
import { prefersReducedMotion } from './scroll';

/*
 * Comportamiento compartido de "expandir artefacto".
 *
 * Contrato: cualquier <figure data-expandable> que contenga un <img> recibe
 * un botón Expand y abre el único overlay de la página. El overlay lee la
 * imagen y el alt del artefacto que lo invoca, así que dar de alta un
 * artefacto nuevo no obliga a tocar este archivo.
 *
 * La copia del overlay es un clon, sin los manejadores del original. Un
 * artefacto interactivo que necesite los suyos escucha en su <figure>:
 * `artefacto:ampliado` llega con la copia en `detail.copia` cuando ya está
 * en el overlay, y `artefacto:cerrado`, justo antes de retirarla.
 */

const FADE = 200; /* apertura y cierre del overlay */
const HOVER_GRACE = 180; /* margen para cruzar el hueco hasta el botón */
/* Aumento por defecto de la lupa. Un artefacto puede pedir otro con
   `data-zoom` en su <figure>; ver `zoomDe`. El informe impreso es el
   único que lo sube, porque su dibujo va a una escala mucho menor. */
const LENS_ZOOM = 1.25;
/*
 * Acotar el encuadre evita que asome fondo vacío junto a los bordes, pero a
 * cambio deja una franja —la mitad de la ventana— donde el contenido deja de
 * seguir al cursor. Con `false` el seguimiento es exacto en toda la imagen y
 * el hueco se rellena con el color del lienzo.
 */
const LENS_CLAMP = false;

/* Cuatro esquinas. Hereda el color del botón vía currentColor. */
const EXPAND_ICON = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 1H1v5M10 1h5v5M15 10v5h-5M1 10v5h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export function initExpandableArtefactos() {
	const textos = textosCliente();
	const figures = document.querySelectorAll<HTMLElement>('figure[data-expandable]');
	if (figures.length === 0) return;

	const posible = document.querySelector<HTMLDialogElement>('.expand');
	const posibleCierre = posible?.querySelector<HTMLButtonElement>('.expand-close');
	if (!posible || !posibleCierre) return;

	/* Copiadas a constantes ya comprobadas: las funciones de abajo se
	   declaran con `function` y se izan, así que dentro de ellas el
	   compilador no puede dar por buena la comprobación de arriba. Con
	   esto desaparecen los `!` que había repartidos por el archivo. */
	const dialog: HTMLDialogElement = posible;
	const closeButton: HTMLButtonElement = posibleCierre;

	let trigger: HTMLButtonElement | null = null;
	let figura: HTMLElement | null = null;
	let closingTimer = 0;
	let isClosing = false;

	const scroll = createScrollLock();

	/* Copia de la composición para el overlay: se le quitan el degradado y
	   el botón, que son del estado hover y no de la imagen. Clonar el
	   lienzo entero es lo que hace que dé igual una imagen que dos. */
	function compose(frame: HTMLElement) {
		const clone = frame.cloneNode(true) as HTMLElement;
		clone.classList.remove('expand-frame', 'is-visible');
		clone.classList.add('expand-content');
		clone.querySelectorAll('.expand-scrim, .expand-trigger').forEach((node) => node.remove());
		/* En el overlay se ven sí o sí: no tiene sentido diferirlas. */
		clone.querySelectorAll('img').forEach((img) => img.removeAttribute('loading'));

		const box = frame.getBoundingClientRect();
		if (box.height > 0) {
			clone.style.setProperty('--expand-aspect', String(box.width / box.height));
		}
		return clone;
	}

	function open(source: HTMLButtonElement, frame: HTMLElement) {
		/* Reabrir durante el fade de salida: se aborta el cierre pendiente y
		   se reutiliza el diálogo, porque showModal() sobre uno ya abierto
		   lanza InvalidStateError. */
		window.clearTimeout(closingTimer);
		const wasOpen = dialog.open;
		isClosing = false;

		dialog.querySelector('.expand-content')?.remove();
		const copia = compose(frame);
		dialog.insertBefore(copia, closeButton);
		trigger = source;
		figura = frame.closest('figure');

		if (!wasOpen) {
			scroll.lock();
			/* showModal() da capa superior, Escape y trampa de foco nativas. */
			dialog.showModal();
		}
		closeButton.focus();
		figura?.dispatchEvent(new CustomEvent('artefacto:ampliado', { detail: { copia } }));

		if (prefersReducedMotion()) {
			dialog.classList.add('is-open');
			return;
		}
		requestAnimationFrame(() => dialog.classList.add('is-open'));
	}

	function close() {
		if (!dialog.open || isClosing) return;
		isClosing = true;

		const finish = () => {
			isClosing = false;
			dialog.close();
			scroll.unlock();
			figura?.dispatchEvent(new CustomEvent('artefacto:cerrado'));
			figura = null;
			dialog.querySelector('.expand-content')?.remove();
			hideLens();
			trigger?.focus();
			trigger = null;
		};

		dialog.classList.remove('is-open');
		if (prefersReducedMotion()) {
			finish();
			return;
		}
		closingTimer = window.setTimeout(finish, FADE);
	}

	/*
	 * Lupa. Un único círculo reutilizado, con la imagen de debajo como
	 * `background-image`. El `background-size` en píxeles obliga al
	 * navegador a rasterizar el SVG a ese tamaño, así que el aumento sale
	 * nítido; un `transform: scale` reescalaría el bitmap ya pintado.
	 *
	 * Sale de clonar la imagen que hay bajo el cursor, así que vale para
	 * cualquier artefacto del overlay, lleve una imagen o varias.
	 */
	const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
	let lens: HTMLElement | null = null;
	/* `source` es lo que pide el puntero; `painted`, lo que ya está
	   pintado. Separarlos permite cambiar imagen y encuadre en el mismo
	   fotograma. */
	let lensSource: HTMLImageElement | null = null;
	let lensPainted: HTMLImageElement | null = null;
	let lensFrame = 0;
	let pointerX = 0;
	let pointerY = 0;

	function lensNode() {
		if (lens) return lens;
		lens = document.createElement('div');
		lens.className = 'expand-lens';
		lens.setAttribute('aria-hidden', 'true');
		dialog.appendChild(lens);
		return lens;
	}

	/* Aumento de este artefacto: el que declare, o el del sistema. */
	function zoomDe(imagen: HTMLImageElement) {
		const declarado = Number(imagen.closest<HTMLElement>('.expand-content')?.dataset.zoom);
		return Number.isFinite(declarado) && declarado > 1 ? declarado : LENS_ZOOM;
	}

	function drawLens() {
		lensFrame = 0;
		const node = lens;
		if (!node || !lensSource) return;

		const rect = lensSource.getBoundingClientRect();
		if (rect.width === 0 || rect.height === 0) return;

		/* Todas las lecturas antes de las escrituras, para no forzar dos
		   cálculos de estilo en el mismo fotograma. offsetWidth incluye el
		   borde y sirve para centrar; clientWidth es la caja del fondo. */
		const half = node.offsetWidth / 2;
		const size = node.clientWidth;
		const radius = size / 2;
		const zoom = zoomDe(lensSource);
		const width = rect.width * zoom;
		const height = rect.height * zoom;

		/* El punto bajo el cursor tiene que caer en el centro del círculo. */
		const x = (pointerX - rect.left) * zoom;
		const y = (pointerY - rect.top) * zoom;

		/* Sin acotar, el punto bajo el cursor cae en el centro siempre. */
		const left = LENS_CLAMP ? Math.min(0, Math.max(size - width, radius - x)) : radius - x;
		const top = LENS_CLAMP ? Math.min(0, Math.max(size - height, radius - y)) : radius - y;

		/* La imagen se cambia aquí y no al recibir el evento: si no, al
		   pasar de una página a otra se pinta un fotograma con la imagen
		   nueva y el encuadre de la anterior. */
		if (lensSource !== lensPainted) {
			lensPainted = lensSource;
			node.style.backgroundImage = `url("${lensSource.currentSrc || lensSource.src}")`;
			/* Lo que se ve donde no llega la imagen: se toma del lienzo del
			   propio artefacto, así no hay que repetir aquí su color. */
			const canvas = lensSource.closest('.expand-content');
			node.style.backgroundColor = canvas ? getComputedStyle(canvas).backgroundColor : '';
		}

		node.style.left = `${pointerX - half}px`;
		node.style.top = `${pointerY - half}px`;
		node.style.backgroundSize = `${width}px ${height}px`;
		node.style.backgroundPosition = `${left}px ${top}px`;

		/* Se enciende sólo después de colocarla. Encenderla antes deja un
		   fotograma con la lupa en la esquina, sin left ni top. */
		node.classList.add('is-visible');
	}

	function hideLens() {
		if (lensFrame) {
			cancelAnimationFrame(lensFrame);
			lensFrame = 0;
		}
		lensSource = null;
		lensPainted = null;
		lens?.classList.remove('is-visible');
	}

	/* Se escucha en el diálogo, no en cada imagen: así el paso de una
	   página a otra y la salida al fondo se resuelven en un sitio. */
	dialog.addEventListener('pointermove', (event) => {
		if (!finePointer.matches) return;

		const target = event.target instanceof Element ? event.target : null;
		const content = target?.closest('.expand-content');
		/* Sin composición debajo, o con la lupa desactivada en este
		   artefacto, no hay nada que ampliar. */
		if (!content || content.hasAttribute('data-no-zoom')) {
			hideLens();
			return;
		}

		/* Dentro de la composición pero sobre el margen gris o el hueco
		   entre páginas: se mantiene la última imagen en lugar de apagar la
		   lupa, que si no parpadea cada vez que el cursor cruza esos pocos
		   píxeles. `contains` descarta una imagen de una apertura anterior. */
		const image = target instanceof HTMLImageElement ? target : lensSource;
		if (!image || !content.contains(image)) {
			hideLens();
			return;
		}

		lensSource = image;
		pointerX = event.clientX;
		pointerY = event.clientY;
		lensNode();
		/* Un solo repintado por fotograma, por muchos eventos que lleguen. */
		if (!lensFrame) lensFrame = requestAnimationFrame(drawLens);
	});

	dialog.addEventListener('pointerleave', hideLens);

	/* Un clic en el propio dialog es un clic en el fondo: la imagen y el
	   botón de cierre son sus hijos y capturan los suyos. */
	dialog.addEventListener('click', (event) => {
		if (event.target === dialog) close();
	});

	/* Escape cierra, pero pasando por la transición en vez de golpe. */
	dialog.addEventListener('cancel', (event) => {
		event.preventDefault();
		close();
	});

	closeButton.addEventListener('click', close);

	figures.forEach((figure) => {
		/* El marco se ancla a la imagen, no al figure entero, para que el
		   botón quede centrado sobre ella y no sobre el conjunto con el
		   figcaption. Si el artefacto trae lienzo se usa ese —lleve una
		   página o dos—; si no, se envuelve la imagen suelta. */
		let frame = figure.querySelector<HTMLElement>('.artefacto-lienzo');
		if (!frame) {
			const image = figure.querySelector('img');
			if (!image) return;
			const wrapper = document.createElement('div');
			image.replaceWith(wrapper);
			wrapper.appendChild(image);
			frame = wrapper;
		}
		frame.classList.add('expand-frame');
		/* La lupa se puede desactivar por artefacto. El atributo se copia al
		   lienzo para que el clon del overlay lo herede al clonarse, sin
		   necesidad de llevar estado aparte. */
		if (figure.hasAttribute('data-no-zoom')) frame.setAttribute('data-no-zoom', '');
		const zoom = figure.getAttribute('data-zoom');
		if (zoom) frame.setAttribute('data-zoom', zoom);

		/* Degradado de pie. Va antes del botón en el DOM para quedar
		   debajo de él sin necesidad de z-index. */
		const scrim = document.createElement('span');
		scrim.className = 'expand-scrim';
		frame.appendChild(scrim);

		const button = document.createElement('button');
		button.type = 'button';
		button.className = 'expand-trigger';
		button.setAttribute('aria-label', textos.ampliar);
		button.innerHTML = `<span class="body-ui">${textos.expandir}</span>${EXPAND_ICON}`;
		button.addEventListener('click', () => open(button, frame));

		frame.appendChild(button);

		/* El botón vive dentro de la imagen, así que el :hover del frame lo
		   cubre entero; el retardo perdona que el cursor se salga un
		   instante por el borde. */
		const grace = createGracePeriod(HOVER_GRACE, () => frame.classList.remove('is-visible'));

		frame.addEventListener('mouseenter', () => {
			grace.hold();
			frame.classList.add('is-visible');
		});
		frame.addEventListener('mouseleave', () => grace.release());
	});
}
