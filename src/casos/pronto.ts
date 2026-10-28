import type { Artefacto } from './artefacto';

/*
 * Los artefactos del caso de Pronto. Aún no tienen export: son huecos
 * grises con las medidas tentativas del marco, 694 de ancho y un alto a
 * ojo. Cuando llegue cada archivo, su entrada gana `archivo` y la página
 * pasa de `Artefacto` a `ArtefactoImagen`.
 */
type Hueco = Pick<Artefacto, 'ancho' | 'alto' | 'enProsa'>;

export const ARTEFACTOS = {
	color: { ancho: 694, alto: 420, enProsa: true },
	/* Será interactiva, con un botón para alternar antes y después. */
	tipografia: { ancho: 694, alto: 480 },
	azul: { ancho: 694, alto: 320 },
	componentes: { ancho: 694, alto: 480, enProsa: true },
} satisfies Record<string, Hueco>;
