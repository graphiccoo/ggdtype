#!/bin/sh
# Recorta las fuentes a los caracteres que el sitio puede necesitar.
#
# No va en el build: las fuentes cambian una vez cada mucho, y meter
# fonttools —que es Python— en el despliegue por algo que se hace a mano
# cada año no compensa. Se ejecuta cuando se cambie una fuente, y el
# resultado se sube al repo.
#
# Los originales completos viven en private/originales/fuentes.
#
#   pip3 install fonttools brotli
#   sh scripts/subset-fuentes.sh
#
# Se invoca por módulo y no por el ejecutable `pyftsubset`, que pip deja
# en un bin de usuario que no siempre está en el PATH.
#
# Qué se conserva:
#   U+0020-007E  latín básico
#   U+00A0-00FF  Latin-1 Supplement: acentos, ñ, ¿, ¡, ü, comillas bajas…
#   U+2013,2014  guiones corto y largo
#   U+2019       comilla tipográfica
#
# Lo que NO está y hay que saberlo: el ⊘ (U+2298) del configurador. No lo
# trae ninguna de las familias, así que ya hoy lo pinta el sistema;
# incluirlo en el subset no lo haría aparecer.
#
# Roboto llega variable, con peso de 100 a 900 y ancho de 75 a 100. El
# sitio la usa de 400 a 900 (la guía del sistema de Pronto llega al Black
# de sus portadillas) y siempre a ancho normal, así que antes del recorte
# se fijan los ejes a eso: el archivo se queda en la mitad.
set -e

ORIGEN="private/originales/fuentes"
DESTINO="public/fonts"
RANGOS="U+0020-007E,U+00A0-00FF,U+2013,U+2014,U+2019"

for fuente in "$ORIGEN"/*.woff2; do
	nombre=$(basename "$fuente")
	entrada="$fuente"
	case "$nombre" in
	Roboto-*)
		entrada="$(mktemp -d)/$nombre.ttf"
		python3 -m fontTools.varLib.instancer "$fuente" wght=400:900 wdth=100 -q -o "$entrada"
		;;
	esac
	python3 -m fontTools.subset "$entrada" \
		--output-file="$DESTINO/$nombre" \
		--flavor=woff2 \
		--unicodes="$RANGOS" \
		--layout-features='kern,liga,clig,calt,ccmp,locl,mark,mkmk' \
		--name-IDs='*' \
		--notdef-outline
	[ "$entrada" = "$fuente" ] || rm -rf "$(dirname "$entrada")"
	antes=$(wc -c < "$fuente")
	despues=$(wc -c < "$DESTINO/$nombre")
	printf '  %-34s %6s KB → %5s KB\n' "$nombre" "$((antes / 1024))" "$((despues / 1024))"
done
