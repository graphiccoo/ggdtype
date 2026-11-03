/*
 * Las piezas de la galería de otros trabajos, en el orden en que se ven.
 *
 * Las imágenes viven en src/assets/otros-trabajos/ y aquí se nombran por
 * su archivo: las medidas salen de la propia imagen al compilar, así que
 * no se escriben a mano. Si falta el archivo o un alt en cualquiera de
 * los dos idiomas, el build se para y dice cuál (lib/galeria-piezas.ts).
 */

/*
 * Las categorías, en el orden de sus chips. Es la única lista: el tipo
 * sale de aquí, y los rótulos del diccionario se declaran contra él, así
 * que una categoría nueva no compila hasta que tiene rótulo en los dos
 * idiomas. Una categoría sin piezas no saca chip.
 */
export const CATEGORIAS = ['tipografia', 'marca', 'grafico', 'web'] as const;

export type Categoria = (typeof CATEGORIAS)[number];

export interface Pieza {
	/* Nombre del archivo dentro de src/assets/otros-trabajos/. */
	archivo: string;
	categoria: Categoria;
	alt: { es: string; en: string };
	/* La imagen va sobre un fondo de color (--marco-galeria), al 78 % del
	   ancho: para capturas que no llevan fondo propio. */
	marco?: true;
	/* Ocupa las dos columnas. Cierra las columnas de encima y el reparto
	   vuelve a empezar debajo. */
	ancho?: 'doble';
}

export const piezas: Pieza[] = [
	{
		archivo: 'venus-areia-bocetos.png',
		categoria: 'tipografia',
		alt: {
			es: 'Bocetos de lettering en blanco sobre negro: «Venus» en cursiva y cinco versiones de «Areia» en mayúsculas.',
			en: 'Lettering sketches in white on black: Venus in script and five versions of Areia in capitals.',
		},
	},
	{
		archivo: 'samurai-logotipo.png',
		categoria: 'marca',
		alt: {
			es: 'Logotipo de Samuraï en blanco sobre negro, en mayúsculas con remates y rombos sobre la Ï.',
			en: 'Samuraï logotype in white on black, in serif capitals with diamond-shaped dots over the Ï.',
		},
	},
	{
		archivo: 'venus-areia-logotipo.png',
		categoria: 'marca',
		alt: {
			es: 'Logotipo de Venus Areia en blanco sobre negro, con remates finos y la U y la S enlazadas.',
			en: 'Venus Areia logotype in white on black, with fine serifs and a linked U and S.',
		},
	},
	{
		archivo: 'samurai-bombo-retrato.png',
		categoria: 'marca',
		alt: {
			es: 'Díptico: el logotipo de Samuraï en el parche rojo y naranja de un bombo y, al lado, el retrato de una mujer con una flor naranja y el logotipo en vertical.',
			en: 'Diptych: the Samuraï logotype on the red and orange head of a bass drum and, next to it, a portrait of a woman holding an orange flower with the logotype set vertically.',
		},
	},
	{
		archivo: 'la-mulligang.jpg',
		categoria: 'grafico',
		alt: {
			es: 'Ilustración de un desierto bajo un cielo lleno de planetas naranjas, con figuras encapuchadas de espaldas y el título «La Mulligang» en letras azules.',
			en: 'Illustration of a desert under a sky full of orange planets, with hooded figures seen from behind and the title La Mulligang in blue letters.',
		},
	},
	{
		archivo: 'venus-areia-metro.png',
		categoria: 'marca',
		alt: {
			es: 'Persona con vestido y guantes largos rojos haciéndose un selfi en un andén de metro, con el logotipo de Venus Areia superpuesto en blanco.',
			en: 'Person in a red dress and long red gloves taking a selfie on a metro platform, with the Venus Areia logotype overlaid in white.',
		},
	},
	{
		archivo: 'samurai-bocetos.png',
		categoria: 'tipografia',
		alt: {
			es: 'Nueve bocetos a lápiz del logotipo de Samuraï en dos columnas, con variaciones de remates, inclinación y caja baja.',
			en: 'Nine pencil sketches of the Samuraï logotype in two columns, with variations in serifs, slant and lowercase.',
		},
	},
];

/*
 * Mientras no haya ninguna pieza real, la sección sigue en construcción:
 * en producción se ven las hederas, la página lleva noindex y queda fuera
 * del sitemap, en los dos idiomas. Las tres cosas cuelgan de este valor
 * —el mapa de rutas lo lee para el noindex y el sitemap, y la página para
 * elegir qué pinta—, así que con la primera pieza cambian juntas y no
 * hay que tocar nada más. El relleno de desarrollo no cuenta.
 */
export const enConstruccion = piezas.length === 0;
