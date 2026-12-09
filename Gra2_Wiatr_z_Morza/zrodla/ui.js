/* ================= WIDOKI ================= */
let UI={tab:'gra',confirm:null,setup:{sex:'m',name:'',code:''}};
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

/* ---------- mapy ---------- */
function proj(g,lon,lat){const p=g.proj;return[(lon-p.x0)*p.k*p.sx,(p.y1-lat)*p.sx];}
const lab=(x,y,t,c,dy=-8,dx=0,an='middle')=>`<text x="${(x+dx).toFixed(0)}" y="${(y+dy).toFixed(0)}" text-anchor="${an}" font-size="12.5" font-weight="700" fill="${c}" stroke="#0b0c0e" stroke-width="3" paint-order="stroke">${esc(t)}</text>`;
function fogSVG(g,id,holes,op){const P=(a,b)=>proj(g,a,b);return`<defs><mask id="${id}"><rect width="${g.W}" height="${g.H}" fill="#fff"/>${holes.map(([a,b,rad])=>{const[x,y]=P(a,b);return`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rad}" fill="#000"/>`;}).join('')}</mask></defs><rect width="${g.W}" height="${g.H}" fill="#0b0c0e" opacity="${op}" mask="url(#${id})"/>`;}
function pin(x,y,battle,col){return`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${battle?6:5}" fill="${battle?'#b5523b':col||'#efe6d2'}" stroke="#0b0c0e" stroke-width="1.5"/>${battle?`<path d="M${x-4} ${y-4}L${x+4} ${y+4}M${x+4} ${y-4}L${x-4} ${y+4}" stroke="#efe6d2" stroke-width="1.5"/>`:''}`;}
const HL={imazu:[0,16],ikino:[0,18],torikai:[-6,-9,'end'],akasaka:[6,-9,'start'],hakata:[8,10,'start'],hakozaki:[8,2,'start'],kashii:[8,4,'start'],noko:[0,-9],shika:[0,-9]};
function hakataSVG(r){const g=GEO.hak,P=(a,b)=>proj(g,a,b);
 let s=`<svg viewBox="0 0 ${g.W} ${g.H}" width="100%" style="display:block;border-radius:10px;background:#1f3446"><path d="${g.d}" fill="#4a5a3a" stroke="#2e3a24"/>`;
 if(r.s>=11){const all=r.s>=14?5:Math.min(5,1+(r.s-11)*2);for(let i=1;i<WALL.length;i++){const[a,b]=P(...WALL[i-1]),[c,d]=P(...WALL[i]);s+=`<line x1="${a.toFixed(0)}" y1="${b.toFixed(0)}" x2="${c.toFixed(0)}" y2="${d.toFixed(0)}" stroke="${i===1?'#c9a227':'#cfc6b4'}" stroke-width="${i===1?5:4}" ${(i===1?r.wall>=3:i-1<all)?'':'stroke-dasharray="4 4" opacity=".6"'}/>`;}}
 s+=fogSVG(g,'fogH',r.hs.map(k=>[HSITES[k][0],HSITES[k][1],46]),.72);
 r.hs.forEach(k=>{const v=HSITES[k],[x,y]=P(v[0],v[1]),b=/^\d{4}/.test(v[3]),L=HL[k]||[0,-9];s+=`<g data-a="hsite" data-v="${k}">${pin(x,y,b)}${lab(x,y,v[2],b?'#f0b4a4':'#efe6d2',L[1],L[0],L[2]||'middle')}</g>`;});
 r.deeds.forEach(d=>{const k=Object.keys(HSITES).find(k=>HSITES[k][2]===d.place);if(!k)return;const[x,y]=P(HSITES[k][0],HSITES[k][1]);s+=`<text x="${x.toFixed(0)}" y="${(y+5).toFixed(0)}" text-anchor="middle" font-size="14">⭐</text>`;});
 return s+`<text x="8" y="${g.H-8}" font-size="11" fill="#a39a8c">Zatoka Hakata (uproszczona). ${r.s>=11?'Złoty: odcinek Higo. ':''}Natural Earth.</text></svg>`;}
function kyushuSVG(r){const g=GEO.kyu,P=(a,b)=>proj(g,a,b);
 let s=`<svg viewBox="0 0 ${g.W} ${g.H}" width="100%" style="display:block;border-radius:10px;background:#1f3446"><path d="${g.d}" fill="#4a5a3a" stroke="#2e3a24"/>`;
 s+=fogSVG(g,'fogK',[[...r.home,40]].concat(r.ks.map(k=>[KSITES[k][0],KSITES[k][1],32])),.65);
 r.ks.forEach(k=>{const v=KSITES[k],[x,y]=P(v[0],v[1]),b=/^\d{4}/.test(v[3]);const KL={dazaifu:[8,16,'start'],hakata:[-6,-9,'end'],mizuki:[8,4,'start']}[k]||[0,-9,'middle'];s+=`<g data-a="ksite" data-v="${k}">${pin(x,y,b,'#c9a227')}${lab(x,y,v[2],'#efe6d2',KL[1],KL[0],KL[2])}</g>`;});
 const[hx,hy]=P(...r.home);s+=pin(hx,hy,0,'#c9a227')+lab(hx,hy,r.village+' (Higo)','#e9c95a',18);
 return s+`<text x="8" y="${g.H-8}" font-size="11" fill="#a39a8c">Kiusiu i cieśnina — położenia przybliżone.</text></svg>`;}
function japanSVG(r){const g=GEO.jp,P=(a,b)=>proj(g,a,b);
 let s=`<svg viewBox="0 0 ${g.W} ${g.H}" width="100%" style="display:block;border-radius:10px;background:#1f3446"><path d="${g.d}" fill="#4a5a3a" stroke="#2e3a24"/>`;
 s+=fogSVG(g,'fogJ',r.jsSeen.map(k=>[JSITES[k][0],JSITES[k][1],30]),.75);
 r.js.forEach(k=>{const v=JSITES[k],[x,y]=P(v[0],v[1]);s+=`<g data-a="jsite" data-v="${k}">${pin(x,y,0,'#c9a227')}${lab(x,y,v[2],'#efe6d2',k==='uji'?16:-9)}</g>`;});
 return s+`<text x="8" y="${g.H-8}" font-size="11" fill="#a39a8c">Droga do Kamakury — położenia przybliżone.</text></svg>`;}

/* ---------- elementy ---------- */
function header(){const r=G.run;const inG=r&&!['end','inter','interres','intro'].includes(r.phase);let h=`<div class="hrow"><span class="logo">${inG?'':'WIATR Z MORZA'}</span>`;
 if(inG)h+=`<span class="stat">${SEAS_I[szOf(r.s)]}<b>${yearOf(r.s)}</b></span><span class="stat">🌾<b class="${r.rice<5?'bad':''}">${Math.floor(r.rice)}</b></span>${r.unl.log?`<span class="stat">👥<b>${r.men}</b></span>`:''}${r.s>=7||r.zas>0?`<span class="stat">⭐<b>${r.zas}</b></span>`:''}${r.unl.guard?`<span class="stat">📜<b class="${r.rep<25?'bad':''}">${r.rep}</b></span>`:''}`;
 else h+=`<span class="stat">⚡ Dyscyplina <b>${G.meta.disc}</b></span>`;
 return h+`<button class="qs" data-a="qsave" aria-label="Szybki zapis">💾</button></div>`;}
