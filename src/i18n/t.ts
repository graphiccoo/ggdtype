import { idiomaDe, type Idioma } from './idiomas';
import { ui as es } from './ui.es';
import { ui as en } from './ui.en';

/*
 * El diccionario de una página. Se pide con el idioma —o directamente
 * con la URL, que es lo que tiene a mano un componente— y se usa como un
 * objeto normal: `t.menu.trabajo`. Sin claves en texto plano, así que un
 * error de escritura lo caza el compilador y no el navegador.
 */
const DICCIONARIOS = { es, en };

export function textos(origen: Idioma | URL | string) {
	const idioma = typeof origen === 'string' && origen in DICCIONARIOS ? (origen as Idioma) : idiomaDe(origen as URL | string);
	return DICCIONARIOS[idioma];
}

export { idiomaDe };
export type { Idioma };
