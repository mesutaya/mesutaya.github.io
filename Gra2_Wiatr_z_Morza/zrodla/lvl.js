/* ================= ROZWÓJ POSTACI (Gra 2): 5 umiejętności, dziedzictwo z ROD1, wieczory, cechy ================= */
// Jak w Grze 1: postęp ukryty, gracz widzi nazwę poziomu, kropki i cechy (zakładka Ród). Umiejętności otwierają opcje, nie podnoszą rangi.
const SK=['luk','cialo','ziemia','oko','slowo'];
const SK_N={luk:'Łuk',cialo:'Ciało',ziemia:'Ziemia',oko:'Oko',slowo:'Słowo'};
const SK_I={luk:'🏹',cialo:'💪',ziemia:'🌾',oko:'👁',slowo:'🗣'};
const LV_XP=[6,12,18,26,36];
const LV_N={
 luk:['Nie strzela','Napina łuk','Trafia w cel','Strzela z siodła','Pewna ręka','Łucznik, o którym mówią'],
 cialo:['Wątłe','Wytrwałe','Zniesie drogę','Twarde','Niezmordowane','Jak dąb'],
 ziemia:['Nie zna ziemi','Zna pory','Czyta księgi spichrza','Dobry gospodarz','Liczy na wojnę','Mistrz posiadłości'],
 oko:['Nieuważne','Zauważa','Pamięta twarze','Widzi ślady','Czyta ludzi','Nic nie umknie'],
 slowo:['Milczy przed możnymi','Mówi grzecznie','Liczy i spisuje','Pisze pisma','Wysłuchane','Dowódca słucha']};
const TRAITS={
 luk:{3:[['oddech','Spokojny oddech','W bitwie twój oddział walczy pewniej.'],['siodlo','Strzał z siodła','Czyn z koniem w oddziale waży więcej (zasługa za czyn +3).']],
      5:[['strzal','Strzał, o którym mówią','W Hakacie i Dazaifu mówią o tobie (reputacja +6).'],['nauczyciel','Ręka nauczyciela','Twoi ludzie strzelają lepiej (bitwa +0,3). Ród będzie uczył łuku następnych.']]},
 cialo:{3:[['skora','Twarda skóra','W bitwie rzadziej giniesz.'],['droga','Długa droga','Do Kamakury idziesz o suchym ryżu i noclegach pod niebem (podróż kosztuje 3 ryżu zamiast 6).']],
      5:[['niezlomny','Niezłomny','Raz w bitwie przeżyjesz to, czego nie powinno się przeżyć.'],['opieka','Opieka nad rannymi','Towarzysz śmiertelnie ranny w bitwie częściej przeżyje.']]},
 ziemia:{3:[['pogoda','Nos do pogody','Żniwa dają więcej (+15% jesienią).'],['spichrz','Dobry spichrz','Prowiant psuje się wolniej (2% zamiast 5%).']],
      5:[['gospodarz','Gospodarz','Posiadłość rośnie, gdy wieś jest spokojna.'],['wies','Spokojna wieś','Niepokój wsi spada o 3 co porę.']]},
 oko:{3:[['straz','Oko na morze','Twoja straż liczy się za jednego człowieka więcej.'],['twarze','Pamięć twarzy','Przed Adachim odrzucasz jeszcze jedną złą odpowiedź.']],
      5:[['nicnie','Nic nie umknie','Przy śladach widzisz, które mogą być mylące („?”).'],['ludzie','Czytasz ludzi','Plotki częściej mówią prawdę, a oskarżyć możesz już przy jednym śladzie.']]},
 slowo:{3:[['opowiesc','Dobra opowieść','Przy najbliższym raporcie pisarz dopisuje linijkę (+3, raz).'],['list','Listy do krewnych','Krewni odpisują: od razu jedno pismo więcej.']],
      5:[['glos','Głos u możnych','W Kamakurze słuchają cię dłużej (+1 w petycji).'],['pismo','Pismo','Każdy spisany czyn od razu ma pisemne potwierdzenie.']]}};
const lvTrait=id=>{for(const k in TRAITS)for(const v in TRAITS[k]){const t=TRAITS[k][v].find(x=>x[0]===id);if(t)return t;}return null;};

