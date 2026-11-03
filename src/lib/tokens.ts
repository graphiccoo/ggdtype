/*
 * Valores de los tokens de CSS que el servidor necesita como números.
 *
 * Se leen de tokens.css al compilar, así que la hoja de estilos sigue
 * siendo la única fuente: cambiar el token cambia también lo que se
 * calcula aquí. Solo en el servidor: el cliente mide el DOM.
 */
import tokens from '../styles/tokens.css?raw';

function px(nombre: string) {
	const valor = tokens.match(new RegExp(`${nombre}:\\s*([\\d.]+)px;`))?.[1];
	if (!valor) throw new Error(`tokens.css: no encuentro ${nombre} en px`);
	return Number(valor);
}

/* Ancho de los artefactos de los casos, y de la galería de otros trabajos. */
export const ANCHO_ARTEFACTO = px('--width-artifact');
