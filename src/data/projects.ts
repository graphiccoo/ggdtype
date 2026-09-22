import type { Idioma } from '../i18n/idiomas';

export interface Project {
	/* Título y etiqueta por idioma: la fila de la home es lo único del
	   listado que cambia de lengua. */
	title: Record<Idioma, string>;
	label: Record<Idioma, string>;
	year: string;
	/* Sin href el caso aún no tiene página: la fila abre el overlay de
	   UNDER CONSTRUCTION en lugar de navegar. */
	href?: string;
}

/*
 * OJO: los slugs bajo /casos son enumerables desde fuera (ver
 * BACKLOG.md) — nunca usar nombres reales de clientes o productos en un
 * slug.
 */
export const projects: Project[] = [
	{
		title: { es: 'Informes de plataforma de talento', en: 'Talent platform reports' },
		label: { es: 'Panorama', en: 'Panorama' },
		year: '2023 - 2025',
		href: '/casos/informes-automaticos',
	},
	{
		title: { es: 'Perfiles', en: 'Profiles' },
		label: { es: 'Panorama', en: 'Panorama' },
		year: '2025',
		href: '/casos/perfiles',
	},
	{
		title: { es: 'Type Specimen Generator', en: 'Type Specimen Generator' },
		label: { es: 'Proyecto personal', en: 'Personal project' },
		year: '2026',
	},
];