/* ---------- dziedzictwo z ROD1 (bohater Gry 1 ma w 1221 roku 54 lata — to pradziad spod Uji) ---------- */
// cecha przodka → co ród przechował do 1268
const INH={
 nauczyciel:{k:'luk',x:6,t:'Ręka nauczyciela → w rodzie od dziecka strzela się na wale: zaczynasz z lepszym Łukiem (+1 poziom).'},
 strzal:{k:'luk',x:2,t:'Strzał, o którym mówią → w Higo wciąż opowiadają o przodku (reputacja +3).',f:r=>{r.rep=clamp(r.rep+3,0,100);}},
 oddech:{k:'luk',x:2},lowca:{k:'luk',x:2},
 skora:{k:'cialo',x:2},dzien:{k:'cialo',x:2},zadwoje:{k:'cialo',x:2},niezlomny:{k:'cialo',x:2},
 pogoda:{k:'ziemia',x:2},ziarno:{k:'ziemia',x:2},woda:{k:'ziemia',x:2},
 gospodarz:{k:'ziemia',x:2,t:'Gospodarz → ziarno siewne przekazywane z ojca na syna (ryż +3).',f:r=>{r.rice+=3;}},
 noce:{k:'oko',x:2},twarze:{k:'oko',x:2},nicnie:{k:'oko',x:2},ludzie:{k:'oko',x:2},
 opowiesc:{k:'slowo',x:2},targ:{k:'slowo',x:2},
 glos:{k:'slowo',x:2,t:'Głos u pana → stare rody z Sagami pamiętają wasze imię (list polecający w Kamakurze).'},
 pismo:{k:'slowo',x:2,t:'Pismo → w skrzyni rodu leżą spisane listy przodka (pisma +1).',f:r=>{r.docs++;}}};
const G1TR={oddech:'Spokojny oddech',lowca:'Oko łowcy',strzal:'Strzał, o którym mówią',nauczyciel:'Ręka nauczyciela',skora:'Twarda skóra',dzien:'Długi dzień',niezlomny:'Niezłomny',zadwoje:'Siła za dwoje',pogoda:'Nos do pogody',ziarno:'Ręka do ziarna',gospodarz:'Gospodarz',woda:'Woda w suszy',noce:'Czujne noce',twarze:'Pamięć twarzy',nicnie:'Nic nie umknie',ludzie:'Czytasz ludzi',opowiesc:'Dobra opowieść',targ:'Targ',glos:'Głos u pana',pismo:'Pismo'};
const lvAnc=r=>r.leg&&r.leg.u?r.leg.u:null;
const ancF=r=>!!(r.leg&&r.leg.plec==='f');
const ancHas=(r,id)=>!!(r.lv&&r.lv.inh&&r.lv.inh.cechy.includes(id));
function ancTop(U){let b=null;SK.forEach(k=>{if((U[k]||0)>=3&&(b===null||(U[k]||0)>(U[b]||0)))b=k;});return b;}

const gateK=r=>r.hero.sex==='f'?'slowo':'luk';
const ageOf=r=>18+yearOf(r.s)-1268;
function rawLv(x){let n=0;LV_XP.forEach(t=>{if(x>=t)n++;});return n;}
// Łuk i Ciało poziom 5 dopiero po pierwszej bitwie (doświadczenie, nie wiek)
// limit doświadczenia (dorosły): Łuk/Ciało poz. 4 dopiero po pierwszej bitwie, poz. 5 od 1277
function lvCap(r,k){if(k!=='luk'&&k!=='cialo')return 5;if(!(r.lv&&r.lv.bat))return 3;return yearOf(r.s)>=1277?5:4;}
const lvOf=(r,k)=>r&&r.lv?r.lv.l[k]:0;
const hasT=(r,id)=>!!(r&&r.lv&&r.lv.cechy.includes(id));
function syncBow(r){r.hero.bow=r.lv.l[gateK(r)];}
function lvXp(r,o){if(!r||!r.lv)return;for(const k in o)r.lv.xp[k]+=o[k];}

