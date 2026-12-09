/* ================= WIDOKI ================= */
let UI={tab:'gra',confirm:null,setup:{sex:'m',name:''}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nl=s=>esc(s).split('\n\n').map((t,i)=>`<p class="${i?'acc sm':''}">${t}</p>`).join('');

/* ---------- herb (kamon) ---------- */
const MOTIFS={tomoe:'Trzy przecinki (tomoe)',hishi:'Romb (hishi)',ya:'Strzała (ya)',nami:'Fala (nami)',ha:'Liść (ha)',boshi:'Gwiazdy (hoshi)',hiki:'Pasy (hiki)'};
function motifPath(m){switch(m){
 case'tomoe':return'<circle cx="0" cy="-13" r="8"/><path d="M-8 -13 C-10 2 6 12 16 4 C6 6 -2 0 8 -13 Z"/>';
 case'hishi':return'<path d="M0 -24 L14 -8 L0 8 L-14 -8 Z"/>';
 case'ya':return'<path d="M-2 -26 L2 -26 L2 10 L-2 10 Z"/><path d="M0 -32 L6 -22 L-6 -22 Z"/><path d="M-2 10 L-8 18 L-8 12 L-2 4 Z M2 10 L8 18 L8 12 L2 4 Z"/>';
 case'nami':return'<path d="M-24 -4 C-16 -18 -4 -18 0 -6 C4 -18 16 -18 24 -4 L24 2 C16 -10 6 -8 0 2 C-6 -8 -16 -10 -24 2 Z"/>';
 case'ha':return'<path d="M0 -28 C14 -18 14 0 0 8 C-14 0 -14 -18 0 -28 Z"/><path d="M0 8 L0 14" stroke="currentColor" stroke-width="3"/>';
 case'boshi':return'<circle cx="0" cy="-14" r="8"/>';
 case'hiki':return'<rect x="-22" y="-20" width="44" height="8"/><rect x="-22" y="-4" width="44" height="8"/>';}return'';}
function kamonSVG(k,size=96){const n=k.motif==='hiki'?1:k.n,rot=k.motif==='hiki'?[0]:Array.from({length:n},(_,i)=>i*360/n);
 const off=n===1?(k.motif==='boshi'||k.motif==='tomoe'?12:10):0;
 let s=`<svg width="${size}" height="${size}" viewBox="-50 -50 100 100" style="color:${k.col}"><circle r="48" fill="#efe6d2"/>`;
 if(k.ring===1)s+=`<circle r="40" fill="none" stroke="${k.col}" stroke-width="4"/>`;
 if(k.ring===2)s+=`<circle r="39" fill="none" stroke="${k.col}" stroke-width="8"/>`;
 if(k.ring===3)s+=`<circle r="41" fill="none" stroke="${k.col}" stroke-width="3"/><circle r="35" fill="none" stroke="${k.col}" stroke-width="3"/>`;
 const sc=k.ring?.8:1;s+=`<g fill="${k.col}" transform="scale(${sc}) translate(0 ${off})">`;
 rot.forEach(a=>{s+=`<g transform="rotate(${a})">${motifPath(k.motif)}</g>`;});
 return s+'</g></svg>';}

/* ---------- mapa lokalna (losowa wieś) ---------- */
function genVillage(seed){const R=seeded(seed),W=12,H=9,c=Array(W*H).fill('plain');const at=(x,y)=>y*W+x;
 const coast=W-2-Math.floor(R()*2);for(let y=0;y<H;y++){const cx=coast+Math.floor(R()*2)-(y%3===0?1:0);for(let x=cx;x<W;x++)c[at(x,y)]='sea';}
 for(let y=0;y<H;y++){const fx=1+Math.floor(R()*2)+(y<2||y>H-3?1:0);for(let x=0;x<fx;x++)c[at(x,y)]='forest';}
 let ry=2+Math.floor(R()*(H-4)),river=[];for(let x=0;x<W;x++){if(c[at(x,ry)]==='sea')break;if(c[at(x,ry)]!=='forest')c[at(x,ry)]='river';river.push(at(x,ry));if(R()<.35)ry=clamp(ry+(R()<.5?-1:1),1,H-2);if(c[at(x,ry)]!=='sea'&&c[at(x,ry)]!=='forest')c[at(x,ry)]='river';}
 const ta=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=at(x,y);if(c[i]!=='plain')continue;const nearR=[[0,1],[0,-1],[1,0],[-1,0],[0,2],[0,-2]].some(([dx,dy])=>{const X=x+dx,Y=y+dy;return X>=0&&Y>=0&&X<W&&Y<H&&c[at(X,Y)]==='river';});if(nearR&&R()<.8){c[i]='ta';ta.push(i);}}
 const plains=[];c.forEach((v,i)=>{if(v==='plain')plains.push(i);});
 const home=plains[Math.floor(R()*plains.length)];c[home]='home';
 const hx=home%W,hy=Math.floor(home/W);
 const near=(i)=>Math.abs(i%W-hx)+Math.abs(Math.floor(i/W)-hy);
 const fam=ta.slice().sort((a,b)=>near(a)-near(b)).slice(0,3);
 const pl2=plains.filter(i=>c[i]==='plain').sort(()=>R()-.5);
 const put=(t,n)=>{for(let k=0;k<n&&pl2.length;k++){const i=pl2.pop();if(c[i]==='plain')c[i]=t;}};
 put('house',5);put('hatake',4);put('yakata',1);put('shrine',1);
 const forest=c.map((v,i)=>v==='forest'?i:-1).filter(i=>i>=0);
 return{W,H,c,fam,home,forest};}
function villageSVG(r){const V=genVillage(r.mapSeed),S=30,sz=r.s%4;
 const fieldCol={planted:'#4f7f9c',grown:'#5f9a4a',stubble:'#8a6a3e',winter:'#c9c3b5',empty:'#6e5a3c'}[r.field.st]||'#6e5a3c';
 const base={plain:'#3d4a2e',forest:'#26402a',sea:'#28465e',river:'#3b6b8c',ta:sz===3?'#9c968a':'#4a6a3a',hatake:'#6b5a32',house:'#3d4a2e',home:'#3d4a2e',yakata:'#3d4a2e',shrine:'#3d4a2e'};
 let s=`<svg viewBox="0 0 ${V.W*S} ${V.H*S}" width="100%" style="display:block;border-radius:10px">`;
 V.c.forEach((t,i)=>{const x=(i%V.W)*S,y=Math.floor(i/V.W)*S;s+=`<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="${base[t]}"/>`;
  if(t==='ta')s+=`<rect x="${x+2}" y="${y+2}" width="${S-4}" height="${S-4}" fill="none" stroke="#2c3b22" stroke-width="1.5"/>`;
  if(t==='forest')s+=`<path d="M${x+15} ${y+5}L${x+24} ${y+22}H${x+6}Z" fill="#1d3322"/>`;
  if(t==='sea'&&i%3===0)s+=`<path d="M${x+5} ${y+16}q5 -5 10 0t10 0" fill="none" stroke="#3d6a88" stroke-width="1.5"/>`;
  if(t==='house'||t==='home')s+=`<path d="M${x+6} ${y+16}L${x+15} ${y+7}L${x+24} ${y+16}V${y+24}H${x+6}Z" fill="${t==='home'?'#c9a227':'#8a7a5c'}"/>`;
  if(t==='yakata')s+=`<rect x="${x+1}" y="${y+1}" width="${S-2}" height="${S-2}" fill="none" stroke="#b5523b" stroke-width="2" stroke-dasharray="3 2"/><path d="M${x+5} ${y+15}L${x+15} ${y+6}L${x+25} ${y+15}V${y+25}H${x+5}Z" fill="#6a4a3a"/>`;
  if(t==='shrine')s+=`<path d="M${x+6} ${y+9}H${x+24}M${x+8} ${y+13}H${x+22}M${x+10} ${y+9}V${y+25}M${x+20} ${y+9}V${y+25}" stroke="#b5523b" stroke-width="2.5"/>`;
  if(t==='hatake')s+=`<path d="M${x+4} ${y+8}H${x+26}M${x+4} ${y+15}H${x+26}M${x+4} ${y+22}H${x+26}" stroke="#4e4224" stroke-width="2"/>`;});
 V.fam.forEach((i,k)=>{const x=(i%V.W)*S,y=Math.floor(i/V.W)*S;const on=k<Math.max(r.field.planted,r.field.st==='stubble'||r.field.st==='winter'?3:0)||r.field.st!=='planted'&&r.field.st!=='grown';
  s+=`<rect x="${x+3}" y="${y+3}" width="${S-6}" height="${S-6}" fill="${k<r.plots&&(r.field.st==='planted'||r.field.st==='grown')&&k>=r.field.planted?'#6e5a3c':fieldCol}" stroke="#c9a227" stroke-width="2"/>`;});
 // mgła nad lasem: odkrywana pracą w lesie
 const seen=r.forest.length;V.forest.forEach((i,k)=>{if(k<seen)return;const x=(i%V.W)*S,y=Math.floor(i/V.W)*S;s+=`<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="#0c0d0e" opacity=".72"/>`;});
 if(r.my){const pls=[...new Set(r.my.clues.filter(c=>c.pl).map(c=>c.pl))],tp={dom:'home',dwor:'yakata',chram:'shrine'};
  pls.forEach(p=>{let i=p==='las'?V.forest[0]:V.c.findIndex(t=>t===tp[p]);if(i==null||i<0)return;const x=(i%V.W)*S+S-8,y=Math.floor(i/V.W)*S+8;s+=`<g><circle cx="${x-2}" cy="${y-1}" r="5" fill="#0c0d0e" stroke="#e8c547" stroke-width="1.8"/><path d="M${x+2} ${y+3}L${x+7} ${y+8}" stroke="#e8c547" stroke-width="2.2" stroke-linecap="round"/></g>`;});}
 return s+'</svg>';}

