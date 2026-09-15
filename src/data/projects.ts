export interface Project {
	title: string;
	label: string;
	year: string;
	href: string;
}

/*
 * OJO: los slugs bajo /casos son enumerables desde fuera (ver
 * BACKLOG.md) — nunca usar nombres reales de clientes o productos en un
 * slug.
 */
export const projects: Project[] = [
	{
		title: 'Informes de plataforma de talento',
		label: 'Panorama',
		year: '2023 - 2025',
		href: '/casos/informes-automaticos',
	},
	{
		title: 'Perfiles',
		label: 'Panorama',
		year: '2025',
		href: '/casos/perfiles',
	},
	{
		title: 'Type Specimen Generator plugin',
		label: 'Personal project',
		year: '2026',
		href: '#',
	},
];
