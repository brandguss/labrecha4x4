# Abre el juego con partidas guardadas en muchos puntos del mapa y revisa que cargue en todos.
# uso: python3 herramientas/arranque.py ["x,z" "x,z" ...]
import os,sys,asyncio,json
from playwright.async_api import async_playwright
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PTS=[tuple(map(float,a.split(','))) for a in sys.argv[1:]] or [(948,300),(-60,250),(0,900),(-900,900),(-1000,110),(900,-900),(-900,-900),(0,-1200),(600,1200),(300,0)]
async def main():
    mal=0
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
        for i,(x,z) in enumerate(PTS):
            c=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);pg=await c.new_page()
            async def r(route):
                u=route.request.url
                if 'three.module' in u: await route.fulfill(path=RAIZ+'/node_modules/three/build/three.module.min.js',content_type='text/javascript',headers={'access-control-allow-origin':'*'})
                elif u.startswith('http://juego/'): await route.fulfill(path=RAIZ+'/index.html',content_type='text/html')
                else: await route.abort()
            await pg.route('**/*',r)
            pg.on('console',lambda m:print('   ',m.text[:900]) if m.type=='error' and 'ERR_FAILED' not in m.text else None)
            await pg.add_init_script("localStorage.setItem('brecha.partida',JSON.stringify("+json.dumps({'v':2,'p':[x,z,i*.7]})+"))")
            await pg.goto('http://juego/')
            await pg.wait_for_function("window.__j||document.getElementById('cargaTxt').textContent.startsWith('No se')",timeout=280000)
            await pg.wait_for_timeout(1500)
            ok=await pg.evaluate("!!window.__j&&[__j.auto.p.x|0,__j.auto.p.z|0]");mal+=not ok
            print((x,z),'bien' if ok else 'FALLA',ok,'' if ok else await pg.evaluate("document.getElementById('cargaTxt').textContent"),flush=True);await c.close()
        await b.close()
    sys.exit(mal>0)
asyncio.run(main())