/* ---------- mapy regionu i Japonii ---------- */
function proj(g,lon,lat){const p=g.proj;return[(lon-p.x0)*p.k*p.sx,(p.y1-lat)*p.sx];}
function regionSVG(r){const g=GEO.reg;const P=(a,b)=>proj(g,a,b);
 const holes=[[...r.home,46],[SITES.kamakura[0],SITES.kamakura[1],30],[SITES.kinugasa[0],SITES.kinugasa[1],26]];r.seen.forEach(k=>{const x=SITES[k];holes.push([x[0],x[1],30]);});r.known.forEach(k=>{const x=SITES[k];holes.push([x[0],x[1],13]);});
 let s=`<svg viewBox="0 0 ${g.W} ${g.H}" width="100%" style="display:block;border-radius:10px;background:#1f3446"><path d="${g.d}" fill="#4a5a3a" stroke="#2e3a24" stroke-width="1"/>`;
 s+=`<defs><mask id="fogR"><rect width="${g.W}" height="${g.H}" fill="#fff"/>${holes.map(([a,b,rad])=>{const[x,y]=P(a,b);return`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rad}" fill="#000"/>`;}).join('')}</mask></defs><rect width="${g.W}" height="${g.H}" fill="#0b0c0e" opacity=".8" mask="url(#fogR)"/>`;
 const LB={kinugasa:[8,13,'start'],kamakura:[0,-9,'middle'],kotsubo:[8,1,'start'],kokufu:[0,18,'middle'],ishibashi:[-8,-6,'end'],manazuru:[0,18,'middle'],hakone:[-8,13,'end'],mishima:[-8,4,'end'],hojo:[0,18,'middle'],fuji:[0,-9,'middle'],awa:[8,4,'start'],chiba:[0,-9,'middle']};
 const lab=(x,y,t,c,dy=-8,dx=0,an='middle')=>`<text x="${x+dx}" y="${y+dy}" text-anchor="${an}" font-size="12.5" font-weight="700" fill="${c}" stroke="#0b0c0e" stroke-width="3" paint-order="stroke">${esc(t)}</text>`;
 r.known.forEach(k=>{const v=SITES[k];const[x,y]=P(v[0],v[1]);const battle=/^\d{4}/.test(v[3]);s+=`<g data-a="site" data-v="${k}"><circle cx="${x}" cy="${y}" r="${battle?6:5}" fill="${battle?'#b5523b':'#efe6d2'}" stroke="#0b0c0e" stroke-width="1.5"/>${battle?`<path d="M${x-4} ${y-4}L${x+4} ${y+4}M${x+4} ${y-4}L${x-4} ${y+4}" stroke="#efe6d2" stroke-width="1.5"/>`:''}${lab(x,y,v[2],battle?'#f0b4a4':'#efe6d2',(LB[k]||[0,-8])[1],(LB[k]||[0])[0],(LB[k]||[0,0,'middle'])[2])}</g>`;});
 const[hx,hy]=P(r.home[0],r.home[1]);s+=`<circle cx="${hx}" cy="${hy}" r="6" fill="#c9a227" stroke="#0b0c0e" stroke-width="1.5"/>${lab(hx,hy,r.village,'#e9c95a',4,-9,'end')}`;
 s+=`<text x="8" y="${g.H-8}" font-size="11" fill="#a39a8c">Sagami · Izu · Awa — położenie przybliżone. Natural Earth.</text>`;
 return s+'</svg>';}
const JL={kyoto:[0,-9,'middle'],uji:[8,14,'start'],ichi:[-6,16,'end'],yashima:[-8,14,'end'],ashiya:[-4,16,'end'],dan:[8,-6,'start']};
function japanSVG(r){const g=GEO.jp;const P=(a,b)=>proj(g,a,b);
 const holes=r.jpSeen.map(k=>[JSITES[k][0],JSITES[k][1],30]);
 let s=`<svg viewBox="0 0 ${g.W} ${g.H}" width="100%" style="display:block;border-radius:10px;background:#1f3446"><path d="${g.d}" fill="#4a5a3a" stroke="#2e3a24"/>`;
 s+=`<defs><mask id="fogJ"><rect width="${g.W}" height="${g.H}" fill="#fff"/>${holes.map(([a,b,rad])=>{const[x,y]=P(a,b);return`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rad}" fill="#000"/>`;}).join('')}</mask></defs><rect width="${g.W}" height="${g.H}" fill="#0b0c0e" opacity=".75" mask="url(#fogJ)"/>`;
 r.jpKnown.forEach(k=>{const v=JSITES[k];const[x,y]=P(v[0],v[1]);const b=/^\d{4}/.test(v[3]);s+=`<g data-a="jsite" data-v="${k}"><circle cx="${x}" cy="${y}" r="5" fill="${b?'#b5523b':'#c9a227'}" stroke="#0b0c0e" stroke-width="1.5"/><text x="${x+(JL[k]||[0])[0]}" y="${y+(JL[k]||[0,-8])[1]}" text-anchor="${(JL[k]||[0,0,'middle'])[2]}" font-size="12.5" font-weight="700" fill="#efe6d2" stroke="#0b0c0e" stroke-width="3" paint-order="stroke">${esc(v[2])}</text></g>`;});
 return s+`<text x="8" y="${g.H-8}" font-size="11" fill="#a39a8c">Dalekie wyprawy — granice i położenie przybliżone.</text></svg>`;}

/* ---------- elementy ---------- */
function header(){const r=G.run;let h=`<div class="hrow"><span class="logo">ZIEMIA I ŁUK</span>`;
 if(r&&r.phase!=='end'&&r.phase!=='intro'){h+=`<span class="stat">${SEAS_I[r.s%4]} <b>${yearOf(r.s)}</b></span><span class="stat">🌾<b class="${r.rice<6?'bad':''}">${Math.floor(r.rice)}</b></span>${r.unl.duty?`<span class="stat">🏯<b class="${r.laska<25?'bad':''}">${r.laska}</b></span><span class="stat">⭐<b>${r.zas}</b></span>`:''}${r.unl.roz?`<span class="stat">🧠<b>${r.roz}</b></span>`:''}`;}
 else h+=`<span class="stat">⚡ Dyscyplina <b>${G.meta.disc}</b></span>`;
 return h+`<button class="qs" data-a="qsave" aria-label="Szybki zapis">💾</button></div>`;}
function memCard(r,m){const a=r.assign[m.id];return`<b>${esc(m.n)}</b><span class="tag">${esc(m.role)}</span>${m.sick?'<span class="tag bad">chory</span>':''}${!m.alive?'<span class="tag bad">nie żyje</span>':''}<div class="xs mut">Praca: ${(base(r,m)*eff(m.e)).toFixed(1)} · siły ${m.e}</div><div class="bar"><i style="width:${m.e}%;background:${m.e<30?'var(--bad)':m.e<60?'var(--acc)':'var(--good)'}"></i></div>`;}
function mentorBox(r,i){const P=PR[i%PR.length];return`<div class="prin"><b>${P[0]}</b><br><span class="sm">${r?`Stary ${esc(r.mentor)}: `:''}„${P[1]}”</span></div><p class="xs mut">W grze: ${P[2]}</p>`;}

/* ---------- stopniowe wprowadzanie zakładek ---------- */
const TAB_UNL=[
 {k:'rod',s:1,i:'🏮',n:'Ród',t:'Twoja rodzina, pan i droga awansu. Tu widać też, czego się uczysz i jak rośniesz.'},
 {k:'mapa',s:2,i:'🗺️',n:'Mapy',t:'Wieś, Sagami i cała Japonia. Mapa odsłania się razem z wojną. Złota lupa oznacza miejsca śladów.'},
 {k:'pam',s:3,i:'🕯️',n:'Pamięć',t:'Ludzie, których spotkałeś, i ci, których straciłeś. Po każdej wyprawie także jej schemat.'},
 {k:'life',s:4,i:'🌅',n:'Życie',t:'Trening poza grą: plan dnia i misje. Dyscyplina z prawdziwego życia daje drobną premię w grze.'}];
function tabOn(k){const r=G.run;if(k==='gra'||k==='hq')return true;const d=TAB_UNL.find(x=>x.k===k);
 if(!r)return k==='life'?G.meta.disc>0:k==='pam'?!!G.meta.mem:false;
 return r.phase==='end'||r.s>=d.s||(k==='pam'&&r.lost&&r.lost.length>0);}
function ensureTabs(r){if(r&&!r.seenT)r.seenT=TAB_UNL.filter(d=>r.s>d.s).map(d=>d.k);}
function newTabs(r){ensureTabs(r);return TAB_UNL.filter(d=>tabOn(d.k)&&!r.seenT.includes(d.k));}
function newTabCard(r){const n=newTabs(r);if(!n.length)return'';const d=n[0];
 return`<div class="card newt"><div class="xs mut">NOWE</div><h3 style="margin-top:4px">${d.i} Zakładka „${d.n}”</h3><p class="sm">${d.t}</p><div class="row"><button class="btn" data-a="tab" data-v="${d.k}">Zobacz</button><button class="btn2" data-a="tabLater" data-v="${d.k}">Później</button></div></div>`;}
function viewGame(){const r=G.run;
 if(!r)return viewSetup();ensureImm(r);
 if(r.pzOpen&&r.phase==='plan')return viewPuzzle();
 return({intro:viewIntro,hist:viewHist,histres:viewHistRes,brief:viewBrief,plan:viewPlan,exp:viewExp,report:viewReport,event:viewEvent,evres:viewEvRes,end:viewEnd,quiet:viewQuiet,quietres:viewQuietRes,death:viewDeath,deathres:viewDeathRes,ret:viewRet,gift:viewGift,giftres:viewGiftRes,case:viewCase,reveal:viewReveal,caseres:viewCaseRes,lvl:viewLvl}[r.phase]||(()=>''))();}
