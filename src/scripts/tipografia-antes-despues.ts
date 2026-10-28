/*
 * El selector Antes | Después del artefacto 02 de Pronto.
 *
 * Sin JavaScript la figura trae los dos estados, uno debajo del otro.
 * Aquí se deja solo el primero, se destapa el selector y la línea de
 * datos pasa a la cabecera. El cambio de estado es un atributo,
 * `data-estado`, y los estilos de cada uno los pone el CSS.
 *
 * La altura no puede transicionar sola de `auto` a `auto`, así que se
 * mide el estado de destino sin que se vea (se cambia, se mide y se
 * vuelve, todo sin transiciones) y se anima entre las dos cifras.
 *
 * El bloque va reducido con `zoom`, y lo que se escribe en `style` dentro
 * de la zona escalada se escala también. Por eso todas las alturas se
 * guardan sin escalar: lo medido entre el factor, que es el ancho pintado
 * del bloque entre su ancho real.
 *
 * El mismo control sirve para la figura de la página y para su copia en
 * el diálogo de ampliar: lo que se cambia en la copia pasa a la página,
 * así que al cerrar se queda.
 */

type Estado = 'antes' | 'despues';

const reducido = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function controlar(lienzo: HTMLElement, anchoReal: number, alCambiar?: (estado: Estado) => void) {
	const bloque = lienzo.querySelector<HTMLElement>('[data-bt]');
	const linea = lienzo.querySelector<HTMLElement>('[data-tipo-linea]');
	const selector = lienzo.querySelector<HTMLElement>('[data-tipo-selector]');
	if (!bloque || !linea || !selector) return null;
	const botones = [...selector.querySelectorAll<HTMLButtonElement>('button[data-valor]')];

	const escala = () => bloque.getBoundingClientRect().width / anchoReal || 1;

	/* La altura natural del bloque en un estado, sin escalar y sin pintar
	   el cambio. */
	const alturaEn = (estado: Estado) => {
		const previo = bloque.dataset.estado;
		const altura = bloque.style.height;
		bloque.classList.add('bt-quieto');
		bloque.style.height = '';
		bloque.dataset.estado = estado;
		const medida = bloque.getBoundingClientRect().height / escala();
		bloque.dataset.estado = previo;
		bloque.style.height = altura;
		void bloque.offsetHeight;
		bloque.classList.remove('bt-quieto');
		return medida;
	};

	/* Al acabar, la altura vuelve a ser la del contenido. Si un segundo
	   cambio corta al primero, solo termina el último, que es el bueno. */
	bloque.addEventListener('transitionend', (evento) => {
		if (evento.target === bloque && evento.propertyName === 'height') bloque.style.height = '';
	});

	const poner = (estado: Estado, animar = true) => {
		botones.forEach((boton) => {
			const activo = boton.dataset.valor === estado;
			boton.classList.toggle('is-activo', activo);
			boton.setAttribute('aria-pressed', String(activo));
		});
		selector.dataset.activo = estado;
		lienzo.dataset.estado = estado;
		linea.textContent = (estado === 'antes' ? linea.dataset.antes : linea.dataset.despues) ?? '';
		if (bloque.dataset.estado === estado) return;

		const desde = bloque.getBoundingClientRect().height / escala();
		const hasta = alturaEn(estado);
		if (!animar || reducido() || Math.abs(desde - hasta) < 0.5) {
			bloque.style.height = '';
			bloque.dataset.estado = estado;
			return;
		}

		bloque.style.height = `${desde}px`;
		void bloque.offsetHeight;
		bloque.dataset.estado = estado;
		bloque.style.height = `${hasta}px`;
	};

	botones.forEach((boton) =>
		boton.addEventListener('click', () => {
			const estado = boton.dataset.valor as Estado;
			poner(estado);
			alCambiar?.(estado);
		}),
	);

	return {
		poner,
		estado: () => bloque.dataset.estado as Estado,
		/* La marca va donde acaba el bloque antes. Se guarda en el lienzo
		   para que la copia del diálogo la herede al clonarse. */
		medirMarca: () => lienzo.style.setProperty('--tipo-altura-antes', `${alturaEn('antes')}px`),
	};
}

function montar(figura: HTMLElement) {
	if (figura.dataset.tipoListo) return;
	figura.dataset.tipoListo = '';

	const lienzo = figura.querySelector<HTMLElement>('.tipo-lienzo');
	const anchoReal = Number(figura.dataset.tipoAncho);
	if (!lienzo || !anchoReal) return;

	/* Un solo bloque: el segundo estado y los rótulos sobran. */
	figura.querySelector('[data-tipo-estado="despues"]')?.remove();
	figura.querySelectorAll('[data-tipo-rotulo]').forEach((rotulo) => rotulo.remove());
	figura
		.querySelectorAll<HTMLElement>('[data-tipo-linea], [data-tipo-selector], [data-tipo-marca]')
		.forEach((nodo) => (nodo.hidden = false));

	const pagina = controlar(lienzo, anchoReal);
	if (!pagina) return;

	/* Con la del sistema la altura es otra: se vuelve a medir cuando la
	   fuente ha llegado. */
	pagina.medirMarca();
	document.fonts.ready.then(pagina.medirMarca);

	/* La copia del diálogo llega con el estado de la página, pero sin
	   manejadores y quizá con una altura a medio animar. */
	figura.addEventListener('artefacto:ampliado', (evento) => {
		const copia = (evento as CustomEvent<{ copia: HTMLElement }>).detail.copia;
		copia.querySelector<HTMLElement>('[data-bt]')?.style.removeProperty('height');
		const ampliada = controlar(copia, anchoReal, (estado) => pagina.poner(estado, false));
		ampliada?.poner(pagina.estado(), false);
		/* La marca heredada se midió reducida, y a tamaño real Chrome
		   redondea las líneas de otra manera: se mide otra vez aquí. */
		ampliada?.medirMarca();
		/* El foco está en cerrar, que va al final: el diálogo se abre por
		   arriba, con el botón fijo al pie a la vista. */
		const dialogo = copia.closest('dialog');
		if (dialogo) dialogo.scrollTop = 0;
	});
}

export function montarTipografia() {
	document.querySelectorAll<HTMLElement>('[data-tipo]').forEach(montar);
}
