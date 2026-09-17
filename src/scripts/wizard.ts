/*
 * Comportamiento del wizard reconstruido del caso de Perfiles.
 *
 * Tres piezas sobre el mismo artefacto: la navegación (stepper + Back /
 * Next), la tabla de rangos con su araña y el reparto de pesos. Si una
 * falta en el DOM, las otras siguen funcionando.
 *
 * La araña se dibuja con la misma función que usa el servidor en el paso
 * 4: aquí solo se le pasan los valores del momento.
 */
import { arana, type EjeArana } from '../lib/arana';

/* Dos enteros y dos decimales con punto, como en el diseño: 02.30. */
const dos = (valor: number) => `${valor < 10 ? '0' : ''}${valor.toFixed(2)}`;

/* El usuario puede escribir con coma; dentro siempre se trabaja con
   punto, que es lo que entiende parseFloat. */
const aNumero = (texto: string) => Number.parseFloat(texto.replace(',', '.'));

/* ------------------------------------------------------------------ */
/* Navegación: el stepper del wizard es el tablist                     */
/* ------------------------------------------------------------------ */

function montarNavegacion(raiz: HTMLElement) {
	const lista = raiz.querySelector<HTMLElement>('[data-wz-pasos]');
	const paneles = Array.from(raiz.querySelectorAll<HTMLElement>('[data-wz-panel]'));
	const items = Array.from(raiz.querySelectorAll<HTMLElement>('[data-wz-paso]'));
	const atras = raiz.querySelector<HTMLButtonElement>('[data-wz-back]');
	const siguiente = raiz.querySelector<HTMLButtonElement>('[data-wz-next]');
	const etiquetaSiguiente = raiz.querySelector<HTMLElement>('[data-wz-next-label]');
	const pie = raiz.querySelector<HTMLElement>('[data-wz-pie]');
	if (!lista || paneles.length === 0 || paneles.length !== items.length) return;

	/*
	 * Las paradas se sirven como <span>: sin JS no navegan y un <button>
	 * inerte prometería algo que no pasa. Aquí se convierten en botones
	 * de verdad, que es cuando el patrón de pestañas es cierto.
	 */
	const tabs = items.map((item, indice) => {
		const parada = item.querySelector<HTMLElement>('[data-wz-parada]');
		if (!parada) throw new Error('parada sin marcar');
		const boton = document.createElement('button');
		boton.type = 'button';
		boton.className = parada.className;
		boton.id = parada.id;
		boton.innerHTML = parada.innerHTML;
		boton.setAttribute('role', 'tab');
		boton.setAttribute('aria-controls', paneles[indice].id);
		parada.replaceWith(boton);
		return boton;
	});

	lista.setAttribute('role', 'tablist');
	lista.setAttribute('aria-label', 'Wizard steps');
	raiz.classList.add('is-interactivo');

	paneles.forEach((panel, indice) => {
		panel.setAttribute('role', 'tabpanel');
		panel.setAttribute('aria-labelledby', tabs[indice].id);
		panel.tabIndex = 0;
	});

	/* Los pies de cada paso, para el de fuera del marco. */
	const pies = paneles.map(
		(panel) => panel.querySelector<HTMLElement>('.wz-pie-panel')?.textContent ?? '',
	);

	let actual = 0;
	/* La regla del paso 3 la escribe el módulo de pesos; la navegación
	   solo pregunta si puede seguir. */
	let pesosCorrectos = () => true;

	const pintar = (mover: boolean) => {
		tabs.forEach((tab, indice) => {
			const esActual = indice === actual;
			tab.setAttribute('aria-selected', esActual ? 'true' : 'false');
			tab.tabIndex = esActual ? 0 : -1;
			paneles[indice].hidden = !esActual;
			items[indice].classList.toggle('is-actual', esActual);
			items[indice].classList.toggle('is-hecho', indice < actual);
		});

		if (pie) {
			pie.textContent = pies[actual];
			pie.hidden = false;
		}

		if (atras) atras.disabled = actual === 0;
		if (siguiente && etiquetaSiguiente) {
			const ultimo = actual === paneles.length - 1;
			etiquetaSiguiente.textContent = ultimo ? 'Finish' : 'Next';
			siguiente.classList.toggle('is-finish', ultimo);
			/* En Review el botón cierra el wizard en el producto: aquí se
			   queda inerte, pero habilitado, como en el frame. */
			siguiente.disabled = actual === 2 && !pesosCorrectos();
		}

		if (mover) tabs[actual].focus();
	};

	const ir = (indice: number, mover = false) => {
		actual = Math.min(Math.max(indice, 0), paneles.length - 1);
		pintar(mover);
	};

	tabs.forEach((tab, indice) => {
		tab.addEventListener('click', () => ir(indice));
		tab.addEventListener('keydown', (evento) => {
			const salto: Record<string, number> = {
				ArrowLeft: indice - 1,
				ArrowRight: indice + 1,
				Home: 0,
				End: tabs.length - 1,
			};
			const destino = salto[evento.key];
			if (destino === undefined) return;
			evento.preventDefault();
			ir((destino + tabs.length) % tabs.length, true);
		});
	});

	atras?.addEventListener('click', () => ir(actual - 1));
	siguiente?.addEventListener('click', () => {
		if (actual === paneles.length - 1) return;
		ir(actual + 1);
	});

	pintar(false);

	/* Lo que necesita el módulo de pesos para volver a preguntar. */
	return {
		registrarRegla(regla: () => boolean) {
			pesosCorrectos = regla;
			pintar(false);
		},
		revisar: () => pintar(false),
	};
}