function viewSetup(){const S=UI.setup;return`<div class="card">${IMG('g1_okladka','cover')}<div class="xs mut">SERIA „RÓD” · GRA 1</div><h1>Ziemia i Łuk</h1><p class="mut">Sagami, 1180–1185. Wojna Genpei.</p>
 <p>Jesteś dzieckiem chłopskiej rodziny z wioski na półwyspie Miura. Uprawiasz ryż, służysz w dworze drobnego wojownika. Wielka historia jest stała — Yoritomo, Kamakura, Dan-no-ura. Twój los i los rodziny zależą od ciebie. Każda partia jest inna.</p>
 <h3>Kim jesteś</h3><div class="chips"><button class="chip ${S.sex==='m'?'on':''}" data-a="sx" data-v="m">Syn</button><button class="chip ${S.sex==='f'?'on':''}" data-a="sx" data-v="f">Córka</button></div>
 <p class="xs mut">${S.sex==='m'?'Droga syna: sługa → pachołek wojenny → rōtō (zbrojny wasal).':'Droga córki: służąca → szafarka dworu → zarządczyni. W Kamakurze kobiety mogły trzymać ziemię, ale na wojnę nie chodziły.'}</p>
 <h3>Imię</h3><input type="text" id="hname" data-in="hname" placeholder="np. ${S.sex==='m'?'Tarō':'Tsuru'}" value="${esc(S.name)}">
 <button class="btn" data-a="newRun">Zacznij — wiosna 1180</button>
 <p class="xs mut" style="margin-top:10px">Partie: ${G.meta.runs} · wygrane: ${G.meta.wins}. Gra zapisuje się po każdym ruchu.</p></div>`;}
function viewIntro(){const r=G.run;return`<div class="card"><div class="xs mut">WIOSNA 1180 · WIEŚ ${esc(r.village.toUpperCase())}</div><h2>Twój dom</h2>${IMG('g1_bohater','hero')}
 <p>Mieszkasz z rodziną w chacie nad rzeką: ${r.family.slice(1).map(m=>`${m.role.toLowerCase()} ${esc(m.n)}`).join(', ')}. Macie ${r.plots} poletka ryżu, trochę ziarna siewnego i zapasy na przednówek.</p>
 <p>Ziemie należą do rodu Miura. Najbliższym panem jest drobny wojownik <b>${esc(r.lord)}</b>. Jego stary rōtō, <b>${esc(r.mentor)}</b>, czasem zagląda do waszej wsi.</p>
 ${villageSVG(r)}<p class="xs mut">Złote ramki to wasze poletka. Ciemny las odkryjesz pracą w lesie.</p></div>
 <div class="card"><h2>Znak rodu</h2><p class="sm">Każda rodzina znaczy worki z ryżem i narzędzia. Złóż swój znak — jeśli ród wzniesie się wyżej, stanie się herbem (kamon) na pokolenia.</p>${kamonEditor(r)}</div>
 <div class="card">${mentorBox(r,8)}<button class="btn" data-a="begin">Do pracy ▶</button></div>`;}
function kamonEditor(r){const k=r.kamon;return`<div style="text-align:center">${kamonSVG(k,110)}</div>
 <h3>Obwódka</h3><div class="chips">${['brak','koło','grube koło','podwójne'].map((t,i)=>`<button class="chip ${k.ring===i?'on':''}" data-a="km" data-v="ring:${i}">${t}</button>`).join('')}</div>
 <h3>Motyw</h3><div class="chips">${Object.keys(MOTIFS).map(m=>`<button class="chip ${k.motif===m?'on':''}" data-a="km" data-v="motif:${m}">${MOTIFS[m]}</button>`).join('')}</div>
 <h3>Liczba</h3><div class="chips">${[1,2,3,4].map(n=>`<button class="chip ${k.n===n?'on':''}" data-a="km" data-v="n:${n}">${n}</button>`).join('')}</div>
 <h3>Kolor</h3><div class="chips">${[['#1d1d1d','tusz'],['#9e2f22','cynober'],['#27406a','indygo']].map(([c,t])=>`<button class="chip ${k.col===c?'on':''}" data-a="km" data-v="col:${c}">${t}</button>`).join('')}</div>`;}
function viewHist(){const r=G.run,H=HIST[r.s];let h=`<div class="card"><div class="xs mut">KRONIKA · ${esc(H.dt)}</div><h2>${esc(H.t)}</h2>${H.img?IMG(H.img):''}<p>${esc(H.txt)}</p>${H.th?thought(H.th(r)):''}`;
 if(H.reveal||H.jp)h+=`<p class="xs acc">🗺 Nowe miejsca na mapie.</p>`;
 if(H.exp&&EXP[H.exp])h+=`<p class="xs mut">${T(r,'Wyprawa: ','Wydarzenie: ')}${EXP[H.exp].n}.</p>`;
 if(H.ch)h+=H.ch.map((c,i)=>`<button class="choice" data-a="hist" data-v="${i}">${esc(lbl(c.l,r))}${c.s?`<small>${esc(c.s)}</small>`:''}</button>`).join('');
 else h+=`<button class="btn" data-a="hist" data-v="">Dalej</button>`;
 h+='</div>';if(H.lesson!=null)h+=`<div class="card">${mentorBox(r,H.lesson)}</div>`;return h;}
function viewHistRes(){const r=G.run;return`<div class="card"><h2>${esc(HIST[r.s].t)}</h2>${nl(r.histRes)}<button class="btn" data-a="histNext">Dalej ▶</button></div>`;}
function viewBrief(){const r=G.run;return`<div class="card"><div class="xs mut">LATO 1180 · DWÓR PANA</div><h2>Służba u pana</h2><p>Zarządca <b>${esc(r.steward)}</b> zabiera cię do dworu ${esc(r.lord)}. Od teraz każdej pory pan wymaga od waszej rodziny określonej pracy: przy wale, koniach, w spichrzu, na straży.</p>
 <div class="ok">Nowy obowiązek: <b>🏯 Służba u pana</b>. Spełnisz wymaganie — rośnie łaska. Twoja praca u pana daje też zasługę. Gdy łaska spadnie do zera, pan wypędzi rodzinę.</div></div>
 <div class="card"><h2>📜 Polecenia zarządcy — zapamiętaj</h2><p class="xs mut">Ktoś o nie kiedyś zapyta.</p>${r.intel.map(x=>`<p>• ${esc(x.f)}</p>`).join('')}<button class="btn" data-a="briefOk">${T(r,'Zapamiętałem','Zapamiętałam')}</button></div>`;}
function viewPlan(){const r=G.run,fc=forecast(),sz=r.s%4,ws=present(r);
 const actsAll=['field','lord','forest','craft','bow'].filter(a=>ws.some(m=>acts(r,m).includes(a)));
 let h=newTabCard(r)+`<div class="card"><div class="row"><h2 style="flex:3">${SEAS_I[sz]} ${seasonLabel(r.s)}</h2><span class="tag" style="flex:0 0 auto">${esc(rankName(r))}</span></div>`;
 h+=`<p class="sm">${['Wiosna: orka i rozsadniki, a pod koniec pory sadzenie ryżu (taue). Na każde poletko 2 miary ziarna.','Lato: pielenie i woda. Od tego zależy, ile ryż urośnie.','Jesień: żniwa i danina dla pana. Potem zdecydujesz o ziarnie siewnym.','Zima: drewno na opał (las ≥2), słoma, naprawy. Pole odpoczywa.'][sz]}</p>`;
 h+=`<div class="kpi"><div><b>${fc.fneed?fc.fneed:'—'}</b><span class="xs mut">praca w polu</span></div><div><b>${fc.duty||'—'}</b><span class="xs mut">służba</span></div><div><b>${fc.eat}</b><span class="xs mut">jedzenie</span></div></div>`;
 h+=`<p class="xs mut" style="margin-top:6px">Ziarno siewne: ${r.seedR} · poletka: ${r.plots}${r.field.planted?` · obsadzone: ${r.field.planted}`:''}</p></div>`;
 h+=`<div class="card"><h2>Kto co robi</h2>`;
 ws.forEach(m=>{const a=r.assign[m.id];h+=`<div class="mem">${memCard(r,m)}<div class="chips">`;
  if(m.sick)h+=`<span class="chip">🤒 choruje</span>`;else acts(r,m).forEach(k=>{const nm=k==='bow'?T(r,'Łuk','Rachunki'):ACT[k].n;h+=`<button class="chip ${a===k?'on':''}" data-a="asg" data-v="${m.id}:${k}">${ACT[k].i} ${nm}</button>`;});
  h+=`</div></div>`;});
 h+=`<h3>Najważniejsze tej pory (+30%)</h3><div class="chips">${actsAll.map(a=>`<button class="chip pri ${r.priority===a?'on':''}" data-a="pri" data-v="${a}">★ ${a==='bow'?T(r,'Łuk','Rachunki'):ACT[a].n}</button>`).join('')}</div>`;
 const fl=fc.L.field||0,dl=fc.L.lord||0;const warn=fc.chaos||fc.tired.length||(fc.fneed&&fl<fc.fneed*.8)||(fc.duty&&dl<fc.duty);
 h+=`<div class="${warn?'warn':'ok'}">Prognoza: pole <b>${fl.toFixed(1)}</b>/${fc.fneed||0}${fc.duty?` · służba <b>${dl.toFixed(1)}</b>/${fc.duty}`:''}${fc.L.forest?` · las ${fc.L.forest.toFixed(1)}`:''}${fc.L.craft?` · słoma ${fc.L.craft.toFixed(1)}`:''}${fc.chaos?'<br>⚠️ Ponad 3 różne prace — bałagan −15%.':''}${sz===2&&r.lv&&r.lv.typh&&lvOf(r,'ziemia')>=2?'<br>🌀 Niebo nad Sagami ciężkie i żółte. Będzie tajfun. Snopy trzeba wiązać wcześniej.':''}${fc.tired.length?`<br>⚠️ Zmęczeni przy pracy: ${fc.tired.map(esc).join(', ')} — ryzyko błędu.`:''}${sz===3&&(fc.L.forest||0)<2?'<br>⚠️ Za mało drewna na zimę.':''}${r.rice-fc.eat<0?'<br>⚠️ Zabraknie jedzenia!':''}</div>`;
 h+=`<button class="btn" data-a="exec">Przeżyj tę porę ▶</button></div>`;h+=eveCard(r);
 if(r.pz){const z=r.pz;h+=`<div class="card"><h2>🧩 Trening umysłu</h2>${z.done?`<p class="${z.win?'good':'mut'}">${z.win?'Zaliczony ✔':'Na tę porę koniec.'}</p>`:`<p><b>${PZ[z.k].n}</b> <span class="tag">${PZ[z.k].k}</span></p><p class="xs mut">Nagroda: ${PZ[z.k].r}</p><button class="btn2" data-a="pzOpen">Otwórz ›</button>`}</div>`;}
 if(r.unl.roz)h+=`<div class="card"><h2>🧠 Rozwaga: ${r.roz}</h2><p class="xs mut">Za trening, odpowiedzialność i trafne decyzje.</p>
  <button class="btn2" data-a="roz" data-v="help" ${r.roz<2||sz===3||r.help?'disabled':''}>Pomoc sąsiadów w polu — +5 pracy <span class="mut">(2)</span></button>
  <button class="btn2" data-a="roz" data-v="herbs" ${r.roz<2?'disabled':''}>Wywar z ziół — siły +20 <span class="mut">(2)</span></button>
  <button class="btn2" data-a="roz" data-v="plea" ${r.roz<2||!r.unl.duty?'disabled':''}>Mentor wstawia się u pana — łaska +6 <span class="mut">(2)</span></button></div>`;
 h+=`<div class="card">${mentorBox(r,r.s+3)}</div>`;
 return h;}
