import { createHash, timingSafeEqual } from 'node:crypto';
import { restrictedPaths } from '../data/projects';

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

export function isRestricted(pathname: string): boolean {
	const path = pathname.replace(/\/+$/, '') || '/';
	return restrictedPaths.some((route) => path === route || path.startsWith(`${route}/`));
}
