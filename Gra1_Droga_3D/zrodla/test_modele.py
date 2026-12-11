# Test modeli w grze: Playwright, ekran 390×844 (iPhone), zrzuty i błędy konsoli.
import sys, os, asyncio
from playwright.async_api import async_playwright
SRC = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else 'index.html')
OUT = sys.argv[2] if len(sys.argv) > 2 else 'test_out'
os.makedirs(OUT, exist_ok=True)
SHOTS = [  # nazwa, x, z, yaw, pitch, czas, pora roku
    ('1_dom_rodziny', -19, 24, 2.6, .3, 10, 1),
    ('2_dwor_brama', 15, 13.5, 3.14, .42, 15, 2),
    ('3_dwor_z_boku', 30, 17, 2.4, .75, 11, 1),
    ('4_noc_wies', -14, 30, 2.4, .35, 21.5, 1),
    ('5_zima', -10, 20, 2.8, .4, 12, 3),
]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True, is_mobile=True)
        errs = []
        pg.on('console', lambda m: errs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        await pg.goto('file://' + SRC)
        await pg.wait_for_function("window.__MODELE && window.__MODELE!=='ładowanie'", timeout=60000)
        print('modele:', await pg.evaluate('window.__MODELE'))
        for n, x, z, yaw, pit, t, se in SHOTS:
            await pg.evaluate(f"""()=>{{const G=window.__G;G.P.x={x};G.P.z={z};G.S.yaw={yaw};G.S.pitch={pit};G.S.time={t};
              let k=0;while(G.S.season!=={se}&&k++<4)document.getElementById('ss').click();}}""")
            await pg.wait_for_timeout(2500)
            await pg.screenshot(path=f'{OUT}/{n}.png')
        info = await pg.evaluate("""()=>{let m=0,t=0;const R=[];return {w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth}}""")
        print('ekran', info)
        print('BŁĘDY:' if errs else 'Brak błędów w konsoli.'); [print(' ', e[:200]) for e in errs]
        await b.close()
asyncio.run(main())
