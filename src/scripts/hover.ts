/*
 * Periodo de gracia para zonas de hover discontinuas.
 *
 * Cuando el cursor tiene que cruzar un hueco entre dos elementos vivos
 * —la fila y el panel de la home, la imagen y su botón Expand— salir un
 * instante no debe cerrar la zona. Entrar cancela el cierre pendiente;
 * salir lo programa.
 */
export function createGracePeriod(delay: number, onExpire: () => void) {
	let timer = 0;

	return {
		/* El cursor está dentro: se anula cualquier cierre en cola. */
		hold() {
			window.clearTimeout(timer);
		},
		/* El cursor ha salido: se cierra, salvo que vuelva antes del plazo. */
		release() {
			window.clearTimeout(timer);
			timer = window.setTimeout(onExpire, delay);
		},
	};
}
