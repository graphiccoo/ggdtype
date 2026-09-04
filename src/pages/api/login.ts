import type { APIRoute } from 'astro';
import { COOKIE, MAX_AGE, accessToken, passwordMatches } from '../../lib/auth';

export const prerender = false;

/* Solo rutas internas: evita que un redirect manipulado saque al
   usuario fuera del sitio. */
function safeTarget(value: FormDataEntryValue | null): string {
	const path = typeof value === 'string' ? value : '';
	return path.startsWith('/') && !path.startsWith('//') ? path : '/';
}

export const POST: APIRoute = async ({ request, cookies, url }) => {
	const form = await request.formData();
	const target = safeTarget(form.get('redirect'));
	const input = form.get('password');

	if (typeof input !== 'string' || !passwordMatches(input)) {
		const retry = new URL('/acceso', url);
		retry.searchParams.set('redirect', target);
		retry.searchParams.set('error', '1');
		return new Response(null, { status: 303, headers: { Location: retry.pathname + retry.search } });
	}

	cookies.set(COOKIE, accessToken(), {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		secure: url.protocol === 'https:',
		maxAge: MAX_AGE,
	});

	return new Response(null, { status: 303, headers: { Location: target } });
};
