import type { Idioma } from '../i18n/idiomas';

export interface Project {
	/* Título y etiqueta por idioma: la fila de la home es lo único del
	   listado que cambia de lengua. */
	title: Record<Idioma, string>;
	label: Record<Idioma, string>;
	year: string;
	/* Ruta en español; la de cada idioma sale de rutas.ts. */
	href: string;
}

/* Los casos de Panorama seguidos y los proyectos personales al final,
   el más reciente primero. */
export const projects: Project[] = [
	{
		title: { es: 'Informes de plataforma de talento', en: 'Talent platform reports' },
		label: { es: 'Panorama', en: 'Panorama' },
		year: '2023–2025',
		href: '/casos/informes-automaticos',
	},
	{
		title: { es: 'Perfiles', en: 'Profiles' },
		label: { es: 'Panorama', en: 'Panorama' },
		year: '2025',
		href: '/casos/perfiles',
	},
	{
		title: { es: 'Pronto, sistema de diseño', en: 'Pronto, design system' },
		label: { es: 'Panorama', en: 'Panorama' },
		year: '2023–2025',
		href: '/casos/pronto',
	},
	{
		title: { es: 'Jarvis', en: 'Jarvis' },
		label: { es: 'Proyecto personal', en: 'Personal project' },
		year: '2026',
		href: '/casos/jarvis',
	},
	{
		title: { es: 'Type Specimen Generator', en: 'Type Specimen Generator' },
		label: { es: 'Proyecto personal', en: 'Personal project' },
		year: '2026',
		href: '/casos/type-specimen-generator',
	},
];
