"""Gra 2 v4 — test Playwright (Chrome 390×844): syn z ROD1 v4, córka bez kodu, stary zapis, wymuszona cecha.
Uruchom: python3 -m http.server 8765 w folderze z index.html, potem python3 test_lvl.py"""
import json, base64
from playwright.sync_api import sync_playwright
URL = 'http://localhost:8765/index.html'
OLD = open('/tmp/oldsave2.json').read()
ROD1 = 'ROD1.' + base64.b64encode(json.dumps({'v': 1, 'gra': 1, 'rod': 'Kurozawa', 'boh': 'Tarō', 'plec': 'm', 'ranga': 3, 'status': 'Rōtō',
    'majatek': {'ryz': 20}, 'pamiatki': ['Łuk mentora'], 'motto': 'Najpierw ziarno', 'lekcje': ['plan'], 'kamon': {'ring': 2, 'motif': 'ya', 'n': 1, 'col': '#9e2f22'},
    'zmarli': [{'imie': 'Heiji', 'kto': 'przyjaciel', 'jak': 'Ichi-no-Tani', 'pamiatka': 'Słomiany konik'}],
    'umiejetnosci': {'luk': 5, 'cialo': 4, 'ziemia': 2, 'oko': 3, 'slowo': 4, 'cechy': ['oddech', 'nauczyciel', 'pismo']}}, ensure_ascii=False).encode()).decode()
res = {}
STEP = """() => {
  const r=G.run; if(!r) return {ph:'none'}; G.meta.noLimit=true; const ph=r.phase; if(ph==='end') return {ph};
  const M=document.getElementById('main');
  if(ph==='plan'){ const ch=[...M.querySelectorAll('[data-a=eve]')]; if(ch.length) ch[Math.floor(Math.random()*ch.length)].click();
     const b=M.querySelector('[data-a=exec]'); b.click(); }
  else if(ph==='intro'){ if(!r.steward) M.querySelector('[data-a=stew]').click(); else M.querySelector('[data-a=begin]').click(); }
  else if(ph==='report'&&M.querySelector('[data-a=own]')){ M.querySelector('[data-a=own]').click(); }
  else { const el=M.querySelector('button.choice:not([disabled])')||M.querySelector('button.btn:not([disabled])')||M.querySelector('button.btn2:not([disabled])');
     if(!el) return {ph, stuck:true}; el.click(); }
  return {ph, sw:document.documentElement.scrollWidth>window.innerWidth+1, lvl:ph==='lvl'?M.innerText.slice(0,80):null};
}"""

