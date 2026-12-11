import asyncio, sys
from playwright.async_api import async_playwright
OUT='/home/claude/t2'; import os; os.makedirs(OUT,exist_ok=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        errs=[];pg.on('console',lambda m:errs.append(m.type+': '+m.text) if m.type in('error','warning') and 'GPU stall' not in m.text else None);pg.on('pageerror',lambda e:errs.append('pageerror: '+str(e)))
        await pg.goto('file:///home/claude/g2/index.html')
        await pg.wait_for_function("window.__MODELE && window.__MODELE!=='ładowanie'",timeout=90000)
        print('modele:',await pg.evaluate('window.__MODELE'))
        async def shot(n,x,z,yaw,pit,t,wait=2500):
            await pg.evaluate(f"()=>{{const G=window.__G;G.P.x={x};G.P.z={z};G.P.vx=G.P.vz=0;G.S.yaw={yaw};G.S.pitch={pit};G.S.time={t};}}")
            await pg.wait_for_timeout(wait);await pg.screenshot(path=f'{OUT}/{n}.png')
        await shot('1_wies',-19,24,2.6,.32,9.5)
        await shot('2_pola',-12,-14,0.3,.5,10)
        await shot('3_dwor',15,12,3.14,.38,15)
        await shot('4_las_rzeka',-30,8,1.9,.3,11)
        await shot('5_wieczor',-14,30,2.4,.3,18.2)
        # zadania
        r=await pg.evaluate("""async()=>{const G=window.__G,o=[];const w=ms=>new Promise(r=>setTimeout(r,ms));
          o.push('q0 '+G.S.q);G.QEV('talk:ojciec');o.push('q '+G.S.q);G.P.x=G.GATE.p[0]+1.5;G.P.z=G.GATE.p[1]+2.5;await w(300);o.push('ctx '+(G.ctx()&&G.ctx().t));G.useGate();o.push('q '+G.S.q);
          G.QEV('talk:mentor');o.push('q '+G.S.q+' arrows '+G.ARW.length);for(const a of G.ARW){G.P.x=a.p[0];G.P.z=a.p[1];await w(200);}o.push('q '+G.S.q+' ar '+G.S.ar);
          G.QEV('talk:mentor');o.push('q '+G.S.q);G.P.x=G.RANGE.c[0];G.P.z=G.RANGE.c[1];await w(300);o.push('ctx '+(G.ctx()&&G.ctx().t));
          for(let i=0;i<14&&G.S.q===5;i++){G.shoot();await w(900);}await w(1200);o.push('q '+G.S.q+' hits '+G.S.hits);
          G.jump();await w(150);o.push('jump h '+G.P.h.toFixed(2));await w(800);G.roll();await w(100);o.push('roll '+G.P.roll.toFixed(2));return o.join(' | ');}""")
        print(r)
        await pg.evaluate("()=>{const G=window.__G;G.P.x=G.RANGE.c[0];G.P.z=G.RANGE.c[1]-2;G.S.yaw=Math.PI;G.S.time=17;}")
        await pg.wait_for_timeout(2500);await pg.screenshot(path=f'{OUT}/6_strzelnica.png')
        print('\n'.join(errs[:15]) or 'Brak błędów')
        await b.close()
asyncio.run(main())
