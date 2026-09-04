export interface Project {
	title: string;
	label: string;
	year: string;
	href: string;
	/* Los casos de Panorama piden contraseña. */
	restricted: boolean;
}

export const projects: Project[] = [
	{
		title: 'Informes de plataforma de talento',
		label: 'Panorama',
		year: '2023 - 2025',
		href: '/casos/informes-automaticos',
		restricted: true,
	},
	{ title: 'Perfiles', label: 'Panorama', year: '2025', href: '#', restricted: true },
	{
		title: 'Type Specimen Generator plugin',
		label: 'Personal project',
		year: '2026',
		href: '#',
		restricted: false,
	},
];

/* Rutas reales que el middleware debe proteger. */
export const restrictedPaths = projects
	.filter((project) => project.restricted && project.href.startsWith('/'))
	.map((project) => project.href);