function viewExp(){const r=G.run,st=expStep(),E=EXP[r.ex.id];let h=`<div class="card"><div class="xs mut">${T(r,'WYPRAWA','POD NIEOBECNOŚĆ PANA')} · ${esc(E.n.toUpperCase())}</div>`;
 if(r.ex.last)h+=`<p class="sm acc">${esc(r.ex.last)}</p>`;
 if(st.img)h+=IMG(st.img);
 if(st.letter){h+=`<h2>List do rodziny</h2><p>${esc(st.d(r))}</p>`+[['eco','„Oszczędzajcie siły”','Więcej odpoczynku i lasu, mniej pola'],['bal','„Pole najpierw, pan zaraz potem”','Równowaga, odpoczynek na zmianę'],['hard','„Pracujcie, ile się da”','Pole i pan na maksa, ryzyko zmęczenia']].map(([k,l,s])=>`<button class="choice" data-a="exp" data-v="${k}">${l}<small>${s}</small></button>`).join('');}
 else if(st.merit){h+=`<h2>Spis zasług</h2><p>${T(r,'Po bitwie Wada Yoshimori i pisarze spisują, kto co zrobił. Zasługi trzeba potwierdzić świadkiem.','Pan wraca i rozlicza dwór przed pisarzem rodu Miura. Spisują, kto co zrobił.')}</p>`+[['Opowiedz dokładnie, ze świadkiem','Prawda'],['Dodaj coś od siebie — kto sprawdzi?','Więcej zasług… jeśli się nie wyda'],['Oddaj część zasług towarzyszowi, który cię osłaniał','Mniej dla ciebie, więcej zaufania']].map(([l,s],i)=>`<button class="choice" data-a="exp" data-v="${i}">${l}<small>${s}</small></button>`).join('');}
 else{h+=`<p>${esc(st.d(r))}</p>${st.th?thought(st.th(r)):''}${st.timed?timerBar('exp'):''}`+st.ch.map((c,i)=>c.when&&!c.when(r)?'':`<button class="choice" data-a="exp" data-v="${i}">${esc(lbl(c.l,r))}${c.s?`<small>${esc(c.s)}</small>`:''}</button>`).join('');}
 return h+'</div>';}
function viewReport(){const r=G.run,R=r.rep;let h='';if(R.echo&&R.echo.length)h+=`<div class="card echo">${R.echo.map(t=>`<p>${esc(t)}</p>`).join('')}</div>`;
 if(r.chapNew)h+=`<div class="card">${chapterHTML(r,r.chapNew)}</div>`;
 h+=`<div class="card"><h2>${R.away?(T(r,'Gdy byłeś daleko…','Gdy byłaś w dworze…')):'Raport'} — ${seasonLabel(r.s)}</h2>`;
 if(R.away&&r.ex)h+=`<div class="log">${r.ex.log.filter(Boolean).map(l=>`<p class="sm acc">${esc(l)}</p>`).join('')}</div><h3>Rodzina sama</h3>`;
 h+=`<div class="log">${R.lines.map(l=>`<p>${esc(l)}</p>`).join('')}</div>`;
 if(R.errs.length){h+=`<h3>Błędy</h3>${R.errs.map(e=>`<p class="bad sm">❌ ${esc(e)}</p>`).join('')}`;
  if(R.own==='pending')h+=`<h3>Czyja to wina?</h3><button class="choice" data-a="own" data-v="me">„Moja. ${T(r,'Przepracowałem','Przepracowałam')} ich — źle ${T(r,'ułożyłem','ułożyłam')} pracę.”<small>Ekstremalna odpowiedzialność</small></button><button class="choice" data-a="own" data-v="them">„Powinni się bardziej starać.”<small>Szukanie winnych</small></button>`;
  else if(R.ownTxt)h+=`<p class="sm acc">${esc(R.ownTxt)}</p>`;}
 if(R.seed==='pending')h+=`<h3>Ziarno siewne na wiosnę</h3><p class="xs mut">Każde poletko potrzebuje 2 miar ziarna. Masz ${r.seedR} ziarna i ${Math.floor(r.rice)} ryżu. To, co odłożysz, nie będzie jedzeniem w zimie.</p><div class="chips">${[6,4,2,0].map(n=>`<button class="chip" data-a="seed" data-v="${n}">Odłóż do ${n}</button>`).join('')}</div>`;
 else if(R.seedTxt)h+=`<p class="sm acc">${esc(R.seedTxt)}</p>`;
 h+=`<button class="btn" data-a="next" ${R.own==='pending'||R.seed==='pending'?'disabled':''}>Dalej</button></div>`;return h;}
function viewEvent(){const r=G.run,e=r.ev;
 if(e.kind==='mem'){const it=r.intel[e.k];return`<div class="card"><div class="xs mut">TEST PAMIĘCI</div><h2>📜 Zarządca pyta</h2><p>${esc(it.q)}</p>${(hasT(r,'twarze')?it.o.filter(o=>o===it.a||o===it.o.find(x=>x!==it.a)):it.o).map(o=>`<button class="choice" data-a="ev" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;}
 const E=EV[e.k],v=evVars();return`<div class="card"><div class="xs mut">WIEŚ · decyzja ma skutki</div><h2>${E.t}</h2><p>${esc(E.d(v))}</p>${E.timed?timerBar('ev'):''}${E.ch.map((c,i)=>`<button class="choice" data-a="ev" data-v="${i}" ${c.need&&r.roz<c.need?'disabled':''}>${esc(lbl(c.l,r))}${c.s?`<small>${esc(c.s)}</small>`:''}</button>`).join('')}</div>`;}
function viewEvRes(){return`<div class="card"><h2>Skutek</h2>${nl(G.run.evRes)}<button class="btn" data-a="evNext">Następna pora ▶</button></div>`;}
function viewEnd(){const r=G.run,R=r.res,s=r.stats,code=legacy(r);return`<div class="card"><div class="xs mut">KONIEC GRY 1 · ${seasonLabel(r.s)}</div><h1 class="${R.win?'good':'bad'}">${R.win?'RÓD IDZIE W GÓRĘ':'RÓD PRZETRWAŁ… LEDWO'}</h1><p>${esc(R.reason)}</p>
 <div style="text-align:center">${kamonSVG(r.kamon,90)}</div>
 <div class="kpi"><div><b>${R.score}</b><span class="xs mut">wynik</span></div><div><b>${r.zas}</b><span class="xs mut">zasługa</span></div><div><b>${r.laska}</b><span class="xs mut">łaska</span></div></div>
 <p class="sm" style="margin-top:8px">Pozycja: <b>${esc(rankName(r))}</b>${r.items.length?` · pamiątki: ${r.items.map(esc).join(', ')}`:''}</p>
 <p class="sm mut">Odpowiedzialność ${s.owned}× · obwinianie ${s.blamed}× · treningi ${s.puz} · uczciwy spis ${s.honest}× · zawyżony ${s.lies}×</p>
 <h3>Odprawa po akcji</h3>${R.lessons.map(l=>`<p class="sm">• ${esc(l)}</p>`).join('')}
 <h3>Co JA ${T(r,'mogłem','mogłam')} zrobić lepiej?</h3><textarea id="lesson" data-in="lesson" placeholder="Następnym razem ja…">${esc(r.lesson||'')}</textarea>
 <h3>Motto rodu</h3><input type="text" data-in="motto" maxlength="60" value="${esc(r.motto)}" placeholder="np. Najpierw ziarno, potem strzała">
 <h3>Kod dziedzictwa do Gry 2</h3><p class="xs mut">Zapisz go w Notatkach. Gra 2 „Wiatr z Morza” wczyta ród, herb, pamiątki i lekcje. Przerywnik: wojna Jōkyū (1221).</p><textarea id="leg" readonly>${esc(code)}</textarea><button class="btn2" style="text-align:center" data-a="copyLeg">Skopiuj kod ROD1.</button>
 <button class="btn" data-a="finish">Zapisz lekcję i zakończ</button></div>`;}

