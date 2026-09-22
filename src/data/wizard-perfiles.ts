/*
 * Datos del wizard reconstruido del caso de Perfiles. Son ficticios y
 * coherentes entre los cuatro pasos: una sola fuente para el paso 1
 * (tarjetas), el 2 (tabla y araña), el 3 (pesos) y el 4 (review).
 *
 * Los frames de Figma llevan mock inconsistente entre pantallas; aquí
 * manda esta tabla.
 */

export interface Variable {
	nombre: string;
	/* Origen o modelo de la variable, bajo su nombre en la tabla. Son los
	   del frame: la ficción ya anonimizada del diseño. */
	origen?: string;
	/* Sin rango en los módulos Open average: allí no aplican. */
	min?: number;
	max?: number;
}

/* Los tres tipos de variable del producto: la columna en la que vive
   cada módulo. No confundir con `tipo`, que es cómo calcula. */
export type Categoria = 'Competencies' | 'Knowledges' | 'Skills';

export interface Modulo {
	id: string;
	nombre: string;
	/* Cómo calcula el módulo. */
	tipo: 'Specific profile' | 'Open average';
	/* En qué columna vive. */
	categoria: Categoria;
	peso: number;
	variables: Variable[];
}

/* Escala del proyecto. Los rangos por defecto de una variable recién
   seleccionada son estos dos extremos. */
export const ESCALA = { min: 1, max: 4 } as const;

export const PROYECTO = 'Marketing Assessment';
export const PERFIL = { nombre: 'Sales', emoji: '💀' } as const;

/* Los tres tipos de variable del producto. Hoy solo Competencies tiene
   módulos; las otras dos columnas se ven vacías, como en el diseño. */
export const TIPOS: Categoria[] = ['Competencies', 'Knowledges', 'Skills'];

export const MODULOS: Modulo[] = [
	{
		id: 'sales',
		nombre: 'Sales',
		tipo: 'Specific profile',
		categoria: 'Competencies',
		peso: 50,
		variables: [
			{ nombre: 'Collaboration', origen: 'Panorama', min: 2, max: 3.2 },
			{ nombre: 'Communication', origen: 'XY model', min: 1, max: 4 },
			{ nombre: 'Leadership', origen: 'XY model', min: 2.3, max: 4 },
			{ nombre: 'Problem solving', origen: 'XY model', min: 1.5, max: 3.4 },
			{ nombre: 'Adaptability', origen: 'XY model', min: 2, max: 3 },
			{ nombre: 'Time management', origen: 'XY model', min: 2, max: 4 },
			{ nombre: 'Customer service', origen: 'XY model', min: 1, max: 2 },
			{ nombre: 'Innovation', origen: 'XY model', min: 2, max: 4 },
		],
	},
	{
		id: 'product-knowledge',
		nombre: 'Product knowledge',
		tipo: 'Open average',
		categoria: 'Knowledges',
		peso: 50,
		variables: [
			{ nombre: 'Marketing knowledge' },
			{ nombre: 'Financial literacy' },
			{ nombre: 'English' },
			{ nombre: 'Digital literacy' },
		],
	},
];

/* Cada módulo cuelga de su columna: las competencias con rangos
   estrictos y los conocimientos con una media, que es justo lo que
   cuenta el caso. */
export const modulosDe = (categoria: string): Modulo[] =>
	MODULOS.filter((modulo) => modulo.categoria === categoria);

/* "8 competencies", "4 knowledges": el literal sale de la columna. */
export const unidadDe = (categoria: Categoria) => categoria.toLowerCase();

/*
 * Los cuatro pasos. El encabezado y el texto son los del wizard real,
 * leídos de los frames, y por eso se quedan en inglés en los dos
 * idiomas del sitio: son la evidencia del producto.
 *
 * El pie es voz del autor, así que no vive aquí sino en el diccionario:
 * `clave` es con lo que se pide. Ver `i18n/ui.es.ts`.
 */
export const PASOS = [
	{
		n: 1,
		titulo: 'Modules',
		/* Clave del pie en el diccionario, no el texto. */
		clave: 'modules',
		encabezado: '1. First step: Add your modules',
		texto:
			'Modules are the building blocks of your profile that will help you organize and distinguish significant sections of the profile when starting to construct it. You can add as many modules as necessary.',
		enlace: {
			antes: 'Choose the',
			texto: 'Module Type',
			despues: 'you need and name each module to reflect its contents.',
		},
	},
	{
		n: 2,
		titulo: 'Variables',
		/* Clave del pie en el diccionario, no el texto. */
		clave: 'variables',
		encabezado: "2. It's time to choose the right variables",
		texto:
			'The availability of variables depends on those added to the project in the Assessment table: Select which variables of each type you want to add to each specific module.',
		/* La coletilla del frame, con enlace e icono de información. */
		enlace: { antes: 'Remember you still can', texto: 'change the module type', despues: 'if you need it.' },
	},
	{
		n: 3,
		titulo: 'Weights',
		/* Clave del pie en el diccionario, no el texto. */
		clave: 'weights',
		encabezado: '3. Importance is determined by weights',
		texto:
			"A higher weight corresponds to a greater impact on your profile's overall result, and vice versa. Assign weights to each module, ensuring that they sum up to a total of 100%.",
	},
	{
		n: 4,
		titulo: 'Review',
		/* Clave del pie en el diccionario, no el texto. */
		clave: 'review',
		encabezado: '4. Congratulations! Your profile is ready',
		texto: 'You have now successfully completed and prepared your profile',
	},
] as const;