function lvStart(r,L){const f=r.hero.sex==='f',xp={luk:f?0:6,cialo:f?0:6,ziemia:f?6:0,oko:0,slowo:f?6:0};
 const g=gateK(r);if(r.hero.bow)xp[g]=Math.max(xp[g],LV_XP[r.hero.bow-1]);
 const U=L&&L.umiejetnosci&&typeof L.umiejetnosci==='object'?L.umiejetnosci:null;
 const inh={cechy:[],top:null,lines:[]};
 if(U){if(r.leg){r.leg.u=U;r.leg.plec=L.plec||'m';}const top=ancTop(U);
  if(top){xp[top]+=3;inh.top=top;inh.lines.push(`Nauka rodu: ${SK_N[top]} — ${L.boh||'przodek'} ${L.plec==='f'?'uczyła':'uczył'} tego dzieci, a one swoje.`);}
  (Array.isArray(U.cechy)?U.cechy:[]).forEach(id=>{const h=INH[id];if(!h)return;inh.cechy.push(id);xp[h.k]+=h.x;if(h.f)h.f(r);
   inh.lines.push(h.t||`${G1TR[id]||id} → ślad w rodzie: ${SK_N[h.k]} przychodzi ci łatwiej.`);});}
 r.lv={xp,l:{luk:0,cialo:0,ziemia:0,oko:0,slowo:0},cechy:[],q:[],eve:'rest',bat:0,inh,capd:{},niez:0,opow:0};r.hero.e=100;
 SK.forEach(k=>r.lv.l[k]=Math.min(rawLv(xp[k]),lvCap(r,k)));syncBow(r);}
// stary zapis (przed v4): umiejętność bramkowa z hero.bxp, reszta ≈ 1 pkt na porę
function ensureLv(r){if(r&&r.hero&&r.hero.e==null)r.hero.e=100;if(!r||r.lv)return;const s=r.s||0,b=Math.max(r.hero.bxp||0,r.hero.bow?LV_XP[r.hero.bow-1]:0);
 const xp={};SK.forEach(k=>xp[k]=s);xp[gateK(r)]=Math.max(s,b);
 if(r.hero.e==null)r.hero.e=100;r.lv={xp,l:{luk:0,cialo:0,ziemia:0,oko:0,slowo:0},cechy:[],q:[],eve:'rest',bat:r.s>=7?1:0,inh:{cechy:[],top:null,lines:[]},capd:{},niez:0,opow:0,seen:r.hero.bxp||0};
 SK.forEach(k=>r.lv.l[k]=Math.min(rawLv(xp[k]),lvCap(r,k)));syncBow(r);}
// stare źródła r.hero.bxp (ćwiczenie, bitwa, rozwaga, zemsta) zasilają umiejętność bramkową
function lvPull(r){const b=r.hero.bxp||0;if(r.lv.seen==null)r.lv.seen=b;const d=b-r.lv.seen;if(d>0)r.lv.xp[gateK(r)]+=d;r.lv.seen=b;}
function lvRecalc(r){ensureLv(r);lvPull(r);SK.forEach(k=>{const raw=rawLv(r.lv.xp[k]),cap=lvCap(r,k),nl=Math.min(raw,cap),ol=r.lv.l[k];
  for(let v=ol+1;v<=nl;v++){r.lv.q.push({k,v,bat:!!(r.lv.capd[k]&&v===nl)});chron(r,`${SK_N[k]}: ${LV_N[k][v]}.`);}
  r.lv.l[k]=Math.max(ol,nl);r.lv.capd[k]=raw>cap?1:0;});syncBow(r);}

/* ---------- siły i wieczory ---------- */
const FCOST={guard:25,train:25,estate:20,docs:15,rest:0},EVE_COST=15,REGEN=30;
const szwOut=r=>!!(r.my&&(r.my.wrong.includes('szw')||(r.my.k==='szw'&&['kara','odciecie'].includes(r.my.reac))));
function EVE(r){return{
 rest:{n:'Odpoczynek',s:'bez kosztu sił',g:{}},
 gonza:{n:'Gonza: konie, łodzie i stare wojny',s:'Ciało, Ziemia, Oko · więź · −15 sił',g:{cialo:1,ziemia:1,oko:1},b:'gonza'},
 szw:{n:`${SZW}: pismo i świadectwa`,s:'Słowo, Oko · więź · −15 sił',g:{slowo:2,oko:1},b:'szw'},
 mentor:{n:`Mentor ${r.mentor}: łuk z siodła i mowa przed dowódcą`,s:'Łuk, Słowo · −15 sił',g:{luk:2,slowo:1}}};}
