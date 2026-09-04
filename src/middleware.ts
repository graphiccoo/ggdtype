import { defineMiddleware } from 'astro:middleware';
import { COOKIE, hasAccess, isRestricted } from './lib/auth';

export const onRequest = defineMiddleware((context, next) => {
	if (!isRestricted(context.url.pathname)) return next();
	if (hasAccess(context.cookies.get(COOKIE)?.value)) return next();

	/* Se muestra el formulario en la misma URL: al acertar, el endpoint
	   devuelve al usuario justo aquí. */
	context.locals.loginTarget = context.url.pathname;
	return context.rewrite('/acceso');
});
