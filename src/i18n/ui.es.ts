/*
 * El chrome del sitio en español: menú, overlays, avisos y los textos de
 * las piezas que comparten los dos idiomas (el configurador y sus
 * figuras viven en los dos casos y no se duplican).
 *
 * Es el diccionario de referencia: `ui.en.ts` se declara con su tipo, así
 * que al añadir una clave aquí el inglés deja de compilar hasta que se
 * traduce. No hay claves sueltas que se queden atrás en silencio.
 *
 * Lo que NO está aquí: la UI y los datos del producto Panorama (Modules,
 * Specific profile, Min. score, Sales…). Estaban en inglés en el producto
 * real y se quedan en inglés también en la versión española: traducirlos
 * falsearía la evidencia.
 */
import type { Categoria } from '../data/otros-trabajos';

export const ui = {
	menu: {
		trabajo: 'Trabajo',
		otrosTrabajos: 'Otros trabajos',
		sobreMi: 'Sobre mí',
		irAlInicio: 'Ir a la página de inicio',
	},
	idioma: {
		etiqueta: 'Idioma',
		soloEnEspanol: 'Este contenido solo está en español',
		soloEnIngles: 'Este contenido solo está en inglés',
	},
	/* La tarjeta social: lo que acompaña a la imagen al compartir
	   cualquier página. */
	tarjeta: {
		imagenAlt: 'Guillermo González Delgado · Diseñador de producto digital',
	},
	portada: {
		metaTitulo: 'Guillermo González Delgado · Digital product designer',
		metaDescripcion:
			'Diseñador de producto digital. Seis años diseñando SaaS B2B y producto interno para grandes empresas.',
	},
	sobreMi: {
		metaTitulo: 'Sobre mí · Guillermo González Delgado',
		metaDescripcion:
			'Diseñador de producto digital. Sistemas, producto y procesos: llevo ideas complejas a un destino coherente y palpable.',
		contacto: 'Contáctame',
		cv: 'Mi CV',
		cvDescarga: 'Descargar mi CV (PDF)',
	},
	/* El pie de los casos y de otros trabajos. */
	pie: {
		colofonTipografia: 'Tipografía: Geist y Source Serif 4.',
		colofonHechura: 'Diseñada en Figma y construida en código con Claude Code.',
		firma: '© 2026 · Madrid',
		volverArriba: 'Volver arriba',
	},
	home: {
		vistaPrevia: 'Vista previa del proyecto',
		rol: 'Digital product designer',
		/* La ficha junto a la vista previa. */
		fichaRotulo: 'TL;DR',
		fichaRol: 'Rol',
		fichaResultado: 'Resultado',
	},
	caso: {
		volver: 'Volver a la portada',
		volverArriba: 'Volver arriba',
		indice: 'Índice del caso',
		indiceRotulo: 'Contenido',
		confidencialidad:
			'Los nombres, marcas y datos de las capturas son ficticios y los materiales están anonimizados; las decisiones que se cuentan son las reales.',
	},
	artefacto: {
		expandir: 'Expandir',
		ampliar: 'Ampliar imagen del artefacto',
		ampliado: 'Artefacto ampliado',
		cerrar: 'Cerrar',
		pausarVideo: 'Pausar vídeo',
		reproducirVideo: 'Reproducir vídeo',
	},
	pdf: {
		dialogo: 'Documento a pantalla completa',
		cerrar: 'Cerrar',
		cerrarDocumento: 'Cerrar el documento',
		cargando: 'Cargando el documento',
		error: 'No se ha podido cargar el documento.',
	},
	otrosTrabajos: {
		titulo: 'Otros trabajos',
		anuncio: 'Sección en construcción',
		metaTitulo: 'Otros trabajos · Guillermo González Delgado',
		metaDescripcion: 'Otros trabajos de Guillermo González Delgado. Sección en construcción.',
		/* La misma, cuando la galería ya tiene piezas. */
		metaDescripcionGaleria: 'Otros trabajos de Guillermo González Delgado: tipografía, marca, gráfico y web.',
		/* El nombre del grupo de chips, para quien no los ve. */
		filtrar: 'Filtrar por categoría',
		todo: 'Todo',
		/* Atado a la lista de categorías: una nueva no compila hasta que
		   tiene rótulo aquí, y por el tipo `Ui`, también en inglés. */
		categorias: {
			tipografia: 'Tipografía',
			marca: 'Marca',
			grafico: 'Gráfico',
			web: 'Web',
		} satisfies Record<Categoria, string>,
		/* Lo que se anuncia a lectores de pantalla tras pulsar un chip.
		   {n} es el número de piezas que quedan. */
		recuento: {
			una: '1 pieza',
			varias: '{n} piezas',
		},
	},
	/* La página de error. Es un solo 404.html para todo el sitio: en
	   /en/… un script cambia estos textos por los ingleses. */
	noEncontrada: {
		metaTitulo: 'Página no encontrada · Guillermo González Delgado',
		titulo: 'Esta página no existe',
		nota: 'Puede que la dirección esté mal escrita o que la página se haya movido.',
		volver: 'Ir a la portada',
	},
	/* El configurador de Perfiles: los rótulos del producto se quedan en
	   inglés; lo que se traduce son los pies, que son voz del autor. */
	wizard: {
		puertaTitulo: 'El configurador, en funcionamiento',
		puertaNota: 'Los 4 pasos del wizard, reconstruidos. Con algo de interacción.',
		puertaAccion: 'Ver funcionamiento',
		abrir: 'Ver el configurador en funcionamiento',
		dialogo: 'El configurador, en funcionamiento',
		cerrar: 'Cerrar',
		cerrarConfigurador: 'Cerrar el configurador',
		pasos: {
			modules: 'Se decide cuántos módulos hay y cómo calcula cada uno.',
			variables: 'Cada variable define su rango sobre la puntuación real. Muévelos.',
			weights: 'Se reparte el peso de cada módulo. La suma debe ser 100%.',
			review: 'Aquí no se edita nada: solo se revisa antes de terminar.',
		},
		/* Lo que se lee en voz alta de la araña: el %s es el nombre del
		   módulo, que es dato del producto y no se traduce. */
		aranaRangos: 'Rangos del módulo %s',
		figuras: {
			variable: 'Una sola variable: mueve su rango y la banda se redibuja.',
			pesos: 'Si la suma no es 100%, el sistema lo marca y no deja avanzar.',
			tipo: 'Cambiar de tipo borra los rangos.',
		},
	},
} as const;

export type Ui = typeof ui;
