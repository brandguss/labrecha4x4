# La Brecha 4x4

Juego 3D de manejo todoterreno en mundo abierto. Corre en el navegador, en celular o computadora, sin instalar nada.

![Manejo con GPS y carga](capturas/manejo.jpg)

| Inicio | Desierto | La Pasadita |
|---|---|---|
| ![Menú de inicio](capturas/inicio.jpg) | ![Dunas](capturas/desierto.jpg) | ![Tiendita](capturas/la-pasadita.jpg) |

## Qué trae

- 26 lugares por descubrir y 10 tienditas La Pasadita
- 15 vehículos con física de suspensión, daño, gasolina y modificaciones
- Historia de 6 capítulos, reputación, encargos y 8 carreras
- Clima dinámico, noche y tormentas de arena
- GPS con voz, winch, caravana, radio y modo foto
- Partida que se guarda sola, con código de respaldo

## Jugar

Abre `index.html` en el navegador. Necesita internet, porque Three.js y la tipografía se cargan de fuera.

Para jugarlo con un enlace, activa GitHub Pages: **Settings > Pages > Deploy from a branch > `main` / `(root)`**. Quedaría en `https://brandguss.github.io/labrecha4x4/`. Con el plan gratuito de GitHub, Pages pide que el repositorio sea público.

La partida se guarda por dirección. Para traerla de otro enlace: **Ajustes > Respaldo y código**, copia el código allá y pégalo aquí.

## Cambiar el juego

El código está en `src/`. No edites `index.html`: se genera con

```bash
bash build.sh
```

| Archivo | Contenido |
|---|---|
| `00_head.html` | Página, estilos y HTML de las pantallas |
| `10_base.js` | Utilidades, guardado y ajustes |
| `20_mundo.js`, `30_vida.js` | Terreno, caminos, vegetación |
| `39_autos.js` | Modelos de vehículos comprimidos (generado) |
| `40_trocas.js`, `45_fisica.js` | Vehículos y física |
| `47_lugares.js`, `48_zonas.js`, `48b_tiendas.js` | Pueblo, lugares y tienditas |
| `49_particulas.js` | Polvo, lodo, agua, humo, chispas y ambiente |
| `50_fx.js`, `50b_radio.js` | Efectos visuales, sonido y radio |
| `55_pie.js`, `57_dinero.js` | A pie, taller, encargos y carreras |
| `58_clima.js`, `59_noche.js` | Clima, noche y cámara |
| `59b_gps.js`, `59c_fierro.js`, `59d_hud.js` | GPS, gasolina, daño, winch y pantalla |
| `59e_historia.js` | Capítulos, La Travesía y partida guardada |
| `60_juego.js` | Ciclo del juego, rivales y arranque |

## Probar

```bash
npm install
pip install playwright && playwright install chromium
python3 herramientas/shot.py 844 390 captura "__j.arranca();return G(10)"
herramientas/carrera.sh 0 despejado "1 3 8"
```

Las capturas quedan en `pruebas/`. `carrera.sh` corre las carreras con piloto automático.

## Rehacer los modelos

Solo hace falta si cambias un archivo de `modelos/originales/` o `modelos/cuerpos/`. Usa Python con numpy y Pillow.

```bash
cd modelos && npm install && node lee.mjs && python3 hornea.py && node lod.mjs && cd .. && bash build.sh
```

## Créditos

Ver [CREDITOS.md](CREDITOS.md).
