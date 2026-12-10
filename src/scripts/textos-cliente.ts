/*
 * Las pocas cadenas que escribe el JavaScript del cliente.
 *
 * El diccionario grande vive en `src/i18n` y se resuelve al renderizar,
 * así que no viaja al navegador. Aquí solo están las de los elementos
 * que el script crea de la nada: el botón de ampliar un artefacto, el
 * de cerrar el configurador y los avisos del Jarvis de prueba.
 *
 * El idioma sale de `<html lang>`, que ya lo escribe el layout: una sola
 * fuente, sin repetirlo en un atributo aparte ni pasarlo por props.
 */
const TEXTOS = {
	es: {
		expandir: 'Expandir',
		ampliar: 'Ampliar imagen del artefacto',
		cerrarConfigurador: 'Cerrar el configurador',
		aranaRangos: 'Rangos del módulo %s',
		jvSonidoSi: 'Sonido activado',
		jvSonidoNo: 'Activar sonido',
		jvAvisoFalso: 'Es una versión reducida: los enlaces no abren nada.',
	},
	en: {
		expandir: 'Expand',
		ampliar: 'Enlarge the artefact image',
		cerrarConfigurador: 'Close the configurator',
		aranaRangos: 'Ranges for the %s module',
		/* El Jarvis de prueba: su interfaz va en español en los dos
		   idiomas (es la del producto); solo se traduce lo que lo rodea. */
		jvSonidoSi: 'Sound on',
		jvSonidoNo: 'Turn sound on',
		jvAvisoFalso: "It's a reduced version, so the links don't open anything.",
	},
} as const;

export function textosCliente() {
	const lang = document.documentElement.lang.toLowerCase();
	return lang.startsWith('en') ? TEXTOS.en : TEXTOS.es;
}
