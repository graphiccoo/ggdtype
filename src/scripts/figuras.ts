/*
 * Las figuras del caso que recortan piezas del configurador.
 *
 * La de pesos no necesita nada aquí: su marcado lleva los mismos
 * `data-wz-*` que el paso 3, así que la monta el propio script del
 * wizard. Esta solo ata la variable suelta con la araña.
 */
import { arana, type EjeArana } from '../lib/arana';
import { ESCALA, MODULOS } from '../data/wizard-perfiles';
import { crearLector, dos, montarRango } from './rango';

function montarFiguraVariable(raiz: HTMLElement) {
	const contenedor = raiz.querySelector<HTMLElement>('[data-fig-arana]');
	const min = raiz.querySelector<HTMLInputElement>('[data-wz-min]');
	const max = raiz.querySelector<HTMLInputElement>('[data-wz-max]');
	if (!contenedor || !min || !max) return;

	const destacada = raiz.dataset.variable ?? '';
	const escala = {
		min: Number(raiz.dataset.escalaMin ?? ESCALA.min),
		max: Number(raiz.dataset.escalaMax ?? ESCALA.max),
	};
	const { leer } = crearLector(escala);
	const modulo = MODULOS[0];

	/* Los otros siete ejes no se tocan: salen de los datos del caso. */
	const dibujar = () => {
		const ejes: EjeArana[] = modulo.variables.map((variable) =>
			variable.nombre === destacada
				? {
						nombre: variable.nombre,
						min: leer(min, escala.min),
						max: leer(max, escala.max),
						destacado: true,
					}
				: { nombre: variable.nombre, min: variable.min, max: variable.max },
		);

		contenedor.innerHTML = arana(ejes, {
			escalaMin: escala.min,
			escalaMax: escala.max,
			titulo: `Rangos del módulo ${modulo.nombre}`,
		});
	};

	/* Las reglas —paso de 0,10, acotado y cruce min/max— son las del
	   configurador: mismo módulo, sin copia. */
	montarRango({ min, max }, escala, dibujar);

	raiz.querySelector<HTMLButtonElement>('[data-fig-reset]')?.addEventListener('click', () => {
		min.value = raiz.dataset.minInicial ?? dos(escala.min);
		max.value = raiz.dataset.maxInicial ?? dos(escala.max);
		dibujar();
	});
}

export function montarFiguras() {
	document.querySelectorAll<HTMLElement>('[data-fig-variable]').forEach(montarFiguraVariable);
}