function lvEveOpts(r){if(r.hero.away)return[];ensureImm(r);const o=['rest'];if((r.hero.e==null?100:r.hero.e)<20)return o;
 if(alive(r,'gonza')&&!r.fl.gonzaHome)o.push('gonza');if(alive(r,'szw')&&!szwOut(r))o.push('szw');o.push('mentor');return o;}

/* ---------- przyrosty w porze ---------- */
function lvSeason(r,lines){ensureLv(r);const f=r.hero.sex==='f',h=r.hero;if(h.e==null)h.e=100;
 if(r.ex){const hurt=r.ex.tier===3;lvXp(r,f?{ziemia:1,slowo:1}:{cialo:2+(hurt?2:0)});r.lv.bat=(r.lv.bat||0)+1;h.e-=30+(hurt&&!f?20:0);}
 else if(h.away){lvXp(r,{cialo:1,oko:1});h.e-=10;}
 else{const low=h.e<10,G0={guard:{oko:2,cialo:1},train:f?{ziemia:1}:{},estate:{ziemia:2,slowo:1},docs:{slowo:2,oko:1}}[r.focus]||{};
  const g={};for(const k in G0)g[k]=low?Math.ceil(G0[k]/2):G0[k];lvXp(r,g);if(low&&r.focus!=='rest'&&lines)lines.push('😮‍💨 Brak sił: ta pora dała ci mniej, niż mogła.');
  h.e-=FCOST[r.focus]||0;if(r.focus==='rest')h.e+=25;
  const E=EVE(r),ev=r.lv.eve||'rest';if(ev!=='rest'&&lvEveOpts(r).includes(ev)){const e=E[ev];lvXp(r,e.g);h.e-=EVE_COST;
   if(e.b&&r.comp[e.b]&&r.comp[e.b].b<2&&!(r.my&&r.my.ch>=7)&&rr()<.2)bond(r,e.b,1);
   if(lines)lines.push(`🌙 Wieczory: ${e.n.toLowerCase()} (siły −${EVE_COST}).`);}}
 if(r.wall>(r.lv.wall||0)){lvXp(r,{cialo:1});r.lv.wall=r.wall;}
 h.e=clamp(h.e+REGEN,0,100);r.lv.eve='rest';lvRecalc(r);}

/* ---------- liczby dla logiki ---------- */
const lvBat=r=>(hasT(r,'oddech')?.3:0)+(hasT(r,'nauczyciel')?.3:0);
const lvDeathMul=r=>r.hero.sex==='m'&&hasT(r,'skora')?.6:1;
function lvSave(r){if(r.hero.sex!=='m'||!hasT(r,'niezlomny')||r.lv.niez)return false;r.lv.niez=1;chron(r,'Niezłomny: przeżywasz to, czego nie powinno się przeżyć.');return true;}
function lvCare(r){const p=(hasT(r,'opieka')?.4:0)+(r.hero.sex==='m'&&lvOf(r,'cialo')>=4?.2:0);return p>0&&rr()<p;}
const lvKotMul=r=>r.hero.sex==='m'?(lvOf(r,'luk')>=4?.75:1):(lvOf(r,'slowo')>=4?.8:1);
const lvInc=(r,sz)=>(hasT(r,'pogoda')&&sz===2?1.15:1);
const lvTheft=r=>lvOf(r,'ziemia')>=4?.5:1;
const lvUnrest=r=>(lvOf(r,'ziemia')>=3?-2:0)+(hasT(r,'wies')?-3:0);
const lvGuard=r=>hasT(r,'straz')&&(r.guard>0||r.focus==='guard')?1:0;
const lvSpoil=r=>hasT(r,'spichrz')?.98:.95;
const lvRumor=r=>hasT(r,'ludzie')||lvOf(r,'oko')>=4?.8:lvOf(r,'oko')>=2?.65:.55;
const lvTrack=r=>lvOf(r,'oko')>=4?.9:.75;
const lvAccMin=r=>hasT(r,'ludzie')?1:2;
const lvTough=r=>lvOf(r,'cialo')>=3;
const lvLetter=r=>(r.leg&&r.leg.ranga>=3)||lvOf(r,'slowo')>=4||ancHas(r,'glos');
const lvPet=r=>hasT(r,'glos')?1:0;
const lvPetOpts=r=>Math.max(1,3-(lvOf(r,'slowo')>=3?1:0)-(hasT(r,'twarze')?1:0));
const lvGonzaMul=r=>lvOf(r,'ziemia')>=3?.7:1;
const lvSzwMul=r=>lvOf(r,'oko')>=3?.6:1;
const lvMeritHalf=r=>lvOf(r,'slowo')>=2?.75:.5;