function mentorBox(r,i){const p=PR[i%PR.length];return`<div class="prin"><b>${p[0]}</b><br><span class="sm">${r?`Stary ${esc(r.mentor)}: `:''}„${p[1]}”</span></div><p class="xs mut">W grze: ${p[2]}</p>`;}
function bar(v,bad){return`<div class="bar"><i style="width:${v}%;background:${bad?'var(--bad)':v<60?'var(--acc)':'var(--good)'}"></i></div>`;}
const SYS={log:['🎒 Nowy system: logistyka wojenna','Wojownik wystawia ludzi, konie, strzały i prowiant na własny koszt. Kupuj w karcie „Zaopatrzenie”. Każdy człowiek i koń je co porę. Siła oddziału w bitwie zależy od tego, co przygotujesz teraz.'],
 guard:['⛩ Nowy obowiązek: straż na wybrzeżu','Co porę wysyłasz ludzi na straż. Spełnisz wymaganie — rośnie reputacja u dowódcy. Gdy reputacja spadnie do zera, ród traci status gokenina.'],
 wall:['🧱 Mur i łodzie','Przez 3 pory twój odcinek muru wymaga 3 ryżu i 1 człowieka. Od teraz możesz też kupić łodzie — przydadzą się na morzu.']};
function viewGame(){const r=G.run;if(!r)return viewSetup();ensureImm(r);if(r.pzOpen&&r.phase==='plan')return viewPuzzle();
 const gap=r.gapT&&['hist','histres','quiet','quietres','plan'].includes(r.phase)?`<div class="card echo"><div class="xs mut">MIJAJĄ LATA · ${seasonLabel(r.s)}</div><p>${esc(r.gapT)}</p></div>`:'';
 return gap+({inter:viewInter,interres:viewInterRes,intro:viewIntro,hist:viewHist,histres:viewHistRes,plan:viewPlan,exp:viewExp,pet:viewPet,report:viewReport,event:viewEvent,evres:viewEvRes,end:viewEnd,quiet:viewQuiet,quietres:viewQuietRes,lvl:viewLvl,death:viewDeath,deathres:viewDeathRes}[r.phase]||(()=>''))();}
function viewSetup(){const S=UI.setup,L=parseLeg(S.code||'');return`<div class="card">${IMG('g2_okladka','cover')}<div class="xs mut">SERIA „RÓD” · GRA 2</div><h1>Wiatr z Morza</h1><p class="mut">Kiusiu, 1268–1281. Najazdy mongolskie.</p>
 <p>Jesteś młodą głową drobnego rodu <i>gokenin</i> w prowincji Higo. Nadciągają floty Kubilaja. Wojna obronna nie daje zdobytej ziemi — o nagrodę trzeba walczyć dwa razy: w bitwie i w Kamakurze.</p>
 <h3>Kod dziedzictwa z Gry 1</h3><textarea data-in="code1" placeholder="Wklej kod ROD1.… (bez kodu: ród startowy)">${esc(S.code||'')}</textarea>
 <p class="xs ${L?'good':S.code?'bad':'mut'}">${L?`✔ Ród ${esc(String(L.rod).replace(/^ród z /,''))} — przodek ${esc(L.boh)}, ${esc(L.status)}.`:S.code?'To nie jest poprawny kod ROD1. — zagrasz rodem startowym.':'Bez kodu dostajesz ród startowy.'}</p>
 <h3>Kim jesteś</h3><div class="chips"><button class="chip ${S.sex==='m'?'on':''}" data-a="sx" data-v="m">Syn — dziedzic</button><button class="chip ${S.sex==='f'?'on':''}" data-a="sx" data-v="f">Córka — dziedziczka</button></div>
 <p class="xs mut">${S.sex==='m'?'Sam prowadzisz ludzi do bitwy.':'W Kamakurze kobiety mogły być głowami rodów i jitō. Do bitwy wysyłasz zastępcę (daikan), a sama prowadzisz zaopatrzenie i petycje.'}</p>
 <h3>Imię</h3><input type="text" data-in="hname" placeholder="np. ${S.sex==='m'?'Gorō':'Tsuru'}" value="${esc(S.name)}">
 <button class="btn" data-a="newRun">${L?'Wczytaj ród i zacznij':'Zacznij z rodem startowym'}</button>
 <p class="xs mut" style="margin-top:10px">Partie: ${G.meta.runs} · wygrane: ${G.meta.wins}. Gra zapisuje się po każdym ruchu.</p></div>`;}
function viewInter(){const r=G.run,L=r.leg;let h=`<div class="card"><div class="xs mut">PRZERYWNIK · 1185–1268</div><h2>Między wojnami</h2>`;
 if(L)h+=`<div class="row"><div style="flex:0 0 auto">${kamonSVG(r.kamon,64)}</div><div style="flex:3"><p class="sm">Przodek <b>${esc(L.boh)}</b> skończył wojnę Genpei jako <b>${esc(L.status)}</b>.${r.items.length?` Pamiątki: ${r.items.map(esc).join(', ')}.`:''}</p>${r.motto?`<p class="xs acc">Motto rodu: „${esc(r.motto)}”</p>`:''}</div></div>${L.lekcje.length?`<p class="xs mut">Lekcja przodka: ${esc(L.lekcje[0])}</p>`:''}${ancSkillsHTML(r)}`;
 else h+=`<p class="sm">Twój ród zaczynał od ludzi Miurów w Sagami. Pradziad służył w wojsku Kamakury.</p>`;
 h+=`<h3>1221 · wojna Jōkyū</h3><p>Były cesarz Go-Toba ogłosił regenta Hōjō Yoshitokiego buntownikiem. Hōjō Masako przypomniała wojownikom wschodu łaskę Yoritomo — i armie Kamakury ruszyły na Kioto. Pod Uji rzeka wezbrała od deszczów. Jak walczył twój pradziad?</p>`+INTER.map((c,i)=>{const U=lvAnc(r),hint=U&&c.u?c.u(U):'';return`<button class="choice" data-a="inter" data-v="${i}">${esc(c.l)}<small>${esc(c.s)}${hint?` · <span class="acc">${esc(hint)}</span>`:''}</small></button>`;}).join('');
 return h+'</div>';}
function viewInterRes(){const r=G.run;return`<div class="card"><h2>Po wojnie Jōkyū</h2><p>${esc(r.interTxt)}</p><p class="sm">Kamakura skonfiskowała ziemie stronników dworu i rozdała je wojownikom wschodu. Twój ród osiadł w Higo, na Kiusiu. Minęły dwa pokolenia.</p>${r.lv&&r.lv.inh.lines.length?`<h3>Co ród przechował</h3>${r.lv.inh.lines.map(l=>`<p class="sm">• ${esc(l)}</p>`).join('')}<p class="xs mut">Twoje umiejętności zobaczysz w zakładce Ród.</p>`:''}<button class="btn" data-a="interNext">Rok 1268 ▶</button></div>`;}
function viewIntro(){const r=G.run;let h=`<div class="card"><div class="xs mut">1268 · ${esc(r.village.toUpperCase())}, HIGO</div><h2>Głowa rodu</h2><p>Ojciec umarł, ród jest twój. Masz małą posiadłość, ${r.men} ludzi, ${r.horses} ${r.horses===1?'konia':'konie'} i ${Math.floor(r.rice)} miar ryżu w spichrzu. Jesteś gokeninem — wasalem Kamakury. Twój dowódca to Shōni z Dazaifu.</p>${IMG('g2_bohater')}${kyushuSVG(r)}</div>`;
 if(r.anc&&r.anc.length)h+=`<div class="card echo"><h2>🕯️ Przodkowie z Gry 1</h2>${r.anc.map(d=>`<p class="sm">${esc(d.imie||'?')}${d.kto?' — '+esc(d.kto):''}${d.pamiatka?' · 🎴 '+esc(d.pamiatka):''}</p>`).join('')}${r.ancM?`<p>${esc(r.ancM.st)}</p>`:''}</div>`;
 h+=`<div class="card"><h2>🌾 Wybierz zarządcę</h2><p class="sm">Pole i daniny prowadzisz już przez zarządcę (daikan). Ty wyznaczasz politykę — on dba o szczegóły. Zarządcę wybierasz raz.</p>${STEWARDS.map((s,i)=>`<button class="choice ${r.steward&&r.steward.n===s.n?'on':''}" data-a="stew" data-v="${i}">${esc(s.n)} — ${s.t}<small>${esc(s.d)}</small></button>`).join('')}</div>`;
 h+=`<div class="card"><h2>${r.kamonLock?'Herb rodu z Gry 1':'Znak rodu'}</h2>${r.kamonLock?`<div style="text-align:center">${kamonSVG(r.kamon,100)}</div><p class="xs mut" style="text-align:center">Herb przodka zostaje.</p>`:kamonEditor(r)}</div>`;
 return h+`<div class="card">${mentorBox(r,7)}<button class="btn" data-a="begin" ${r.steward?'':'disabled'}>${r.steward?'Zaczynamy ▶':'Najpierw wybierz zarządcę'}</button></div>`;}
