/*
 * Engancha una acción a `astro:page-load` una sola vez por sesión.
 *
 * Con el router, los <script> inline se vuelven a ejecutar en cada
 * navegación y los módulos externos no; y quién es cada cosa lo decide
 * Astro por tamaño, así que puede cambiar al editar el archivo. Sin este
 * candado, un script que hoy es externo y mañana queda inline empezaría a
 * acumular un manejador por visita sin que nada lo delate.
 *
 * La marca vive en `window`, que es lo único que sobrevive al swap.
 */
export function alCargarPagina(clave: string, accion: () => void) {
	if (Reflect.get(window, clave)) return;
	Reflect.set(window, clave, true);
	/* Se dispara también en la carga inicial, así que cubre los dos casos. */
	document.addEventListener('astro:page-load', accion);
}
