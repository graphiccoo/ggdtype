/*
 * Datos del Jarvis de prueba del caso. Todo es inventado: las empresas
 * no existen y ninguna fila es una candidatura ni una oferta de verdad.
 * Un solo juego coherente: las ofertas se cruzan con las candidaturas
 * por empresa, como en el Jarvis real («Ya aplicaste»).
 *
 * Las fechas van ya escritas en relativo («hoy», «hace 3 días»): la demo
 * no depende del día en que se abra.
 */

export type EstadoArea = 'en-marcha' | 'fase-2' | 'fase-3';
export type EstadoCandidatura = 'Acción pendiente' | 'Avanzando' | 'Sin respuesta';
export type Veredicto = 'Encaja' | 'Casi';

export interface Candidatura {
	empresa: string;
	puesto: string;
	canal: string;
	estado: EstadoCandidatura;
	enviada: string;
	ultimo: string;
	silencio?: boolean;
	/* Qué botones lleva la fila, como en Jarvis: la oferta y el hilo de
	   correo. En la demo no llevan a ningún sitio. */
	oferta?: boolean;
	correo?: boolean;
	pendiente?: { accion: string; cuando: string };
}

export interface Oferta {
	empresa: string;
	puesto: string;
	veredicto: Veredicto;
	motivo: string;
	fuente: string;
	modalidad: string;
	encontrada: string;
}

export const CANDIDATURAS: Candidatura[] = [
	{
		empresa: 'Lumen Salud',
		oferta: true,
		correo: true,
		puesto: 'Product Designer',
		canal: 'Tablero de la empresa',
		estado: 'Acción pendiente',
		enviada: '28 nov',
		ultimo: 'hoy',
		pendiente: { accion: 'Responder a la recruiter con disponibilidad', cuando: 'Hoy' },
	},
	{
		empresa: 'Estudio Marea',
		oferta: true,
		correo: true,
		puesto: 'Diseñador de producto sénior',
		canal: 'LinkedIn',
		estado: 'Avanzando',
		enviada: '21 nov',
		ultimo: 'ayer',
		pendiente: { accion: 'Entregar la prueba de diseño', cuando: 'Mañana' },
	},
	{
		empresa: 'Pliego',
		correo: true,
		puesto: 'Diseñador de producto',
		canal: 'Referido',
		estado: 'Acción pendiente',
		enviada: '2 dic',
		ultimo: 'hace 2 días',
		pendiente: { accion: 'Mandar el portfolio actualizado', cuando: 'Viernes' },
	},
	{
		empresa: 'Nórdica Seguros',
		oferta: true,
		correo: true,
		puesto: 'Lead Product Designer',
		canal: 'Tablero de la empresa',
		estado: 'Avanzando',
		enviada: '14 nov',
		ultimo: 'hace 4 días',
	},
	{
		empresa: 'Ferrovía Labs',
		oferta: true,
		puesto: 'Diseñador UX/UI',
		canal: 'LinkedIn',
		estado: 'Sin respuesta',
		enviada: '18 nov',
		ultimo: 'hace 22 días',
		silencio: true,
	},
	{
		empresa: 'Atlas Logística',
		oferta: true,
		puesto: 'Diseñador de sistemas',
		canal: 'Tablero de la empresa',
		estado: 'Sin respuesta',
		enviada: '3 dic',
		ultimo: 'hace 7 días',
	},
	{
		empresa: 'Kiosco Digital',
		oferta: true,
		puesto: 'Senior UX Designer',
		canal: 'LinkedIn',
		estado: 'Sin respuesta',
		enviada: '5 dic',
		ultimo: 'hace 5 días',
	},
];

export const OFERTAS: Oferta[] = [
	{
		empresa: 'Brújula Finanzas',
		puesto: 'Senior Product Designer',
		veredicto: 'Encaja',
		motivo: 'Producto propio con un sistema de diseño a medio hacer y remoto desde España.',
		fuente: 'Tablero de la empresa',
		modalidad: 'Remoto',
		encontrada: 'hoy',
	},
	{
		empresa: 'Cobalto Studio',
		puesto: 'Product Designer, Design Systems',
		veredicto: 'Encaja',
		motivo: 'Pide justo lo que hay en el portfolio: componentes, tokens y documentación.',
		fuente: 'LinkedIn',
		modalidad: 'Híbrido, Madrid',
		encontrada: 'hoy',
	},
	{
		empresa: 'Faro Educación',
		puesto: 'UX/UI Designer',
		veredicto: 'Encaja',
		motivo: 'Equipo pequeño y un producto con muchos datos que ordenar.',
		fuente: 'Tablero de la empresa',
		modalidad: 'Remoto',
		encontrada: 'ayer',
	},
	{
		empresa: 'Pliego',
		puesto: 'Lead Designer',
		veredicto: 'Casi',
		motivo: 'Nivel de lead con equipo a cargo. Ya hay una candidatura abierta en la empresa.',
		fuente: 'Tablero de la empresa',
		modalidad: 'Híbrido, Valencia',
		encontrada: 'ayer',
	},
	{
		empresa: 'Verde Mercado',
		puesto: 'Diseñador de producto',
		veredicto: 'Casi',
		motivo: 'El puesto encaja, pero es presencial en Lisboa.',
		fuente: 'Tablero de la empresa',
		modalidad: 'Presencial, Lisboa',
		encontrada: 'hace 2 días',
	},
	{
		empresa: 'Órbita Viajes',
		puesto: 'Product Designer',
		veredicto: 'Casi',
		motivo: 'Buen producto, pero el rango salarial queda por debajo de lo que busco.',
		fuente: 'LinkedIn',
		modalidad: 'Remoto',
		encontrada: 'hace 2 días',
	},
];