/* ---------- ciche sceny awansu ---------- */
const LV_SC={
 luk:[null,
  ['Strzała przestaje tańczyć na cięciwie. Leci prosto, choć jeszcze nie tam, gdzie trzeba.','Prosto to już coś.'],
  ['Na wale za posiadłością trafiasz w deskę trzy razy z rzędu. Ludzie przestają rozmawiać.','Niech patrzą. Niech wiedzą, za kim idą.'],
  ['Strzelasz z siodła, w kłusie, w słomiany cel po lewej ręce. Koń nie zwalnia. Ty też nie.','Tak walczy się na wschodzie. Tak walczył pradziad.'],
  ['Wiatr od zatoki znosi strzałę. Poprawiasz dłoń, zanim zdążysz pomyśleć.','Ręka wie pierwsza. Głowa tylko potwierdza.'],
  ['W Hakacie ktoś przy ogniu opowiada o łuczniku z {wies}. Dopiero po chwili rozumiesz, że o tobie.','Przy murze nie ma sławy. Jest tylko następna strzała.']],
 cialo:[null,
  ['Po całym dniu w drodze do Dazaifu zsiadasz z konia bez niczyjej pomocy.','Kiedyś nogi odmawiały.'],
  ['Nosisz worki do spichrza razem z ludźmi. Wieczorem nie musisz siadać.','Pan, który nosi worek, ma ludzi, którzy nie uciekają.'],
  ['Ulewa na straży, trzy noce prawie bez snu. Czwartej stoisz tak samo jak pierwszej.','Zimno jest. Ale ja jestem {twardszy|twardsza} niż zimno.'],
  ['Gorączka po ranie mija szybciej, niż zapowiadał mnich z chramu. Wstajesz po tygodniu.','Ciało pamięta, ile jeszcze musi unieść.'],
  ['Idziesz pieszo z Higo do Dazaifu i z powrotem prawie bez odpoczynku. Młodsi odpadają jeden po drugim.','Ojciec mówił: droga jest krótka dla tego, kto ma po co wrócić.']],
 ziemia:[null,
  ['Zarządca pokazuje ci księgę danin. Rozumiesz połowę. To więcej niż wczoraj.','Ziemia to nie tylko pole. To też liczby.'],
  ['Po kolorze liści poznajesz, które pole w {wies} pije za mało wody.','Ryż mówi. Trzeba tylko patrzeć.'],
  ['Przeliczasz spichrz sam, worek po worku. Zgadza się z księgą co do garści — i wiesz, ilu ludzi wyżywi do żniw.','Wojna zaczyna się w spichrzu.'],
  ['Starszy wsi przychodzi zapytać o siew. Pyta ciebie, nie zarządcę.','Kiedy to się stało?'],
  ['Patrzysz na chmury nad zatoką i wiesz, czy jutro ludzie pójdą w pole, czy na wał.','Niebo jest jak twarz. Trzeba ją znać od dziecka.']],
 oko:[null,
  ['Zauważasz, że koń posłańca z Dazaifu utyka, zanim zauważy to stajenny.','Wystarczyło spojrzeć.'],
  ['W tłumie w Hakacie poznajesz kupca, który pół roku temu sprzedawał strzały za podwójną cenę.','Ludzie nie wiedzą, że się ich pamięta.'],
  ['Na piasku przy straży widzisz ślad kilu. Ktoś przybił nocą i odpłynął przed świtem.','Morze zaciera ślady. Ale nie wszystkie i nie od razu.'],
  ['Zarządca mówi „dobrze”. Słyszysz, że znaczy to „jeszcze nie wiem”.','Słowa to połowa. Reszta jest w rękach.'],
  ['Wchodzisz do sali w Dazaifu i od razu wiesz, kto się z kim kłócił przed chwilą.','Nic nie umyka. Czasem {wolałbym|wolałabym} nie widzieć.']],
 slowo:[null,
  ['Mówisz do pisarza Shōniego pełnym zdaniem, nie patrząc w podłogę.','Ręce mi się nie trzęsą. Tylko trochę.'],
  ['Liczysz ludzi, konie i kołczany do spisu szybciej niż pisarz. Nie mylisz się ani razu.','On liczy na palcach. Ja w głowie.'],
  ['{Sam|Sama} piszesz list do krewnych: imiona, daty, kto widział. Pędzel jeszcze się chwieje, ale znaki stoją.','Co nie spisane, tego nie było.'],
  ['Na naradzie u Shōniego mówisz krótko. Dowódca kiwa głową i robi tak, jak {powiedziałeś|powiedziałaś}.','{Powiedziałem|Powiedziałam} to na głos. Przy wszystkich.'],
  ['Kiedy mówisz, w sali milkną rozmowy. Nawet pisarze odkładają pędzle.','Słowo waży. Trzeba je nosić ostrożnie.']]};
