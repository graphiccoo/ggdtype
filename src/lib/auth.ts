import { createHash, timingSafeEqual } from 'node:crypto';

export const COOKIE = 'ggdtype_access';
export const MAX_AGE = 60 * 60 * 24 * 30; /* 30 días */

/* En Vercel el secreto se inyecta en runtime (process.env); en dev lo
   carga Vite desde .env (import.meta.env). */
function password(): string {
	return process.env.PORTFOLIO_PASSWORD ?? import.meta.env.PORTFOLIO_PASSWORD ?? '';
}

function sha256(value: string): Buffer {
	return createHash('sha256').update(value).digest();
}

/* Comparar hashes garantiza longitudes iguales, que es lo que
   timingSafeEqual exige. */
function sameDigest(a: Buffer, b: Buffer): boolean {
	return a.length === b.length && timingSafeEqual(a, b);
}

/* Valor de la cookie: derivado de la contraseña, así que cambiarla
   invalida todas las sesiones abiertas. No revela la contraseña. */
export function accessToken(): string {
	return createHash('sha256').update(`ggdtype:${password()}`).digest('hex');
}

export function isConfigured(): boolean {
	return password().length > 0;
}

export function passwordMatches(input: string): boolean {
	/* Sin contraseña configurada no se concede acceso a nada. */
	if (!isConfigured()) return false;
	return sameDigest(sha256(input), sha256(password()));
}

export function hasAccess(cookie: string | undefined): boolean {
	if (!isConfigured() || !cookie) return false;
	return sameDigest(Buffer.from(cookie), Buffer.from(accessToken()));
}

/*
 * Superficie protegida, declarada por prefijo y no caso por caso, para
 * que el olvido juegue a favor: un caso nuevo nace pidiendo contraseña,
 * y publicarlo obliga a escribirlo abajo a propósito. Con la lista al
 * revés —enumerar lo protegido— bastaba con no dar de alta una página
 * para publicar material de cliente sin darse cuenta.
 *
 * Un prefijo por idioma: los casos en inglés cuelgan de `/en/cases`, y
 * sin esta segunda entrada se servirían sin contraseña. Al añadir un
 * idioma hay que añadir aquí su prefijo de casos; la prueba de los seis
 * caminos lo vigila.
 */
const PREFIJOS_PROTEGIDOS = ['/casos', '/en/cases'];

/*
 * Excepciones públicas dentro de un prefijo protegido. Hoy no hay
 * ninguna; añadir aquí es una decisión deliberada, no un descuido.
 */
const RUTAS_PUBLICAS: string[] = [];

const normalizar = (pathname: string) => pathname.replace(/\/+$/, '') || '/';

const cuelgaDe = (path: string, prefijo: string) =>
	path === prefijo || path.startsWith(`${prefijo}/`);

export function isRestricted(pathname: string): boolean {
	const path = normalizar(pathname);
	/* La excepción manda sobre el prefijo. */
	if (RUTAS_PUBLICAS.some((ruta) => cuelgaDe(path, ruta))) return false;
	return PREFIJOS_PROTEGIDOS.some((prefijo) => cuelgaDe(path, prefijo));
}