/* ------------------------------------------------------------------ */
/* Paso 2: pestañas de tipo, rangos y araña                            */
/* ------------------------------------------------------------------ */

/*
 * Las pestañas de tipo. Mismo criterio que el stepper: se sirven como
 * <span> y aquí se convierten en botones, que es cuando navegar es
 * cierto. Skills no tiene módulos: se queda como está, sin panel que
 * abrir, y las flechas pasan por encima sin activarla.
 */
function montarTiposVariables(raiz: HTMLElement) {
	const lista = raiz.querySelector<HTMLElement>('[data-wz-tipos]');
	const paneles = Array.from(raiz.querySelectorAll<HTMLElement>('[data-wz-tipo-panel]'));
	const paradas = Array.from(raiz.querySelectorAll<HTMLElement>('[data-wz-tipo-parada]'));
	if (!lista || paradas.length === 0 || paneles.length === 0) return;

	const panelDe = (tipo: string) => paneles.find((panel) => panel.dataset.tipo === tipo) ?? null;

	const tabs = paradas.map((parada) => {
		const boton = document.createElement('button');
		boton.type = 'button';
		boton.className = parada.className;
		boton.id = parada.id;
		boton.innerHTML = parada.innerHTML;
		boton.dataset.tipo = parada.dataset.tipo;
		boton.setAttribute('role', 'tab');
		const panel = panelDe(parada.dataset.tipo ?? '');
		if (panel) {
			boton.setAttribute('aria-controls', panel.id);
		} else {
			/* Sin módulos no hay nada que enseñar: la pestaña se anuncia
			   deshabilitada en vez de abrir un panel vacío. */
			boton.setAttribute('aria-disabled', 'true');
		}
		parada.replaceWith(boton);
		return boton;
	});

	const items = tabs.map((tab) => tab.closest<HTMLElement>('[data-wz-tipo-item]'));
	lista.setAttribute('role', 'tablist');
	lista.setAttribute('aria-label', 'Variable types');
	lista.removeAttribute('role-list');

	paneles.forEach((panel) => {
		const tab = tabs.find((candidato) => candidato.dataset.tipo === panel.dataset.tipo);
		panel.setAttribute('role', 'tabpanel');
		if (tab) panel.setAttribute('aria-labelledby', tab.id);
		panel.tabIndex = 0;
	});

	let actual = tabs.findIndex((tab) => panelDe(tab.dataset.tipo ?? ''));
	if (actual < 0) return;

	const pintar = (mover: boolean) => {
		tabs.forEach((tab, indice) => {
			const esActual = indice === actual;
			tab.setAttribute('aria-selected', esActual ? 'true' : 'false');
			tab.tabIndex = esActual ? 0 : -1;
			items[indice]?.classList.toggle('is-actual', esActual);
		});
		paneles.forEach((panel) => {
			panel.hidden = panel.dataset.tipo !== tabs[actual].dataset.tipo;
		});
		if (mover) tabs[actual].focus();
	};

	const activar = (indice: number, mover = false) => {
		/* Una pestaña sin panel no se activa: solo recibe el foco. */
		if (!panelDe(tabs[indice].dataset.tipo ?? '')) {
			if (mover) tabs[indice].focus();
			return;
		}
		actual = indice;
		pintar(mover);
	};

	tabs.forEach((tab, indice) => {
		tab.addEventListener('click', () => activar(indice));
		tab.addEventListener('keydown', (evento) => {
			const salto: Record<string, number> = {
				ArrowLeft: indice - 1,
				ArrowRight: indice + 1,
				Home: 0,
				End: tabs.length - 1,
			};
			const destino = salto[evento.key];
			if (destino === undefined) return;
			evento.preventDefault();
			activar((destino + tabs.length) % tabs.length, true);
		});
	});

	pintar(false);
}

