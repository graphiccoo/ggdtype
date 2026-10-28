/*
 * Los iconos de los componentes de la guía de Pronto, en SVG en línea.
 *
 * En Figma son iconos de Material Symbols, Clarity y Akar que la librería
 * trae como vectores. Aquí van redibujados con la misma forma y a su
 * tamaño, con `currentColor`, para que cada componente los tiña con su
 * token. Todos son decorativos: lo que se lee es el texto de al lado.
 */
const svg = (tam: number, cuerpo: string, vista = 24) =>
	`<svg width="${tam}" height="${tam}" viewBox="0 0 ${vista} ${vista}" fill="none" aria-hidden="true" focusable="false">${cuerpo}</svg>`;

export const ICONOS = {
	cerrar: (t = 16) => svg(t, '<path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'),
	aviso: (t = 16) =>
		svg(t, '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5v5.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="16.3" r="1.1" fill="currentColor"/>'),
	marca: (t = 21) => svg(t, '<path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),
	flecha: (t = 21) => svg(t, '<path d="M10 7.5 14.5 12 10 16.5z" fill="currentColor"/>'),
	buscar: (t = 24) =>
		svg(t, '<circle cx="10.5" cy="10.5" r="6" stroke="currentColor" stroke-width="2"/><path d="m15 15 5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
	subir: (t = 40) =>
		svg(t, '<path d="M4 7.5A1.5 1.5 0 0 1 5.5 6H10l2 2h6.5A1.5 1.5 0 0 1 20 9.5v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z" fill="currentColor"/><path d="M12 16.5v-5M9.8 13.5 12 11.3l2.2 2.2" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'),
	pregunta: (t = 24) =>
		svg(t, '<circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M9.6 9.4a2.4 2.4 0 1 1 3.4 2.2c-.6.3-1 .8-1 1.5v.4" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="16.6" r="1.1" fill="#fff"/>'),
	exito: (t = 24) =>
		svg(t, '<circle cx="12" cy="12" r="10" fill="currentColor"/><path d="m7.5 12.3 3 3 6-6.3" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),
	advertencia: (t = 24) =>
		svg(t, '<path d="M10.3 4.2a2 2 0 0 1 3.4 0l7.6 13.1A2 2 0 0 1 19.6 20H4.4a2 2 0 0 1-1.7-2.7z" fill="currentColor"/><path d="M12 9.5v4" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="16.5" r="1.1" fill="#fff"/>'),
	libro: (t = 24) =>
		svg(t, '<path d="M3 5.5C5.5 4 8.5 4 11 5.5V20C8.5 18.5 5.5 18.5 3 20zM21 5.5C18.5 4 15.5 4 13 5.5V20c2.5-1.5 5.5-1.5 8 0z" fill="currentColor"/>'),
	error: (t = 24) =>
		svg(t, '<circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M12 7v6" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16.5" r="1.2" fill="#fff"/>'),
	arriba: (t = 16) => svg(t, '<path d="m7 14.5 5-5 5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'),
	abajo: (t = 16) => svg(t, '<path d="m7 9.5 5 5 5-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'),
	puntos: (t = 24) =>
		svg(t, '<circle cx="5.5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="18.5" cy="12" r="2" fill="currentColor"/>'),
	ojo: (t = 16) =>
		svg(t, '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" fill="currentColor"/><circle cx="12" cy="12" r="3" fill="#fff"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>'),
	mas: (t = 20) => svg(t, '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'),
	reloj: (t = 16) =>
		svg(t, '<path d="M7 3.5h10M7 20.5h10M8 3.5c0 4 4 4.5 4 8.5s-4 4.5-4 8.5M16 3.5c0 4-4 4.5-4 8.5s4 4.5 4 8.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'),
	texto: (t = 16) => svg(t, '<path d="M6 5h12M12 5v14M9.5 19h5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'),
};