function viewPuzzle(){const r=G.run,z=r.pz,P=PZ[z.k];let h=`<div class="card"><button class="chip" data-a="pzClose">‹ Wróć</button><h2 style="margin-top:10px">${P.n} <span class="tag">${P.k}</span></h2><p class="sm mut">${P.d}</p>`;
 if(z.done)h+=`<p class="${z.win?'good':'bad'}"><b>${z.win?'Zaliczone!':'Nieudane.'}</b></p>`;
 if(z.k==='mm'){const col=['','#c9a227','#6b8fb3','#7aa36a','#b5523b','#9b7bb0','#5aa6a0'];const peg=d=>`<span class="peg" style="background:${col[d]}">${d}</span>`;
  h+=z.g.map(g=>`<div style="margin:6px 0">${g.g.map(peg).join('')} <span style="margin-left:6px">${'<span class="fb" style="background:#eee6d8"></span>'.repeat(g.b)}${'<span class="fb" style="border:2px solid #eee6d8"></span>'.repeat(g.w)}</span></div>`).join('');
  if(!z.done)h+=`<div style="margin:12px 0;min-height:32px">${z.cur.map(peg).join('')}${'<span class="peg" style="background:#2c2622"></span>'.repeat(4-z.cur.length)}</div><div class="chips">${[1,2,3,4,5,6].map(d=>`<button class="chip" style="min-width:44px;background:${col[d]};color:#111;font-weight:800" data-a="mmD" data-v="${d}">${d}</button>`).join('')}</div><div class="row" style="margin-top:8px"><button class="btn2" style="text-align:center" data-a="mmBack">⌫ Cofnij</button><button class="btn" style="margin-top:8px" data-a="mmGo" ${z.cur.length<4?'disabled':''}>Sprawdź (${z.g.length+1}/8)</button></div>`;
  else if(!z.win)h+=`<p>Znaki: ${z.code.map(peg).join('')}</p>`;}
 if(z.k==='pack'){const b=packBoard(z);h+=`<div class="grid" style="grid-template-columns:repeat(${z.W},1fr);max-width:320px">${b.map((p,i)=>`<div class="cell" data-a="${z.done?'':'pkCell'}" data-v="${i}" style="${p>=0?'background:'+z.pieces[p].col:''}"></div>`).join('')}</div>`;
  if(!z.done)h+=`<div class="tray">${z.pieces.map((p,k)=>{if(z.placed[k]!=null)return'';const w=Math.max(...p.c.map(c=>c[0]))+1,hh=Math.max(...p.c.map(c=>c[1]))+1;let cells='';for(let y=0;y<hh;y++)for(let x=0;x<w;x++){const ix=p.c.findIndex(c=>c[0]===x&&c[1]===y);cells+=`<i style="background:${ix>=0?p.col:'transparent'};${ix===0?'box-shadow:inset 0 0 0 5px rgba(0,0,0,.45)':''}"></i>`;}return`<button class="piece ${z.sel===k?'sel':''}" data-a="pkSel" data-v="${k}"><div class="pg" style="grid-template-columns:repeat(${w},16px)">${cells}</div></button>`;}).join('')}</div><button class="btn2" style="text-align:center" data-a="pkRot">⟳ Obróć wybrany</button>`;}
 if(z.k==='sim'){h+=`<div class="grid" style="grid-template-columns:repeat(4,1fr);max-width:300px">${Array.from({length:16},(_,i)=>`<div class="cell" data-cell="${i}" data-a="simCell" data-v="${i}"></div>`).join('')}</div><p class="sm">Długość: <b>${z.len}</b>${z.st==='input'?` · ${z.pos}/${z.len}`:''}</p>`;
  if(z.st==='ready')h+=`<button class="btn" data-a="simShow">Pokaż sygnały</button>`;if(z.st==='show')h+=`<p class="acc">Patrz uważnie…</p>`;if(z.st==='input')h+=`<p class="acc">Twoja kolej.</p>`;if(z.st==='fail')h+=`<button class="btn" data-a="simRetry">Nowa próba</button>`;}
 if(z.k==='lo')h+=`<div class="grid" style="grid-template-columns:repeat(4,1fr);max-width:300px">${z.b.map((v,i)=>`<div class="cell ${v?'lit':''}" data-a="${z.done?'':'loCell'}" data-v="${i}"></div>`).join('')}</div><p class="sm">Ruchy: ${z.moves} · da się w ${z.par} lub mniej</p>`;
 return h+'</div>';}

function viewMap(){const r=G.run;if(!r)return`<div class="card"><p class="mut">Mapy pojawią się po rozpoczęciu gry.</p></div>`;
 let h=`<div class="card"><h2>🏡 Wieś ${esc(r.village)}</h2>${villageSVG(r)}<p class="xs mut">Złote ramki: wasze poletka (kolor = stan ryżu). Czerwona przerywana: dwór pana. Ciemne pola: nieznany las (${r.forest.length} odkrytych).${r.my&&r.my.clues.some(c=>c.pl)?' Złote lupy: miejsca śladów w sprawie węzła.':''}</p></div>`;
 h+=`<div class="card"><h2>🗺 Sagami, Izu, Kamakura</h2>${IMG('g1_mapa_miura')}<div class="graph">${regionSVG(r)}</div><p class="xs mut">Mgła wojny: widzisz okolice, do których dotarła twoja stopa. Wieści dodają punkty na mapie. Dotknij punktu.</p></div>`;
 if(r.jpKnown.length>1)h+=`<div class="card"><h2>🗾 Dalekie wyprawy</h2>${japanSVG(r)}</div>`;
 return h;}
function viewRod(){const r=G.run;if(!r)return`<div class="card"><p class="mut">Ród pojawi się po rozpoczęciu gry.</p></div>`;
 const rk=r.hero.rank;const next=[
  'Służba u pana zaczyna się latem 1180.',
  `Na pachołka: łaska ≥48 i zasługa ≥4 przed wyprawą zimą 1180 (albo łaska ≥40 i zasługa ≥5 przed wiosną 1184). Teraz: łaska ${r.laska}, zasługa ${r.zas}.`,
  `Na rōtō: zasługa ≥55, łaska ≥60, ${skillName(r)} na poziomie „${LV_N[gateK(r)][gateNeed(r)]}” (sprawdzane latem 1184 i po wojnie). Teraz: ${r.zas} / ${r.laska} / „${LV_N[gateK(r)][r.hero.bow]}”.`,
  `Pole od pana: zasługa ≥85 i łaska ≥75 na koniec wojny. Teraz: ${r.zas} / ${r.laska}.`,'Najwyższa pozycja możliwa w tej epoce.'][rk];
 let h=`<div class="card"><div class="row"><div style="flex:0 0 auto">${kamonSVG(r.kamon,72)}</div><div style="flex:3"><h2 style="margin:0">${esc(r.hero.n)}</h2><div class="sm">${esc(rankName(r))}</div><div class="xs mut">${ageOf(r)} lat · ${skillName(r)}: ${esc(LV_N[gateK(r)][r.hero.bow])}</div></div></div>
  <h3>Droga awansu</h3><div class="chips">${(r.hero.sex==='f'?RANKS_F:RANKS_M).map((n,i)=>`<span class="chip ${i===rk?'on':''}" style="${i>rk?'opacity:.5':''}">${i+1}. ${n}</span>`).join('')}</div><p class="sm" style="margin-top:8px">${next}</p></div>`;
 h+=skillsCard(r);
 h+=`<div class="card"><h2>Rodzina</h2>${r.family.map(m=>`<div class="mem">${memCard(r,m)}</div>`).join('')}</div>`;
 if(r.items.length)h+=`<div class="card"><h2>Pamiątki rodowe</h2>${r.items.map(i=>`<p class="sm">🎴 ${esc(i)}</p>`).join('')}</div>`;
 h+=`<div class="card"><h2>📜 Kronika rodu</h2>${r.chron.slice().reverse().map(c=>`<p class="sm"><span class="mut xs">${seasonLabel(c.s)}</span><br>${esc(c.t)}</p>`).join('')}</div>`;
 h+=`<div class="card"><h2>Znak rodu</h2>${kamonEditor(r)}</div>`;
 return h;}
function todayMissions(){const M=G.meta,d=dkey();if(!M.missions||M.missions.date!==d){const rnd=seeded(hashStr(d));const ids=[];while(ids.length<3){const i=Math.floor(rnd()*MISSIONS.length);if(!ids.includes(i))ids.push(i);}M.missions={date:d,ids,done:[false,false,false]};}return M.missions;}
function viewLife(){const M=G.meta,ms=todayMissions(),P=PR[hashStr(dkey())%PR.length],today=dkey(),tom=dkey(1);const tp=M.plans[today],np=M.plans[tom]||{items:['','',''],done:[false,false,false]};
 let h=`<div class="card"><div class="xs mut">SŁOWA MENTORA NA DZIŚ</div><div class="prin"><b>${P[0]}</b><br>„${P[1]}”</div></div>`;
 h+=`<div class="card"><h2>🎯 Misje dnia</h2><p class="xs mut">Prawdziwe zadania. Każde +1 Dyscypliny, komplet +2. Co 5 Dyscypliny = +1 Rozwagi na start partii (maks. +4).</p>`;
 ms.ids.forEach((id,i)=>{h+=`<div class="check" data-a="mis" data-v="${i}"><div class="box ${ms.done[i]?'on':''}">${ms.done[i]?'✓':''}</div><div>${esc(MISSIONS[id])}</div></div>`;});
 h+=`<div class="kpi" style="margin-top:10px"><div><b>${M.disc}</b><span class="xs mut">Dyscyplina</span></div><div><b>${M.streak}</b><span class="xs mut">seria dni</span></div><div><b>+${Math.min(4,Math.floor(M.disc/5))}</b><span class="xs mut">Rozwaga/start</span></div></div></div>`;
 h+=`<div class="card"><h2>📋 Priorytety na dziś</h2>`;if(tp&&tp.items.some(x=>x.trim()))tp.items.forEach((it,i)=>{if(it.trim())h+=`<div class="check" data-a="planDone" data-v="${i}"><div class="box ${tp.done[i]?'on':''}">${tp.done[i]?'✓':''}</div><div><b>${i+1}.</b> ${esc(it)}</div></div>`;});else h+=`<p class="sm mut">Zaplanuj jutro — poniżej.</p>`;
 h+=`</div><div class="card"><h2>🗓 Plan na jutro</h2><p class="xs mut">Najpierw najważniejsze: tylko 3 rzeczy.</p>${[0,1,2].map(i=>`<input type="text" style="margin-top:8px" data-in="plan" data-v="${i}" placeholder="${i+1}. najważniejsze" value="${esc(np.items[i]||'')}">`).join('')}</div>`;
 h+=`<div class="card"><h2>📓 Dziennik lekcji</h2>${M.journal.length?M.journal.slice(0,12).map(j=>`<p class="sm"><span class="${j.win?'good':'bad'}">${j.win?'✔':'✖'}</span> <b>${esc(j.op)}</b> <span class="mut xs">${j.d}</span><br>${esc(j.l)}</p>`).join(''):'<p class="sm mut">Lekcje z ukończonych partii pojawią się tutaj.</p>'}</div>`;
 h+=`<div class="card"><h2>⚔️ Droga łuku i konia</h2><p class="xs mut">Zasady w duchu „Extreme Ownership” (J. Willink, L. Babin), opowiedziane słowami starego wojownika. „Bushidō” jako spisany kodeks to dopiero epoka Edo — w 1180 r. mówiono o „drodze łuku i konia” (kyūba no michi).</p>${PR.map(p=>`<div class="prin"><b>${p[0]}</b><br><span class="sm">„${p[1]}”</span><br><span class="xs mut">W grze: ${p[2]}</span></div>`).join('')}</div>`;
 return h;}