const BAT_SC='Pierwsza bitwa nauczyła cię więcej niż lata ćwiczeń.',YR_SC='Lata przy murze i na straży zrobiły swoje.';
const fem=(r,s)=>s.replace(/\{wies\}/g,r.village).replace(/\{([^|}]*)\|([^}]*)\}/g,(_,m,f)=>r.hero.sex==='f'?f:m);
function lvScene(r){const it=r.lv&&r.lv.q[0];if(!it)return null;const sc=LV_SC[it.k][it.v];
 return{k:it.k,v:it.v,t:`${SK_N[it.k]} · ${LV_N[it.k][it.v]}`,d:fem(r,(it.bat?(it.v===5?YR_SC:BAT_SC)+' ':'')+sc[0]),th:fem(r,sc[1]),tr:(it.v===3||it.v===5)?TRAITS[it.k][it.v]:null};}
function lvDue(r){return!!(r&&r.lv&&r.lv.q.length&&!r.dead&&r.phase!=='end');}
function lvChoose(id){const r=G.run,it=r.lv.q.shift();
 if(it&&(it.v===3||it.v===5)){const ok=TRAITS[it.k][it.v].map(x=>x[0]);if(!ok.includes(id))id=ok[0];
  r.lv.cechy.push(id);chron(r,`Cecha: ${lvTrait(id)[1]}.`);if(id==='strzal')r.rep=clamp(r.rep+6,0,100);if(id==='list')r.docs++;}
 if(!r.lv.q.length)_afterReportLv();}

/* ---------- wpięcia ---------- */
const _newRunLv=newRun;newRun=function(o){_newRunLv(o);lvStart(G.run,parseLeg(o.code));};
const _execSeasonLv=execSeason;execSeason=function(){const r=G.run;ensureLv(r);const before=r.rep2;_execSeasonLv();const L=r.rep2&&r.rep2!==before?r.rep2.lines:null;lvSeason(r,L);};
const _afterReportLv=afterReport;afterReport=function(){const r=G.run;if(lvDue(r)){r.phase='lvl';return;}_afterReportLv();};
const _solvePzLv=solvePz;solvePz=function(){const r=G.run,k=r.pz&&r.pz.k;const t=_solvePzLv();lvXp(r,k==='pack'?{ziemia:1}:{oko:1});return t;};
const _clueLv=clue;clue=function(r,o){lvXp(r,{oko:1});return _clueLv(r,o);};
const _petEndLv=petEnd;petEnd=function(r){_petEndLv(r);lvXp(r,{slowo:2});};
const _buyLv=buy;buy=function(k,d){const ok=_buyLv(k,d);const r=G.run;if(ok&&d>0&&r.lv&&r.lv.buyS!==r.s){r.lv.buyS=r.s;lvXp(r,{ziemia:1});}return ok;};
const _meritLv=meritChoice;meritChoice=function(r,i){const t=_meritLv(r,i);lvXp(r,{slowo:1});return t;};
const _legacyLv=legacy;legacy=function(r){ensureLv(r);const s=_legacyLv(r);try{const o=b64d(s.slice(5));o.umiejetnosci=lvLegacy(r);return'ROD2.'+b64e(o);}catch(e){return s;}};
function lvLegacy(r){const o={};SK.forEach(k=>o[k]=r.lv.l[k]);o.cechy=r.lv.cechy.slice();o.nauka=r.lv.inh.top||null;return o;}
