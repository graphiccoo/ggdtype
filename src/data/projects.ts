export interface Project {
	title: string;
	label: string;
	year: string;
	href: string;
}

export const projects: Project[] = [
	{
		title: 'Informes de plataforma de talento',
		label: 'Panorama',
		year: '2023 - 2025',
		href: '/casos/informes-automaticos',
	},
	{ title: 'Perfiles', label: 'Panorama', year: '2025', href: '#' },
	{
		title: 'Type Specimen Generator plugin',
		label: 'Personal project',
		year: '2026',
		href: '#',
	},
];
