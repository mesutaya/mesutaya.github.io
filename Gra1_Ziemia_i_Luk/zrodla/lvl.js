/* ================= ROZWÓJ POSTACI: 5 umiejętności, wiek, wieczory, cechy ================= */
// Postęp ukryty: gracz widzi tylko nazwę poziomu, kropki i cechy (zakładka Ród).
const SK=['luk','cialo','ziemia','oko','slowo'];
const SK_N={luk:'Łuk',cialo:'Ciało',ziemia:'Ziemia',oko:'Oko',slowo:'Słowo'};
const SK_I={luk:'🏹',cialo:'💪',ziemia:'🌾',oko:'👁',slowo:'🗣'};
const LV_XP=[6,12,18,26,36]; // próg poziomu 1..5 (pierwsze trzy = stary łuk 6 pkt/poziom)
const LV_N={
 luk:['Nie trzyma cięciwy','Napina łuk','Trafia w słomę','Strzela z marszu','Pewna ręka','Łucznik, o którym mówią'],
 cialo:['Wątłe','Wytrwałe','Nosi pełny kosz','Twarde','Niezmordowane','Jak dąb'],
 ziemia:['Patrzy na pole','Zna pory','Czyta wodę','Dobry gospodarz','Wie, co powie niebo','Mistrz pola'],
 oko:['Nieuważne','Zauważa','Pamięta twarze','Widzi ślady','Czyta ludzi','Nic nie umknie'],
 slowo:['Milczy przed panem','Mówi grzecznie','Liczy worki','Pisze imiona i liczby','Wysłuchane','Pan słucha']};
const TRAITS={
 luk:{3:[['oddech','Spokojny oddech','W bitwie strzelasz pewniej.'],['lowca','Oko łowcy','W lesie przynosisz więcej jedzenia (+2).']],
      5:[['strzal','Strzał, o którym mówią','Wada dopisuje ci zasługę (+6).'],['nauczyciel','Ręka nauczyciela','Twój ród będzie uczył łuku następnych.']]},
 cialo:{3:[['skora','Twarda skóra','Rany goją się szybciej (+15 sił przy zdrowieniu).'],['dzien','Długi dzień','Praca kosztuje cię mniej sił (−5).']],
      5:[['niezlomny','Niezłomny','Raz w bitwie przeżyjesz to, czego nie powinno się przeżyć.'],['zadwoje','Siła za dwoje','W polu robisz więcej (+1).']]},
 ziemia:{3:[['pogoda','Nos do pogody','Tajfun zabiera mniej ryżu.'],['ziarno','Ręka do ziarna','Przy żniwach odkładasz +1 ziarna.']],
      5:[['gospodarz','Gospodarz','Co wiosnę pole jest lepsze (+10%).'],['woda','Woda w suszy','Susza nie zwiększa pracy w polu.']]},
 oko:{3:[['noce','Czujne noce','Czuwanie przy progu nie kosztuje sił.'],['twarze','Pamięć twarzy','Na pytania zarządcy odrzucasz od razu dwie złe odpowiedzi.']],
      5:[['nicnie','Nic nie umknie','Przy śladach widzisz, które mogą być mylące („?”).'],['ludzie','Czytasz ludzi','Możesz wskazać winnego już przy jednym śladzie.']]},
 slowo:{3:[['opowiesc','Dobra opowieść','Przy najbliższym spisie zasług mówisz tak, że pisarz dopisuje linijkę (+3, raz).'],['targ','Targ','Słoma przynosi więcej ryżu (+30%).']],
      5:[['glos','Głos u pana','Raz możesz poprosić pana o łaskę (+8).'],['pismo','Pismo','List z wyprawy dodaje rodzinie sił (+5).']]}};
const EVE={
 rest:{n:'Odpoczynek wieczorem',s:'bez kosztu'},
 m_luk:{n:'Mentor: łuk',s:'−10 sił',g:{luk:3}},
 m_slowo:{n:'Mentor: mowa przed panem',s:'−10 sił',g:{slowo:3}},
 heiji:{n:'Z Heijim: biegi i łuk',s:'−10 sił',g:{cialo:2,luk:1}},
 father:{n:'Ojciec: pole i woda',s:'−10 sił',g:{ziemia:3}}};