function kamonEditor(r){const k=r.kamon;return`<div style="text-align:center">${kamonSVG(k,110)}</div>
 <h3>Obwódka</h3><div class="chips">${['brak','koło','grube koło','podwójne'].map((t,i)=>`<button class="chip ${k.ring===i?'on':''}" data-a="km" data-v="ring:${i}">${t}</button>`).join('')}</div>
 <h3>Motyw</h3><div class="chips">${Object.keys(MOTIFS).map(m=>`<button class="chip ${k.motif===m?'on':''}" data-a="km" data-v="motif:${m}">${MOTIFS[m]}</button>`).join('')}</div>
 <h3>Liczba</h3><div class="chips">${[1,2,3,4].map(n=>`<button class="chip ${k.n===n?'on':''}" data-a="km" data-v="n:${n}">${n}</button>`).join('')}</div>
 <h3>Kolor</h3><div class="chips">${[['#1d1d1d','tusz'],['#9e2f22','cynober'],['#27406a','indygo']].map(([c,t])=>`<button class="chip ${k.col===c?'on':''}" data-a="km" data-v="col:${c}">${t}</button>`).join('')}</div>`;}
function viewHist(){const r=G.run,H=HIST[r.s];let h=`<div class="card"><div class="xs mut">KRONIKA · ${esc(H.dt)}</div><h2>${esc(H.t)}</h2>${H.img?IMG(H.img):''}<p>${esc(H.txt)}</p>`;
 if(H.hs||H.ks)h+=`<p class="xs acc">🗺 Nowe miejsca na mapie.</p>`;
 if(H.exp)h+=`<p class="xs mut">${T(r,'Bitwa: ','Bitwa (walczy zastępca): ')}${EXP[H.exp].n}. Siła: ${force(r,EXP[H.exp].need).p} ludzi, ${Math.min(r.horses,force(r,1).p)} konnych, strzał ${r.arrows}, prowiantu ${r.prov}.</p>`;
 if(H.ch)h+=H.ch.map((c,i)=>{const dis=c.need&&!c.need(r);return`<button class="choice" data-a="hist" data-v="${i}" ${dis?'disabled':''}>${esc(c.l)}${c.s?`<small>${esc(c.s)}</small>`:''}</button>`;}).join('');
 else h+=`<button class="btn" data-a="hist" data-v="">${H.final?'Rachunek końcowy':'Dalej'}</button>`;
 h+='</div>';if(H.lesson!=null)h+=`<div class="card">${mentorBox(r,H.lesson)}</div>`;return h;}
