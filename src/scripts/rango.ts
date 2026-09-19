/*
 * Los campos Min/Max de una variable: formato, acotado y el cruce entre
 * los dos. Vive aparte porque lo usan dos sitios —la tabla del paso 2
 * del configurador y la figura de una sola variable del caso—, y la
 * regla tiene que ser la misma en los dos o el caso contaría una cosa y
 * el configurador otra.
 */

/* Dos enteros y dos decimales con punto, como en el diseño: 02.30. */
export const dos = (valor: number) => `${valor < 10 ? '0' : ''}${valor.toFixed(2)}`;

/* El usuario puede escribir con coma; dentro siempre se trabaja con
   punto, que es lo que entiende parseFloat. */
export const aNumero = (texto: string) => Number.parseFloat(texto.replace(',', '.'));

export interface Escala {
	min: number;
	max: number;
}

export interface ParRango {
	min: HTMLInputElement | null;
	max: HTMLInputElement | null;
}

/* Acotar al rango de la escala y leer un campo con respaldo. */
export function crearLector({ min: escalaMin, max: escalaMax }: Escala) {
	const acotar = (valor: number) => Math.min(Math.max(valor, escalaMin), escalaMax);

	const leer = (campo: HTMLInputElement | null, porDefecto: number) => {
		if (!campo) return porDefecto;
		const valor = aNumero(campo.value);
		return Number.isFinite(valor) ? acotar(valor) : porDefecto;
	};

	return { acotar, leer };
}

/*
 * Ata un par de campos: teclado, flechas, acotado, cruce y formato.
 * `alCambiar` se dispara en cada cambio para que quien lo monte
 * redibuje lo que dependa de esos valores.
 */
export function montarRango(par: ParRango, escala: Escala, alCambiar: () => void) {
	const { acotar, leer } = crearLector(escala);
	const campos = [par.min, par.max];

	/* Mientras se teclea solo se avisa; el valor se normaliza al
	   confirmar, para no reescribir el campo a media cifra. */
	campos.forEach((campo) => campo?.addEventListener('input', alCambiar));

	par.min?.addEventListener('change', () => {
		const max = leer(par.max, escala.max);
		/* Min nunca pasa de Max: el cruce se corrige al límite. */
		par.min!.value = dos(Math.min(leer(par.min, escala.min), max));
		alCambiar();
	});

	par.max?.addEventListener('change', () => {
		const min = leer(par.min, escala.min);
		par.max!.value = dos(Math.max(leer(par.max, escala.max), min));
		alCambiar();
	});

	/* Las flechas del campo y las teclas arriba/abajo mueven el valor de
	   0,10 en 0,10, que es el paso del diseño. El `change` que se dispara
	   después aplica el acotado y el cruce. */
	const mover = (campo: HTMLInputElement, paso: number) => {
		if (campo.disabled) return;
		const base = leer(campo, campo === par.min ? escala.min : escala.max);
		campo.value = dos(acotar(Math.round((base + paso) * 100) / 100));
		campo.dispatchEvent(new Event('change', { bubbles: true }));
	};

	campos.forEach((campo) => {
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

		/* Al salir del campo se escribe el formato del diseño. */
		campo?.addEventListener('blur', () => {
			if (campo.disabled) return;
			campo.value = dos(leer(campo, campo === par.min ? escala.min : escala.max));
		});
	});
}