function viewHQ(){const s=getSlots();let h=`<div class="card"><h2>💾 Zapis i odczyt</h2><p class="xs mut">Gra zapisuje się sama po każdym ruchu. Masz też sloty i kod zapisu — w dowolnym momencie.</p>`;
 ['q','1','2','3'].forEach(k=>{const x=s[k];h+=`<div class="mem"><b>${k==='q'?'Szybki zapis':'Slot '+k}</b><div class="xs mut">${x?esc(x.d)+' · '+x.t:'pusty'}</div><div class="row" style="margin-top:6px">${k!=='q'?`<button class="btn2" style="text-align:center" data-a="slotSave" data-v="${k}">Zapisz</button>`:''}<button class="btn2" style="text-align:center" data-a="slotLoad" data-v="${k}" ${x?'':'disabled'}>Wczytaj</button></div></div>`;});
 h+=`</div><div class="card"><h2>🔑 Kod zapisu</h2><p class="xs mut">iPhone może wyczyścić pamięć przeglądarki. Skopiuj kod do Notatek.</p><textarea id="code" readonly placeholder="Dotknij „Skopiuj kod”"></textarea><button class="btn2" style="text-align:center" data-a="copyCode">Skopiuj kod zapisu</button><h3>Wczytaj z kodu</h3><textarea id="imp" placeholder="Wklej kod ZL1…"></textarea><button class="btn2" style="text-align:center" data-a="loadCode">Wczytaj kod</button></div>`;
 h+=`<div class="card"><h2>⏳ Wybory na czas</h2><p class="xs mut">Kilka decydujących scen ma 10 sekund na decyzję. Brak decyzji też jest decyzją.</p><button class="btn2" style="text-align:center" data-a="noLim">${G.meta.noLimit?'☐ Bez limitu czasu — włączone':'⏱ Limit 10 s — włączony'} (zmień)</button></div>`;
 h+=`<div class="card"><h2>O grze</h2><p class="sm">Gra 1 serii „RÓD”. Wielkie wydarzenia według kroniki <i>Azuma Kagami</i>; sceny z <i>Heike monogatari</i> podane jako tradycja. Wieś, ludzie i zdarzenia są losowe. Mapa: Natural Earth (domena publiczna), położenia przybliżone.</p></div>`;
 if(G.run)h+=`<button class="btn2" style="text-align:center;color:var(--bad)" data-a="abandon">Porzuć tę partię</button>`;
 return h+`<button class="btn2" style="text-align:center;color:var(--bad)" data-a="reset">Wyczyść cały postęp</button>`;}

function render(){document.getElementById('hd').innerHTML=header();
 if(!tabOn(UI.tab))UI.tab='gra';
 clearTimer();document.getElementById('main').innerHTML={gra:viewGame,mapa:viewMap,rod:viewRod,pam:viewPam,life:viewLife,hq:viewHQ}[UI.tab]();startTimer();
 const nw=G.run?newTabs(G.run).map(d=>d.k):[];
 document.querySelectorAll('#tabs button').forEach(b=>{b.classList.toggle('on',b.dataset.v===UI.tab);b.style.display=tabOn(b.dataset.v)?'':'none';b.classList.toggle('new',nw.includes(b.dataset.v));});}
let tt;function toast(m,ms=2400){const t=document.getElementById('toast');if(!t)return;t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),ms);}
function stamp(){const d=new Date();return d.toLocaleDateString('pl-PL')+' '+d.toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'});}
function copyFrom(id,txt){const t=document.getElementById(id);if(txt!=null)t.value=txt;t.select();try{navigator.clipboard.writeText(t.value).then(()=>toast('Skopiowano. Wklej np. do Notatek.'),()=>toast('Zaznaczono — skopiuj ręcznie.'));}catch(e){toast('Zaznaczono — skopiuj ręcznie.');}}

/* ---------- akcje ---------- */
const toTop=()=>{try{scrollTo(0,0);}catch(e){}};
const A={
 tab:v=>{UI.tab=v;const r=G.run;if(r){ensureTabs(r);if(!r.seenT.includes(v))r.seenT.push(v);}toTop();},
 tabLater:v=>{const r=G.run;ensureTabs(r);if(!r.seenT.includes(v))r.seenT.push(v);},
 sx:v=>{UI.setup.sex=v;},
 newRun:()=>{newRun({sex:UI.setup.sex,name:UI.setup.name.trim()});toTop();},
 km:v=>{const[k,x]=v.split(':');G.run.kamon[k]=k==='ring'||k==='n'?+x:x;},
 begin:()=>{startSeason();toTop();},
 hist:v=>{histDone(v===''?null:+v);toTop();},
 histNext:()=>{goAfter(G.run);toTop();},
 briefOk:()=>{const r=G.run;r.briefed=1;r.phase=planOrQuiet(r);toTop();},
 quiet:v=>{quietChoose(+v);toTop();},
 qNext:()=>{const r=G.run;r.phase=myDue(r)||'plan';toTop();},
 gift:v=>{giftChoose(v);toTop();},
 gNext:()=>{giftNext();toTop();},
 cs:v=>{caseChoose(v);toTop();},
 rv:v=>{revChoose(+v);toTop();},
 cNext:()=>{caseNext();toTop();},
 lvl:v=>{lvChoose(v||null);toTop();},
 eve:v=>{G.run.lv.eve=v;},
 glos:()=>{const r=G.run;if(!hasT(r,'glos')||r.lv.glos)return;r.lv.glos=1;r.laska=clamp(r.laska+8,0,100);chron(r,'Pan wysłuchał prośby.');toast('Pan wysłuchał. Łaska +8.');},
 fw:v=>{farewell(v);toTop();},
 dNext:()=>{deathNext();toTop();},
 retOk:()=>{retDone();toTop();},
 noLim:()=>{G.meta.noLimit=!G.meta.noLimit;toast(G.meta.noLimit?'Wybory bez limitu czasu.':'Wybory na czas włączone (10 s).');},
 asg:v=>{const[m,a]=v.split(':');G.run.assign[m]=a;},
 pri:v=>{G.run.priority=G.run.priority===v?null:v;},
 roz:v=>{const t=useRoz(v);if(t)toast(t);},
 exec:()=>{execSeason();toTop();},
 own:v=>{ownChoice(v==='me');},
 seed:v=>{seedChoice(+v);},
 next:()=>{afterReport();toTop();},
 ev:v=>{const e=G.run.ev;evChoose(e.kind==='mem'||v==='t'?v:+v);toTop();},
 evNext:()=>{endSeason();toTop();},
 exp:v=>{const st=expStep();expChoose(st.letter||v==='t'?v:+v);toTop();},
 site:v=>{const x=SITES[v];toast(`${x[2]}: ${x[3]}`,4000);return'norender';},
 jsite:v=>{const x=JSITES[v];toast(`${x[2]}${x[3]?': '+x[3]:''}`,4000);return'norender';},
 copyLeg:()=>{copyFrom('leg');return'norender';},
 finish:()=>{const ta=document.getElementById('lesson');const l=ta?ta.value.trim():'';const r=G.run;
  G.meta.journal.unshift({d:dkey(),op:`${r.hero.n} z ${r.village}`,win:r.res.win,l:l||r.res.lessons[0]});G.meta.journal=G.meta.journal.slice(0,40);
  G.meta.legacy.unshift({d:dkey(),code:legacy(r)});G.meta.legacy=G.meta.legacy.slice(0,5);G.run=null;UI.tab='gra';toTop();},
 abandon:()=>{if(UI.confirm!=='abandon'){UI.confirm='abandon';toast('Dotknij jeszcze raz, by porzucić partię.');return;}UI.confirm=null;G.run=null;UI.tab='gra';},
 pzOpen:()=>{G.run.pzOpen=true;toTop();},
 pzClose:()=>{G.run.pzOpen=false;},
 mmD:v=>{const z=G.run.pz;if(z.cur.length<4)z.cur.push(+v);},
 mmBack:()=>{G.run.pz.cur.pop();},
 mmGo:()=>{const z=G.run.pz;if(z.cur.length<4)return;const g=z.cur.slice();let b=0,w=0;const cc={},gc={};g.forEach((d,i)=>{if(d===z.code[i])b++;else{cc[z.code[i]]=(cc[z.code[i]]||0)+1;gc[d]=(gc[d]||0)+1;}});for(const d in gc)w+=Math.min(gc[d],cc[d]||0);z.g.push({g,b,w});z.cur=[];
  if(b===4)toast('Szyfr złamany! Rozwaga +1 '+solvePz());else if(z.g.length>=8){z.done=true;z.win=false;toast('Nie tym razem.');}},
 pkSel:v=>{G.run.pz.sel=+v;},
 pkRot:()=>{const z=G.run.pz;if(z.sel==null||z.placed[z.sel])return;z.pieces[z.sel].c=rotShape(z.pieces[z.sel].c);},
 pkCell:v=>{const z=G.run.pz,i=+v,b=packBoard(z);if(b[i]>=0){const p=b[i];delete z.placed[p];z.sel=p;return;}
  if(z.sel==null||z.placed[z.sel]!=null){toast('Wybierz tobołek z dołu.');return;}
  const p=z.pieces[z.sel],an=p.c[0],tx=i%z.W,ty=Math.floor(i/z.W),ox=tx-an[0],oy=ty-an[1];
  const ok=p.c.every(([x,y])=>{const X=x+ox,Y=y+oy;return X>=0&&Y>=0&&X<z.W&&Y<z.H&&b[Y*z.W+X]<0;});
  if(!ok){toast('Nie mieści się tutaj.');return;}z.placed[z.sel]={x:ox,y:oy};const nx=z.pieces.findIndex((q,k)=>z.placed[k]==null);z.sel=nx>=0?nx:null;
  if(packBoard(z).every(c=>c>=0))toast('Wóz załadowany! Rozwaga +1 '+solvePz());},
 simShow:()=>{const z=G.run.pz;z.st='show';z.pos=0;render();runSim();return'norender';},
 simCell:v=>{const z=G.run.pz;if(z.st!=='input')return'norender';const i=+v;flash(i);if(z.seq[z.pos]===i){z.pos++;if(z.pos>=z.seq.length){z.st='ok';toast('Sygnały zapamiętane! Rozwaga +1 '+solvePz());}else return'norender';}else{z.st='fail';toast('Pomyłka.');}},
 simRetry:()=>{const z=G.run.pz;z.seq=Array.from({length:z.len},()=>ri(16));z.st='ready';z.pos=0;},
 loCell:v=>{const z=G.run.pz;loPress(z.b,+v);z.moves++;if(z.b.every(x=>!x))toast('Ogniska zgaszone! Rozwaga +1 '+solvePz());},
 mis:v=>{const M=G.meta,ms=todayMissions(),i=+v;ms.done[i]=!ms.done[i];M.disc+=ms.done[i]?1:-1;
  if(ms.done.every(Boolean)&&M.lastFull!==dkey()){M.streak=M.lastFull===dkey(-1)?M.streak+1:1;M.lastFull=dkey();M.disc+=2;toast(`Wszystkie misje! Seria: ${M.streak} 🔥`);}},
 planDone:v=>{const p=G.meta.plans[dkey()];if(p)p.done[+v]=!p.done[+v];},
 qsave:()=>{const s=getSlots();s.q={t:stamp(),d:desc(G),g:G};toast(setSlots(s)?'Zapisano (szybki zapis).':'Nie udało się — użyj kodu zapisu.');},
 slotSave:v=>{const s=getSlots();s[v]={t:stamp(),d:desc(G),g:G};toast(setSlots(s)?`Zapisano w slocie ${v}.`:'Błąd zapisu — użyj kodu.');},
 slotLoad:v=>{const s=getSlots();if(!s[v])return;G=JSON.parse(JSON.stringify(s[v].g));UI.tab='gra';toast('Wczytano.');},
 copyCode:()=>{copyFrom('code',enc(G));return'norender';},
 loadCode:()=>{const t=document.getElementById('imp');try{G=dec(t.value);UI.tab='gra';toast('Wczytano z kodu.');}catch(e){toast('To nie jest poprawny kod zapisu.');}},
 reset:()=>{if(UI.confirm!=='reset'){UI.confirm='reset';toast('Dotknij jeszcze raz, by skasować wszystko.');return;}UI.confirm=null;G=blank();toast('Wyczyszczono.');}
};
function runSim(){const z=G.run.pz;let k=0;const step=()=>{if(!G.run||G.run.pz!==z||z.st!=='show')return;if(k>=z.seq.length){z.st='input';z.pos=0;save();render();return;}flash(z.seq[k],'lit',450);k++;setTimeout(step,700);};setTimeout(step,500);}
function flash(i,cls='flash',ms=250){const el=document.querySelector(`[data-cell="${i}"]`);if(!el)return;el.classList.add(cls);setTimeout(()=>el.classList.remove(cls),ms);}
function boot(){G=loadAuto();
 document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||!el.dataset.a)return;const f=A[el.dataset.a];if(!f)return;if(el.dataset.a!=='abandon'&&el.dataset.a!=='reset')UI.confirm=null;
  let res;try{res=f(el.dataset.v,el);}catch(err){console.error(err);toast('Błąd: '+err.message);}save();if(res!=='norender')render();});
 document.addEventListener('input',e=>{const el=e.target,k=el.dataset.in;if(!k)return;
  if(k==='hname')UI.setup.name=el.value;
  if(k==='lesson'&&G.run){G.run.lesson=el.value;const t=document.getElementById('leg');if(t)t.value=legacy(G.run);}
  if(k==='motto'&&G.run){G.run.motto=el.value;const t=document.getElementById('leg');if(t)t.value=legacy(G.run);}
  if(k==='plan'){const d=dkey(1);const p=G.meta.plans[d]||(G.meta.plans[d]={items:['','',''],done:[false,false,false]});p.items[+el.dataset.v]=el.value;const ks=Object.keys(G.meta.plans).sort();while(ks.length>14)delete G.meta.plans[ks.shift()];}
  save();});
 if(G.run&&G.run.pz&&G.run.pz.k==='sim'&&G.run.pz.st==='show')G.run.pz.st='ready';
 render();}