/* Cuántas descartó el juez esta semana: solo se cuentan, no se enseñan. */
export const DESCARTADAS_JUEZ = 11;

/* Cruce por empresa, como en Jarvis: si ya hay candidatura, se dice. */
export const yaAplicada = (empresa: string) => CANDIDATURAS.some((c) => c.empresa === empresa);

export interface Fila {
	titulo: string;
	detalle: string;
	meta?: string;
	chip?: { tono: 'acento' | 'apagado'; texto: string };
	/* El botón de la derecha, como en Jarvis: en Candidaturas, el correo de
	   la candidatura; en Ofertas, la página de la oferta. */
	boton: { texto: string; etiqueta: string };
}

export interface Area {
	id: string;
	nombre: string;
	estado: EstadoArea;
	cifra: string;
	unidad: string;
	filas: Fila[];
	vacio?: string;
	pie?: string;
	/* Solo las dos áreas en marcha se abren. */
	abre: boolean;
}

const pendientes = CANDIDATURAS.filter((c) => c.pendiente);

function enPreparacion(id: string, nombre: string, estado: 'fase-2' | 'fase-3', que: string): Area {
	return {
		id,
		nombre,
		estado,
		cifra: '—',
		unidad: estado === 'fase-2' ? 'en preparación · fase 2' : 'en preparación · fase 3',
		filas: [],
		vacio: que,
		abre: false,
	};
}

/* Las nueve áreas de la rueda, en el orden del Jarvis real. */
export const AREAS: Area[] = [
	{
		id: 'candidaturas',
		nombre: 'Candidaturas',
		estado: 'en-marcha',
		cifra: String(CANDIDATURAS.length),
		unidad: 'abiertas',
		filas: pendientes.map((c) => ({
			titulo: c.empresa,
			detalle: c.pendiente!.accion,
			meta: c.pendiente!.cuando,
			boton: { texto: 'Correo', etiqueta: `Correo de la candidatura en ${c.empresa}` },
		})),
		pie: 'Datos ficticios · actualizado hoy a las 9:00',
		abre: true,
	},
	{
		id: 'ofertas',
		nombre: 'Ofertas nuevas',
		estado: 'en-marcha',
		cifra: String(OFERTAS.length),
		unidad: 'nuevas · última búsqueda',
		filas: OFERTAS.map((o) => ({
			titulo: o.empresa,
			detalle: o.puesto,
			chip: yaAplicada(o.empresa)
				? { tono: 'apagado' as const, texto: 'Ya aplicaste' }
				: o.veredicto === 'Encaja'
					? { tono: 'acento' as const, texto: 'Encaja' }
					: { tono: 'apagado' as const, texto: 'Casi' },
			boton: { texto: 'Ver', etiqueta: `Ver la oferta de ${o.empresa}` },
		})),
		pie: 'Datos ficticios · el radar pasa cada hora',
		abre: true,
	},
	enPreparacion('resumen', 'Resumen semanal', 'fase-2', 'Lo que ha pasado en la semana de trabajo, en un párrafo.'),
	enPreparacion('ia', 'IA en diseño', 'fase-2', 'Noticias de IA aplicada al diseño, filtradas.'),
	enPreparacion('type', 'Type design', 'fase-2', 'Noticias de diseño tipográfico.'),
	enPreparacion('typescope', 'TypeScope', 'fase-3', 'Noticias de tipografía y borradores de la newsletter.'),
	enPreparacion('juego', 'El juego', 'fase-3', 'Estado del proyecto.'),
	enPreparacion('ideas', 'Ideas y proyectos', 'fase-3', 'Ideas apuntadas por chat y proyectos en marcha.'),
	enPreparacion('guardados', 'Guardados', 'fase-3', 'Guardados de Instagram, ordenados por para qué sirven.'),
];
