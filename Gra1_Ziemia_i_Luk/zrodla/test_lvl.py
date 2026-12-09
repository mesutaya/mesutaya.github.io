import json, sys
from playwright.sync_api import sync_playwright
URL = 'http://localhost:8765/index.html'
OLD = open('/tmp/oldsave.json').read()
res = {}

def run(page, label, setup):
    errs, f404 = [], []
    page.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.on('response', lambda r: f404.append(r.url) if r.status == 404 else None)
    page.goto(URL); page.wait_for_timeout(300)
    page.evaluate(setup)
    phases, hscroll, guard = set(), 0, 0
    while guard < 900:
        guard += 1
        st = page.evaluate("""() => {
          const r=G.run; if(!r) return {ph:'none'}; G.meta.noLimit=true; const ph=r.phase;
          if(ph==='end') return {ph};
          const M=document.getElementById('main');
          if(ph==='plan'){ const ch=[...M.querySelectorAll('[data-a=eve]')]; if(ch.length){ ch[Math.floor(Math.random()*ch.length)].click(); }
             autoAssign(r); const b=document.querySelector('[data-a=exec]'); b.click(); }
          else if(ph==='report'&&r.rep.seed==='pending'&&M.querySelector('[data-a=seed]')){ const c=[...M.querySelectorAll('[data-a=seed]')]; (c.find(x=>x.dataset.v==='6')||c[0]).click(); }
          else { const el=M.querySelector('button.choice:not([disabled])')||M.querySelector('button.btn:not([disabled])')||M.querySelector('button.btn2:not([disabled])');
             if(!el) return {ph, stuck:true}; el.click(); }
          const sw=document.documentElement.scrollWidth>window.innerWidth+1;
          return {ph, sw};
        }""")
        phases.add(st['ph'])
        if st.get('sw'): hscroll += 1
        if st['ph'] in ('end', 'none') or st.get('stuck'): break
    out = page.evaluate("""() => { const r=G.run; ensureLv(r); UI.tab='rod'; render();
       const rod=document.getElementById('main').innerText;
       const code=legacy(r); const L=JSON.parse(decodeURIComponent(escape(atob(code.slice(5)))));
       return {sex:r.hero.sex, s:r.s, win:r.res&&r.res.win, rank:r.hero.rank, lv:r.lv.l, cechy:r.lv.cechy, umiejetnosci:L.umiejetnosci, rodOK:rod.includes('Umiejętności')&&rod.includes('Wiek'), sw:document.documentElement.scrollWidth>window.innerWidth+1}; }""")
    page.screenshot(path=f'/tmp/shot_{label}_rod.png', full_page=False)
    out.update(phases=sorted(phases), hscroll=hscroll, errors=errs[:5], e404=f404[:5], steps=guard)
    res[label] = out

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    for sex in ['m', 'f']:
        pg = ctx.new_page()
        run(pg, 'syn' if sex == 'm' else 'corka', f"() => {{ G=blank(); newRun({{sex:'{sex}'}}); startSeason(); save(); render(); }}")
        pg.close()
    # stary zapis: wczytanie z localStorage po przeładowaniu
    pg = ctx.new_page(); pg.goto(URL)
    pg.evaluate("(s) => { localStorage.setItem('rod1_ziemia_v1', s); }", OLD)
    pg.reload(); pg.wait_for_timeout(300)
    mig = pg.evaluate("() => ({s:G.run.s, bxp:G.run.hero.bxp, lv:G.run.lv.l, xp:G.run.lv.xp, bow:G.run.hero.bow})")
    res['migracja'] = mig
    run(pg, 'stary_zapis', "() => { render(); }")
    pg.close()
    # wymuszona scena cechy + wieczór + ekran planu
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(200)
    f = pg.evaluate("""() => { G=blank(); newRun({sex:'f'}); startSeason(); let g=0;
      while(G.run.phase!=='plan'&&g++<20){const M=document.getElementById('main');render();const el=document.querySelector('#main button.choice,#main button.btn');if(!el)break;el.click();}
      render(); const eve=[...document.querySelectorAll('[data-a=eve]')].map(e=>e.innerText);
      const r=G.run; r.lv.q=[{k:'oko',v:3,age:false}]; r.lvRet='after'; r.phase='lvl'; render();
      const txt=document.getElementById('main').textContent; document.querySelector('[data-a=lvl]').click();
      return {eve, sceneHasThought:txt.includes('Co w tobie'), cechy:G.run.lv.cechy, after:G.run.phase}; }""")
    pg.screenshot(path='/tmp/shot_cecha_po.png')
    f['errors'] = errs; res['wymuszona_cecha'] = f
    pg.close(); b.close()
print(json.dumps(res, ensure_ascii=False, indent=1))