/* ---------- widoki immersji ---------- */
function thought(t){return`<p class="th">${esc(t)}</p>`;}
function timerBar(act){return timedOn()?`<div class="tmr" data-timer="${act}"><i></i></div><p class="xs mut">⏳ ${TIMED_S} sekund. Brak decyzji też jest decyzją.</p>`:'';}
let TMR=null;function clearTimer(){if(TMR){clearInterval(TMR);TMR=null;}}
function startTimer(){const el=document.querySelector('[data-timer]');if(!el)return;const act=el.dataset.timer,t0=Date.now(),bar=el.querySelector('i');
 TMR=setInterval(()=>{const left=1-(Date.now()-t0)/(TIMED_S*1000);if(!document.body.contains(el)){clearTimer();return;}bar.style.width=Math.max(0,left*100)+'%';
  if(left<=0){clearTimer();try{A[act]('t');}catch(e){console.error(e);}save();render();}},100);}
function portrait(k,n,dead){const f={heiji:'g1_heiji',mentor:'g1_mentor'}[k];return f&&IMG_HAVE.includes(f)?`<img class="pt ${dead?'dead':''}" src="${f}.webp" alt="">`:`<div class="pt ${dead?'dead':''}">${esc((n||'?')[0])}</div>`;}
const hearts=b=>`<span class="hearts" title="więź">${'♥'.repeat(b)}${'♡'.repeat(3-b)}</span>`;
function viewQuiet(){const r=G.run,q=quietFor(r);if(!q){r.phase='plan';return viewPlan();}
 return`<div class="card"><div class="xs mut">CICHA CHWILA · ${seasonLabel(r.s)}</div><h2>${esc(q.t)}</h2>${q.img?IMG(q.img):''}<p>${esc(q.d(r))}</p>${q.th?thought(q.th(r)):''}${q.ch.map((c,i)=>`<button class="choice" data-a="quiet" data-v="${i}">${esc(lbl(c.l,r))}${c.s?`<small>${esc(c.s)}</small>`:''}</button>`).join('')}</div>`;}
function viewLvl(){const r=G.run,sc=lvScene(r);if(!sc){r.phase='plan';return viewPlan();}
 return`<div class="card"><div class="xs mut">CICHA CHWILA · ${seasonLabel(r.s)}</div><h2>${SK_I[sc.k]} ${esc(sc.t)}</h2><p>${esc(sc.d)}</p>${thought(sc.th)}${sc.tr?`<h3>Co w tobie zostaje?</h3>`+sc.tr.map(t=>`<button class="choice" data-a="lvl" data-v="${t[0]}">${esc(t[1])}<small>${esc(t[2])}</small></button>`).join(''):`<button class="btn" data-a="lvl" data-v="">Dalej ▶</button>`}</div>`;}
function skillsCard(r){ensureLv(r);if(r.s<2&&!SK.some(k=>r.lv.l[k]>0))return'';const dots=(l,c)=>'●'.repeat(l)+'○'.repeat(5-l);
 return`<div class="card"><h2>Umiejętności</h2><p class="xs mut">Wiek: ${ageOf(r)} lat. Ciało i Łuk rosną razem z latami. Rośnie to, co robisz, czego się uczysz i co przeżywasz.</p>${SK.map(k=>{const l=r.lv.l[k];return`<div class="mem"><div class="row"><div style="flex:2"><b>${SK_I[k]} ${SK_N[k]}</b><div class="xs">${esc(LV_N[k][l])}</div></div><div style="flex:0 0 auto;letter-spacing:2px">${dots(l)}</div></div></div>`;}).join('')}${r.lv.cechy.length?`<h3>Cechy</h3>${r.lv.cechy.map(id=>{const t=lvTrait(id);return t?`<p class="sm">✦ <b>${esc(t[1])}</b> — ${esc(t[2])}</p>`:'';}).join('')}`:''}</div>`;}
function eveCard(r){if(r.hero.away||r.s<2)return'';const o=lvEveOpts(r);if(o.length<2&&!hasT(r,'glos'))return'';const cur=o.includes(r.lv.eve)?r.lv.eve:'rest';
 return`<div class="card"><h2>🌙 Wieczór</h2><p class="xs mut">Po pracy możesz się uczyć. Kosztuje to twoje siły (${r.family[0].e}).</p><div class="chips">${o.map(k=>`<button class="chip ${cur===k?'on':''}" data-a="eve" data-v="${k}">${esc(k==='heiji'&&r.hero.sex==='f'?'Z Heijim: biegi i tropy':EVE[k].n)} <span class="mut">${EVE[k].s}</span></button>`).join('')}</div>${hasT(r,'glos')&&!r.lv.glos&&r.unl.duty?`<button class="btn2" data-a="glos" style="margin-top:8px">🗣 Poproś pana o łaskę (raz) — łaska +8</button>`:''}</div>`;}