function viewHistRes(){const r=G.run;return`<div class="card"><h2>${esc(HIST[r.s].t)}</h2>${nl(r.histRes)}<button class="btn" data-a="histNext">Dalej ▶</button></div>`;}
function goodsRow(r,k){const G2=GOODS[k];const can=r.rice>=COST[k]&&canBuy(r,k);return`<div class="row" style="margin:6px 0"><div style="flex:3"><b>${G2[0]} ${G2[1]}: ${k==='prov'?r[k].toFixed(1):r[k]}</b><div class="xs mut">${G2[2]}</div></div><button class="chip" style="flex:0 0 44px" data-a="buy" data-v="${k}:-1" ${r[k]<1?'disabled':''}>−</button><button class="chip" style="flex:0 0 44px" data-a="buy" data-v="${k}:1" ${can?'':'disabled'}>+</button></div>`;}
function viewPlan(){const r=G.run,fc=forecast(),st=r.steward,away=r.hero.away;ensureLv(r);
 let h=newTabCard(r)+`<div class="card"><div class="row"><h2 style="flex:3">${SEAS_I[szOf(r.s)]} ${seasonLabel(r.s)}</h2><span class="tag" style="flex:0 0 auto">${esc(rankName(r))}</span></div>`;
 if(r.newSys&&SYS[r.newSys])h+=`<div class="ok"><b>${SYS[r.newSys][0]}</b><br><span class="sm">${SYS[r.newSys][1]}</span></div>`;
 if(away)h+=`<div class="warn">${T(r,'Jesteś','Jesteś')} w drodze do Kamakury. Zarządca i ludzie działają według twojej polityki.</div>`;
 const net=fc.inc-fc.up;h+=`<div class="kpi"><div><b>+${fc.inc.toFixed(1)}</b><span class="xs mut">dochód</span></div><div><b>−${fc.up.toFixed(1)}</b><span class="xs mut">utrzymanie</span></div><div><b class="${net<0?'bad':'good'}">${net>=0?'+':''}${net.toFixed(1)}</b><span class="xs mut">bilans</span></div></div></div>`;
 h+=`<div class="card"><h2>🌾 Posiadłość — zarządca ${esc(st.n)} <span class="tag">${st.t}</span></h2><p class="xs mut">Delegujesz: ty wybierasz politykę, zarządca robi resztę. Wielkość posiadłości: ${r.estate.lvl.toFixed(2)}.</p><div class="chips">${Object.keys(POLICY).map(k=>`<button class="chip ${r.policy===k?'on':''}" data-a="pol" data-v="${k}">${POLICY[k].i} ${POLICY[k].n}</button>`).join('')}</div><p class="xs" style="margin-top:6px">${POLICY[r.policy].d}</p><div class="xs mut">Niepokój wsi: ${r.estate.unrest}</div>${bar(r.estate.unrest,r.estate.unrest>=60)}</div>`;
 if(r.unl.log){const f=fc.fo;h+=`<div class="card"><h2>🎒 Zaopatrzenie</h2>${['men','horses','arrows','prov'].concat(r.unl.boats?['boats']:[]).map(k=>goodsRow(r,k)).join('')}<p class="xs mut">Ludzi maks. ${menCap(r)} (wielkość posiadłości). Konie ≤ liczba wojowników, strzały ≤ 3 na osobę.</p><div class="ok sm">Oddział: <b>${f.p}</b> ${T(r,'(z tobą)','(z zastępcą)')} · konnych ${f.riders} · strzały ${Math.round(f.ar*100)}% · prowiant ${Math.round(f.pv*100)}%${r.unl.boats?` · łodzie ${r.boats}`:''}</div></div>`;}
 if(r.unl.guard){h+=`<div class="card"><h2>⛩ Straż na wybrzeżu</h2><div class="row"><div style="flex:3">Wysyłasz: <b>${Math.min(r.guard,guardMax(r))}</b> · wymagane: <b>${fc.q}</b>${r.focus==='guard'&&!away?' · ty: +2':''}</div><button class="chip" style="flex:0 0 44px" data-a="guard" data-v="-1">−</button><button class="chip" style="flex:0 0 44px" data-a="guard" data-v="1" ${r.guard>=guardMax(r)?'disabled':''}>+</button></div>`;
  if(wallTurn(r))h+=`<div class="row" style="margin-top:8px"><div style="flex:3">🧱 Odcinek muru: ${r.wall}/3 · koszt 3 ryżu + 1 człowiek</div><button class="chip ${r.wallOn?'on':''}" style="flex:0 0 auto" data-a="wall">${r.wallOn?'Budujemy':'Wstrzymane'}</button></div>`;
  h+=`</div>`;}
 if(!away){const FF=Object.assign({},FOCUS,r.hero.sex==='f'?FOCUS_F:{});h+=`<div class="card"><h2>Ty w tej porze</h2><p class="xs mut">Jedna sprawa osobiście. Resztę delegujesz.</p><div class="xs">Siły: <b class="${r.hero.e<25?'bad':''}">${r.hero.e}</b>/100 · koszt: ${FCOST[r.focus]||0}${r.lv.eve&&r.lv.eve!=='rest'?' + wieczór '+EVE_COST:''} · odnowa +${REGEN}${r.focus==='rest'?' +25':''}</div>${bar(r.hero.e,r.hero.e<25)}<div class="chips">${Object.keys(FF).filter(k=>k!=='guard'||r.unl.guard).map(k=>`<button class="chip ${r.focus===k?'on':''}" data-a="focus" data-v="${k}">${FF[k].i} ${FF[k].n}</button>`).join('')}</div><p class="xs" style="margin-top:6px">${(FF[r.focus]||FF.estate).d}</p></div>`;h+=eveCard(r);}
 const warn=[];if(r.rice+fc.inc-fc.up<0)warn.push('Zabraknie ryżu — ludzie odejdą!');if(r.unl.guard&&fc.sent<fc.q)warn.push(`Za mało ludzi na straży (${fc.sent}/${fc.q}).`);if(wallTurn(r)&&(!r.wallOn||r.rice<3))warn.push('Mur nie postąpi.');if(r.estate.unrest>=60)warn.push('Wieś blisko buntu.');
 h+=`<div class="card"><div class="${warn.length?'warn':'ok'}">${warn.length?warn.map(w=>'⚠️ '+w).join('<br>'):'Plan wygląda dobrze.'}</div><button class="btn" data-a="exec">Przeżyj tę porę ▶</button></div>`;
 if(r.pz&&!away){const z=r.pz;h+=`<div class="card"><h2>🧩 Trening umysłu</h2>${z.done?`<p class="${z.win?'good':'mut'}">${z.win?'Zaliczony ✔':'Na tę porę koniec.'}</p>`:`<p><b>${PZ[z.k].n}</b> <span class="tag">${PZ[z.k].k}</span></p><p class="xs mut">Nagroda: ${PZ[z.k].r}</p><button class="btn2" data-a="pzOpen">Otwórz ›</button>`}</div>`;}
 h+=`<div class="card"><h2>🧠 Rozwaga: ${r.roz}</h2><p class="xs mut">Za trening, odpowiedzialność i trafne decyzje.</p>
  <button class="btn2" data-a="roz" data-v="calm" ${r.roz<2?'disabled':''}>Mnich uspokaja wieś — niepokój −20 <span class="mut">(2)</span></button>
  <button class="btn2" data-a="roz" data-v="drill" ${r.roz<2?'disabled':''}>Ćwiczenia z mentorem — ${skillName(r)} +4 <span class="mut">(2)</span></button>
  <button class="btn2" data-a="roz" data-v="plea" ${r.roz<2?'disabled':''}>Mentor wstawia się u dowódcy — reputacja +6 <span class="mut">(2)</span></button></div>`;
 return h+`<div class="card">${mentorBox(r,r.s+3)}</div>`;}
function viewExp(){const r=G.run,st=expStep(),E=EXP[r.ex.id];let h=`<div class="card"><div class="xs mut">BITWA · ${esc(E.n.toUpperCase())}</div>`;
 if(r.ex.last)h+=nl(r.ex.last).replace('<p class=""','<p class="sm acc"');
 if(st.merit)h+=`<h2>Raport o służbie (gunchūjō)</h2><p>${T(r,'Po walce dowódca spisuje zasługi. Czyn trzeba potwierdzić świadkiem.','Zastępca wraca. Spisujesz raport dla dowódcy. Czyn trzeba potwierdzić świadkiem.')}</p>`+[['Opisz dokładnie, ze świadkiem','Prawda'],['Dodaj coś od siebie — kto sprawdzi?','Więcej zasług… jeśli się nie wyda'],['Wpisz też towarzysza, który cię osłaniał','Mniej dla ciebie, ale pewny świadek']].map(([l,s],i)=>`<button class="choice" data-a="exp" data-v="${i}">${l}<small>${s}</small></button>`).join('');
 else h+=`${st.img?IMG(st.img):''}<p>${esc(st.d(r))}</p>${st.th?thought(st.th(r)):''}${st.timed?timerBar('exp'):''}`+st.ch.map((c,i)=>`<button class="choice" data-a="exp" data-v="${i}" ${c.need&&!c.need(r)?'disabled':''}>${esc(lbl(c.l,r))}${c.s?`<small>${esc(lbl(c.s,r))}</small>`:''}</button>`).join('');
 return h+'</div>';}
function viewPet(){const r=G.run,p=r.pet,st=petStep();let h=`<div class="card"><div class="xs mut">KAMAKURA · PETYCJA</div>`;
 if(p.last)h+=`<p class="sm acc">${esc(p.last)}</p>`;
 if(p.res)return h+`<h2>Wyrok Adachiego</h2><p>${esc(p.res)}</p>${p.luck!=null?`<p class="xs mut">Nastrój urzędu i inni petenci: ${p.luck>0?'sprzyjali':p.luck<-1?'przeszkadzali':'bez wpływu'}.</p>`:''}<button class="btn" data-a="petNext">Wracam do Higo ▶</button></div>${'<div class="card">'+mentorBox(r,9)+'</div>'}`;
 if(st.gate)return h+`<h2>U bramy Adachiego Yasumoriego</h2>${IMG('g2_brama_kamakura')}<p>Urzędnik od nagród przyjmuje tylko nielicznych. Przed bramą czekają dziesiątki wojowników z całego kraju.</p>${thought(gateThought(r))}${[['Czekaj codziennie u bramy','Cierpliwość (zużywa 1 Rozwagi, jeśli masz)'],['Daj podarunek sekretarzowi','−4 ryżu, ryzyko wstydu'],['Szukaj krewnych z Sagami','Pomoże, jeśli przodek był kimś']].map(([l,s],i)=>`<button class="choice" data-a="pet" data-v="${i}">${l}<small>${s}</small></button>`).join('')}</div>`;
 if(st.qa)return h+`<h2>Adachi pyta (${st.n}/${st.of})</h2><p>„${esc(st.qa.q)}”</p>${st.qa.o.map(o=>`<button class="choice" data-a="pet" data-v="${esc(o)}">${esc(o)}</button>`).join('')}<p class="xs mut">Pisma o twoich czynach są w zakładce Ród — jeśli je zebrałeś.</p></div>`;
 return h+'</div>';}
