import { crearAnimacionHederas, type AnimacionHederas } from './hederas';

/*
 * Página de otros trabajos: UNDER CONSTRUCTION en hederas, en bucle
 * mientras se esté en ella. Montaje atado a `astro:page-load`, como la
 * home: el bucle se para antes de cada swap, que si no seguiría pidiendo
 * fotogramas sobre nodos desechados.
 */
let vigente: AnimacionHederas | null = null;

export function montarOtrosTrabajos() {
	vigente?.parar();
	vigente = null;

	const raiz = document.querySelector<HTMLElement>('.otros-hederas');
	if (!raiz) return;

	vigente = crearAnimacionHederas(raiz);
	/* Con reduced-motion no arranca: el CSS ya lo muestra entero. */
	vigente.arrancar();
}

export function desmontarOtrosTrabajos() {
	vigente?.parar();
	vigente = null;
}
