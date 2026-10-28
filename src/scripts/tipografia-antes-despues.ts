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
 */

type Estado = 'antes' | 'despues';

const reducido = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* La altura natural del bloque en un estado, sin pintar el cambio. */
function alturaEn(bloque: HTMLElement, estado: Estado): number {
	const previo = bloque.dataset.estado;
	const altura = bloque.style.height;
	bloque.classList.add('bt-quieto');
	bloque.style.height = '';
	bloque.dataset.estado = estado;
	const medida = bloque.getBoundingClientRect().height;
	bloque.dataset.estado = previo;
	bloque.style.height = altura;
	void bloque.offsetHeight;
	bloque.classList.remove('bt-quieto');
	return medida;
}

function montar(figura: HTMLElement) {
	if (figura.dataset.tipoListo) return;
	figura.dataset.tipoListo = '';

	const bloque = figura.querySelector<HTMLElement>('[data-tipo-estado="antes"] [data-bt]');
	const linea = figura.querySelector<HTMLElement>('[data-tipo-linea]');
	const selector = figura.querySelector<HTMLElement>('[data-tipo-selector]');
	const marca = figura.querySelector<HTMLElement>('[data-tipo-marca]');
	if (!bloque || !linea || !selector || !marca) return;

	/* Un solo bloque: el segundo estado y los rótulos sobran. */
	figura.querySelector('[data-tipo-estado="despues"]')?.remove();
	figura.querySelectorAll('[data-tipo-rotulo]').forEach((rotulo) => rotulo.remove());
	linea.hidden = false;
	selector.hidden = false;
	marca.hidden = false;
	figura.dataset.estado = 'antes';

	/* La marca va donde acaba el bloque antes. Se mide cuando la fuente
	   ya ha llegado, porque con la del sistema la altura es otra. */
	const medirMarca = () =>
		figura.style.setProperty('--tipo-altura-antes', `${alturaEn(bloque, 'antes')}px`);
	medirMarca();
	document.fonts.ready.then(medirMarca);

	const botones = [...selector.querySelectorAll<HTMLButtonElement>('button[data-valor]')];

	/* Al acabar, la altura vuelve a ser la del contenido. Si un segundo
	   cambio corta al primero, solo termina el último, que es el bueno. */
	bloque.addEventListener('transitionend', (evento) => {
		if (evento.target === bloque && evento.propertyName === 'height') bloque.style.height = '';
	});

	const cambiar = (estado: Estado) => {
		if (bloque.dataset.estado === estado) return;

		botones.forEach((boton) => {
			const activo = boton.dataset.valor === estado;
			boton.classList.toggle('is-activo', activo);
			boton.setAttribute('aria-pressed', String(activo));
		});
		selector.dataset.activo = estado;
		figura.dataset.estado = estado;
		linea.textContent = (estado === 'antes' ? linea.dataset.antes : linea.dataset.despues) ?? '';

		const desde = bloque.getBoundingClientRect().height;
		const hasta = alturaEn(bloque, estado);
		if (reducido() || Math.abs(desde - hasta) < 0.5) {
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
		boton.addEventListener('click', () => cambiar(boton.dataset.valor as Estado)),
	);
}

export function montarTipografia() {
	document.querySelectorAll<HTMLElement>('[data-tipo]').forEach(montar);
}