function viewReport(){const r=G.run,R=r.rep2;let h='';if(R.echo&&R.echo.length)h+=`<div class="card echo">${R.echo.includes(MOTHER[0])?IMG('g2_matka','cover'):''}${R.echo.map(t=>`<p>${esc(t)}</p>`).join('')}</div>`;
 if(r.chapNew)h+=`<div class="card">${chapterHTML(r,r.chapNew)}</div>`;
 h+=`<div class="card"><h2>${R.away?'Gdy cię nie było…':'Raport'} — ${seasonLabel(r.s)}</h2>`;
 if(R.away&&r.ex)h+=`<div class="log">${r.ex.log.filter(Boolean).map(l=>nl(l)).join('')}</div><h3>Posiadłość sama</h3>`;
 h+=`<div class="log">${R.lines.map(l=>`<p>${esc(l)}</p>`).join('')}</div>`;
 if(R.errs.length){h+=`<h3>Co poszło źle</h3>${R.errs.map(e=>`<p class="bad sm">❌ ${esc(e)}</p>`).join('')}`;
  if(R.own==='pending')h+=`<h3>Czyja to wina?</h3><button class="choice" data-a="own" data-v="me">„Moja. Źle zaplanowałem.”<small>Ekstremalna odpowiedzialność</small></button><button class="choice" data-a="own" data-v="them">„Ludzie i zarządca zawiedli.”<small>Szukanie winnych</small></button>`;
  else if(R.ownTxt)h+=`<p class="sm acc">${esc(R.ownTxt)}</p>`;}
 return h+`<button class="btn" data-a="next" ${R.own==='pending'?'disabled':''}>Dalej</button></div>`;}
function viewEvent(){const r=G.run,E=EV[r.ev.k],v=evVars();return`<div class="card"><div class="xs mut">RÓD · decyzja ma skutki</div><h2>${E.t}</h2><p>${esc(E.d(v))}</p>${E.ch.map((c,i)=>`<button class="choice" data-a="ev" data-v="${i}">${esc(c.l)}${c.s?`<small>${esc(c.s)}</small>`:''}</button>`).join('')}</div>`;}
function viewEvRes(){return`<div class="card"><h2>Skutek</h2>${nl(G.run.evRes)}<button class="btn" data-a="evNext">Następna pora ▶</button></div>`;}
function viewEnd(){const r=G.run,R=r.res,s=r.stats,code=legacy(r);return`<div class="card"><div class="xs mut">KONIEC GRY 2 · ${seasonLabel(r.s)}</div><h1 class="${R.win?'good':'bad'}">${R.win?'RÓD NAGRODZONY':'RÓD PRZETRWAŁ… BIEDNIEJSZY'}</h1><p>${esc(R.reason)}</p>
 <div style="text-align:center">${kamonSVG(r.kamon,90)}</div>
 <div class="kpi"><div><b>${R.score}</b><span class="xs mut">wynik</span></div><div><b>${r.zas}</b><span class="xs mut">zasługa</span></div><div><b>${r.rep}</b><span class="xs mut">reputacja</span></div></div>
 <p class="sm" style="margin-top:8px">Pozycja: <b>${esc(rankName(r))}</b>${r.items.length?` · pamiątki: ${r.items.map(esc).join(', ')}`:''}</p>
 <p class="sm mut">Odpowiedzialność ${s.owned}× · obwinianie ${s.blamed}× · treningi ${s.puz} · straż ${s.gOk}/${s.gOk+s.gMiss} · uczciwe raporty ${s.honest}× · zawyżone ${s.lies}×</p>
 <h3>Odprawa po akcji</h3>${R.lessons.map(l=>`<p class="sm">• ${esc(l)}</p>`).join('')}
 <h3>Co JA mogłem zrobić lepiej?</h3><textarea id="lesson" data-in="lesson" placeholder="Następnym razem ja…">${esc(r.lesson||'')}</textarea>
 <h3>Motto rodu</h3><input type="text" data-in="motto" maxlength="60" value="${esc(r.motto)}" placeholder="np. Kto nie spisze, ten nie dostanie">
 <h3>Kod dziedzictwa do Gry 3</h3><p class="xs mut">Zapisz go w Notatkach. Gra 3 „Dwa Dwory” (1331–1338) wczyta ród, herb, pamiątki i lekcje.</p><textarea id="leg" readonly>${esc(code)}</textarea><button class="btn2" style="text-align:center" data-a="copyLeg">Skopiuj kod ROD2.</button>
 <button class="btn" data-a="finish">Zapisz lekcję i zakończ</button></div>`;}
function viewMap(){const r=G.run;if(!r||!r.steward)return`<div class="card"><p class="mut">Mapy pojawią się po rozpoczęciu gry.</p></div>`;
 return`<div class="card"><h2>🌊 Zatoka Hakata</h2>${IMG('g2_mapa_hakata')}${hakataSVG(r)}<p class="xs mut">Mgła wojny: widzisz miejsca, o których wiesz. ⭐ = twój spisany czyn. Dotknij punktu.</p></div><div class="card"><h2>🗺 Kiusiu</h2>${kyushuSVG(r)}</div>${r.jsSeen.length>1||r.pet?`<div class="card"><h2>🗾 Droga do Kamakury</h2>${japanSVG(r)}</div>`:''}`;}
function viewRod(){const r=G.run;if(!r)return`<div class="card"><p class="mut">Ród pojawi się po rozpoczęciu gry.</p></div>`;const rk=r.hero.rank;
 const next=['Spisany czyn w bitwie + reputacja ≥40 → dowódca wpisze cię na listę (1275).','Nagroda z Kamakury: petycja u Adachiego (1275) albo na koniec zasługa ≥'+ZAS2+' i reputacja ≥28.',`Nadanie (jitō): udana petycja albo na koniec zasługa ≥70, reputacja ≥55 i czyn z 1281. Teraz: ${r.zas} / ${r.rep}.`,'Najwyższa pozycja możliwa dla drobnego gokenina.'][rk];
 let h=`<div class="card"><div class="row"><div style="flex:0 0 auto">${kamonSVG(r.kamon,72)}</div><div style="flex:3"><h2 style="margin:0">${esc(r.hero.n)}</h2><div class="sm">${esc(rankName(r))}</div><div class="xs mut">${ensureLv(r),ageOf(r)} lat · posiadłość ${r.estate.lvl.toFixed(2)}</div></div></div>
  <h3>Droga awansu</h3><div class="chips">${(r.hero.sex==='f'?RANKS_F:RANKS_M).map((n,i)=>`<span class="chip ${i===rk?'on':''}" style="${i>rk?'opacity:.5':''}">${i+1}. ${n}</span>`).join('')}</div><p class="sm" style="margin-top:8px">${next}</p></div>`+skillsCard(r);
 h+=`<div class="card"><h2>📜 Czyny i pisma</h2>${r.deeds.length?r.deeds.map(d=>d.doc?`<p class="sm">✔ <b>${esc(d.b)}</b>: ${esc(d.place)}, ${esc(d.d)} · świadek: ${esc(d.wit||'brak')} · dowódca: ${esc(d.cmd)} · zasługa ${d.val}</p>`:`<p class="sm">• <b>${esc(d.b)}</b> — brak pisma. Wybierz „Pisma i świadkowie”, by mieć zapis.</p>`).join(''):'<p class="sm mut">Brak spisanych czynów.</p>'}<p class="xs mut">Pisma: ${r.docs}</p></div>`;
 if(r.leg)h+=`<div class="card"><h2>Przodek</h2><p class="sm">${esc(r.leg.boh)} — ${esc(r.leg.status)} (Gra 1).</p>${r.leg.lekcje.map(l=>`<p class="xs mut">• ${esc(l)}</p>`).join('')}</div>`;
 if(r.items.length)h+=`<div class="card"><h2>Pamiątki rodowe</h2>${r.items.map(i=>`<p class="sm">🎴 ${esc(i)}</p>`).join('')}</div>`;
 h+=mystCard(r);h+=`<div class="card"><h2>📜 Kronika rodu</h2>${r.chron.slice().reverse().map(c=>`<p class="sm"><span class="mut xs">${seasonLabel(c.s)}</span><br>${esc(c.t)}</p>`).join('')}</div>`;
 if(!r.kamonLock)h+=`<div class="card"><h2>Znak rodu</h2>${kamonEditor(r)}</div>`;
 return h;}
