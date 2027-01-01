#!/usr/bin/env bash
# Une src/ en un solo index.html y revisa que el código no tenga errores de sintaxis.
set -euo pipefail
cd "$(dirname "$0")/src"
cat 00_head.html 10_base.js 20_mundo.js 30_vida.js 38_fotos.js 39_autos.js 40_trocas.js 45_fisica.js 47_lugares.js 48_zonas.js 48b_tiendas.js 49_particulas.js 50_fx.js 50b_radio.js 55_pie.js 57_dinero.js 58_clima.js 59_noche.js 59b_gps.js 59c_fierro.js 59d_hud.js 59e_historia.js 60_juego.js 99_fin.html > ../index.html
cd ..
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
sed -n '/<script type="module">/,/<\/script>/p' index.html | sed '1d;$d' > "$tmp/juego.mjs"
node --check "$tmp/juego.mjs"
wc -c index.html
