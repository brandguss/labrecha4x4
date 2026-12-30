#!/usr/bin/env bash
# Corre carreras con piloto automático. uso: herramientas/carrera.sh TROCA CLIMA "1 3 5"
cd "$(dirname "$0")/.."
a=(z0 "__j.arranca();__j.acabaPasos();__j.elige($1);__j.ponClima('$2',true);window.__cam=[0,-50,0,0,-60,1];return 1")
for i in $3; do a+=(z$i "return P($i)"); done
python3 -u herramientas/shot.py 160 100 "${a[@]}"
