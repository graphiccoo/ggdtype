# Assets de casos protegidos

Las imágenes de los casos con contraseña van aquí, **fuera de `/public`**,
para que nunca se sirvan como archivo estático.

Una carpeta por caso, con el mismo nombre con el que se habla de él:

    private/media/informe/    assets del caso de Informes
    private/media/perfiles/   assets del caso de Perfiles

Se piden por el endpoint que comprueba la misma cookie que las rutas
protegidas, y la ruta incluye la carpeta:

    private/media/perfiles/artefacto-01.png  ->  /api/media/perfiles/artefacto-01.png

Sin cookie válida, el endpoint responde 404 (no 403: no confirma que el
archivo exista).

Formatos servidos: avif, gif, jpg, jpeg, pdf, png, svg, webp.
