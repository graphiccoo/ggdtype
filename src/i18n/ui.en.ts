import type { Ui } from './ui.es';

/*
 * El mismo diccionario en inglés. El tipo `Ui` lo ata al español: si allí
 * nace una clave, esto deja de compilar hasta que se traduce.
 *
 * `Deep<Ui>` relaja el `as const` del original (que congela cada cadena
 * en su valor literal) sin perder la forma del objeto.
 */
type Deep<T> = { [K in keyof T]: T[K] extends string ? string : Deep<T[K]> };

export const ui: Deep<Ui> = {
	menu: {
		trabajo: 'Work',
		otrosTrabajos: 'Other work',
		sobreMi: 'About',
		irAlInicio: 'Go to the home page',
	},
	idioma: {
		etiqueta: 'Language',
		soloEnEspanol: 'This content is only available in Spanish',
		soloEnIngles: 'This content is only available in English',
	},
	tarjeta: {
		imagenAlt: 'Guillermo González Delgado · Digital product designer',
	},
	portada: {
		metaTitulo: 'Guillermo González Delgado · Digital product designer',
		metaDescripcion:
			'Digital product designer. Six years designing B2B SaaS and internal products for large companies.',
	},
	sobreMi: {
		metaTitulo: 'About · Guillermo González Delgado',
		metaDescripcion:
			'Digital product designer. Systems, products and processes: getting complex ideas to a coherent and tangible destination.',
		contacto: 'Get in touch',
		cv: 'My CV',
		cvDescarga: 'Download my CV (PDF)',
	},
	pie: {
		colofonTipografia: 'Typefaces: Geist and Source Serif 4.',
		colofonHechura: 'Designed in Figma and built in code with Claude Code.',
		firma: '© 2026 · Madrid',
		volverArriba: 'Back to top',
	},
	home: {
		vistaPrevia: 'Project preview',
		rol: 'Digital product designer',
		/* La ficha junto a la vista previa. */
		fichaRotulo: 'TL;DR',
		fichaRol: 'Role',
		fichaResultado: 'Result',
	},
	caso: {
		volver: 'Back to the work',
		volverArriba: 'Back to top',
		indice: 'Case contents',
		indiceRotulo: 'Contents',
		confidencialidad:
			'Names, brands and data in the screens are fictional and the material is anonymised; the decisions described are the real ones.',
	},
	artefacto: {
		expandir: 'Expand',
		ampliar: 'Enlarge the artefact image',
		ampliado: 'Enlarged artefact',
		cerrar: 'Close',
		pausarVideo: 'Pause video',
		reproducirVideo: 'Play video',
	},
	pdf: {
		dialogo: 'Full-screen document',
		cerrar: 'Close',
		cerrarDocumento: 'Close the document',
		cargando: 'Loading the document',
		error: 'The document could not be loaded.',
	},
	otrosTrabajos: {
		titulo: 'Other work',
		anuncio: 'Section under construction',
		metaTitulo: 'Other work · Guillermo González Delgado',
		metaDescripcion: 'Other work by Guillermo González Delgado. Section under construction.',
		metaDescripcionGaleria: 'Other work by Guillermo González Delgado: typography, brand, graphic and web.',
		filtrar: 'Filter by category',
		todo: 'All',
		categorias: {
			tipografia: 'Typography',
			marca: 'Brand',
			grafico: 'Graphic',
			web: 'Web',
		},
		recuento: {
			una: '1 piece',
			varias: '{n} pieces',
		},
	},
	noEncontrada: {
		metaTitulo: 'Page not found · Guillermo González Delgado',
		titulo: 'This page does not exist',
		nota: 'The address may be mistyped, or the page may have moved.',
		volver: 'Go to the home page',
	},
	wizard: {
		puertaTitulo: 'The configurator, working',
		puertaNota: 'The 4 steps of the wizard, rebuilt. With some interaction.',
		puertaAccion: 'See it working',
		abrir: 'See the configurator working',
		dialogo: 'The configurator, working',
		cerrar: 'Close',
		cerrarConfigurador: 'Close the configurator',
		pasos: {
			modules: 'How many modules there are, and how each one calculates.',
			variables: 'Each variable sets its range on the real score. Move them.',
			weights: 'The weight of each module. They have to add up to 100%.',
			review: 'Nothing is edited here: it is the last look before finishing.',
		},
		aranaRangos: 'Ranges for the %s module',
		figuras: {
			variable: 'One variable: move its range and the band is redrawn.',
			pesos: 'If the total is not 100%, the system flags it and will not let you move on.',
			tipo: 'Switching type wipes the ranges.',
		},
	},
};