function initLv(r,migr){const xp={luk:0,cialo:0,ziemia:0,oko:0,slowo:0};
 if(migr){const b=r.hero.bxp||0,s=r.s||0;SK.forEach(k=>xp[k]=s);xp[r.hero.sex==='f'?'slowo':'luk']=Math.max(s,b);}
 r.lv={xp,l:{luk:0,cialo:0,ziemia:0,oko:0,slowo:0},cechy:[],q:[],eve:'rest',seen:r.hero.bxp||0,glos:0,niez:0};
 SK.forEach(k=>r.lv.l[k]=Math.min(rawLv(xp[k]),lvCap(r,k)));syncBow(r);}
function ensureLv(r){if(r&&!r.lv)initLv(r,1);}
const ageOf=r=>13+Math.floor((r.s||0)/4);
function lvCap(r,k){if(k!=='luk'&&k!=='cialo')return 5;const a=ageOf(r);return a<=14?2:a<=16?3:a<=17?4:5;}
function rawLv(x){let n=0;LV_XP.forEach(t=>{if(x>=t)n++;});return n;}
const lvOf=(r,k)=>r.lv?r.lv.l[k]:0;
const hasT=(r,id)=>!!(r.lv&&r.lv.cechy.includes(id));
const gateK=r=>r.hero.sex==='f'?'slowo':'luk';
function syncBow(r){r.hero.bow=r.lv.l[gateK(r)];}
function lvXp(r,o){if(!r.lv)return;for(const k in o)r.lv.xp[k]+=o[k];}
// stare źródła r.hero.bxp (ćwiczenie, bitwy, ciche sceny) zasilają umiejętność „bramkową”
function lvPull(r){const d=(r.hero.bxp||0)-r.lv.seen;if(d>0)r.lv.xp[gateK(r)]+=d;r.lv.seen=r.hero.bxp||0;}
function lvRecalc(r){ensureLv(r);lvPull(r);SK.forEach(k=>{const raw=rawLv(r.lv.xp[k]),cap=lvCap(r,k),nl=Math.min(raw,cap),ol=r.lv.l[k];
  for(let v=ol+1;v<=nl;v++){const age=r.lv.capd&&r.lv.capd[k]&&v===nl;r.lv.q.push({k,v,age:!!age});chron(r,`${SK_N[k]}: ${LV_N[k][v]}.`);}
  r.lv.l[k]=nl;r.lv.capd=r.lv.capd||{};r.lv.capd[k]=raw>cap?1:0;});syncBow(r);}

/* ---------- przyrosty z pracy i wieczoru (wywoływane w execSeason) ---------- */
function lvEveOpts(r){const o=['rest'];if(r.hero.away||r.family[0].sick||r.family[0].e<20)return o;
 if(r.s>=1&&r.comp.mentor.st!=='dead'){o.push('m_luk','m_slowo');}
 if(r.comp.heiji.st!=='dead'&&r.s>=1)o.push('heiji');
 const f=r.family[1];if(f.alive&&!f.sick)o.push('father');return o;}
function lvSeason(r,lines){ensureLv(r);const h=r.family[0];
 if(!r.hero.away&&!h.sick){const a=r.assign[0]||'rest',G0={field:{ziemia:3},lord:{slowo:1,oko:1},forest:{cialo:2,oko:1},craft:{ziemia:1,slowo:1},bow:{cialo:1},rest:{}}[a];lvXp(r,G0||{});
  const ev=r.lv.eve;if(ev&&ev!=='rest'&&lvEveOpts(r).includes(ev)){lvXp(r,EVE[ev].g);h.e=clamp(h.e-10,0,100);r.hero.e=h.e;
   if(ev==='heiji'&&rr()<.3)bond(r,'heiji',1);if(ev==='father'&&rr()<.3)bond(r,'father',1);if(ev.startsWith('m_')&&rr()<.25)bond(r,'mentor',1);
   lines.push(`🌙 Wieczór: ${EVE[ev].n.toLowerCase()} (siły −10).`);}}
 r.lv.eve='rest';lvRecalc(r);}