interface Fila {
	elemento: HTMLTableRowElement;
	nombre: string;
	activa: HTMLInputElement;
	/* Los módulos Open average no traen rangos que editar. */
	min: HTMLInputElement | null;
	max: HTMLInputElement | null;
	minInicial: number;
	maxInicial: number;
}

function montarTabla(tabla: HTMLElement) {
	const contenedor = tabla.querySelector<HTMLElement>('[data-wz-arana]');
	if (!contenedor) return;

	const escalaMin = Number(tabla.dataset.escalaMin ?? 1);
	const escalaMax = Number(tabla.dataset.escalaMax ?? 4);
	const conRangos = tabla.dataset.conRangos !== undefined;
	const titulo = tabla.dataset.titulo ?? "Module's graph of variables";

	const filas: Fila[] = Array.from(tabla.querySelectorAll<HTMLTableRowElement>('[data-wz-fila]')).map(
		(elemento) => ({
			elemento,
			nombre: elemento.dataset.nombre ?? '',
			activa: elemento.querySelector<HTMLInputElement>('[data-wz-activa]')!,
			min: elemento.querySelector<HTMLInputElement>('[data-wz-min]'),
			max: elemento.querySelector<HTMLInputElement>('[data-wz-max]'),
			minInicial: aNumero(elemento.dataset.minInicial ?? String(escalaMin)),
			maxInicial: aNumero(elemento.dataset.maxInicial ?? String(escalaMax)),
		}),
	);
	if (filas.length === 0) return;

	const acotar = (valor: number) => Math.min(Math.max(valor, escalaMin), escalaMax);
	const leer = (campo: HTMLInputElement | null, porDefecto: number) => {
		if (!campo) return porDefecto;
		const valor = aNumero(campo.value);
		return Number.isFinite(valor) ? acotar(valor) : porDefecto;
	};

	const dibujar = () => {
		const activas = filas.filter((fila) => fila.activa.checked);
		const ejes: EjeArana[] = activas.map((fila) =>
			conRangos
				? { nombre: fila.nombre, min: leer(fila.min, escalaMin), max: leer(fila.max, escalaMax) }
				: { nombre: fila.nombre },
		);

		contenedor.innerHTML = ejes.length
			? arana(ejes, { escalaMin, escalaMax, titulo })
			: '<p class="wz-nota">Select at least one variable to draw the graph.</p>';
	};

	const pintarEstado = (fila: Fila) => {
		const activa = fila.activa.checked;
		if (fila.min) fila.min.disabled = !activa;
		if (fila.max) fila.max.disabled = !activa;
		fila.elemento.classList.toggle('is-apagada', !activa);
	};

	const todas = tabla.querySelector<HTMLInputElement>('[data-wz-todas]');

	/* La casilla de cabecera refleja el conjunto: marcada, vacía o
	   intermedia si hay mezcla. */
	const sincronizarTodas = () => {
		if (!todas) return;
		const activas = filas.filter((fila) => fila.activa.checked).length;
		todas.checked = activas === filas.length;
		todas.indeterminate = activas > 0 && activas < filas.length;
	};

	filas.forEach((fila) => {
		pintarEstado(fila);

		fila.activa.addEventListener('change', () => {
			/* Al volver, la variable entra con los valores por defecto de
			   la escala, no con los que tenía antes de apagarse. En los
			   módulos sin rangos no hay nada que restaurar. */
			if (fila.activa.checked && conRangos) {
				if (fila.min) fila.min.value = dos(escalaMin);
				if (fila.max) fila.max.value = dos(escalaMax);
			}
			pintarEstado(fila);
			sincronizarTodas();
			dibujar();
		});

		if (!conRangos) return;

		/* Mientras se teclea solo se redibuja; el valor se normaliza al
		   confirmar, para no reescribir el campo a media cifra. */
		[fila.min, fila.max].forEach((campo) => campo?.addEventListener('input', dibujar));

		fila.min?.addEventListener('change', () => {
			const max = leer(fila.max, escalaMax);
			/* Min nunca pasa de Max: el cruce se corrige al límite. */
			fila.min!.value = dos(Math.min(leer(fila.min, escalaMin), max));
			dibujar();
		});

		fila.max?.addEventListener('change', () => {
			const min = leer(fila.min, escalaMin);
			fila.max!.value = dos(Math.max(leer(fila.max, escalaMax), min));
			dibujar();
		});

		/* Las flechas del campo y las teclas arriba/abajo mueven el valor
		   de 0,10 en 0,10, que es el paso del diseño. El `change` que se
		   dispara después aplica el acotado y el cruce min/max. */
		const mover = (campo: HTMLInputElement, paso: number) => {
			if (campo.disabled) return;
			const base = leer(campo, campo === fila.min ? escalaMin : escalaMax);
			campo.value = dos(acotar(Math.round((base + paso) * 100) / 100));
			campo.dispatchEvent(new Event('change', { bubbles: true }));
		};

		[fila.min, fila.max].forEach((campo) => {
			campo?.parentElement
				?.querySelectorAll<HTMLButtonElement>('[data-wz-delta]')
				.forEach((boton) =>
					boton.addEventListener('click', () => mover(campo, Number(boton.dataset.wzDelta))),
				);

			campo?.addEventListener('keydown', (evento) => {
				const paso = evento.key === 'ArrowUp' ? 0.1 : evento.key === 'ArrowDown' ? -0.1 : 0;
				if (!paso) return;
				evento.preventDefault();
				mover(campo, paso);
			});
		});

		/* Al salir del campo se escribe el formato del diseño: 02.30. */
		[fila.min, fila.max].forEach((campo) =>
			campo?.addEventListener('blur', () => {
				if (campo.disabled) return;
				campo.value = dos(leer(campo, campo === fila.min ? escalaMin : escalaMax));
			}),
		);
	});

	/* Selección total. Al marcar se aplica la misma regla que fila a
	   fila: la variable vuelve con los valores por defecto de la escala. */
	todas?.addEventListener('change', () => {
		filas.forEach((fila) => {
			if (todas.checked && !fila.activa.checked && conRangos) {
				if (fila.min) fila.min.value = dos(escalaMin);
				if (fila.max) fila.max.value = dos(escalaMax);
			}
			fila.activa.checked = todas.checked;
			pintarEstado(fila);
		});
		sincronizarTodas();
		dibujar();
	});

	sincronizarTodas();

	tabla.parentElement
		?.querySelector<HTMLButtonElement>('[data-wz-reset-rangos]')
		?.addEventListener('click', () => {
			filas.forEach((fila) => {
				fila.activa.checked = true;
				if (fila.min) fila.min.value = dos(fila.minInicial);
				if (fila.max) fila.max.value = dos(fila.maxInicial);
				pintarEstado(fila);
			});
			sincronizarTodas();
			dibujar();
		});
}