function viewHQ(){const s=getSlots();let h=`<div class="card"><h2>💾 Zapis i odczyt</h2><p class="xs mut">Gra zapisuje się sama po każdym ruchu. Masz też sloty i kod zapisu.</p>`;
 ['q','1','2','3'].forEach(k=>{const x=s[k];h+=`<div class="mem"><b>${k==='q'?'Szybki zapis':'Slot '+k}</b><div class="xs mut">${x?esc(x.d)+' · '+x.t:'pusty'}</div><div class="row" style="margin-top:6px">${k!=='q'?`<button class="btn2" style="text-align:center" data-a="slotSave" data-v="${k}">Zapisz</button>`:''}<button class="btn2" style="text-align:center" data-a="slotLoad" data-v="${k}" ${x?'':'disabled'}>Wczytaj</button></div></div>`;});
 h+=`</div><div class="card"><h2>🔑 Kod zapisu</h2><p class="xs mut">iPhone może wyczyścić pamięć przeglądarki. Skopiuj kod do Notatek.</p><textarea id="code" readonly placeholder="Dotknij „Skopiuj kod”"></textarea><button class="btn2" style="text-align:center" data-a="copyCode">Skopiuj kod zapisu</button><h3>Wczytaj z kodu</h3><textarea id="imp" placeholder="Wklej kod WM1…"></textarea><button class="btn2" style="text-align:center" data-a="loadCode">Wczytaj kod</button></div>`;
 h+=`<div class="card"><h2>⏳ Wybory na czas</h2><p class="xs mut">Kilka decydujących scen ma 10 sekund na decyzję. Brak decyzji też jest decyzją.</p><button class="btn2" style="text-align:center" data-a="noLim">${G.meta.noLimit?'Włącz limit 10 s':'Wyłącz limit czasu'}</button></div>`;
 h+=`<div class="card"><h2>O grze</h2><p class="sm">Gra 2 serii „RÓD”. Wydarzenia według zwojów Takezakiego Suenagi (<i>Mōko shūrai ekotoba</i>, przekład T. Conlana) i badań historyków; „boski wiatr” podany jako tradycja. Ród, ludzie i zdarzenia są losowe. Mapy: Natural Earth (domena publiczna), położenia przybliżone.</p></div>`;
 if(G.run)h+=`<button class="btn2" style="text-align:center;color:var(--bad)" data-a="abandon">Porzuć tę partię</button>`;
 return h+`<button class="btn2" style="text-align:center;color:var(--bad)" data-a="reset">Wyczyść cały postęp</button>`;}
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

function todayMissions(){const M=G.meta,d=dkey();if(!M.missions||M.missions.date!==d){const rnd=seeded(hashStr(d));const ids=[];while(ids.length<3){const i=Math.floor(rnd()*MISSIONS.length);if(!ids.includes(i))ids.push(i);}M.missions={date:d,ids,done:[false,false,false]};}return M.missions;}
function viewLife(){const M=G.meta,ms=todayMissions(),P=PR[hashStr(dkey())%PR.length],today=dkey(),tom=dkey(1);const tp=M.plans[today],np=M.plans[tom]||{items:['','',''],done:[false,false,false]};
 let h=`<div class="card"><div class="xs mut">SŁOWA MENTORA NA DZIŚ</div><div class="prin"><b>${P[0]}</b><br>„${P[1]}”</div></div>`;
 h+=`<div class="card"><h2>🎯 Misje dnia</h2><p class="xs mut">Prawdziwe zadania. Każde +1 Dyscypliny, komplet +2. Co 5 Dyscypliny = +1 Rozwagi na start partii (maks. +4).</p>`;
 ms.ids.forEach((id,i)=>{h+=`<div class="check" data-a="mis" data-v="${i}"><div class="box ${ms.done[i]?'on':''}">${ms.done[i]?'✓':''}</div><div>${esc(MISSIONS[id])}</div></div>`;});
 h+=`<div class="kpi" style="margin-top:10px"><div><b>${M.disc}</b><span class="xs mut">Dyscyplina</span></div><div><b>${M.streak}</b><span class="xs mut">seria dni</span></div><div><b>+${Math.min(4,Math.floor(M.disc/5))}</b><span class="xs mut">Rozwaga/start</span></div></div></div>`;
 h+=`<div class="card"><h2>📋 Priorytety na dziś</h2>`;if(tp&&tp.items.some(x=>x.trim()))tp.items.forEach((it,i)=>{if(it.trim())h+=`<div class="check" data-a="planDone" data-v="${i}"><div class="box ${tp.done[i]?'on':''}">${tp.done[i]?'✓':''}</div><div><b>${i+1}.</b> ${esc(it)}</div></div>`;});else h+=`<p class="sm mut">Zaplanuj jutro — poniżej.</p>`;
 h+=`</div><div class="card"><h2>🗓 Plan na jutro</h2><p class="xs mut">Najpierw najważniejsze: tylko 3 rzeczy.</p>${[0,1,2].map(i=>`<input type="text" style="margin-top:8px" data-in="plan" data-v="${i}" placeholder="${i+1}. najważniejsze" value="${esc(np.items[i]||'')}">`).join('')}</div>`;
 h+=`<div class="card"><h2>📓 Dziennik lekcji</h2>${M.journal.length?M.journal.slice(0,12).map(j=>`<p class="sm"><span class="${j.win?'good':'bad'}">${j.win?'✔':'✖'}</span> <b>${esc(j.op)}</b> <span class="mut xs">${j.d}</span><br>${esc(j.l)}</p>`).join(''):'<p class="sm mut">Lekcje z ukończonych partii pojawią się tutaj.</p>'}</div>`;
 h+=`<div class="card"><h2>⚔️ Droga łuku i konia</h2><p class="xs mut">Zasady w duchu „Extreme Ownership” (J. Willink, L. Babin), opowiedziane słowami starego wojownika. „Bushidō” jako spisany kodeks to dopiero epoka Edo — w XIII w. mówiono o „drodze łuku i konia” (kyūba no michi).</p>${PR.map(p=>`<div class="prin"><b>${p[0]}</b><br><span class="sm">„${p[1]}”</span><br><span class="xs mut">W grze: ${p[2]}</span></div>`).join('')}</div>`;
 return h;}
/* ---------- stopniowe wprowadzanie zakładek (jak Gra 1 v4.1) ---------- */
const TAB_UNL=[
 {k:'rod',s:0,i:'🏮',n:'Ród',t:'Twój ród, zarządca i herb. Tu widać też, czego się uczysz i jak rośniesz.'},
 {k:'mapa',s:3,i:'🗺️',n:'Mapy',t:'Zatoka Hakata i Kiusiu. Mapa odsłania się razem ze strażą i wojną; ⭐ oznacza twoje spisane czyny.'},
 {k:'life',s:4,i:'🌅',n:'Życie',t:'Trening poza grą: plan dnia i misje. Dyscyplina z prawdziwego życia daje drobną premię w grze.'},
 {k:'pam',s:7,i:'🕯️',n:'Pamięć',t:'Ludzie, którzy są z tobą, i ci, których straciłeś. Po każdej bitwie także jej schemat.'}];