function lvBattle(r){lvXp(r,{cialo:2,oko:1});if(r.family[0].sick)lvXp(r,{cialo:3});}
function lvWorkCost(r,m,a){return m.id===0&&a!=='rest'&&hasT(r,'dzien')?5:0;}
function lvRestBonus(r,m){return m.id===0&&lvOf(r,'cialo')>=2&&(r.assign[0]||'rest')==='rest'?5:0;}
function lvBase(r,m,a){return m.id===0&&a==='field'&&hasT(r,'zadwoje')?1:0;}

/* ---------- ziemia ---------- */
function lvTyphoonPre(r){if(r.s%4===2&&r.lv&&r.lv.typh==null)r.lv.typh=rr()<.2?1:0;}
function lvTyphoonLoss(r){return hasT(r,'pogoda')?.85:lvOf(r,'ziemia')>=2?.78:.7;}
function lvDrought(r){return hasT(r,'woda')?1:lvOf(r,'ziemia')>=3?1.2:1.4;}

/* ---------- losy towarzyszy ---------- */
function lvHeijiMul(r){return lvOf(r,'oko')>=3?.7:1;}
function lvHeijiCarry(r){return r.hero.sex==='m'&&r.ex&&lvOf(r,'cialo')>=3&&rr()<.4;}
function lvMentorMinus(r){let d=0;if(r.hero.sex==='m'){if(r.fl.near&&lvOf(r,'luk')>=4)d+=.1;}else{if(lvOf(r,'oko')>=3)d+=.2;if(lvOf(r,'slowo')>=4)d+=.1;}return d;}

/* ---------- ciche sceny awansu ---------- */
const LV_SC={
 luk:[null,
  ['Cięciwa przestaje ciąć palce. Przez chwilę po prostu trzymasz ją napiętą.','Jeszcze nie strzał. Ale już nie zabawa.'],
  ['Strzała wchodzi w słomianą kukłę tam, gdzie {chciałeś|chciałaś}. Nikt nie widział.','Jeszcze raz. Żeby wiedzieć, że to nie przypadek.'],
  ['Strzelasz w marszu, po trzech krokach, bez zatrzymania. Mentor nie mówi nic, tylko podaje następną strzałę.','On nigdy niczego nie podaje dwa razy.'],
  ['Wiatr od morza znosi strzałę. Poprawiasz rękę, zanim zdążysz o tym pomyśleć.','Ręka wie pierwsza. Głowa tylko potwierdza.'],
  ['Ktoś przy ognisku mówi o łuczniku spod {wies}. Dopiero po chwili rozumiesz, że o tobie.','Dziadek się śmiał, że nie umie naciągnąć łuku. Szkoda, że nie widzi.']],
 cialo:[null,
  ['Wracasz z lasu z pełnym koszem i nie musisz siadać przy progu.','Kiedyś {siadałem|siadałam}.'],
  ['Matka zdejmuje ci kosz z pleców i waży go w rękach. Unosi brwi.','Ciężki. A ja nawet nie {zauważyłem|zauważyłam}.'],
  ['Upadasz na kamienistym zboczu i wstajesz, zanim ktoś zdąży podać rękę.','Boli. Pomyślę o tym wieczorem.'],
  ['Po całym dniu przy wale idziesz jeszcze po wodę. Ojciec patrzy za tobą długo.','On tak chodził, kiedy był młody.'],
  ['Niesiesz rannego na plecach przez pół dnia. Dopiero w obozie czujesz nogi.','{Mógłem|Mogłam} nieść dalej. To dziwne uczucie.']],
 ziemia:[null,
  ['Wiesz, kiedy zalać rozsadnik, zanim ojciec zdąży powiedzieć.','Niby nic. A jednak.'],
  ['Po kolorze liścia poznajesz, które poletko pije za mało.','Ryż mówi. Trzeba tylko patrzeć.'],
  ['Przesuwasz kamień w rowie o dwie dłonie i woda idzie tam, gdzie trzeba.','Ojciec przez lata robił to inaczej. Nie mówi nic. Rano przesuwa swój.'],
  ['Sąsiad przychodzi zapytać, kiedy sadzić. Pyta ciebie, nie ojca.','Kiedy to się stało?'],
  ['Wieczorem patrzysz na chmury nad Sagami i wiesz, co będzie jutro.','Niebo jest jak twarz. Trzeba ją znać od dziecka.']],
 oko:[null,
  ['Zauważasz, że koń pana utyka, zanim zauważy to stajenny.','Wystarczyło spojrzeć.'],
  ['Twarz posłańca z zeszłej pory poznajesz w tłumie przy bramie.','Ludzie nie wiedzą, że się ich pamięta.'],
  ['Na ścieżce widzisz ślad sandała. Wiesz, czyj, po tym, jak stąpa na piętę.','Każdy chodzi po swojemu. Każdy coś zostawia.'],
  ['Zarządca mówi „dobrze”. Słyszysz, że znaczy to „jeszcze nie wiem”.','Słowa to połowa. Reszta jest w rękach.'],
  ['Wchodzisz do dworu i od razu wiesz, kto się kłócił przed chwilą.','Nic nie umyka. Czasem {wolałbym|wolałabym} nie widzieć.']],
 slowo:[null,
  ['Mówisz do zarządcy pełnym zdaniem, nie patrząc w ziemię.','Ręce mi się nie trzęsą. Tylko trochę.'],
  ['Liczysz worki szybciej niż pisarz i nie mylisz się ani razu.','On liczy na palcach. Ja w głowie.'],
  ['Pisarz pokazuje ci kilka znaków: imiona, liczby, słowo „ryż”. Piszesz je patykiem w piasku do zmroku.','Moje imię wygląda jak trzy źdźbła i kamień.'],
  ['Pan pyta o zdanie służbę. Mówisz krótko. Pan kiwa głową i robi tak, jak {powiedziałeś|powiedziałaś}.','{Powiedziałem|Powiedziałam} to na głos. Do pana.'],
  ['Kiedy mówisz, w dworze milkną rozmowy.','Słowo waży. Trzeba je nosić ostrożnie.']]};