function montarVariables(raiz: HTMLElement) {
	montarTiposVariables(raiz);
	raiz.querySelectorAll<HTMLElement>('[data-wz-tabla]').forEach(montarTabla);
}

/* ------------------------------------------------------------------ */
/* Paso 3: pesos                                                       */
/* ------------------------------------------------------------------ */

function montarPesos(raiz: HTMLElement, avisar?: (regla: () => boolean) => void) {
	const zona = raiz.querySelector<HTMLElement>('[data-wz-pesos]');
	if (!zona) return;

	const campos = Array.from(zona.querySelectorAll<HTMLInputElement>('[data-wz-peso]'));
	const pills = Array.from(zona.querySelectorAll<HTMLElement>('[data-wz-pill]'));
	const total = zona.querySelector<HTMLElement>('[data-wz-total-pill]');
	const aviso = zona.querySelector<HTMLElement>('[data-wz-aviso]');
	const equitativo = zona.querySelector<HTMLElement>('[data-wz-equitativo]');
	const reset = zona.querySelector<HTMLButtonElement>('[data-wz-reset-pesos]');
	if (campos.length === 0 || !total) return;

	const suma = () =>
		campos.reduce((acumulado, campo) => {
			const numero = aNumero(campo.value);
			return acumulado + (Number.isFinite(numero) ? numero : 0);
		}, 0);

	const correcto = () => Math.round(suma() * 100) / 100 === 100;

	const revisar = () => {
		const bien = correcto();
		total.textContent = `${Math.round(suma() * 100) / 100}%`;
		total.classList.toggle('is-error', !bien);
		pills.forEach((pill) => pill.classList.toggle('is-error', !bien));
		if (aviso) aviso.hidden = bien;
		if (equitativo) equitativo.hidden = bien;
		/* El botón no desaparece: se apaga, como en el frame válido. */
		if (reset) reset.disabled = bien;
	};

	campos.forEach((campo) => {
		campo.addEventListener('input', () => {
			revisar();
			regla();
		});

		/* Las flechas del campo mueven el peso de uno en uno. */
		const mover = (paso: number) => {
			const base = Number.parseFloat(campo.value);
			const valor = Math.min(Math.max((Number.isFinite(base) ? base : 0) + paso, 0), 100);
			campo.value = String(valor);
			revisar();
			regla();
		};

		campo.parentElement
			?.querySelectorAll<HTMLButtonElement>('[data-wz-delta-peso]')
			.forEach((boton) =>
				boton.addEventListener('click', () => mover(Number(boton.dataset.wzDeltaPeso))),
			);

		campo.addEventListener('keydown', (evento) => {
			const paso = evento.key === 'ArrowUp' ? 1 : evento.key === 'ArrowDown' ? -1 : 0;
			if (!paso) return;
			evento.preventDefault();
			mover(paso);
		});
	});

	reset?.addEventListener('click', () => {
		/* Reparto equitativo, con el sobrante en el primero para que la
		   suma caiga clavada en 100. */
		const base = Math.floor(100 / campos.length);
		campos.forEach((campo, indice) => {
			campo.value = String(indice === 0 ? 100 - base * (campos.length - 1) : base);
		});
		revisar();
		regla();
	});

	let regla = () => {};
	if (avisar) {
		avisar(correcto);
		regla = () => avisar(correcto);
	}

	revisar();
}

/* ------------------------------------------------------------------ */

/*
 * El montaje lo dispara `astro:page-load` desde el componente, como el
 * resto de los scripts del sitio: con el router el DOM es nuevo en cada
 * navegación y aquí no hay listeners de `window` que soltar.
 */
export function montarWizard() {
	document.querySelectorAll<HTMLElement>('[data-wz]').forEach((raiz) => {
		const navegacion = montarNavegacion(raiz);
		montarVariables(raiz);
		montarPesos(raiz, navegacion ? (regla) => navegacion.registrarRegla(regla) : undefined);
	});
}
