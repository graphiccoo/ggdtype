/*
 * La forma de los textos del visor del sistema de Pronto. Los textos en sí
 * viven en cada página (/casos/pronto/sistema y /en/cases/pronto/system),
 * como los pies y los alt de los casos: aquí solo se dice qué hace falta.
 *
 * Son la voz de la guía, la que se traduce. Lo que va dentro de los
 * componentes es UI de Panorama y no pasa por aquí.
 */
export interface TextosEncabezado {
	titulo: string;
	texto: string;
}

export interface TextosVisor {
	meta: { titulo: string; descripcion: string };
	barra: { volver: string; volverHref: string; titulo: string; tema: string; claro: string; oscuro: string };
	indice: { etiqueta: string; grupos: { fundamentos: string } };
	fundamentos: { parte: string; titulo: string; texto: string; antetitulo: string };
	color: TextosEncabezado & {
		capa1: string;
		capa2: string;
		paletaTitulo: string;
		paletaTexto: string;
		semanticasTitulo: string;
		semanticasTexto: string;
		paletaSubtitulo: string;
		familias: Record<string, string>;
		superficieTitulo: string;
		superficieTexto: string;
		rolesTexto: string;
		temaClaro: string;
		temaOscuro: string;
	};
	layout: TextosEncabezado & { navegacion: string; cabecera: string; contenido: string };
	sizing: TextosEncabezado & { escala: string };
	tipografia: TextosEncabezado & {
		pesosTitulo: string;
		pesosTexto: string;
		escalaTitulo: string;
		escalaTexto: string;
		muestra: string;
		estilosTitulo: string;
		estilosTexto: string;
		columnas: [string, string, string, string, string, string];
		familias: Record<'heading' | 'tagline' | 'subtitle' | 'body' | 'button', string>;
		guiasTitulo: string;
		alineacion: string;
		alineacionTexto: string;
		alineacionEjemploTitulo: string;
		alineacionEjemplo: string;
		largo: string;
		largoTexto: string;
		largoEtiqueta: string;
		largoEjemplo: string;
		interlineado: string;
		interlineadoTexto: string;
	};
	elevacion: TextosEncabezado & { niveles: [string, string, string, string]; usos: [string, string, string, string] };
	tokens: TextosEncabezado & { columnas: [string, string, string]; directo: string; nota: string };
}
