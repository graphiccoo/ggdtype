import { componerReticula } from '../lib/hederas-letras';

/*
 * Monta las celdas de una retícula que llegó vacía.
 *
 * La retícula del overlay son 1.425 celdas: en el HTML de la portada eran
 * 193 KB y 1.425 nodos en cada visita, para algo que solo ve quien abre
 * el tercer caso. Así llega la caja vacía con el texto que tiene que
 * componer, y las celdas se construyen la primera vez que se abre.
 *
 * Es el mismo dibujo: se compone con la misma función que usa el
 * servidor, así que no hay dos maneras de colocar las hederas.
 */
export function montarReticulaDiferida(raiz: ParentNode) {
	const reticula = raiz.querySelector<HTMLElement>('.hedera-reticula[data-lineas]');
	if (!reticula || reticula.childElementCount > 0) return;

	const lineas = (reticula.dataset.lineas ?? '').split(' ').filter(Boolean);
	const simbolo = reticula.dataset.simbolo ?? 'hedera';
	const caja = reticula.dataset.caja ?? '0 0 55 66';
	if (lineas.length === 0) return;

	const { viva } = componerReticula(lineas);

	/* Un solo fragmento: 1.425 inserciones sueltas obligarían al navegador
	   a recalcular el diseño más de una vez. */
	const fragmento = document.createDocumentFragment();
	viva.forEach((linea, fila) => {
		linea.forEach((encendible, columna) => {
			const celda = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
			celda.setAttribute('class', 'hedera-celda');
			celda.setAttribute('viewBox', caja);
			if (encendible) {
				celda.setAttribute('data-viva', '');
				celda.setAttribute('data-f', String(fila));
				celda.setAttribute('data-c', String(columna));
			}
			const uso = document.createElementNS('http://www.w3.org/2000/svg', 'use');
			uso.setAttribute('href', `#${simbolo}`);
			celda.appendChild(uso);
			fragmento.appendChild(celda);
		});
	});

	reticula.appendChild(fragmento);
}