const preGame=r=>['inter','interres','intro'].includes(r.phase);
function tabOn(k){const r=G.run;if(k==='gra'||k==='hq')return true;const d=TAB_UNL.find(x=>x.k===k);if(!d)return true;
 if(!r)return k==='life'?G.meta.disc>0:k==='pam'?!!G.meta.mem:false;
 if(r.phase==='end')return true;if(preGame(r))return false;
 return r.s>=d.s||(k==='pam'&&r.lost&&r.lost.length>0);}
function ensureTabs(r){if(r&&!r.seenT)r.seenT=preGame(r)?[]:TAB_UNL.filter(d=>r.s>d.s).map(d=>d.k);}
function newTabs(r){ensureTabs(r);return TAB_UNL.filter(d=>tabOn(d.k)&&!r.seenT.includes(d.k));}
function newTabCard(r){const n=newTabs(r);if(!n.length)return'';const d=n[0];
 return`<div class="card newt"><div class="xs mut">NOWE</div><h3 style="margin-top:4px">${d.i} Zakładka „${d.n}”</h3><p class="sm">${d.t}</p><div class="row"><button class="btn" data-a="tab" data-v="${d.k}">Zobacz</button><button class="btn2" data-a="tabLater" data-v="${d.k}">Później</button></div></div>`;}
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
 newRun:()=>{newRun({sex:UI.setup.sex,name:UI.setup.name.trim(),code:UI.setup.code||''});toTop();},
 inter:v=>{interChoose(+v);toTop();},
 interNext:()=>{G.run.phase='intro';toTop();},
 stew:v=>{pickSteward(+v);},
 km:v=>{if(G.run.kamonLock)return;const[k,x]=v.split(':');G.run.kamon[k]=k==='ring'||k==='n'?+x:x;},
 begin:()=>{if(!G.run.steward)return;startSeason();toTop();},
 hist:v=>{histDone(v===''?null:+v);toTop();},
 histNext:()=>{goAfter(G.run);toTop();},
 quiet:v=>{if(!quietChoose(+v))toast('Nie stać cię na to.');toTop();},
 qNext:()=>{const r=G.run;r.phase=planOrQuiet(r);flushDeath(r);toTop();},
 fw:v=>{farewell(v);toTop();},
 dNext:()=>{deathNext();toTop();},
 noLim:()=>{G.meta.noLimit=!G.meta.noLimit;toast(G.meta.noLimit?'Wybory bez limitu czasu.':'Wybory na czas włączone (10 s).');},
 pol:v=>{G.run.policy=v;},
 buy:v=>{const[k,d]=v.split(':');if(!buy(k,+d)&&+d>0)toast('Za mało ryżu albo limit.');},
 guard:v=>{const r=G.run;r.guard=clamp((r.guard||0)+ +v,0,guardMax(r));},
 wall:()=>{G.run.wallOn=G.run.wallOn?0:1;},
 focus:v=>{G.run.focus=v;},
 eve:v=>{ensureLv(G.run);G.run.lv.eve=v;},
 lvPick:v=>{lvChoose(v||null);toTop();},
 roz:v=>{const t=useRoz(v);if(t)toast(t);},
 exec:()=>{execSeason();toTop();},
 own:v=>{ownChoice(v==='me');},
 next:()=>{afterReport();toTop();},
 ev:v=>{evChoose(+v);toTop();},
 evNext:()=>{endSeason();toTop();},
 exp:v=>{expChoose(v==='t'?'t':+v);toTop();},
 pet:v=>{const st=petStep();petChoose(st.gate?+v:v);toTop();},
 petNext:()=>{petFinish();toTop();},
 hsite:v=>{const x=HSITES[v];toast(`${x[2]}: ${x[3]}`,4000);return'norender';},
 ksite:v=>{const x=KSITES[v];toast(`${x[2]}: ${x[3]}`,4000);return'norender';},
 jsite:v=>{const x=JSITES[v];toast(`${x[2]}: ${x[3]}`,4000);return'norender';},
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
  if(k==='code1'){UI.setup.code=el.value;render();return;}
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
const PORT={kotaro:'g2_kotaro',gonza:'g2_gonza',szw:'g2_szwagier'};
function portrait(k,n,dead){const f=PORT[k];return f&&IMG_HAVE.includes(f)?`<img class="pt ${dead?'dead':''}" src="${f}.webp" alt="">`:`<div class="pt ${dead?'dead':''}">${esc((n||'?')[0])}</div>`;}
const hearts=b=>`<span class="hearts" title="więź">${'♥'.repeat(b)}${'♡'.repeat(3-b)}</span>`;
function viewQuiet(){const r=G.run,q=quietFor(r);if(!q){r.phase='plan';return viewPlan();}
 return`<div class="card"><div class="xs mut">${q.lab||'CICHA CHWILA'} · ${seasonLabel(r.s)}</div><h2>${esc(q.t)}</h2>${q.img?IMG(q.img):''}${esc(q.d(r)).split('\n\n').map(t=>`<p>${t}</p>`).join('')}${q.th?thought(q.th(r)):''}${q.ch.map((c,i)=>{const dis=c.need&&!c.need(r);return`<button class="choice" data-a="quiet" data-v="${i}" ${dis?'disabled':''}>${esc(qLabel(c,r))}${c.s?`<small>${esc(c.s)}</small>`:''}</button>`;}).join('')}</div>`;}
function viewQuietRes(){const r=G.run;return`<div class="card"><h2>${esc(r.qRes.t)}</h2>${nl(r.qRes.txt)}<button class="btn" data-a="qNext">Do pracy ▶</button></div>`;}
function viewDeath(){const r=G.run,d=curDeath(r);if(!d){deathNext();return viewGame();}const S=SCENE[d.who](r);
 return`<div class="card"><div class="xs mut">${esc(d.how.toUpperCase())}</div><div class="row" style="margin:6px 0"><div style="flex:0 0 auto">${portrait(d.who,d.n,1)}</div><h2 style="flex:3;margin:0">${esc(d.n)}</h2></div>${S.img?IMG(S.img):''}<p>${esc(S.m)}</p>${thought(S.th)}
 <h3>Jak się pożegnasz?</h3>${farewells(r,d).map(([k,l,s])=>`<button class="choice" data-a="fw" data-v="${k}">${esc(l)}<small>${esc(s)}</small></button>`).join('')}</div>`;}
