import os,sys,asyncio,json
from playwright.async_api import async_playwright
# uso: python3 herramientas/shot.py ANCHO ALTO nombre "codigo js" [nombre "codigo js" ...]
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAL=os.environ.get('SAL',os.path.join(RAIZ,'pruebas'));os.makedirs(SAL,exist_ok=True)
PRE=open(AQUI+'/pre.js').read()+open(AQUI+'/flota.js').read()
async def main():
    W,H=int(sys.argv[1]),int(sys.argv[2]);jobs=sys.argv[3:]
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
        c=await b.new_context(viewport={'width':W,'height':H},has_touch=W<900 or H<500,is_mobile=W<900 or H<500)
        pg=await c.new_page()
        pg.on('console',lambda m:print('LOG',m.type,m.text[:1800]) if (m.type in('error','warning') and 'Performance' not in m.text and 'useProgram' not in m.text and 'ERR_FAILED' not in m.text) or 'T:' in m.text else None)
        pg.on('pageerror',lambda e:print('ERR',e))
        async def r(route):
            u=route.request.url
            if 'three.module' in u: await route.fulfill(path=RAIZ+'/node_modules/three/build/three.module.min.js',content_type='text/javascript',headers={'access-control-allow-origin':'*'})
            elif u.startswith('http://juego/'): await route.fulfill(path=RAIZ+'/index.html',content_type='text/html')
            else: await route.abort()
        await pg.route('**/*',r)
        await pg.add_init_script("window.__prueba=1")
        await pg.goto('http://juego/')
        await pg.wait_for_function("window.__j||document.getElementById('cargaTxt').textContent.startsWith('No se')",timeout=280000)
        print(await pg.evaluate("document.getElementById('cargaTxt').textContent"))
        for i in range(0,len(jobs),2):
            print(jobs[i],await pg.evaluate("(()=>{"+PRE+jobs[i+1]+"})()"))
            await pg.screenshot(path=SAL+'/'+jobs[i]+'.png',timeout=120000)
        await b.close()
asyncio.run(main())