function viewQuietRes(){const r=G.run;return`<div class="card"><h2>${esc(r.qRes.t)}</h2><p>${esc(r.qRes.txt)}</p><button class="btn" data-a="qNext">Do pracy ▶</button></div>`;}
function viewDeath(){const r=G.run,d=curDeath(r);if(!d){deathNext();return viewGame();}const S=SCENE[d.who](r);
 return`<div class="card"><div class="xs mut">${esc(d.how.toUpperCase())}</div><div class="row" style="margin:6px 0"><div style="flex:0 0 auto">${portrait(d.who,d.n,1)}</div><h2 style="flex:3;margin:0">${esc(d.n)}</h2></div>${S.img?IMG(S.img):''}<p>${esc(S.m)}</p>${thought(S.th)}${(S.retro||[]).map(t=>thought(t)).join('')}
 <h3>Jak się pożegnasz?</h3>${farewells(r,d).map(([k,l,s])=>`<button class="choice" data-a="fw" data-v="${k}">${esc(l)}<small>${esc(s)}</small></button>`).join('')}</div>`;}
function viewDeathRes(){const r=G.run;return`<div class="card"><h2>${esc(r.dRes.n)}</h2><p>${esc(r.dRes.t)}</p><button class="btn" data-a="dNext">Dalej</button></div>`;}
function viewRet(){const r=G.run;return`<div class="card"><div class="xs mut">WIOSNA 1185 · POWRÓT</div><h2>Droga do domu</h2>${r.retL.map(t=>`<p>${esc(t)}</p>`).join('')}${thought(r.lost.length?T(r,'„Wracam. Nie wszyscy wracają. Będę to nosił jak drugi kołczan.”','„Wróciłam. Nie wszyscy. Policzę ich jak worki — każdego z imienia.”'):'„Wszyscy. Nie wierzę, dopóki nie dotknę każdej ręki.”')}<button class="btn" data-a="retOk">Koniec wojny ▶</button></div>`;}
function viewPam(){const r=G.run,M=G.meta.mem;
 if(!r||r.phase==='end'){if(!M)return`<div class="card"><h2>🕯️ Pamięć rodu</h2><p class="mut">Tu zostaną ci, którzy byli z tobą: żywi i zmarli. Po końcu gry odsłoni się, co można było zrobić.</p></div>`;
  let h=`<div class="card"><h2>🕯️ Pamięć rodu</h2><p class="sm mut">${esc(M.hero)} z ${esc(M.village)} — ostatnia partia.</p>`;
  h+=M.lost.length?M.lost.map(d=>`<div class="mem"><div class="row"><div style="flex:0 0 auto">${portrait(d.who,d.n,1)}</div><div style="flex:3"><b>${esc(d.n)}</b> <span class="tag">${esc(d.role)}</span><div class="xs mut">${esc(d.how)}</div>${d.item?`<div class="xs">🎴 ${esc(d.item)}</div>`:''}</div></div></div>`).join(''):'<p class="good">Wszyscy przeżyli.</p>';
  h+='</div>';
  if(M.what.length)h+=`<div class="card"><h2>Co można było zrobić</h2>${M.what.map(w=>`<h3>${esc(w.n)}</h3>${w.w.map(x=>`<p class="wi"><span class="${x.ok?'good':'bad'}">${x.ok?'✓':'✗'}</span> ${esc(x.t)}</p>`).join('')}`).join('')}<p class="xs mut">Los ma najwyżej 20% udziału. Resztę decydowały twoje wcześniejsze wybory.</p></div>`;
  if(M.my)h+=sprawaEnd(M.my);
  if(r&&r.chap)h+=chapList(r);return h;}
 const C=r.comp,ppl=[['heiji','Heiji','towarzysz, pachołek z sąsiedniej wsi',C.heiji],['mentor',r.mentor,'stary rōtō, mentor',C.mentor],['father',fatM(r).n,'ojciec',C.father],['sib',sibM(r).n,sibM(r).role.toLowerCase(),C.sib],['mother',r.family[2].n,'matka',C.mother||{b:0,st:'alive'}]];
 let h=`<div class="card"><h2>🕯️ Pamięć rodu</h2><p class="xs mut">Więź rośnie w cichych chwilach. Zmienia to, jak ludzie odchodzą — i czy w ogóle.</p>`;
 ppl.forEach(([k,n,role,c])=>{if(k==='heiji'&&r.s<1)return;const st=c.st||'alive',d=r.lost.find(x=>x.who===k);
  h+=`<div class="mem"><div class="row"><div style="flex:0 0 auto">${portrait(k,n,st==='dead')}</div><div style="flex:3"><b>${esc(n)}</b> ${hearts(c.b||0)}<div class="xs mut">${esc(role)}</div><div class="xs ${st==='dead'?'bad':st==='hurt'?'acc':'good'}">${st==='dead'?'nie żyje — '+esc(d?d.how:''):st==='hurt'?'ranny, żyje':'żyje'}</div>${d&&d.item?`<div class="xs">🎴 ${esc(d.item)}</div>`:''}</div></div></div>`;});
 h+=`<p class="xs mut" style="margin-top:10px">„Co można było zrobić” odsłoni się po końcu gry.</p></div>`;
 return h+sprawaCard(r)+chapList(r);}
function chapList(r){const ks=Object.keys(r.chap||{}).filter(k=>k!=='E3');if(!ks.length)return'';return`<div class="card"><h2>Schematy wypraw</h2>${ks.map(k=>`<h3>${esc(EXP[k].n)}</h3>${chapterHTML(r,k)}`).join('')}</div>`;}

if(typeof document!=='undefined'&&document.getElementById('main'))boot();


/* ---------- Tajemnica: widoki ---------- */
const paras=t=>String(t).split('\n\n').map(x=>`<p>${esc(x)}</p>`).join('');
function viewGift(){const r=G.run,m=r.my,k=m.cur,g=GIFT[k];
 return`<div class="card"><div class="xs mut">CICHY DAR · ${seasonLabel(r.s)}</div><h2>${esc(g.t)}</h2><p>${esc(g.d(r))}</p>${thought(g.th(r))}
 <h3>Co robisz?</h3>
 <button class="choice" data-a="gift" data-v="phys">Obejrzyj dokładnie ${esc(g.obj)}<small>Ślady na przedmiotach nie kłamią</small></button>
 <button class="choice" data-a="gift" data-v="ask">Rozpytaj dyskretnie we wsi<small>Ludzie widzą różne rzeczy. Nie wszystkim warto wierzyć</small></button>
 ${k<3&&!m.watch?`<button class="choice" data-a="gift" data-v="watch">Zaczekaj przy progu przy następnym darze<small>Kosztuje noc bez snu (siły −8)</small></button>`:''}
 <button class="choice" data-a="gift" data-v="none">Przyjmij w milczeniu<small>Czasem dar ma zostać darem</small></button></div>`;}
function viewGiftRes(){const r=G.run;return`<div class="card"><div class="xs mut">${esc(GIFT[r.my.cur].t.toUpperCase())}</div>${paras(r.my.res)}<button class="btn" data-a="gNext">Dalej ▶</button></div>`;}
function viewCase(){const r=G.run,m=r.my,ops=caseOpts(r);
 return`<div class="card"><div class="xs mut">WĘZEŁ NA WORKU · ${seasonLabel(r.s)}</div><h2>Kto zostawia worki?</h2>
 <p>Od kilku pór ktoś po cichu pomaga waszemu domowi. Zebrane ślady: ${m.clues.length}. Czy wiesz już, kto to?</p>
 ${m.clues.map(c=>`<div class="mem"><div class="xs">${c.pl?'🔍 ':'💬 '}${esc(c.txt)}${hasT(r,'nicnie')&&c.k==='D'?' <b title="może mylić">?</b>':''}</div></div>`).join('')}
 <p class="xs mut">Ślady przy przedmiotach są pewne. Plotki i sylwetki w ciemności bywają mylące. Pomyłka kosztuje łaskę i zaufanie. W tej porze możesz zgadywać tylko raz.</p>
 ${ops.map(t=>`<button class="choice" data-a="cs" data-v="${t}">${esc(myName(r,t))}<small>${esc(CASE_SUB[t])}</small></button>`).join('')}
 <button class="btn2" style="text-align:center" data-a="cs" data-v="no">Jeszcze nie wiem. Poszukam dalej</button></div>`;}
function viewReveal(){const r=G.run,m=r.my,R=REV[m.t];
 return`<div class="card"><div class="xs mut">PRAWDA O WĘŹLE</div><h2>${esc(myName(r,m.t))}</h2>${paras(R.d(r))}${thought(R.th(r))}<h3>Co robisz?</h3>
 ${R.ch.map((c,i)=>`<button class="choice" data-a="rv" data-v="${i}">${esc(lbl(c.l,r))}</button>`).join('')}</div>`;}
function viewCaseRes(){const r=G.run;return`<div class="card">${paras(r.my.res)}<button class="btn" data-a="cNext">Dalej ▶</button></div>`;}
function sprawaCard(r){const m=r.my;if(!m||!m.gd[0])return'';
 return`<div class="card"><h2>🧵 Węzeł na worku</h2>${m.st==='solved'?`<p class="good">Rozwiązane: ${esc(myName(r,m.t))}.</p>`:`<p class="xs mut">Ktoś po cichu pomaga waszemu domowi. Zebrane ślady: ${m.clues.length}. Wskazać winowajcę możesz latem 1182, latem 1183 i jesienią 1184.</p>`}
 ${m.clues.length?m.clues.map(c=>`<div class="mem"><div class="xs">${c.pl?'🔍 ':'💬 '}${esc(c.txt)}${hasT(r,'nicnie')&&c.k==='D'?' <b title="może mylić">?</b>':''}</div></div>`).join(''):'<p class="xs mut">Brak śladów. Oglądaj przedmioty, nasłuchuj, patrz uważniej.</p>'}</div>`;}
function sprawaEnd(M){return`<div class="card"><h2>🧵 Co naprawdę się działo</h2><p>${esc(M.why)}</p><p class="${M.st==='solved'?'good':'bad'}">${M.st==='solved'?'Rozwiązana w trakcie gry.':'Nierozwiązana.'}</p>
 ${M.clues.map(c=>`<p class="wi"><span class="${c.k==='T'?'good':'bad'}">${c.k==='T'?'✓':'✗'}</span> ${esc(c.txt)}${c.k==='D'&&c.ex?`<br><span class="xs mut">Zmyłka: ${esc(c.ex)}</span>`:''}</p>`).join('')||'<p class="xs mut">Nie zebrano śladów.</p>'}</div>`;}