function viewDeathRes(){const r=G.run;return`<div class="card"><h2>${esc(r.dRes.n)}</h2><p>${esc(r.dRes.t)}</p><button class="btn" data-a="dNext">Dalej</button></div>`;}
function ancCard(a){return a&&a.length?`<div class="card"><h2>Przodkowie z Gry 1</h2>${a.map(d=>`<div class="mem"><b>${esc(d.imie||'?')}</b>${d.kto?` <span class="tag">${esc(d.kto)}</span>`:''}${d.jak?`<div class="xs mut">${esc(d.jak)}</div>`:''}${d.pamiatka?`<div class="xs">🎴 ${esc(d.pamiatka)}</div>`:''}</div>`).join('')}</div>`:'';}
function memRow(k,n,role,c,d){const st=c.st||'alive';return`<div class="mem"><div class="row"><div style="flex:0 0 auto">${portrait(k,n,st==='dead')}</div><div style="flex:3"><b>${esc(n)}</b> ${hearts(c.b||0)}<div class="xs mut">${esc(role)}</div><div class="xs ${st==='dead'?'bad':st==='hurt'?'acc':'good'}">${st==='dead'?'nie żyje — '+esc(d?d.how:''):st==='hurt'?'ranny, żyje':'żyje'}</div>${d&&d.item?`<div class="xs">🎴 ${esc(d.item)}</div>`:''}</div></div></div>`;}
function viewPam(){const r=G.run,M=G.meta.mem;
 if(!r||r.phase==='end'){if(!M)return`<div class="card"><h2>🕯️ Pamięć rodu</h2><p class="mut">Tu zostaną ci, którzy byli z tobą: żywi i zmarli. Po końcu gry odsłoni się, co można było zrobić.</p></div>`;
  let h=`<div class="card"><h2>🕯️ Pamięć rodu</h2><p class="sm mut">${esc(M.hero)} z ${esc(M.village)} — ostatnia partia.</p>`;
  h+=M.lost.length?M.lost.map(d=>`<div class="mem"><div class="row"><div style="flex:0 0 auto">${portrait(d.who,d.n,1)}</div><div style="flex:3"><b>${esc(d.n)}</b> <span class="tag">${esc(d.role)}</span><div class="xs mut">${esc(d.how)}</div>${d.item?`<div class="xs">🎴 ${esc(d.item)}</div>`:''}</div></div></div>`).join(''):'<p class="good">Wszyscy przeżyli.</p>';
  h+='</div>';
  if(M.what.length)h+=`<div class="card"><h2>Co mogłem zrobić</h2>${M.what.map(w=>`<h3>${esc(w.n)}</h3>${w.w.map(x=>`<p class="wi"><span class="${x.ok?'good':'bad'}">${x.ok?'✓':'✗'}</span> ${esc(x.t)}</p>`).join('')}`).join('')}<p class="xs mut">Los ma najwyżej 20% udziału. Resztę decydowały twoje wcześniejsze wybory.</p></div>`;
  h+=mystEnd(M);h+=ancCard(M.anc);if(r&&r.chap)h+=chapList(r);return h;}
 const C=r.comp,ppl=[['kotaro','Kotarō','młody sługa, syn sługi ojca',C.kotaro,r.s>=3],['gonza','Gonza','stary sługa ojca, niesie chorągiew',C.gonza,1],['szw',SZW,'szwagier, brat '+(r.hero.sex==='f'?'męża':'żony')+' — świadek',C.szw,1],['sp',r.sp.n,spW(r)+(r.sp.child?', syn '+r.sp.child:''),C.sp,1]];
 let h=`<div class="card"><h2>🕯️ Pamięć rodu</h2><p class="xs mut">Więź rośnie w cichych chwilach. Zmienia to, jak ludzie odchodzą — i czy w ogóle.</p>`;
 ppl.forEach(([k,n,role,c,show])=>{if(!show)return;h+=memRow(k,n,role,c,r.lost.find(x=>x.who===k));});
 h+=`<p class="xs mut" style="margin-top:10px">„Co mogłem zrobić” odsłoni się po końcu gry.</p></div>`;
 ensureMyst(r);return h+(r.my.off?'':serceCard(r.my.ch))+ancCard(r.anc)+chapList(r);}
function chapList(r){const ks=Object.keys(r.chap||{});if(!ks.length)return'';return`<div class="card"><h2>Schematy bitew</h2>${ks.map(k=>`<h3>${esc(EXP[k].n)}</h3>${chapterHTML(r,k)}`).join('')}</div>`;}

if(typeof document!=='undefined'&&document.getElementById('main'))boot();

/* ---------- widoki rozwoju postaci ---------- */
const dots=v=>`<span style="letter-spacing:2px">${'●'.repeat(v)}${'○'.repeat(5-v)}</span>`;
function skillsCard(r){ensureLv(r);const l=r.lv;
 return`<div class="card"><h2>🧭 Umiejętności</h2><p class="xs mut">Wiek: ${ageOf(r)} lat · siły ${r.hero.e}/100. Rosną od tego, co robisz: straż, logistyka, mur, pisma, wieczory, bitwy, śledztwo. Otwierają opcje — rangi ani nagrody nie dają.</p>${SK.map(k=>`<div class="row" style="margin:4px 0"><div style="flex:2"><b>${SK_I[k]} ${SK_N[k]}</b>${k===gateK(r)?' <span class="tag">'+(r.hero.sex==='f'?'rozkazy':'bitwa')+'</span>':''}</div><div style="flex:3" class="sm">${dots(l.l[k])}<br><span class="xs mut">${esc(LV_N[k][l.l[k]])}</span></div></div>`).join('')}
 ${l.cechy.length?`<h3>Cechy</h3>${l.cechy.map(id=>{const t=lvTrait(id);return`<p class="sm">✦ <b>${esc(t[1])}</b> — ${esc(t[2])}</p>`;}).join('')}`:''}
 ${l.inh.lines.length?`<h3>Po przodku</h3>${l.inh.lines.map(x=>`<p class="xs">• ${esc(x)}</p>`).join('')}`:''}
 ${!l.bat?'<p class="xs mut">Łuk i Ciało powyżej poziomu 3 dopiero po pierwszej bitwie, poziom 5 od 1277.</p>':yearOf(r.s)<1277?'<p class="xs mut">Łuk i Ciało poziom 5 od 1277.</p>':''}</div>`;}
function ancSkillsHTML(r){const U=lvAnc(r);if(!U)return'';
 return`<h3>Co ${ancF(r)?'umiała':'umiał'} ${esc(r.leg.boh)}</h3><p class="xs">${SK.map(k=>`${SK_I[k]} ${SK_N[k]} ${dots(Math.min(5,U[k]||0))}`).join('<br>')}</p>${(U.cechy||[]).length?`<p class="xs acc">Cechy: ${(U.cechy||[]).map(id=>{return esc(G1TR[id]||(lvTrait(id)||[0,id])[1]);}).join(', ')}</p>`:''}<p class="xs mut">W 1221 ${esc(r.leg.boh)} ${ancF(r)?'miała':'miał'} 54 lata. Od tego, co ${ancF(r)?'umiała':'umiał'}, zależy los rodu pod Uji.</p>`;}
function eveCard(r){ensureLv(r);const o=lvEveOpts(r);if(o.length<2)return`<div class="card"><h2>🌙 Wieczory</h2><p class="xs mut">Za mało sił na naukę wieczorem (potrzeba 20). Odpoczywasz.</p></div>`;const E=EVE(r),cur=o.includes(r.lv.eve)?r.lv.eve:'rest';
 return`<div class="card"><h2>🌙 Wieczory</h2><p class="xs mut">Z kim spędzasz wieczory tej pory. Uczysz się od nich — i oni od ciebie.</p><div class="chips">${o.map(k=>`<button class="chip ${cur===k?'on':''}" data-a="eve" data-v="${k}">${esc(E[k].n)}</button>`).join('')}</div><p class="xs" style="margin-top:6px">${esc(E[cur].s)}</p></div>`;}
function viewLvl(){const r=G.run,sc=lvScene(r);if(!sc){_afterReportLv();return viewGame();}
 let h=`<div class="card"><div class="xs mut">CICHA CHWILA · ${seasonLabel(r.s)}</div><h2>${SK_I[sc.k]} ${esc(sc.t)}</h2><p>${esc(sc.d)}</p>${thought(sc.th)}`;
 if(sc.tr)h+=`<h3>Wybierz cechę</h3>`+sc.tr.map(t=>`<button class="choice" data-a="lvPick" data-v="${t[0]}">${esc(t[1])}<small>${esc(t[2])}</small></button>`).join('');
 else h+=`<button class="btn" data-a="lvPick" data-v="">Dalej ▶</button>`;
 return h+'</div>';}
