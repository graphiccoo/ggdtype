# Assets de casos protegidos

Las imágenes de los casos con contraseña van aquí, **fuera de `/public`**,
para que nunca se sirvan como archivo estático.

Se piden por el endpoint que comprueba la misma cookie que las rutas
protegidas:

    private/media/panorama/informe-01.png  ->  /api/media/panorama/informe-01.png

Sin cookie válida, el endpoint responde 404 (no 403: no confirma que el
archivo exista).

Formatos servidos: avif, gif, jpg, jpeg, pdf, png, svg, webp.