def run(page, label, setup):
    errs, f404 = [], []
    page.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.on('response', lambda r: f404.append(r.url) if r.status == 404 else None)
    page.goto(URL); page.wait_for_timeout(300)
    extra = page.evaluate(setup)
    phases, hscroll, guard, lvls = set(), 0, 0, []
    while guard < 1200:
        guard += 1
        st = page.evaluate(STEP)
        phases.add(st['ph'])
        if st.get('lvl'): lvls.append(st['lvl'])
        if st.get('sw'): hscroll += 1
        if st['ph'] == 'interres' and label == 'syn_ROD1': page.screenshot(path='/tmp/g2_interres.png')
        if st['ph'] in ('end', 'none') or st.get('stuck'): break
    out = page.evaluate("""() => { const r=G.run; UI.tab='rod'; render(); const rod=document.getElementById('main').innerText;
       const L=JSON.parse(decodeURIComponent(escape(atob(legacy(r).slice(5)))));
       return {sex:r.hero.sex, s:r.s, win:r.res&&r.res.win, rank:r.hero.rank, lv:r.lv.l, cechy:r.lv.cechy, inh:r.lv.inh, umiejetnosci:L.umiejetnosci,
         rodOK:rod.includes('Umiejętności')&&rod.includes('Wiek'), sw:document.documentElement.scrollWidth>window.innerWidth+1}; }""")
    page.screenshot(path=f'/tmp/g2_{label}_rod.png')
    out.update(setup=extra, phases=sorted(phases), hscroll=hscroll, errors=errs[:5], e404=f404[:5], steps=guard, lvlScenes=len(lvls), lvlFirst=lvls[:2])
    res[label] = out

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    pg = ctx.new_page()
    run(pg, 'syn_ROD1', "(c) => { G=blank(); newRun({sex:'m',code:%s}); save(); render(); const M=document.getElementById('main').innerText; const vis=[...document.querySelectorAll('#tabs button')].filter(b=>b.style.display!=='none').map(b=>b.dataset.v); return {tabsStart:vis, interSkills:/co umiał/i.test(M), hint:M.includes('Łuk i Ciało przodka'), lvStart:G.run.lv.l, docs:G.run.docs}; }" % json.dumps(ROD1))
    pg.close()
    pg = ctx.new_page()
    run(pg, 'corka', "() => { G=blank(); newRun({sex:'f'}); save(); render(); return {lvStart:G.run.lv.l}; }")
    pg.close()
    # stary zapis Gry 2 (v3, bez r.lv) po przeładowaniu
    pg = ctx.new_page(); pg.goto(URL)
    pg.evaluate("(s) => { localStorage.setItem('rod2_wiatr_v1', s); }", OLD)
    pg.reload(); pg.wait_for_timeout(300)
    res['migracja'] = pg.evaluate("() => { render(); const vis=[...document.querySelectorAll('#tabs button')].filter(b=>b.style.display!=='none').map(b=>b.dataset.v); return {s:G.run.s, e:G.run.hero.e, lv:G.run.lv.l, bow:G.run.hero.bow, phase:G.run.phase, tabs:vis, newCard:!!document.querySelector('.newt'), dots:document.querySelectorAll('#tabs button.new').length}; }")
    run(pg, 'stary_zapis', "() => { render(); return null; }")
    pg.close()
    # wymuszona scena cechy (Oko 3) + karta Wieczory na planie
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(200)
    f = pg.evaluate("""() => { G=blank(); newRun({sex:'m'}); G.run.phase='intro'; pickSteward(0); startSeason(); let g=0;
      while(G.run.phase!=='plan'&&g++<30){render();const el=document.querySelector('#main button.choice,#main button.btn');if(!el)break;el.click();save();}
      render(); const eve=!!document.querySelector('[data-a=eve]');
      G.run.lv.xp.oko=30; execSeason(); render(); document.querySelector('[data-a=next]')&&document.querySelector('[data-a=next]').click(); render();
      const M=document.getElementById('main').innerText; const ph=G.run.phase; const tr=[...document.querySelectorAll('[data-a=lvPick]')].map(x=>x.dataset.v);
      return {eveCard:eve, ph, traitBtns:tr, scene:M.slice(0,160)}; }""")
    pg.screenshot(path='/tmp/g2_cecha.png')
    if f['traitBtns']:
        while pg.evaluate("G.run.phase")=='lvl':
            pg.click('[data-a=lvPick] >> nth=0'); pg.wait_for_timeout(50)
    f['after'] = pg.evaluate("() => ({ph:G.run.phase, cechy:G.run.lv.cechy})")
    f['errors'] = errs
    res['cecha'] = f
    pg = ctx.new_page(); pg.goto(URL); pg.wait_for_timeout(200)
    res['zakladki'] = pg.evaluate("""() => { G=blank(); newRun({sex:'m'}); const out=[]; const vis=()=>[...document.querySelectorAll('#tabs button')].filter(b=>b.style.display!=='none').map(b=>b.dataset.v).join(',');
      render(); out.push('inter:'+vis());
      let g=0; while(g++<400 && G.run.s<10){ const r=G.run; render(); const M=document.getElementById('main');
        if(r.phase==='plan'){ const nc=M.querySelector('.newt'); if(nc){ out.push('s'+r.s+' NOWE '+nc.querySelector('h3').innerText+' | '+vis()+' | kropki '+document.querySelectorAll('#tabs button.new').length+' | pasek '+document.getElementById('hd').innerText.replace(/\\s+/g,' ')); M.querySelector('[data-a=tabLater]').click(); continue; } M.querySelector('[data-a=exec]').click(); continue; }
        if(r.phase==='intro'){ if(!r.steward) M.querySelector('[data-a=stew]').click(); else M.querySelector('[data-a=begin]').click(); continue; }
        const el=M.querySelector('button.choice:not([disabled])')||M.querySelector('button.btn:not([disabled])'); if(!el) break; el.click(); }
      return out; }""")
    pg.close()
    b.close()
print(json.dumps(res, ensure_ascii=False, indent=1))
