{
const $=i=>document.getElementById(i),app=$("app"),shE=$("sheet");
const SK={jasny:{n:"Jasny",o:"Pierścienie i lista jak w ustawieniach iPhone'a",w:0},lowca:{n:"Łowca",o:"Okno statusu z poziomem i sześcioma cechami",w:2},dojo:{n:"Dojo",o:"Papier, tusz i czerwony stempel za każdy dzień",w:1},klocki:{n:"Klocki",o:"Plansza 3D, na której każdy dzień dokłada klocek",w:0}};
const TABS=[["dzis","Dziś"],["kalendarz","Kalendarz"],["staty","Statystyki"],["analiza","Analiza"]];
const U={tab:"dzis",sel:now(),cal:"runda",rr:null,yr:1,rng:"tydz",off:0,sub:"ruch",m:"waga",demo:false,sh:null,seen:now()};
let K="jasny",foto=null;
const skin=()=>SK[REAL.ustawienia.main?.skin]?REAL.ustawienia.main.skin:"jasny";
const svg=(n,w)=>`<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${(ICONS[n]||ICONS.inne)[w??SK[K].w]}</svg>`;
const ico=(n,c="")=>`<span class="ic" style="--c:var(--${c||"ac"})">${svg(n)}</span>`;
const CK={sila:"sila",aero:"aero",core:"core",rest:"stan"};
const seg=(a,cur,l)=>`<div class="seg" role="group" aria-label="${l}">${a.map(([k,n,x])=>`<button data-a="${x}" data-v="${k}" aria-pressed="${k===cur}">${n}</button>`).join("")}</div>`;
const fig=(t,b,c="",o="")=>`<section class="card fig"><h3>${t}</h3>${o}${b}${c?`<p class="cap">${esc(c)}</p>`:""}</section>`;
const tab=(h,r)=>`<details class="tb"><summary>Pokaż liczby</summary><div class="scroll"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${r.map(x=>`<tr>${x.map(y=>`<td>${esc(y)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></details>`;
const leg=a=>`<div class="leg">${a.map(([n,c])=>`<span><i style="background:var(--${c})"></i>${n}</span>`).join("")}</div>`;
const MV=[["Siłownia","sila"],["Aeroby","aero"],["Core","core"]];

// ---------- opisy ----------
const eN=e=>{const g=e.g;return g==="ruch"?(rtyp(e.t).s||rtyp(e.t).n):g==="umysl"?(e.t==="ksiazka"?book(e.ks).t:rodzaj(g,e.t).n):g==="jedzenie"?PORA[e.p]||"Posiłek":rodzaj(g,e.t).n};
const eD=e=>[e.m?hm(+e.m):"",e.g==="jedzenie"?(JAK[e.t]?.n||"").toLowerCase():"",e.str?e.str+" str.":"",e.nach?e.nach+"%":"",e.int?["","lekko","średnio","mocno"][e.int]:"",OCENA[e.jak]?OCENA[e.jak].n.toLowerCase()+(CZEMU[e.czemu]?" ("+CZEMU[e.czemu].toLowerCase()+")":""):"",e.czemuo,e.szt?e.szt+" szt.":"",e.oc?e.oc+"/5":"",e.o].filter(Boolean).join(", ");
const eI=e=>e.g==="ruch"?rtyp(e.t).i:e.g==="umysl"?(e.t==="ksiazka"?bIk(book(e.ks)):rodzaj("umysl",e.t).i):e.g==="jedzenie"?JAK[e.t]?.i:rodzaj(e.g,e.t).i;
const eC=e=>e.g==="ruch"?CK[rtyp(e.t).k]:e.g;
function opis(k,f){
  if(f==="stan"){const d=day(k),r=[];if(d.s_sen!=null)r.push("sen "+num(d.s_sen)+" h");if(d.s_ene!=null)r.push("energia "+d.s_ene+"/5");if(d.s_ekr!=null)r.push("ekran "+d.s_ekr+" min");return r.join(", ")||(hasStan(k)?"zapisane":"")}
  const e=ent(k,f);if(!e.length)return"";
  if(f==="jedzenie"){const c={};e.forEach(x=>c[x.t]=(c[x.t]||0)+1);return Object.entries(c).map(([t,n])=>n+" "+pl(n,...({czyste:["czysty","czyste","czystych"],mieszane:["mieszany","mieszane","mieszanych"],smieci:["śmieciowy","śmieciowe","śmieciowych"]}[t]||["","",""]))).join(", ")}
  const m=sum(e.map(x=>+x.m||0));return e.map(eN).join(", ")+(m?" · "+hm(m):"")}

// ---------- podpowiedzi jednym stuknięciem ----------
function szybkie(k){
  const c={},w=dow(k),tod=ent(k),has=(g,t)=>tod.some(e=>e.g===g&&e.t===t);
  const A=(o,s)=>{const i=[o.g,o.t,o.m||"",o.p??""].join();(c[i]??={o,s:0}).s+=s};
  for(let i=1;i<=28;i++){const d=add(k,-i);for(const e of ent(d)){if(!["ruch","umysl","lad"].includes(e.g)||e.t==="rest"||e.t==="inne")continue;A({g:e.g,t:e.t,m:e.m},(dow(d)===w?3:1)*(1-i/40))}}
  if(w<5)A({g:"ruch",t:"praca",m:90},1);A({g:"ruch",t:"core",m:10},.9);A({g:"umysl",t:"ksiazka",m:20},.8);
  const r=[],typ={};
  const np=[0,1,2].find(p=>!tod.some(e=>e.g==="jedzenie"&&e.p===p));if(np!=null)r.push({g:"jedzenie",t:"czyste",p:np});
  const bk=books("czytam")[0];
  for(const{o}of Object.values(c).sort((a,b)=>b.s-a.s)){if(r.length>3)break;if(has(o.g,o.t)||typ[o.g+o.t]||o.t==="praca"&&w>4||(r=>!r||r.off)(rodz(o.g)[o.t]))continue;if(o.t==="ksiazka"){if(!bk)continue;o.ks=bk.id}typ[o.g+o.t]=1;r.push(o)}
  return r}
const quick=k=>{if(k>now())return"";const q=szybkie(k);return q.length?`<div class="qk"><h3>Jednym stuknięciem</h3><div class="chips">${q.map(o=>`<button class="chip" data-a="szybko" data-v="${esc(JSON.stringify(o))}">${ico(eI(o),eC(o))}<span>${esc(eN(o))}<small>${eD(o)}</small></span></button>`).join("")}</div></div>`:""};

function kiedyPomiar(){const p=poms().at(-1);return p?7-diff(now(),p.k):0}
const pomK=()=>{const d=kiedyPomiar();return d<=0?`<button class="card pom" data-a="open" data-v="pomiar">${ico("miarka","core")}<span><b>Czas na pomiary</b><small>Waga, pas, klatka, biceps, przedramię</small></span>${svg("prawo",0)}</button>`:""};
const ana=()=>Object.entries(D().analizy).filter(([,a])=>a&&a.tekst).map(([id,a])=>({id,...a})).sort((a,b)=>String(b.data).localeCompare(String(a.data)));
const anaK=a=>`<article class="card an"><small>${a.typ==="tydzien"?"Analiza tygodnia":a.typ==="runda"?"Analiza rundy":"Analiza dnia"}${/^\d{4}-\d\d-\d\d$/.test(a.data)?", "+ds(a.data):""}</small><h3>${esc(a.tytul)}</h3><p>${esc(a.tekst)}</p>${[["plus",1],["minus",0]].map(([f,o])=>Array.isArray(a[f])?a[f].map(t=>`<div class="wn ${o?"ok":""}">${svg(o?"check":"flaga",0)}<span>${esc(t)}</span></div>`).join(""):"").join("")}${a.krok?`<p class="krok"><b>Następny krok:</b> ${esc(a.krok)}</p>`:""}</article>`;

// ---------- DZIŚ: cztery różne ekrany ----------
const head=(k,big)=>{const p=pos(k),t=k===now();
  return`<header class="hd"><div class="ph"><button data-a="dn" data-v="-1" aria-label="Poprzedni dzień">${svg("lewo",0)}</button><span>${t?"Dziś, "+fmt(k,{day:"numeric",month:"long"}):dl(k)}</span><button data-a="dn" data-v="1" aria-label="Następny dzień"${k>=now()?" disabled":""}>${svg("prawo",0)}</button><button data-a="open" data-v="motyw" aria-label="Motyw" class="gr">${svg("motyw",0)}</button><button data-a="open" data-v="ustaw" aria-label="Ustawienia" class="gr">${svg("gear",0)}</button></div>${big?`<h1>${!p?"Dzień 0":p.pre?"Do startu "+(1-p.n)+" "+pl(1-p.n,"dzień","dni","dni"):"Dzień "+p.d}</h1><p class="su">${p&&!p.pre?rName(p)+(p.r>1?", "+p.n+". dzień razem":"")+seria(k):p?"Dzień 1 to "+dl(start()):"Ustaw datę startu"}</p>`:""}</header>`};
const seria=k=>{const s=streak(k);return s>1?" · seria "+s+" "+pl(s,"dzień","dni","dni"):""};
const FI=["ruch","umysl","jedzenie","lad","stan","kultura"];
const row=(k,f)=>{const o=opis(k,f);return`<button class="row${o?" on":""}" data-a="open" data-v="${f}">${ico(f,f)}<span><b>${FIL[f]}</b><small>${esc(o)||(f==="kultura"?"Kino, teatr, koncert":"Dodaj wpis")}</small></span>${svg(o?"check":"plus",0)}</button>`};
const HOME={
jasny(k){const o=Object.fromEntries(osie(k)),a=agg([k]),s=score(k),dz=[{n:"Ruch",v:Math.min(1,(a.sila.m+a.aero.m+a.core.m)/60)||(a.rest?1:0),c:"var(--sila)",t:a.rest&&!a.aero.n?"odpoczynek":hm(a.sila.m+a.aero.m+a.core.m)},{n:"Umysł",v:Math.min(1,sum(ent(k,"umysl").map(e=>+e.m||0))/30),c:"var(--aero)",t:hm(sum(ent(k,"umysl").map(e=>+e.m||0)))},{n:"Cały dzień",v:s/5,c:"var(--core)",t:s+" z 5 wpisów"}];
  return head(k,1)+`<section class="card hero">${rings(dz)}<div>${dz.map(d=>`<p><i style="background:${d.c}"></i><span>${d.n}</span><b>${d.t}</b></p>`).join("")}</div></section>`+quick(k)+`<div class="card list">${FI.map(f=>row(k,f)).join("")}</div>`+pomK()},
lowca(k){const l=poziom(k),p=pos(k),s=score(k);
  return head(k,0)+`<section class="win"><div class="lv"><div><small>Poziom</small><b>${l.l}</b></div><div><h1>${p&&!p.pre?"Dzień "+p.d:p?"Start za "+(1-p.n)+" "+pl(1-p.n,"dzień","dni","dni"):"Dzień 0"}</h1><p>${p&&!p.pre?rName(p)+seria(k):"Cicho, od zera"}</p></div></div><div class="xp"><u style="width:${100*l.x/l.n}%"></u></div><small class="xn">${l.n-l.x} pkt do poziomu ${l.l+1}</small>${radar(osie(k),320)}<small class="xn">Procent celów z ostatnich 7 dni</small></section>
  <section class="win"><h3>Zadania dnia <b>${s}/5</b></h3><div class="gd">${FI.map(f=>{const o=opis(k,f);return`<button class="tl${o?" on":""}" data-a="open" data-v="${f}">${svg(f)}<b>${FIL[f]}</b><small>${esc(o)||(f==="kultura"?"dodatkowe":"do zrobienia")}</small></button>`}).join("")}</div></section>`+quick(k)+pomK()},
dojo(k){const p=pos(k),s=score(k);
  return head(k,0)+`<section class="ens">${enso(s/5,p&&!p.pre?p.d:p?1-p.n:0,p&&!p.pre?rName(p):p?pl(1-p.n,"dzień do startu","dni do startu","dni do startu"):"przed startem")}<p>${s===5?"Krąg zamknięty.":s?"Do zamknięcia kręgu: "+(5-s)+" "+pl(5-s,"wpis","wpisy","wpisów")+".":"Pusty krąg czeka na pierwszy wpis."}</p></section><div class="ls">${FI.map(f=>{const o=opis(k,f);return`<button class="${o?"on":""}" data-a="open" data-v="${f}">${svg(f)}<b>${FIL[f]}</b><small>${esc(o)||"–"}</small><i>${o?svg("check",0):""}</i></button>`}).join("")}</div>`+quick(k)+pomK()},
klocki(k){const p=pos(k),r=p&&!p.pre?p.r:1,ds0=start()?rDays(r):last(k,30);
  return`<div class="top">${head(k,1)}${bars3d("hero"+K,ds0.map((d,i)=>{const a=agg([d]);return{x:i%6,z:Math.floor(i/6),now:d===k,s:RDZ.map(f=>({h:fil(d,f)?1:0,c:`var(--${f})`})),t:dl(d)+": "+score(d)+" z 5 wpisów"}}),{nx:6,nz:5,max:5,h:300,g:.12,yaw:-.62,a:"Plansza rundy: 30 pól, każdy wpis dokłada klocek"})}</div><div class="gd">${FI.map(f=>{const o=opis(k,f);return`<button class="tl${o?" on":""}" data-a="open" data-v="${f}">${ico(f,f)}<b>${FIL[f]}</b><small>${esc(o)||"dodaj"}</small></button>`}).join("")}</div>`+quick(k)+pomK()}};

// ---------- KALENDARZ ----------
const cell=(k,n)=>{const s=score(k),t=now(),a=ent(k,"ruch").map(e=>rtyp(e.t).k);return`<button class="cd s${s}${k===t?" now":""}${k===U.sel?" sel":""}${k>t?" fut":""}" style="--v:${s/5}" data-a="dzien" data-v="${k}" aria-label="${n?"Dzień "+n+", ":""}${dl(k)}, ${s} z 5 wpisów"><b>${n||dt(k).getDate()}</b><small>${n?ds(k).replace(".",""):""}</small><i>${["sila","aero","core"].filter(x=>a.includes(x)).map(x=>`<u style="background:var(--${x})"></u>`).join("")}</i></button>`};
function KAL(){
  const p=pos(now()),cur=p&&!p.pre?p.r:1;U.rr??=cur;
  let h=`<header class="hd"><h1>Kalendarz</h1></header>`+seg([["runda","Runda","cal"],["rok","Rok","cal"]],U.cal,"Zakres kalendarza");
  if(!start())return h+`<section class="card"><p>Kalendarz zacznie liczyć, gdy wybierzesz dzień 1.</p><button class="go" data-a="open" data-v="start">Ustaw dzień 1</button></section>`;
  if(U.cal==="runda"){
    const d=rDays(U.rr),q=pos(d[0]),a=agg(d.filter(x=>x<=now()));
    h+=`<section class="card cal"><div class="nv"><button data-a="rr" data-v="-1" aria-label="Poprzednia runda"${U.rr<2?" disabled":""}>${svg("lewo",0)}</button><div><h2>${rName(q)}</h2><small>${ds(d[0])} – ${ds(d[29])}</small></div><button data-a="rr" data-v="1" aria-label="Następna runda">${svg("prawo",0)}</button></div><div class="wk">${["pn","wt","śr","cz","pt","sb","nd"].map(x=>`<span>${x}</span>`).join("")}</div><div class="cg">${"<span></span>".repeat(dow(d[0]))}${d.map((k,i)=>cell(k,i+1)).join("")}</div>${leg(MV)}</section>`;
    const k=d.includes(U.sel)?U.sel:null;
    if(k)h+=`<section class="card"><h3>${dl(k)}</h3>${ent(k).length||hasStan(k)?`<div class="el">${ent(k).map(e=>`<div>${ico(eI(e),eC(e))}<span>${esc(eN(e))}<small>${esc(eD(e))}</small></span></div>`).join("")}</div>${hasStan(k)?`<p class="mu">${esc(opis(k,"stan"))}</p>`:""}`:`<p class="mu">${k>now()?"Ten dzień jeszcze przed Tobą.":"Brak wpisów. Możesz je uzupełnić."}</p>`}${k<=now()?`<button class="go" data-a="idz" data-v="${k}">Otwórz dzień</button>`:""}</section>`;
    h+=`<div class="kp">${[[a.sila.n,"siłownia"],[a.core.n,"core"],[hm(a.aero.m),"aeroby"],[hm(a.czyt.m),"czytanie"]].map(([v,n])=>`<div class="card"><b>${v}</b><small>${n}</small></div>`).join("")}</div>`;
  }else{
    const y=U.yr,r0=(y-1)*12;
    h+=`<section class="card cal"><div class="nv"><button data-a="yr" data-v="-1" aria-label="Poprzedni rok"${y<2?" disabled":""}>${svg("lewo",0)}</button><div><h2>Rok ${ROM[y]||y}</h2><small>12 rund po 30 dni, do ${fmt(rDays(r0+12)[29],{day:"numeric",month:"long",year:"numeric"})}</small></div><button data-a="yr" data-v="1" aria-label="Następny rok">${svg("prawo",0)}</button></div><div class="yg">${[...Array(12)].map((_,i)=>{const d=rDays(r0+i+1),n=sum(d.map(score));return`<button data-a="runda" data-v="${r0+i+1}" class="${r0+i+1===cur?"now":""}" aria-label="Runda ${ROM[i+1]}, ${n} wpisów"><b>${ROM[i+1]}</b><div>${d.map(k=>`<i class="s${score(k)}${k===now()?" t":""}"></i>`).join("")}</div><small>${ds(d[0]).replace(".","")}</small></button>`}).join("")}</div></section>`}
  return h}

// ---------- ocena treningów ----------
const pas=l=>{const p=podz(l);return`<div class="stk" role="img" aria-label="Udane ${p[3]}, przeciętne ${p[2]}, nieudane ${p[1]}">${[3,2,1].map(v=>p[v]?`<u style="flex:${p[v]};background:var(${OCENA[v].v})"></u>`:"").join("")}</div>`};
const lOc=l=>{const p=l&&podz(l);return`<div class="leg">${[3,2,1].map(v=>`<span><i style="background:var(${OCENA[v].v})"></i>${["","Nieudane","Przeciętne","Udane"][v]}${p?" "+p[v]:""}</span>`).join("")}</div>`};
const wie=(n,l,i="")=>{const p=podz(l);return`<div class="ow" ${cap(n+": udane "+p[3]+", przeciętne "+p[2]+", nieudane "+p[1])}><span>${i}${esc(n)}</span><b>${pUd(l)}% <small>z ${l.length}</small></b>${pas(l)}</div>`};
function JAKOSC(dd,pr,cw){
  const l=oceny(dd),b=oceny(pr),t=now(),wsz=oceny(last(t,180)),nieoc=sum(dd.map(k=>ent(k,"ruch").filter(e=>!OCENA[e.jak]&&!["praca","rest"].includes(e.t)).length));
  if(!wsz.length)return`<section class="card"><h3>Jakość treningów</h3><p class="mu">Oceń trening jako udany, przeciętny albo nieudany, a tu pojawi się, od czego to zależy.</p></section>`;
  let h=fig("Jakość treningów",l.length?`<b class="hu">${pUd(l)}% <small>udanych</small></b>${pas(l)}${lOc(l)}`:`<p class="mu">Brak ocen w tym okresie.</p>`,l.length?(b.length?(cw?"Tydzień":"Rundę")+" wcześniej: "+pUd(b)+"%. ":"")+(nieoc?"Bez oceny: "+nieoc+".":"Wszystkie ocenione."):"");
  const T={};for(const e of l)(T[e.t]??=[]).push(e);const R=Object.entries(T).sort((x,y)=>y[1].length-x[1].length);
  if(R.length)h+=fig("Jakość według rodzaju",R.map(([i,x])=>wie(rtyp(i).n,x,ico(rtyp(i).i,CK[rtyp(i).k]))).join("")+lOc());
  const wk=[...Array(8)].map((_,i)=>week(t,i-7)),W=wk.map(oceny),mx=Math.max(1,...W.map(x=>x.length));
  h+=fig("Jakość w kolejnych tygodniach",bars3d("b4",W.map((x,i)=>{const p=podz(x);return{x:i,z:0,s:[3,2,1].map(v=>({h:p[v],c:`var(${OCENA[v].v})`})),t:"Tydzień od "+ds(wk[i][0])+": udane "+p[3]+", przeciętne "+p[2]+", nieudane "+p[1]}}),{nx:8,nz:1,h:240,max:mx,yaw:-.3,lx:wk.map(d=>dt(d[0]).getDate()+"."+(dt(d[0]).getMonth()+1)),a:"Oceny treningów z ośmiu tygodni"}),"Stuknij słupek, żeby zobaczyć liczby.",lOc()).replace("</section>",tab(["Tydzień od","Udane","Przeciętne","Nieudane"],W.map((x,i)=>{const p=podz(x);return[ds(wk[i][0]),p[3],p[2],p[1]]}))+"</section>");
  const K6=katy(wsz);h+=`<section class="card fig"><h3>Kiedy trening się udaje</h3>${K6.length?K6.map(([n,g])=>`<div class="rl"><h4>${n}</h4>${g.sort((a,b)=>pUd(b[1])-pUd(a[1])).map(([m,x])=>wie(m,x)).join("")}</div>`).join("")+lOc()+`<p class="mu">Z ostatnich 180 dni, procent udanych. Grupa pojawia się od 3 ocen. To wskazówka, a nie dowód przyczyny.</p>`:`<p class="mu">Porównania ze snem, energią, bólem pleców, wysiłkiem i przerwami pojawią się, gdy zbiorą się po 3 oceny w dwóch grupach.</p>`}</section>`;
  const N=wsz.filter(e=>e.jak===1),P=powody(N);
  if(N.length)h+=fig("Dlaczego się nie udało",P.map(([p,n])=>bar(CZEMU[p]||"Bez podanego powodu",n,P[0][1],n+" ×","var(--bad)")).join("")+`<h4>Ostatnie nieudane</h4><div class="el">${N.slice(-5).reverse().map(e=>`<button data-a="idz" data-v="${e.k}">${ico(rtyp(e.t).i,CK[rtyp(e.t).k])}<span>${esc(e.czemuo||CZEMU[e.czemu]||"Bez opisu")}<small>${ds(e.k)}, ${esc(rtyp(e.t).n.toLowerCase())}</small></span></button>`).join("")}</div>`);
  return h}

// ---------- STATYSTYKI ----------
function zakres(){const t=now(),p=pos(t);
  if(U.rng==="tydz"){const d=week(t,U.off);return{d,l:ds(d[0])+" – "+ds(d[6]),w:1,pr:week(t,U.off-1)}}
  if(U.rng==="runda"){if(!p||p.pre){const e=add(t,30*U.off),d=last(e,30);return{d,l:ds(d[0])+" – "+ds(d[29]),w:30/7,pr:last(add(e,-30),30)}}
    const r=Math.max(1,p.r+U.off),d=rDays(r);return{d,l:rName(pos(d[0])),w:30/7,r,pr:r>1?rDays(r-1):[]}}
  const y=p&&!p.pre?Math.max(1,p.y+U.off):1,s=start()||add(t,-359),d=[...Array(360)].map((_,i)=>add(s,(y-1)*360+i));return{d,l:"Rok "+ROM[y],w:360/7,y,pr:[]}}
const kpi=(n,v,c,cel,pop,i)=>`<div class="card k">${ico(i,c)}<b>${v}</b><span>${n}</span>${cel!=null?`<i class="mt"><u style="width:${Math.min(100,cel*100)}%;background:var(--${c})"></u></i>`:""}<small>${pop}</small></div>`;
function STATY(){
  const z=zakres(),t=now(),dd=z.d.filter(k=>k<=t),a=agg(dd),b=agg(z.pr),c=cele(),pw=U.rng==="tydz"?"tydzień wcześniej":"rundę wcześniej",cw=U.rng==="tydz";
  let h=`<header class="hd"><h1>Statystyki</h1></header>`+seg([["ruch","Ruch","sub"],["cialo","Ciało","sub"],["umysl","Umysł","sub"],["zycie","Życie","sub"]],U.sub,"Obszar");
  if(U.sub!=="cialo")h+=`<div class="fl">${seg([["tydz","Tydzień","rng"],["runda","Runda","rng"],["rok","Rok","rng"]],U.rng,"Okres")}<div class="nv"><button data-a="off" data-v="-1" aria-label="Wcześniej"${z.r===1||z.y===1&&U.rng==="rok"?" disabled":""}>${svg("lewo",0)}</button><b>${z.l}</b><button data-a="off" data-v="1" aria-label="Później"${U.off>=0?" disabled":""}>${svg("prawo",0)}</button></div></div>`;
  const cmp=(x,y)=>z.pr.length&&b.dni?pw+": "+y:"";
  if(U.sub==="ruch"){
    const cel=(v,n)=>v/(n*(cw?1:z.w)),os=f=>{const o=ostatni(t,f);return o==null?"brak wpisów":o?"ostatnio "+o+" "+pl(o,"dzień","dni","dni")+" temu":"ostatnio dziś"};
    h+=`<div class="ks">${kpi("Treningi siłowe",a.sila.n+(cw?" z "+c.sila:""),"sila",cel(a.sila.n,c.sila),cmp(0,b.sila.n)||os("sila"),"sila")}${kpi("Core",a.core.n+(cw?" z "+c.core:""),"core",cel(a.core.n,c.core),cmp(0,b.core.n)||os("core"),"core")}${kpi("Aeroby razem",hm(a.aero.m),"aero",cel(a.aero.m,c.aero),cmp(0,hm(b.aero.m))||a.aero.n+" "+pl(a.aero.n,"raz","razy","razy"),"aero"in ICONS?"aero":"ruch")}</div>`;
    let it,o,rows;
    const sg=x=>[{h:x.aero.m,c:"var(--aero)"},{h:x.sila.m,c:"var(--sila)"},{h:x.core.m,c:"var(--core)"}],tx=x=>["siłownia "+x.sila.m,"aeroby "+x.aero.m,"core "+x.core.m].join(", ")+" min";
    if(U.rng==="rok"){const R=[...Array(12)].map((_,i)=>agg(z.d.slice(i*30,i*30+30).filter(k=>k<=t)));it=R.flatMap((x,i)=>["aero","sila","core"].map((f,j)=>({x:i,z:j,s:[{h:x[f].m,c:`var(--${f})`}],t:"Runda "+ROM[i+1]+": "+MV.find(q=>q[1]===f)[0].toLowerCase()+" "+hm(x[f].m)+", "+x[f].n+" "+pl(x[f].n,"raz","razy","razy")})));o={nx:12,nz:3,dz:1.5,h:240,yaw:-.35,lx:ROM.slice(1)};rows=R.map((x,i)=>["Runda "+ROM[i+1],x.sila.m,x.aero.m,x.core.m])}
    else{it=z.d.map((k,i)=>{const x=agg([k]);return cw?{x:i,z:0,s:sg(x),t:dl(k)+": "+tx(x)}:{x:i%6,z:Math.floor(i/6),s:sg(x),t:dl(k)+": "+tx(x)}});o=cw?{nx:7,nz:1,h:250,yaw:-.3,lx:["pn","wt","śr","cz","pt","sb","nd"]}:{nx:6,nz:5,h:300,yaw:-.6};rows=z.d.map(k=>{const x=agg([k]);return[ds(k),x.sila.m,x.aero.m,x.core.m]})}
    h+=fig(U.rng==="rok"?"Ruch w kolejnych rundach":"Ruch dzień po dniu",bars3d("b1",it,{...o,a:"Minuty ruchu"}),"Przesuń palcem, żeby obrócić. Stuknij słupek, żeby zobaczyć minuty.",leg(MV)).replace("</section>",tab(["Kiedy","Siłownia","Aeroby","Core"],rows)+"</section>");
    const T=Object.entries(a.t).sort((x,y)=>y[1].n-x[1].n),mx=Math.max(...T.map(x=>x[1].n),1);
    h+=fig("Każda aktywność osobno",T.length?T.map(([i,x])=>bar(rtyp(i).n,x.n,mx,x.n+" × · "+hm(x.m),`var(--${CK[rtyp(i).k]})`,ico(rtyp(i).i,CK[rtyp(i).k]))).join("")+(a.rest?`<p class="mu">Dni odpoczynku: ${a.rest}</p>`:""):`<p class="mu">Brak ruchu w tym okresie.</p>`);
    h+=JAKOSC(dd,z.pr,cw);
    const wk=[...Array(6)].map((_,i)=>week(t,i-5)),W=wk.map(agg),top=Object.entries(agg(wk.flat()).t).sort((x,y)=>y[1].m-x[1].m).slice(0,5).map(x=>x[0]);
    if(top.length)h+=fig("Rodzaje ruchu, ostatnie 6 tygodni",bars3d("b2",top.flatMap((q,j)=>W.map((x,i)=>({x:i,z:j,s:[{h:x.t[q]?.n||0,c:`var(--${CK[rtyp(q).k]})`}],t:rtyp(q).n+", tydzień od "+ds(wk[i][0])+": "+(x.t[q]?.n||0)+" ×, "+hm(x.t[q]?.m||0)}))),{nx:6,nz:top.length,h:270,yaw:-.55,a:"Liczba treningów według rodzaju i tygodnia"}),"Wysokość to liczba treningów. Najświeższy tydzień jest po prawej.",`<p class="mu">Rzędy od tyłu: ${top.map(q=>esc(rtyp(q).s||rtyp(q).n)).join(", ")}</p>`).replace("</section>",tab(["Tydzień od",...top.map(q=>esc(rtyp(q).s||rtyp(q).n))],W.map((x,i)=>[ds(wk[i][0]),...top.map(q=>x.t[q]?.n||0)]))+"</section>");
    for(const[f,n]of[["sila","Treningi siłowe"],["core","Trening core"]]){const w8=[...Array(8)].map((_,i)=>week(t,i-7)),v=w8.map(d=>agg(d)[f]),cc=c[f],mxx=Math.max(cc,...v.map(x=>x.n));
      h+=fig(n,`<div class="cols" style="--g:${cc/mxx}">${v.map((x,i)=>`<div ${cap("Tydzień od "+ds(w8[i][0])+": "+x.n+" ×, "+hm(x.m))}><b>${x.n||""}</b><u style="height:${92*x.n/mxx}px;background:var(--${f})"></u><small>${dt(w8[i][0]).getDate()}.${dt(w8[i][0]).getMonth()+1}</small></div>`).join("")}</div>`,"Osiem tygodni, linia to cel: "+cc+". "+os(f)[0].toUpperCase()+os(f).slice(1)+"."+(f==="core"?" Core wzmacnia odcinek, który Cię boli.":"")+(v.at(-2).n?" Średni czas: "+hm(Math.round(sum(v.map(x=>x.m))/(sum(v.map(x=>x.n))||1)))+".":""))}
  }
  if(U.sub==="cialo"){
    const P=poms(),L=P.at(-1),m=U.m,s=ser(m),I=MIAR[m],pr=prognoza(m),cl=c[m],kp=kiedyPomiar();
    h+=`<div class="ms">${Object.entries(MIAR).map(([k,x])=>{const q=ser(k),e=q.at(-1),d=e?e.v-q[0].v:0;return`<button class="card" data-a="m" data-v="${k}" aria-pressed="${k===m}"><small>${x.n}</small><b>${e?num(e.v):"–"}<em>${x.j}</em></b><span>${q.length>1?(d>0?"+":d<0?"−":"")+num(Math.abs(d))+" od startu":"czeka na drugi pomiar"}</span>${spark(q)}</button>`}).join("")}</div>`;
    h+=fig(I.n+" w czasie",s.length?line(s,{cel:cl,j:I.j,a:I.n}):`<p class="mu">Brak pomiarów.</p>`,s.length>1?"Od "+ds(s[0].k)+": "+num(s[0].v)+" → "+num(s.at(-1).v)+" "+I.j+(pr!=null?". Tempo z ostatnich pomiarów: "+(pr>0?"+":"")+num(pr,2)+" "+I.j+" na tydzień"+(cl!=null&&(cl-s.at(-1).v)*pr>0&&Math.abs(pr)>.05?", czyli cel za około "+Math.ceil((cl-s.at(-1).v)/pr)+" tyg.":"."):"."):"Wykres pojawi się po drugim pomiarze.");
    const v=P.filter(p=>p.klatka&&p.pas).map(p=>({k:p.k,v:+(p.klatka/p.pas).toFixed(3)}));
    if(v.length)h+=fig("Sylwetka: klatka do pasa",`<div class="syl"><svg viewBox="0 0 120 130" aria-hidden="true">${(q=>{const w=46*q/1.35,p=34;return`<circle cx="60" cy="15" r="13" class="bd"/><path d="M53 30h14v6C${60+w*.6} 38 ${60+w+7} 42 ${60+w+8} 58L${60+w+7} 104h-10L${60+w-5} 66C${60+w-7} 84 ${60+p*.72} 88 ${60+p*.74} 104L${60+p*.8} 126H${60-p*.8}L${60-p*.74} 104C${60-p*.72} 88 ${60-w+7} 84 ${60-w+5} 66L${60-w+3} 104h-10L${60-w-8} 58C${60-w-7} 42 ${60-w*.6} 38 53 36Z" class="bd"/>`})(v.at(-1).v)}</svg><div><b class="hu">${num(v.at(-1).v,2)}</b><p>${v.length>1?"Na starcie "+num(v[0].v,2)+". ":""}Im wyższa liczba, tym szersza góra wobec talii. Rośnie także wtedy, gdy spada tylko pas.</p></div></div>`+(v.length>1?line(v.map(p=>({...p,v:+p.v.toFixed(2)})),{h:130,d:2,a:"Klatka do pasa"}):""));
    h+=`<section class="card"><h3>Wszystkie pomiary</h3><p class="mu">${kp>0?"Następny za "+kp+" "+pl(kp,"dzień","dni","dni")+".":"Czas na nowy pomiar."}</p><button class="go" data-a="open" data-v="pomiar">Dodaj pomiary</button>${P.length?`<div class="scroll"><table><thead><tr><th>Dzień</th>${["Waga","Pas","Klatka","Biceps","Przedr."].map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${P.slice().reverse().map(p=>`<tr><td><button data-a="pom" data-v="${p.k}">${ds(p.k)}</button></td>${Object.keys(MIAR).map(x=>`<td>${num(p[x])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`:""}</section>`}
  if(U.sub==="umysl"){
    h+=`<div class="ks">${kpi("Czytanie",hm(a.czyt.m),"umysl",a.czyt.m/(c.czyt*z.w),cmp(0,hm(b.czyt.m))||a.czyt.s+" stron","ksiazka")}${kpi("Dni z książką",a.czyt.d.size,"umysl",a.czyt.d.size/Math.max(1,dd.length),"z "+dd.length+" "+pl(dd.length,"dnia","dni","dni"),"umysl")}${kpi("Excel",(a.u.excel?.n||0)+" ×","umysl",null,hm(a.u.excel?.m||0),"excel")}</div>`;
    if(U.rng==="rok"){const R=[...Array(12)].map((_,i)=>agg(z.d.slice(i*30,i*30+30).filter(k=>k<=t)));h+=fig("Umysł w kolejnych rundach",bars3d("b3",R.map((x,i)=>({x:i,z:0,s:[{h:sum(Object.values(x.u).map(q=>q.m)),c:"var(--umysl)"}],t:"Runda "+ROM[i+1]+": "+hm(sum(Object.values(x.u).map(q=>q.m)))})),{nx:12,nz:1,dz:1.6,h:200,yaw:-.3,lx:ROM.slice(1)}),"Stuknij słupek, żeby zobaczyć czas.")}
    else h+=fig("Minuty dla umysłu",bars3d("b3",z.d.map((k,i)=>{const e=ent(k,"umysl"),m=sum(e.map(x=>+x.m||0));return{x:cw?i:i%6,z:cw?0:Math.floor(i/6),s:[{h:m,c:"var(--umysl)"}],t:dl(k)+": "+(m?e.map(x=>eN(x)+" "+x.m).join(", ")+" min":"bez wpisu")}}),cw?{nx:7,nz:1,h:240,yaw:-.3,lx:["pn","wt","śr","cz","pt","sb","nd"]}:{nx:6,nz:5,h:290}),"Stuknij słupek, żeby zobaczyć, co to było.").replace("</section>",tab(["Dzień","Minuty"],z.d.map(k=>[ds(k),sum(ent(k,"umysl").map(x=>+x.m||0))]))+"</section>");
    const T=Object.entries(a.u).filter(x=>x[0]!=="ksiazka").sort((x,y)=>y[1].m-x[1].m),B=Object.entries(a.ks).sort((x,y)=>y[1].m-x[1].m),mx=Math.max(1,...T.map(x=>x[1].m),...B.map(x=>x[1].m)),kr=a.kr.rozwoj+a.kr.rekreacja;
    h+=fig("Na co poszedł czas",(B.map(([i,x])=>bar(book(i).t,x.m,mx,hm(x.m)+(x.s?" · "+x.s+" str.":""),"var(--umysl)",ico(bIk(book(i)),"umysl"))).join("")+T.map(([i,x])=>bar(rodzaj("umysl",i).n,x.m,mx,x.n+" × · "+hm(x.m),"var(--umysl)",ico(rodzaj("umysl",i).i,"umysl"))).join(""))||`<p class="mu">Brak wpisów w tym okresie.</p>`,kr?"Książki rozwojowe to "+Math.round(100*a.kr.rozwoj/kr)+"% czasu czytania.":"");
    const G=[["czytam","Czytam"],["polka","Na półce"],["koniec","Skończone"]];
    h+=`<section class="card"><h3>Moje książki</h3>${G.map(([s,n])=>{const l=books(s);return l.length?`<h4>${n} (${l.length})</h4><div class="el">${l.map(q=>`<button data-a="ks" data-v="${esc(q.id)}">${ico(bIk(q),"umysl")}<span>${esc(q.t)}<small>${q.f==="czytnik"?"czytnik":"papier"}, ${q.r==="rekreacja"?"rekreacja":"rozwój"}${q.kon?", "+ds(q.kon):""}</small></span></button>`).join("")}</div>`:""}).join("")}<button class="go" data-a="ks" data-v="">Dodaj książkę</button></section>`}
  if(U.sub==="zycie"){
    const j=a.j,J=[["czyste","--ok"],["mieszane","--mid"],["smieci","--bad"]];
    h+=fig("Jedzenie",j.n?`<b class="hu">${Math.round(100*j.czyste/j.n)}% <small>czystych posiłków</small></b><div class="stk">${J.map(([f,q])=>j[f]?`<u style="flex:${j[f]};background:var(${q})"></u>`:"").join("")}</div><div class="leg">${J.map(([f,q])=>`<span><i style="background:var(${q})"></i>${JAK[f].n} ${j[f]}</span>`).join("")}</div>${a.foto.length?`<div class="fo">${a.foto.slice(-12).reverse().map(e=>{const u=e.url||(/^[\w-]+$/.test(e.foto)?"/_blob/"+e.foto:"");return`<figure><img src="${esc(u)}" alt="${esc(e.o||PORA[e.p])}" loading="lazy"><figcaption>${ds(e.k)}, ${JAK[e.t]?.n.toLowerCase()}</figcaption></figure>`}).join("")}</div>`:""}`:`<p class="mu">Brak posiłków w tym okresie.</p>`);
    const S=[["sen","Sen","h",7],["ene","Energia","/5"],["ple","Ból pleców","/4"],["ekr","Ekran","min",45]];
    const sd=f=>dd.filter(k=>day(k)["s_"+f]!=null).map(k=>({k,v:+day(k)["s_"+f]}));
    h+=`<div class="ms">${S.map(([f,n,q])=>{const s=sd(f);return`<div class="card"><small>${n}, średnio</small><b>${num(avg(s.map(p=>p.v)))}<em>${q}</em></b><span>${cmp(0,num(avg(b.st[f]))+(q[0]==="/"?"":" "+q))||s.length+" "+pl(s.length,"wpis","wpisy","wpisów")}</span>${spark(s)}</div>`}).join("")}</div>`;
    const T=Object.entries(a.lad.t).sort((x,y)=>y[1].m-x[1].m);
    h+=fig("Porządek",(T.length?T.map(([i,x])=>bar(rodzaj("lad",i).n,x.m,T[0][1].m,x.n+" × · "+hm(x.m),"var(--lad)",ico(rodzaj("lad",i).i,"lad"))).join(""):`<p class="mu">Brak wpisów w tym okresie.</p>`),a.lad.n?"Razem "+hm(a.lad.m)+(a.lad.sz?", ubyło "+a.lad.sz+" "+pl(a.lad.sz,"rzecz","rzeczy","rzeczy"):"")+".":"");
    h+=`<section class="card"><h3>Kultura i rekreacja</h3>${a.kult.length?`<div class="el">${a.kult.slice().reverse().map(e=>`<div>${ico(rodzaj("kultura",e.t).i,"kultura")}<span>${esc(e.o||eN(e))}<small>${ds(e.k)}${e.oc?", ocena "+e.oc+"/5":""}</small></span></div>`).join("")}</div>`:`<p class="mu">Nic w tym okresie. Raz w tygodniu wystarczy.</p>`}</section>`}
  return h}

// ---------- ANALIZA ----------
const wn=l=>l.map(x=>`<div class="wn ${x.o?"ok":""}">${svg(x.o?"check":"flaga",0)}<span>${esc(x.t)}</span></div>`).join("");
function ANALIZA(){
  const t=now(),A=ana(),r=relacje(t);
  return`<header class="hd"><h1>Analiza</h1></header>
  <section class="card st"><small>Najważniejszy krok na teraz</small><h2>${krok(t)}</h2></section>
  <section class="card fig"><h3>Ostatnie 7 dni</h3>${K==="lowca"?"":radar(osie(t),300)}${wn(wnioski(t,"tydzien"))}</section>
  <section class="card"><h3>Dziś</h3>${wn(wnioski(t,"dzien"))}</section>
  <h2 class="sh">Od Claude'a</h2>${A.length?anaK(A[0])+(A.length>1?`<details class="card"><summary>Wcześniejsze analizy (${A.length-1})</summary>${A.slice(1,30).map(anaK).join("")}</details>`:""):`<section class="card"><p class="mu">Tu pojawią się analizy dzienne i tygodniowe, które Claude napisze na podstawie Twoich wpisów.</p></section>`}
  <h2 class="sh">Co idzie w parze</h2>${r.length?`<section class="card">${r.map(x=>{const m=Math.max(x.a,x.b)||1;return`<div class="rl"><h4>${x.n}</h4>${bar(x.l[0],x.a,m,num(x.a)+x.j)}${bar(x.l[1],x.b,m,num(x.b)+x.j,"var(--mu)")}<small>${x.na} i ${x.nb} dni</small></div>`}).join("")}<p class="mu">To współwystępowanie w Twoich wpisach, a nie dowód przyczyny.</p></section>`:`<section class="card"><p class="mu">Porównania pojawią się, gdy zbiorą się co najmniej 4 dni każdego rodzaju.</p></section>`}`}

const VIEW={dzis:()=>{const a=ana()[0],f=a&&diff(now(),String(a.data))<2&&U.sel===now()&&a.typ!=="przyklad";return HOME[K](U.sel)+(f?`<button class="card an sm" data-a="tab" data-v="analiza"><small>Nowa analiza od Claude'a</small><b>${esc(a.tytul)}</b></button>`:"")},kalendarz:KAL,staty:STATY,analiza:ANALIZA};
const nav=()=>`<nav aria-label="Główne">${TABS.map(([k,n])=>`<button data-a="tab" data-v="${k}"${k===U.tab?' aria-current="page"':""}>${svg(k,k===U.tab?0:1)}<span>${n}</span></button>`).join("")}</nav>`;

const mini=s=>{const k=K;K=s;const h=HOME[s](now()).replace(/ data-a="[^"]*"/g,"").replace(/ id="hero[^"]*"/g,"");K=k;return`<div class="mini" aria-hidden="true"><div class="in" data-skin="${s}" inert>${h}</div></div>`};
function render(){
  if(U.demo){if(!DEMO)DEMO=mkDemo()}else DEMO=null;
  K=skin();document.documentElement.dataset.skin=K;app.className="a t-"+U.tab;
  app.innerHTML=(U.demo?`<div class="pv"><span><b>Przykładowe dane</b>Nic się tu nie zapisuje</span><button class="y" data-a="demo">Wróć do moich</button></div>`:"")+`<main>${VIEW[U.tab]()}</main>`+nav()}

// ---------- ARKUSZ WPISU ----------
const chips=(f,a,cur,l)=>`<div class="fd"><span>${l}</span><div class="cs" role="group" aria-label="${l}">${a.map(([v,n])=>`<button data-a="set" data-f="${f}" data-v="${v}" aria-pressed="${cur!=null&&String(cur)===String(v)}">${n}</button>`).join("")}</div></div>`;
const step=(f,v,s,j,l)=>`<div class="fd"><span>${l}</span><div class="stp"><button data-a="step" data-f="${f}" data-v="${-s}" aria-label="Mniej">−</button><label><input id="f-${f}" data-in="${f}" inputmode="decimal" value="${v==null?"":esc(String(v).replace(".",","))}" placeholder="–"><em>${j}</em></label><button data-a="step" data-f="${f}" data-v="${s}" aria-label="Więcej">+</button></div></div>`;
const inp=(f,v,l,p="")=>`<label class="fd"><span>${l}</span><input id="f-${f}" data-in="${f}" value="${esc(v)}" placeholder="${p}" autocomplete="off"></label>`;
const pick=(o,cur,c)=>`<div class="pk">${Object.entries(o).filter(([,x])=>!x.off).map(([k,x])=>`<button data-a="typ" data-v="${esc(k)}" aria-pressed="${k===cur}">${ico(x.i,typeof c==="function"?c(x):c)}<span${/\S{14}/.test(x.s||x.n)?` class="dw"`:""}>${esc(x.s||x.n)}</span></button>`).join("")}`;
const min=(d,a)=>chips("m",a.map(x=>[x,x]),d.m,"Minuty")+step("m",d.m,5,"min","Dokładnie");
const wybor=(g,d,c)=>pick(rodz(g),d.t,c)+`<button data-a="set" data-f="nowy" data-v="1" aria-pressed="${!!d.nowy}">${ico("plus","ac")}<span>Dodaj własną</span></button></div>`;
// Wybór ikony: pusta wartość to ikona domyślna, d.wi odsłania ikony z pozostałych grup
const ikony=(f,d,g,def,l="Ikona")=>{const w=Object.entries(IKONY[g]),r=Object.entries(IKONY).filter(([k])=>k!==g).flatMap(([,x])=>Object.entries(x)),cur=maIk(d[f])?d[f]:"",wi=d.wi||r.some(([k])=>k===cur);
  return`<div class="fd"><span>${l}</span><div class="ik" role="group" aria-label="${l}">${[["","Domyślna"],...w,...(wi?r:[])].map(([k,n])=>`<button data-a="set" data-f="${f}" data-v="${k}" aria-pressed="${cur===k}" aria-label="${n}" title="${n}">${ico(k||def,g==="ruch"?"aero":g)}</button>`).join("")}</div>${wi?"":`<button class="tg" data-a="set" data-f="wi" data-v="1">${svg("plus",0)}Więcej ikon (${r.length})</button>`}</div>`};
const NP={ruch:"np. rower",umysl:"np. angielski",lad:"np. ogród",kultura:"np. planszówki"};
const poz=(g,d)=>inp("nn",d.nn,"Nazwa",NP[g])+(g==="ruch"?chips("nk",[["aero","Aeroby"],["sila","Siłowy"]],d.nk||"aero","Liczyć jako"):"")+ikony("ni",d,g,"inne");
const FORM={
ruch(d){let h=wybor("ruch",d,x=>CK[x.k]);if(d.nowy)return h+poz("ruch",d);
  if(!d.t||d.t==="rest")return h;
  h+=min(d,d.t==="core"?[5,6,10,15,20]:d.t==="sila"?[40,50,60,75,90]:d.t==="praca"?[45,60,90]:[10,20,30,45,60]);
  if(d.t==="wznos")h+=chips("nach",[3,5,7,9].map(x=>[x,x+"%"]),d.nach,"Nachylenie, jeśli chcesz");
  h+=`<div class="fd"><span>Jaki był ten trening</span><div class="jk oc">${[3,2,1].map(v=>`<button data-a="set" data-f="jak" data-v="${v}" aria-pressed="${+d.jak===v}" class="o${v}">${svg("oc"+v,0)}<b>${OCENA[v].n}</b></button>`).join("")}</div></div>`;
  if(+d.jak===1)h+=chips("czemu",Object.entries(CZEMU),d.czemu,"Co przeszkodziło")+inp("czemuo",d.czemuo,"Opisz krótko, dlaczego","np. ciężkie nogi od pierwszej serii");
  return h+chips("int",[[1,"Lekko"],[2,"Średnio"],[3,"Mocno"]],d.int,"Wysiłek, jeśli chcesz")+inp("o",d.o,"Opis, jeśli chcesz")},
umysl(d){let h=wybor("umysl",d,"umysl");if(d.nowy)return h+poz("umysl",d);if(!d.t)return h;
  if(d.t==="ksiazka"){const c=books("czytam");
    const p=books("polka"),bw=(b,f,on)=>`<button data-a="set" data-f="${f}" data-v="${esc(b.id)}" aria-pressed="${on}">${ico(bIk(b),"umysl")}<span>${esc(b.t)}<small>${b.f==="czytnik"?"na czytniku":"papierowa"}</small></span></button>`,bn=(v,i,n,o)=>`<button data-a="set" data-f="nowa" data-v="${v}" aria-pressed="${d.nowa===v}">${ico(i,"ac")}<span>${n}<small>${o}</small></span></button>`;
    h+=`<div class="fd"><span>Książka</span><div class="bk">${c.map(b=>bw(b,"ks",!d.nowa&&d.ks===b.id)).join("")}${bn("1","plus","Nowa książka","wpisz tytuł, będzie też na liście")}${p.length?bn("polka","ksiazki","Wybierz z półki",p.length+" "+pl(p.length,"książka czeka","książki czekają","książek czeka")):""}</div></div>`;
    if(d.nowa==="polka")h+=`<div class="fd"><span>Na półce</span><div class="bk">${p.map(b=>bw(b,"zp",d.zp===b.id)).join("")}</div></div>`;
    if(d.nowa==="1"||d.zp){const n=!d.zp;h+=(n?inp("bt",d.bt,"Tytuł nowej książki"):"")+chips("bf",[["papier","Papierowa"],["czytnik","Na czytniku"]],d.bf||"papier","Forma")+(n?chips("br",[["rozwoj","Rozwojowa"],["rekreacja","Rekreacyjna"]],d.br||"rozwoj","Rodzaj")+(d.wb?ikony("bi",d,"umysl",bIk({f:d.bf}),"Ikona książki"):`<button class="tg" data-a="set" data-f="wb" data-v="1">${svg("motyw",0)}Wybierz ikonę, jeśli chcesz</button>`):"");
      const ak=c.find(b=>b.f===(d.bf||"papier"));if(ak)h+=`<p class="mu">„${esc(ak.t)}” wróci na półkę, bo czytasz jedną książkę w każdej formie.</p>`}
    return h+min(d,[10,15,20,30,45])+step("str",d.str,5,"str.","Strony, jeśli chcesz")+`<button class="tg" data-a="set" data-f="kon" data-v="${d.kon?"":1}" aria-pressed="${!!d.kon}">${svg("check",0)}Skończyłem tę książkę</button>`}
  return h+min(d,[10,20,30,45,60])+inp("o",d.o,d.t==="inne"?"Co to było":"Opis, jeśli chcesz")},
jedzenie(d){return chips("p",PORA.map((n,i)=>[i,n]),d.p,"Który posiłek")+`<div class="fd"><span>Jakie</span><div class="jk">${Object.entries(JAK).map(([k,x])=>`<button data-a="typ" data-v="${k}" aria-pressed="${d.t===k}" class="${k}">${svg(x.i)}<b>${x.n}</b></button>`).join("")}</div></div>`+inp("o",d.o,"Co zjadłeś, jeśli chcesz","np. skyr, tuńczyk")+`<label class="fo1">${foto||d.foto?`<img src="${foto?foto.url:"/_blob/"+esc(d.foto)}" alt="Zdjęcie posiłku">`:svg("foto")}<span>${foto||d.foto?"Zmień zdjęcie":"Dodaj zdjęcie"}</span><input type="file" id="f-foto" accept="image/*"></label>`},
lad(d){return wybor("lad",d,"lad")+(d.nowy?poz("lad",d):d.t?min(d,[10,15,20,30,60])+step("szt",d.szt,1,"szt.","Ile rzeczy ubyło, jeśli liczysz")+inp("o",d.o,"Opis, jeśli chcesz"):"")},
kultura(d){return wybor("kultura",d,"kultura")+(d.nowy?poz("kultura",d):d.t?inp("o",d.o,"Tytuł albo opis")+chips("oc",[1,2,3,4,5].map(x=>[x,x]),d.oc,"Ocena, jeśli chcesz"):"")},
stan(d){return step("sen",d.sen,.5,"h","Sen ostatniej nocy")+chips("ene",[[1,"1"],[2,"2"],[3,"3"],[4,"4"],[5,"5"]],d.ene,"Energia, 5 to najwięcej")+chips("ple",[[0,"brak"],[1,"lekki"],[2,"średni"],[3,"mocny"],[4,"ostry"]],d.ple,"Ból pleców")+chips("ekr",[0,15,30,60,90,120].map(x=>[x,x]),d.ekr,"YouTube i Instagram, minuty")+step("ekr",d.ekr,5,"min","Dokładnie")+`<label class="fd"><span>Jedno zdanie o dniu albo pytanie do Claude'a</span><textarea id="f-zdanie" data-in="zdanie" rows="2">${esc(d.zdanie)}</textarea></label>`},
pomiar(d){return`<label class="fd"><span>Dzień pomiaru</span><input type="date" id="f-k" data-in="k" value="${d.k}" max="${now()}"></label>`+Object.entries(MIAR).map(([k,x])=>step(k,d[k],x.s,x.j,x.n)).join("")+`<p class="mu">Liczby są przepisane z ostatniego pomiaru. Popraw te, które się zmieniły. Mierz rano, przed jedzeniem.</p>`},
ksiazka(d){return inp("t",d.t,"Tytuł")+chips("f",[["papier","Papierowa"],["czytnik","Na czytniku"]],d.f,"Forma")+chips("r",[["rozwoj","Rozwojowa"],["rekreacja","Rekreacyjna"]],d.r,"Rodzaj")+chips("s",[["czytam","Czytam"],["polka","Na półce"],["koniec","Skończona"]],d.s,"Stan")+ikony("i",d,"umysl",bIk({f:d.f}))},
typ(d){return`<p class="mu">Grupa: ${FIL[d.g].toLowerCase()}. Zmiana nazwy albo ikony obejmie też wcześniejsze wpisy.</p>`+poz(d.g,d)+`<button class="tg" data-a="set" data-f="off" data-v="${d.off?"":1}" aria-pressed="${!!d.off}">${svg("check",0)}Ukryj na liście wyboru</button>`},
start(d){return`<p>Dzień 1 zaczyna rundę I. Dzień 31 otwiera rundę II, a po 12 rundach mija rok.</p>${chips("s",[...(now()<="2026-12-28"?[["2026-12-28","28 grudnia, jak w planie"]]:[]),[now(),"Dziś"]],d.s,"Kiedy dzień 1")}<label class="fd"><span>Inny dzień</span><input type="date" id="f-s" data-in="s" value="${d.s||""}"></label>`},
ustaw(d){const c=Object.entries(D().typy).filter(([,t])=>t?.n);return`<div class="fd"><span>Dzień 1</span><input type="date" id="f-s" data-in="s" value="${d.s||""}"></div>${Object.entries(CELN).map(([k,n])=>step("c_"+k,d["c_"+k],k==="aero"?30:k==="czyt"||k==="lad"?5:1,"",n)).join("")}${c.length?`<div class="fd"><span>Własne pozycje, stuknij, żeby zmienić</span><div class="bk">${c.map(([i,t])=>{const g=KAT[t.g]?t.g:"ruch";return`<button data-a="poz" data-v="${esc(i)}">${ico(maIk(t.i)?t.i:"inne",g==="ruch"?"aero":g)}<span>${esc(t.n)}<small>${FIL[g].toLowerCase()}${t.off?", ukryta":""}</small></span></button>`}).join("")}</div></div>`:""}<div class="fd"><span>Dane</span><button class="tg" data-a="open" data-v="kopia">${svg("plik",0)}Zapis i odczyt danych</button><button class="tg" data-a="open" data-v="motyw">${svg("motyw",0)}Motyw: ${SK[K].n}</button></div><p class="mu" id="sync">${syncT}</p>`}};
FORM.motyw=()=>`<div class="wg">${Object.keys(SK).map(s=>`<div class="wb" role="button" tabindex="0" aria-pressed="${s===K}" data-a="skin" data-v="${s}">${mini(s)}<b>${SK[s].n}${s===K?svg("check",0):""}</b><small>${SK[s].o}</small></div>`).join("")}</div>${U.demo?"":`<button class="tg" data-a="demo">${svg("staty",0)}Pokaż aplikację na przykładowych danych</button>`}`;
FORM.kopia=d=>{if(DEMO)return`<p>Najpierw wróć do swoich danych.</p>`;
  if(d.plik)return`<h3>${esc(d.nazwa)}</h3><div class="kp">${d.licz.map(([n,v])=>`<div class="card"><b>${v}</b><small>${n}</small></div>`).join("")}</div><p>${d.nowe?"Nowe pola: "+d.nowe+". ":"Nie ma w nim niczego nowego. "}${d.inne?"Różnią się od tych w aplikacji: "+d.inne+".":""}</p>${d.trwa?`<p role="status"><b id="post">${esc(d.trwa)}</b></p>`:(d.nowe?`<button class="go" data-a="wczytaj" data-v="0">Dopisz brakujące</button><p class="mu">Nie zmienia niczego, co już masz.</p>`:"")+(d.inne?`<button class="tg" data-a="wczytaj" data-v="1">Wczytaj wszystko, wersja z pliku wygrywa</button><p class="mu">Różniące się wpisy zostaną zastąpione. Niczego nie usuwa.</p>`:"")}`;
  return`<div class="fd"><h3>Zapisz do pliku</h3>${pliki?`<button class="go" data-a="zapiszP" data-v="0"${d.trwa?" disabled":""}>Zapisz dane</button><button class="tg" data-a="zapiszP" data-v="1"${d.trwa?" disabled":""}>${svg("foto",0)}Zapisz dane ze zdjęciami</button><button class="tg" data-a="zapiszC"${d.trwa?" disabled":""}>${svg("excel",0)}Zapisz tabelę do Excela (CSV)</button>`:`<p>Zapis do pliku nie działa w tym widoku. Otwórz dziennik na swoim koncie w aplikacji Claude albo w przeglądarce.</p>`}<p class="mu" role="status" id="post">${esc(d.trwa||"Plik danych zawiera wszystkie wpisy, pomiary, książki, cele i analizy.")}</p></div>
  <div class="fd"><h3>Wczytaj z pliku</h3><label class="fo1">${svg("wczytaj",0)}<span>Wybierz plik dziennika</span><input type="file" id="f-plik" accept=".json,application/json"></label><p class="mu">Najpierw zobaczysz, co jest w pliku. Dopiero potem zdecydujesz, czy go wczytać.</p></div>`};
const TYT={motyw:"Motyw",kopia:"Zapis i odczyt danych",...FIL,pomiar:"Pomiary",ksiazka:"Książka",typ:"Własna pozycja",start:"Dzień 1",ustaw:"Ustawienia"};
function openS(n,d){
  foto=null;$("toast").className="";const k=U.sel;
  if(!d){d={};
    if(n==="stan"){const x=day(k);for(const f of["sen","ene","ple","ekr","zdanie"])d[f]=x["s_"+f];d.sen??=7}
    if(n==="jedzenie"){const e=ent(k,"jedzenie");d.p=[0,1,2,3].find(p=>!e.some(x=>+x.p===p))??3}
    if(n==="pomiar"){const p=poms().at(-1)||{};d={k:now()};for(const m in MIAR)d[m]=ser(m).at(-1)?.v}
    if(n==="start")d.s=start()||(now()<="2026-12-28"?"2026-12-28":now());
    if(n==="ustaw"){d.s=start();for(const c in CELN)d["c_"+c]=cele()[c]}}
  U.sh={n,d,k};drawS(1)}
function drawS(first){
  const s=U.sh;if(!s){shE.hidden=true;app.inert=false;document.body.style.overflow="";return}
  const{n,d,k}=s,E=FIL[n]&&n!=="stan"?ent(k,n):[],y=shE.querySelector(".bd0")?.scrollTop||0;
  const save=FORM[n]&&n!=="motyw"&&n!=="kopia"&&(!FIL[n]||n==="stan"||d.t&&d.t!=="rest"||d.nowy);
  shE.innerHTML=`<div class="bg" data-a="zamknij"></div><div class="sb${first?" up":""}" role="dialog" aria-modal="true" aria-label="${TYT[n]}"><div class="sh0"><div><h2 tabindex="-1">${TYT[n]}</h2>${FIL[n]&&k!==now()?`<small>${dl(k)}</small>`:""}</div><button data-a="zamknij" aria-label="Zamknij">${svg("x",0)}</button></div><div class="bd0">${E.length&&!d.id?`<div class="el">${E.map(e=>`<div>${ico(eI(e),eC(e))}<span>${esc(eN(e))}<small>${esc(eD(e))}</small></span><button data-a="edit" data-v="${e.id}" aria-label="Popraw">${svg("edit",0)}</button><button data-a="usun" data-v="${e.id}" aria-label="Usuń">${svg("kosz",0)}</button></div>`).join("")}</div>`:""}${FORM[n](d)}${n==="ksiazka"&&d.id?`<button class="tg" data-a="ksdel">${svg("kosz",0)}Usuń książkę z listy</button>`:""}</div>${save?`<div class="ft"><button class="go" data-a="zapisz">${d.nowy?"Dodaj do listy":"Zapisz"}</button></div>`:""}</div>`;
  shE.hidden=false;app.inert=true;document.body.style.overflow="hidden";const b=shE.querySelector(".bd0");b.scrollTop=y;if(first)shE.querySelector("h2").focus({preventScroll:true})}

let tT;function toast(t,undo,ms=6000){const e=$("toast");e.innerHTML=`<span></span>${undo?"<button>Cofnij</button>":""}`;e.firstChild.textContent=t;e.className="on";if(undo)e.lastChild.onclick=()=>{undo();e.className="";render()};clearTimeout(tT);tT=setTimeout(()=>e.className="",ms)}
// Po szybkim wpisie treningu: trzy przyciski oceny w tym samym pasku
function ocen(k,id){const e=$("toast"),x=document.createElement("div");x.className="ocb";for(const v of[3,2,1]){const b=document.createElement("button");b.innerHTML=svg("oc"+v,0)+OCENA[v].n;b.onclick=()=>{const w=day(k)[id];if(!w)return;put("days",k,{[id]:{...w,jak:v}});render();if(v===1){U.sel=k;openS("ruch",{id,...day(k)[id]})}else toast("Oceniono: "+OCENA[v].n.toLowerCase()+".")};x.append(b)}e.append(x);clearTimeout(tT);tT=setTimeout(()=>e.className="",9000)}
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const EK=["jak","czemu","czemuo","g","t","m","p","ks","str","nach","int","szt","oc","o","foto","at"];
const n2=v=>v==null||v===""?null:+String(v).replace(",",".")||0;
function saveE(k,o){const id=o.id||"e_"+nid(),r={};for(const f of EK)r[f]=o[f]===""||o[f]==null?null:o[f];if(o.url)r.url=DEMO?o.url:null;if(+o.jak!==1)r.czemu=r.czemuo=null;for(const f of["m","str","nach","int","szt","oc","jak"])r[f]=n2(r[f])||null;if(r.p!=null)r.p=+r.p;r.at=o.at||Date.now();put("days",k,{[id]:r});return id}
function aktywna(id){const b=book(id);const o={s:"czytam",uz:Date.now()};for(const x of books("czytam"))if(x.id!==id&&x.f===b.f)put("ksiazki",x.id,{s:"polka"});put("ksiazki",id,o)}
const jpeg=f=>new Promise((ok,no)=>{const i=new Image,u=URL.createObjectURL(f);i.onload=()=>{const s=Math.min(1,1200/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=i.width*s;c.height=i.height*s;c.getContext("2d").drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):no(),"image/jpeg",.82)};i.onerror=no;i.src=u});

function zapisz(){
  const{n,d,k}=U.sh;
  if(n==="stan"){const o={};for(const f of["sen","ene","ple","ekr"])o["s_"+f]=n2(d[f]);o.s_zdanie=(d.zdanie||"").trim()||null;put("days",k,o);zam("Zapisano stan dnia.");return}
  if(n==="pomiar"){const o={};for(const m in MIAR){const v=n2(d[m]);o[m]=v||null}if(!d.k||d.k>now()){toast("Wybierz dzień pomiaru, nie później niż dziś.");return}put("pomiary",d.k,o);zam("Zapisano pomiary.");return}
  if(n==="start"||n==="ustaw"){if(!d.s&&n==="start"){toast("Wybierz dzień 1.");return}const o={};if(d.s)o.start=d.s;if(n==="ustaw"){o.cele={};for(const c in CELN)o.cele[c]=n2(d["c_"+c])||CELE0[c]}put("ustawienia","main",o);U.rr=null;U.off=0;zam(n==="start"?"Dzień 1 to "+dl(d.s)+".":"Zapisano ustawienia.");return}
  if(n==="ksiazka"){if(!d.t?.trim()){toast("Wpisz tytuł.");return}const i=d.id||nid();put("ksiazki",i,{i:d.i||null,t:d.t.trim(),f:d.f,r:d.r,s:d.s,kon:d.s==="koniec"?d.kon||now():null});if(d.s==="czytam")aktywna(i);zam("Zapisano książkę.");return}
  if(d.nowy||n==="typ"){const t=(d.nn||"").trim(),g=n==="typ"?d.g:n;if(!t){toast("Wpisz nazwę.");$("f-nn")?.focus();return}
    const o={n:t.slice(0,40),g,i:d.ni||null,...(g==="ruch"?{k:d.nk||"aero"}:{})};
    if(n==="typ"){put("typy",d.id,{...o,off:d.off?1:null});render();openS("ustaw");toast("Zapisano: "+t+".");return}
    const i="w"+nid();put("typy",i,o);U.sh.d={t:i,...(g==="kultura"?{}:{m:rodzaj(g,i).m})};drawS();return}
  if(n==="umysl"&&d.t==="ksiazka"){
    if(d.nowa){let i=d.zp;if(!i){if(d.nowa==="polka"){toast("Wybierz książkę z półki.");return}const t=(d.bt||"").trim();if(!t){toast("Wpisz tytuł.");$("f-bt")?.focus();return}i=books().find(b=>b.t.toLowerCase()===t.toLowerCase())?.id||nid();put("ksiazki",i,{t,...(d.bi?{i:d.bi}:{})})}put("ksiazki",i,{f:d.bf||"papier",r:d.br||"rozwoj"});aktywna(i);d.ks=i}
    if(!d.ks){toast("Wybierz książkę.");return}
    const w=book(d.ks);if(!d.nowa&&w.s==="czytam")put("ksiazki",d.ks,{uz:Date.now()});
    if(d.kon)put("ksiazki",d.ks,{s:"koniec",kon:k})}
  const nowy=!d.id,f=foto,id=saveE(k,{...d,g:n,url:f&&DEMO?f.url:null});
  if(f&&!DEMO)wyslij(k,id,f.file);
  zam("Zapisano: "+eN({...d,g:n})+".",nowy?()=>put("days",k,{[id]:null}):null)}
async function wyslij(k,id,file){
  if(!assets){toast("Posiłek zapisany, ale bez zdjęcia. Zdjęcia działają tylko z połączeniem.");return}
  try{const b=await jpeg(file),r=await assets.upload(b),e=day(k)[id];if(e)put("days",k,{[id]:{...e,foto:r.id}});render()}
  catch(e){toast(e?.code==="quota_or_state"?"Brak miejsca na zdjęcia. Posiłek jest zapisany.":"Zdjęcie się nie wysłało. Posiłek jest zapisany, dodaj zdjęcie jeszcze raz.")}}
function zam(t,undo){U.sh=null;foto=null;drawS();render();if(t)toast(t,undo)}

const post=t=>{const e=$("post");if(e)e.textContent=t};
const bladP=e=>e?.code==="declined"?"Zapis anulowany.":e?.code==="rate_limited"?"Poczekaj chwilę i spróbuj ponownie.":"Nie udało się zapisać pliku. Spróbuj w przeglądarce na komputerze.";
async function plikW(f){
  try{if(!gotowe)throw"Dane jeszcze się wczytują z bazy. Poczekaj chwilę i wybierz plik ponownie.";const p=sprawdz(await f.text());if(U.sh?.n!=="kopia")return;U.sh.d={plik:p,nazwa:f.name,...porownaj(p)};drawS()}
  catch(e){post(typeof e==="string"?e:"Nie udało się odczytać tego pliku.")}}

// ---------- zdarzenia ----------
const go=()=>{$("toast").className="";$("toast").innerHTML="";render();scrollTo(0,0)};
const A={
  tab(v){U.tab=v;U.off=0;if(v==="dzis")U.sel=now();if(v==="kalendarz")U.rr=null;go()},
  dn(v){const k=add(U.sel,+v);if(k<=now()){U.sel=k;render()}},
  open(v){openS(v)},zamknij(){zam()},zapisz,
  cal(v){U.cal=v;render()},rr(v){U.rr=Math.max(1,U.rr+ +v);render()},yr(v){U.yr=Math.max(1,U.yr+ +v);render()},runda(v){U.rr=+v;U.cal="runda";go()},
  dzien(v){U.sel=v;render()},idz(v){U.sel=v;U.tab="dzis";go()},
  sub(v){U.sub=v;render()},rng(v){U.rng=v;U.off=0;render()},off(v){U.off=Math.min(0,U.off+ +v);render()},m(v){U.m=v;render()},
  pom(v){const p=D().pomiary[v]||{};openS("pomiar",{k:v,...Object.fromEntries(Object.keys(MIAR).map(m=>[m,p[m]]))})},
  ks(v){openS("ksiazka",v?{id:v,...book(v)}:{f:"papier",r:"rozwoj",s:"polka"})},
  ksdel(){const i=U.sh.d.id,b={...D().ksiazki[i]};put("ksiazki",i,{t:null});zam("Usunięto książkę.",()=>put("ksiazki",i,{t:b.t}))},
  szybko(v){const o=JSON.parse(v),k=U.sel;if(o.ks)put("ksiazki",o.ks,{uz:Date.now()});const id=saveE(k,o);render();toast("Zapisano: "+eN(o)+".",()=>put("days",k,{[id]:null}));if(o.g==="ruch"&&o.t!=="praca")ocen(k,id)},
  typ(v){const s=U.sh,d=s.d;if(s.n==="ruch"&&v==="rest"){const k=s.k,id=saveE(k,{g:"ruch",t:"rest"});zam("Zapisano: Odpoczynek.",()=>put("days",k,{[id]:null}));return}
    const zm=d.t!==v;d.t=v;d.nowy=null;
    if(zm&&s.n!=="jedzenie"&&s.n!=="kultura"){let m;for(let i=0;i<45&&!m;i++)m=ent(add(now(),-i),s.n).filter(e=>e.t===v).at(-1)?.m;d.m=m||rodz(s.n)[v]?.m;if(v==="ksiazka"){const c=books("czytam")[0];if(c)d.ks=c.id;else d.nowa=books("polka").length?"polka":"1"}}drawS()},
  set(v,b){const d=U.sh.d,f=b.dataset.f;if(f==="nowy"){d.t=null;d.nowy=1}else if(f==="nowa"){d.nowa=v;d.ks=d.zp=null}else if(f==="ks"){d.ks=v;d.nowa=null}else if(f==="zp")d.zp=d.zp===v?null:v;else if(["int","nach","oc","ene","ple","jak","czemu"].includes(f)&&String(d[f])===v)d[f]=null;else d[f]=v;if(f==="zp"&&d.zp){d.bf=book(v).f;d.br=book(v).r}drawS();if(f==="nowy")$("f-nn").focus();if(f==="nowa"&&v==="1")$("f-bt").focus()},
  step(v,b){const d=U.sh.d,f=b.dataset.f;d[f]=Math.max(0,+((n2(d[f])||0)+ +v).toFixed(2));drawS()},
  edit(v){const e=day(U.sh.k)[v];U.sh.d={id:v,...e};drawS()},
  usun(v){const k=U.sh.k,e={...day(k)[v]};put("days",k,{[v]:null});drawS();render();toast("Usunięto wpis.",()=>{put("days",k,{[v]:e});if(U.sh)drawS()})},
  poz(v){const t=D().typy[v];openS("typ",{id:v,nn:t.n,ni:t.i,nk:t.k,off:t.off,g:KAT[t.g]?t.g:"ruch"})},
  skin(v){putR("ustawienia","main",{skin:v});render();drawS()},
  demo(){U.demo=!U.demo;U.sh=null;U.tab="dzis";U.sel=now();U.rr=null;U.off=0;drawS();go()},
  async zapiszP(v){const d=U.sh.d;d.trwa="Przygotowuję plik...";drawS();try{const r=await eksport(+v,post);d.trwa=null;drawS();post(r)}catch(e){d.trwa=null;drawS();post(bladP(e))}},
  async zapiszC(){try{await pliki.save({filename:"dziennik-rozwoju-"+now()+".csv",data:csv()});post("Tabela zapisana.")}catch(e){post(bladP(e))}},
  async wczytaj(v){const s=U.sh,d=s.d;if(d.trwa)return;d.trwa="Wczytuję...";drawS();const r=await importuj(d.plik,+v,post);if(U.sh===s)U.sh=null;drawS();go();toast("Wczytano: "+r.n+" "+pl(r.n,"pole","pola","pól")+"."+(r.zle?" Zdjęcia, których nie udało się wczytać: "+r.zle+".":""),r.cofnij,20000)}
};
document.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(b){if(!b.disabled)A[b.dataset.a]?.(b.dataset.v,b);return}
  const c=e.target.closest("[data-cap]");if(c){const f=c.closest(".fig"),p=f&&(f.querySelector(".cap")||f.appendChild(Object.assign(document.createElement("p"),{className:"cap"})));if(p)p.textContent=c.dataset.cap}});
document.addEventListener("input",e=>{const f=e.target.dataset?.in;if(f&&U.sh)U.sh.d[f]=e.target.value});
document.addEventListener("change",e=>{if(e.target.id==="f-plik"&&e.target.files[0])plikW(e.target.files[0]);else if(e.target.id==="f-foto"&&e.target.files[0]){const f=e.target.files[0];foto={file:f,url:URL.createObjectURL(f)};drawS()}else if(e.target.type==="date"&&U.sh)drawS()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&U.sh)zam();if(e.key==="Enter"&&e.target.matches(".wb"))e.target.click()});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&U.seen!==now()){U.seen=now();U.sel=now();if(!U.sh)render()}if(document.hidden)flush()});
let pyt=false;
onData=(c,g)=>{if(!U.demo||c==="ustawienia")render();if(g&&!start()&&!U.demo&&!U.sh&&!pyt){pyt=true;openS("start")}};
window.claude?.hot?.snapshot?.(()=>({...U,sh:U.sh?.n==="kopia"?null:U.sh}));
const boot=d=>{if(d?.tab)Object.assign(U,d);render();if(U.sh)drawS();connect()};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
}