const AGE_SC={luk:'Minął rok. Ręce dorosły do cięciwy, którą od dawna znały.',cialo:'Minął rok. Ciało dogoniło to, czego dawno się nauczyło.'};
const fem=(r,s)=>s.replace(/\{wies\}/g,r.village).replace(/\{([^|}]*)\|([^}]*)\}/g,(_,m,f)=>r.hero.sex==='f'?f:m);
function lvScene(r){const it=r.lv.q[0];if(!it)return null;const sc=LV_SC[it.k][it.v];
 return{k:it.k,v:it.v,t:`${SK_N[it.k]} · ${LV_N[it.k][it.v]}`,d:fem(r,(it.age?AGE_SC[it.k]+' ':'')+sc[0]),th:fem(r,sc[1]),tr:(it.v===3||it.v===5)?TRAITS[it.k][it.v]:null};}
function lvDue(r){return r.lv&&r.lv.q.length?'lvl':null;}
function lvChoose(id){const r=G.run,it=r.lv.q.shift();if(id&&it){r.lv.cechy.push(id);const t=[].concat(...Object.values(TRAITS[it.k])).find(x=>x[0]===id);chron(r,`Cecha: ${t[1]}.`);
  if(id==='strzal')r.zas+=6;}
 if(!r.lv.q.length){r.lvRet=null;afterReport();}}
function lvTrait(id){for(const k in TRAITS)for(const v in TRAITS[k]){const t=TRAITS[k][v].find(x=>x[0]===id);if(t)return t;}return null;}

/* ---------- oko w tajemnicy: drobny, prawdziwy ślad przy oglądaniu daru ---------- */
const OKO_T={mentor:'Węzeł na sznurze jest ciasny, z pętlą na kciuk. Tak wiąże się rzemienie przy kołczanie.',
 steward:'W rogu worka ktoś zatarł popiołem znak. Pod popiołem widać kreskę, jaką znaczy się worki w spichrzu dworu.',
 monk:'W splocie sznura tkwi źdźbło z płaszcza z trawy. Worek pachnie kadzidłem.',
 mother:'Węzeł ma dwa okrążenia i luźny koniec. Tak matka wiąże pęczki rozsady.',
 village:'Ziarno w worku pochodzi z trzech różnych pól: część drobna, część jasna, część z plewami.'};

/* ---------- dziedzictwo ---------- */
function lvLegacy(r){ensureLv(r);const o={};SK.forEach(k=>o[k]=r.lv.l[k]);o.cechy=r.lv.cechy.slice();return o;}
