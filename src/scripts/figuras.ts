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
import { textosCliente } from './textos-cliente';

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

	/* Los otros siete ejes no se editan: arrancan con los datos del caso
	   y, tras un Reset, se quedan en los valores por defecto de la escala. */
	let porDefecto = false;
	const dibujar = () => {
		const ejes: EjeArana[] = modulo.variables.map((variable) =>
			variable.nombre === destacada
				? {
						nombre: variable.nombre,
						min: leer(min, escala.min),
						max: leer(max, escala.max),
						destacado: true,
					}
				: {
						nombre: variable.nombre,
						min: porDefecto ? escala.min : variable.min,
						max: porDefecto ? escala.max : variable.max,
					},
		);

		contenedor.innerHTML = arana(ejes, {
			escalaMin: escala.min,
			escalaMax: escala.max,
			titulo: textosCliente().aranaRangos.replace('%s', modulo.nombre),
		});
	};

	/* Las reglas —paso de 0,10, acotado y cruce min/max— son las del
	   configurador: mismo módulo, sin copia. */
	montarRango({ min, max }, escala, dibujar);

	/* Reset es el del producto: todas las variables vuelven a los valores
	   por defecto, el mínimo y el máximo de la escala. No devuelve la
	   figura a su estado de carga. */
	raiz.querySelector<HTMLButtonElement>('[data-fig-reset]')?.addEventListener('click', () => {
		porDefecto = true;
		min.value = dos(escala.min);
		max.value = dos(escala.max);
		dibujar();
	});
}

/*
 * La figura del cambio de tipo. El desplegable se sirve deshabilitado
 * —sin JS no cambiaría nada— y aquí se habilita; el aviso deja de ser un
 * bloque de texto para pasar a tooltip.
 */
function montarFiguraTipo(raiz: HTMLElement) {
	const select = raiz.querySelector<HTMLSelectElement>('[data-fig-select]');
	const contenedor = raiz.querySelector<HTMLElement>('[data-fig-arana]');
	const tooltip = raiz.querySelector<HTMLElement>('[data-fig-tooltip]');
	const info = raiz.querySelector<HTMLButtonElement>('[data-fig-info]');
	if (!select || !contenedor) return;

	const modulo = MODULOS[0];
	const iconos = Array.from(raiz.querySelectorAll<HTMLElement>('[data-fig-icono]'));

	const dibujar = () => {
		const conRangos = select.value === 'Specific profile';
		/* Open average no guarda rangos: la banda desaparece y quedan los
		   ejes, que es justo lo que se pierde al cambiar de tipo. */
		contenedor.innerHTML = arana(
			modulo.variables.map((variable) => ({
				nombre: variable.nombre,
				min: conRangos ? variable.min : undefined,
				max: conRangos ? variable.max : undefined,
			})),
			{
				escalaMin: ESCALA.min,
				escalaMax: ESCALA.max,
				titulo: textosCliente().aranaRangos.replace('%s', modulo.nombre),
			},
		);
		iconos.forEach((icono) => {
			icono.hidden = icono.dataset.figIcono !== select.value;
		});
	};

	select.disabled = false;
	select.addEventListener('change', dibujar);

	raiz.querySelector<HTMLButtonElement>('[data-fig-reset-tipo]')?.addEventListener('click', () => {
		select.value = 'Specific profile';
		dibujar();
	});

	if (!tooltip || !info) return;

	raiz.classList.add('is-interactivo');

	const mostrar = () => tooltip.classList.add('is-visible');
	const ocultar = () => tooltip.classList.remove('is-visible');

	/* Patrón de tooltip: aparece al pasar por encima y también con el
	   foco de teclado, y Esc lo cierra. */
	info.addEventListener('mouseenter', mostrar);
	info.addEventListener('focus', mostrar);
	info.addEventListener('mouseleave', ocultar);
	info.addEventListener('blur', ocultar);
	info.addEventListener('click', () => tooltip.classList.toggle('is-visible'));
	raiz.addEventListener('keydown', (evento) => {
		if (evento.key !== 'Escape') return;
		ocultar();
		info.focus();
	});
}

export function montarFiguras() {
	document.querySelectorAll<HTMLElement>('[data-fig-variable]').forEach(montarFiguraVariable);
	document.querySelectorAll<HTMLElement>('[data-fig-tipo]').forEach(montarFiguraTipo);
}
