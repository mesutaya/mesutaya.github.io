/* ================= IMMERSJA (Gra 2): towarzysze, losy, śmierć, echa, schemat rozdziału ================= */
// Grafiki: nazwy plików .webp leżących obok index.html. Brak nazwy = brak <img>, zero błędów 404.
const IMG_HAVE=['g2_okladka','g2_bohater','g2_kotaro','g2_gonza','g2_szwagier','g2_torikai','g2_mur','g2_nocne_lodzie','g2_po_tajfunie','g2_brama_kamakura','g2_matka','g2_mapa_hakata'];
const IMG_SON=['g2_bohater','g2_brama_kamakura','g2_mur','g2_nocne_lodzie','g2_po_tajfunie','g2_torikai'];
const IMG=(n,cls)=>IMG_HAVE.includes(n)&&!(IMG_SON.includes(n)&&typeof G!=='undefined'&&G&&G.run&&G.run.hero&&G.run.hero.sex!=='m')?`<img class="${cls||'scene'}" src="${n}.webp" alt="" loading="lazy">`:'';
const TIMED_S=10;
const SZW='Tanemitsu';

function initImm(r){
 r.comp={kotaro:{b:0,st:'alive'},gonza:{b:0,st:'alive'},szw:{b:0,st:'alive'},sp:{b:0,st:'alive'}};
 r.sp={n:r.hero.sex==='f'?pick(['Sukenori','Tadaie','Yoshimune']):pick(NAMES_F.filter(n=>n!==r.hero.n)),child:''};
 r.fl={front:0,apart:0,shield:0,foot:0,ownBoat:0,otherBoat:0,gonzaHome:0,mercy:0,hes:0,motherLetter:0,saved:0,motherN:0};
 r.dq=[];r.echo=[];r.lost=[];r.qs={};r.chap={};r.hurt=[];r.anc=r.anc||[];}
function ensureImm(r){if(r&&!r.comp)initImm(r);}
function bond(r,k,v){const c=r.comp[k];if(c)c.b=clamp(c.b+v,0,3);}
const alive=(r,k)=>r.comp[k].st!=='dead';
const spW=r=>T(r,'żona','mąż');

/* ---------- dziedzictwo z Gry 1 ---------- */
function ancInit(r,L){r.anc=(L&&Array.isArray(L.zmarli))?L.zmarli.slice(0,6):[];const d=r.anc.find(x=>x.pamiatka);r.ancM=null;if(!d)return;
 const it=d.pamiatka,b=(L&&L.boh)||'przodek',n=d.imie||'';let st;
 if(/Grot/.test(it))st=`Grot strzały spod Ikuty, 1184. Zabił ${n}, towarzysza ${b} z czasów, gdy obaj byli pachołkami. ${b} trzymał go w szkatułce z kadzidłem i mówił: „To nie trofeum. To rachunek.”`;
 else if(/konik-amulet/.test(it))st=`Drewniany konik na sznurku. ${n} marzył o własnym koniu i nigdy go nie miał. ${b} nosił konika na szyi do śmierci.`;
 else if(/Łuk/.test(it))st=`Stary łuk owinięty rattanem. Należał do ${n}, mentora ${b}. Co roku ktoś w rodzie zakłada nową cięciwę. Nikt nie pamięta, kto zaczął.`;
 else if(/Słomiany/.test(it))st=`Słomiany konik, krzywy, z jedną nogą za krótką. Uplótł go ${n}. Rozsypuje się, a nikt nie ma odwagi go naprawić.`;
 else if(/Sierp/.test(it))st=`Sierp ${n}. Ostrze starte do połowy. Wisi przy palenisku, chociaż nikt już nim nie żnie.`;
 else st=`${it}. Pamiątka po ${n}. ${b} nie mówił o niej wiele.`;
 if(!r.items.includes(it))r.items.unshift(it);r.ancM={it,st,n};
 r.echo.push({s:6,t:T(r,`Przed wymarszem wyjmujesz z ołtarza pamiątkę: ${it.toLowerCase()}. ${b} wrócił ze swojej wojny. Ty też musisz.`,`Przed wymarszem ludzi wyjmujesz z ołtarza pamiątkę: ${it.toLowerCase()}. Kładziesz ją zastępcy w dłoń. „Oddasz mi ją osobiście.”`)});
 r.echo.push({s:18,t:`Twoje dziecko pyta o ${it.toLowerCase()}. Opowiadasz o ${n}. Pierwszy raz od lat ktoś w tym domu wymawia to imię na głos.`});}

/* ---------- ciche sceny (więź) ---------- */
const QUIET={
 3:{who:'kotaro',t:'Syn starego sługi',img:'g2_kotaro',d:r=>`Do bramy przychodzi wdowa po słudze twojego ojca. Prowadzi chłopaka: chudy, trzynaście lat, łokcie jak u żurawia. „To Kotarō. Ojciec chciał, żeby służył twojemu rodowi.” Chłopak patrzy na twoje konie, nie na ciebie.`,
  th:r=>'„Ma ręce za długie na rękawy. Urośnie.”',
  ch:[{l:'Weź go ze sobą na straż i ucz od pierwszego dnia',s:'Kotarō to zapamięta',g:1,f:r=>{bond(r,'kotaro',1);return'Na wybrzeżu pokazujesz mu, jak trzymać wodze jedną ręką. Spada dwa razy. Za trzecim razem już się nie śmieje, tylko zaciska zęby. Wieczorem pyta, czy jutro też.';}},
   {l:'Niech na razie oporządza konie w stajni',f:r=>{r.rep=clamp(r.rep+1,0,100);return'Kotarō czyści konie lepiej niż ktokolwiek. Rzadko go widujesz. (reputacja +1 — stajnia w porządku)';}}]},
 4:{who:'sp',t:'List z domu',d:r=>`Straż na wybrzeżu. Piasek w ryżu, wiatr w uszach. Goniec przynosi list od ${r.sp.n}. Pismo drobne, ostrożne, papier pachnie dymem z waszego paleniska. „Śliwa zakwitła za wcześnie. Wszyscy mówią, że to znak. Nie wiem czego.”`,
  th:r=>'„Ten dym pachnie jak dom. Ile jeszcze?”',
  ch:[{l:'Odpisz długo, o wszystkim, co widzisz',g:1,f:r=>{bond(r,'sp',1);return`Piszesz przy latarni do północy. O mewach, o statkach kupców Song, o tym, że brakuje ci zapachu tego dymu. Rano oddajesz list gońcowi, zanim zdążysz się zawstydzić.`;}},
   {l:'Krótko: „Wszystko dobrze. Pilnuj spichrza”',f:r=>{r.roz+=1;return'Trzy znaki i pieczęć. Mądrze — goniec może zgubić list, a wróg go przeczytać. (rozwaga +1)';}}]},
 5:{who:'gonza',t:'Chorągiew',img:'g2_gonza',d:r=>`Wieczór przy ognisku. Gonza ceruje chorągiew z herbem rodu. Brakuje mu dwóch palców u lewej ręki, a mimo to igła chodzi równo. „Tę chorągiew niósł twój dziadek. Potem ja, za twoim ojcem. Ciężka, ale nie od materiału.”`,
  th:r=>'„Nigdy nie spytałem, skąd ma tę rękę.”'.replace('spytałem',T(r,'spytałem','spytałam')),
  ch:[{l:'Zapytaj o palce i posłuchaj do końca',g:1,f:r=>{bond(r,'gonza',1);return'Gonza śmieje się cicho. Młody był, na łodzi rybackiej, lina owinęła mu dłoń. „Morze bierze zawsze trochę. Lepiej dać mu palce niż całego człowieka.” Do późna opowiada o twoim ojcu.';}},
   {l:'Przejrzyj z nim zapasy na zimę',f:r=>{r.prov+=1;return'Liczycie worki. Gonza zna każdy. Jeden znajduje się za stajnią. (prowiant +1)';}}]},
 6:{who:'kotaro',t:'Słowo matki',d:r=>`Kotarō ma piętnaście lat i dostał po kimś starą zbroję dō-maru. Za dużą — płyty biją go po udach. Przy bramie stoi jego matka. Wsuwa mu za pas woreczek-amulet, który sama uszyła. Potem patrzy na ciebie: „Przyprowadź go z powrotem.”`,
  th:r=>'„Nie mogę tego obiecać. Ona wie, że nie mogę.”',
  ch:[{l:'„Obiecuję.” I ucz go trzymać się blisko ciebie',s:'Kosztuje 1 rozwagi, jeśli masz',g:1,f:r=>{bond(r,'kotaro',1);if(r.roz>0)r.roz--;return T(r,'Przez cały miesiąc Kotarō jeździ krok w krok za tobą. Uczysz go jednego: „Gdy coś huknie — patrz na mnie, nie na huk.”','Uczysz Kotarō i zastępcę jednego: „Gdy coś huknie — trzymajcie się razem. Nikt nie biegnie sam.” Kotarō powtarza to jak pacierz.');}},
   {l:'„Wojna nie zna obietnic” — i daj mu dobry nóż',f:r=>{r.arrows+=1;return'Matka kłania się bez słowa. Kotarō ogląda nóż w słońcu. Jest dumny. Ty nie patrzysz na matkę. (strzały +1)';}}]},
 8:{who:'szw',t:'Szwagier',d:r=>r.comp.szw.st==='hurt'?`${SZW}, brat ${r.sp.n}, leży z obandażowanym bokiem. Rana goi się źle, ale żart się go trzyma: „Mongołowie strzelają jak dzieci. Tylko dużo.” Potem poważnieje. „Widziałem, co robiłeś pod Hakatą. Powiem to każdemu.”`:`${SZW}, brat ${r.sp.n}, siedzi z tobą na werandzie. „Widziałem, co robiliśmy pod Hakatą. Jak trzeba będzie świadczyć — świadczę. Ale świadek musi żyć, pamiętaj.” Śmieje się.`,
  th:r=>'„Bez niego nikt mi nie uwierzy.”',
  ch:[{l:'Poproś, żeby spisał świadectwo, póki pamięta',g:1,f:r=>{bond(r,'szw',1);r.docs++;return`${SZW} pisze powoli, bo boli go ręka. Imiona, miejsce, godzina. Pieczęć. „Teraz nawet jak mnie zabraknie, coś zostanie.” (pisma +1)`;}},
   {l:'Napijcie się sake i nie mówcie o wojnie',f:r=>{bond(r,'szw',1);return`Do późna wspominacie, jak ${r.sp.n} jako dziecko wpadł${T(r,'a','')} do stawu z karpiami. ${SZW} płacze ze śmiechu. Potem po prostu płacze.`;}}]},
 11:{who:'sp',t:'Dziecko',d:r=>`Trzeci miesiąc 1276. Rozkaz budowy muru przyszedł tego samego dnia co goniec z domu: ${T(r,`${r.sp.n} urodziła`,'urodziłaś')} dziecko. Syn. Ma pięści zaciśnięte jak do łuku.`,
  th:r=>T(r,'„Mur albo dom. Nie da się być w dwóch miejscach.”','„Pierwszy krzyk i od razu rozkaz z Kamakury. Witaj na świecie.”'),
  ch:[{l:T({hero:{sex:'m'}},'Jedź do domu na kilka dni',''),lf:'Zostań w domu kilka dni, zanim pojedziesz na mur',s:'reputacja −2',g:1,f:r=>{bond(r,'sp',1);r.sp.child='Tarō';r.rep=clamp(r.rep-2,0,100);return T(r,`Trzy dni jazdy w jedną stronę. Trzymasz syna i nie wiesz, co zrobić z rękami. ${r.sp.n} śmieje się z ciebie pierwszy raz od dwóch lat. Dajecie mu na imię Tarō.`,`Trzy dni leżysz z synem przy piersi. ${r.sp.n} siedzi obok i liczy jego palce, jakby mogło ich ubyć. Dajecie mu na imię Tarō.`)+' (reputacja −2)';}},
   {l:'Mur nie poczeka. Napisz, jak ma mieć na imię',f:r=>{r.sp.child='Tarō';r.rep=clamp(r.rep+2,0,100);return'Piszesz jedno słowo: Tarō. Przez cały dzień nosisz kamienie szybciej niż inni. Dowódca to widzi. (reputacja +2)';}}]},
 12:{who:'gonza',t:'Kto poniesie chorągiew',d:r=>alive(r,'kotaro')?'Gonza uczy Kotarō nieść chorągiew na wietrze. „Nie trzymaj jej. Prowadź ją. Jak konia.” Chłopak się chwieje, drzewce gnie się, ale stoi.':'Gonza siedzi przy grobie Kotarō z chorągwią na kolanach. „Miałem go nauczyć nieść ją na wietrze. Nie zdążyłem.”',
  ch:[{l:'Zostań i patrz',g:1,f:r=>{bond(r,'gonza',1);if(alive(r,'kotaro'))bond(r,'kotaro',1);return'Zachodzi słońce. Chorągiew łopocze nad piaskiem. Nikt nic nie mówi. Nie trzeba.';}},
   {l:'Zawołaj ich do pracy przy murze',f:r=>{r.rep=clamp(r.rep+1,0,100);return'Wracają do kamieni. Odcinek Higo rośnie. (reputacja +1)';}}]},
 13:{who:'kotaro',t:'Własny koń',d:r=>'Kotarō ma siedemnaście lat. Przy targu w Hakacie zatrzymuje się przed gniadym koniem z białą strzałką na czole. Nic nie mówi. Tylko głaszcze go po szyi tak długo, że handlarz zaczyna się uśmiechać.',
  th:r=>'„Pięć miar ryżu. Albo chłopak pieszo w pierwszym szeregu.”',
  ch:[{l:'Kup mu tego konia',s:'−5 ryżu, koń +1',g:1,need:r=>r.rice>=5,f:r=>{r.rice-=5;r.horses++;bond(r,'kotaro',1);return'Kotarō dostaje wodze i przez chwilę nie wie, co z nimi zrobić. Potem kłania się tak nisko, że prawie dotyka czołem kopyt. (koń +1)';}},
   {l:'„Zasłuż na niego”',f:r=>'Kotarō kiwa głową i odchodzi bez słowa. Następnego dnia czyści konie dwa razy dłużej.'}]},
 14:{who:'sp',t:'Strach',d:r=>`Zima. ${r.sp.n} nie śpi. Syn raczkuje już po macie. „Wrócą. Mówią, że tym razem przypłyną z pługami. Co my wtedy zrobimy?”`,
  ch:[{l:'Siedź z nią do świtu i mów, co planujesz'.replace('nią',T({hero:{sex:'m'}},'nią','nim')),lf:'Siedź z nim do świtu i mów, co planujesz',g:1,f:r=>{bond(r,'sp',1);return'Mówisz o murze, o łodziach, o zapasach w Dazaifu. Nie wszystko jest prawdą. Nad ranem oboje śpicie, z dzieckiem pośrodku.';}},
   {l:'„Mur nas obroni. Śpij”',f:r=>'Odwracasz się do ściany. Słyszysz, że nie śpi. Długo.'}]},
 15:{who:'szw',t:'Rachunki szwagra',d:r=>`${SZW} przyjeżdża z wiadomością: Kamakura znowu obcięła nagrody. „Siedem lat straży i muru za własny ryż. Mój syn zapyta, po co.”`,
  ch:[{l:'„Po to, żeby miał kogo pytać”',g:1,f:r=>{bond(r,'szw',1);return`${SZW} patrzy na ciebie długo. Potem się śmieje. „Dobrze. To mu powiem.”`;}},
   {l:'Policz z nim, ile was to kosztowało',f:r=>{r.roz+=1;return'Liczycie do północy. Wynik jest straszny i bardzo dokładny. (rozwaga +1)';}}]},
 16:{who:'gonza',t:'Stary sługa',d:r=>'Gonza kaszle nocami. Ręce ma pewne, ale wolniej wstaje. „Jeszcze raz poniosę chorągiew. Ostatni. Potem możesz mnie posadzić przy ogniu.”',
  th:r=>'„Morze bierze zawsze trochę — tak mówił.”',
  ch:[{l:'„Poniesiesz. Obok mnie”',s:'Gonza będzie w łodzi',g:1,f:r=>{bond(r,'gonza',1);return'Gonza prostuje się, jakby ubyło mu dwadzieścia lat. Tej nocy kaszle mniej.';}},
   {l:'„Zostaniesz w domu, przy dziecku”',s:'Gonza nie popłynie',f:r=>{r.fl.gonzaHome=1;return'Gonza długo milczy. Potem kłania się i oddaje drzewce Kotarō. Albo komuś innemu. Nie patrzy, komu.';}}]},
 18:{who:'sp',t:'Amulet',d:r=>`Przed wymarszem ${r.sp.n} zawiązuje ci${T(r,'',' — tobie, która zostajesz —')} przy pasie amulet z chramu. Syn trzyma się nogi i nie chce puścić.`,
  th:r=>'„Siedem lat czekania. A teraz wszystko w jeden miesiąc.”',
  ch:[{l:'Obiecaj, że wrócisz',g:1,f:r=>{bond(r,'sp',1);return'Obiecujesz. Oboje wiecie, ile warte są takie obietnice. Mimo to robi się lżej.';}},
   {l:'Nie obiecuj niczego. Przytul syna',f:r=>'Syn pachnie mlekiem i kurzem. Odstawiasz go na ziemię ostrożnie, jak naczynie.'}]}
};
function quietFor(r){if(r.hero.away)return null;const q=QUIET[r.s];if(!q||r.qs[r.s])return null;if(!alive(r,q.who))return null;
 if(q.who==='kotaro'&&r.s===13&&!alive(r,'kotaro'))return null;return q;}
function planOrQuiet(r){ensureImm(r);return quietFor(r)?'quiet':'plan';}
function goAfter(r){r.phase=r.after==='plan'?planOrQuiet(r):r.after;flushDeath(r);}
function quietChoose(i){const r=G.run,q=quietFor(r),c=q.ch[i];if(c.need&&!c.need(r))return false;r.qs[r.s]=1;r.qRes={t:q.t,txt:c.f(r)};r.phase='quietres';return true;}
const qLabel=(c,r)=>r.hero.sex==='f'&&c.lf?c.lf:lbl(c.l,r);

/* ---------- losy warunkowe (losowość ≤ 20%) ---------- */
function kotaroRisk(r){return kotaroRisk0(r)*lvKotMul(r);}
function kotaroRisk0(r){const F=r.fl,b3=r.comp.kotaro.b>=3;if((F.front&&F.apart)||(F.foot&&(F.front||F.apart)))return b3?.6:.8;if(F.foot)return b3?.1:.2;if(F.front||F.apart)return .15;return .04;}
function kotaroFate(r){const c=r.comp.kotaro;if(c.st!=='alive')return;const p=kotaroRisk(r),x=rr();
 if(x<p&&lvCare(r)){c.st='hurt';r.hurt.push('kotaro');r.ex.fate=1;r.ex.log.push(T(r,'Kotarō leży w piasku i nie oddycha. Wynosisz go na plecach za tarcze. Po drodze zaczyna kaszleć. Żyje.','Kotarō wraca na noszach, prawie martwy. Siedzisz przy nim trzy noce. Czwartego dnia prosi o wodę.'));return;}
 if(x<p){addDeath(r,'kotaro',T(r,'Torikai-gata, 10/20 1274 — w pierwszym szeregu','Torikai-gata, 10/20 1274 — wieść od zastępcy'));r.ex.fate=2;return;}
 if(p>=.15&&x<p+.3){c.st='hurt';r.hurt.push('kotaro');r.ex.fate=1;r.ex.log.push('Kotarō ranny w ramię. Żyje. Woreczek matki ma przecięty, ale go nie zgubił.');return;}
 r.ex.fate=0;}
function szwFate(r){const c=r.comp.szw;if(c.st!=='alive')return;const F=r.fl,x=rr();let p=0,h=.05;
 if(!F.shield){if(F.front){p=.8*lvSzwMul(r);h=.2;}else{p=0;h=.85;}}
 if(x<p&&lvCare(r)){c.st='hurt';r.hurt.push('szw');r.ex.fate2=1;r.ex.log.push(`${SZW} dostał strzałę pod żebra. ${T(r,'Ciągniesz go za tarcze i przyciskasz ranę do zmroku.','Opatrujesz go sama w obozie, noc po nocy.')} Żyje.`);return;}
 if(x<p){addDeath(r,'szw',T(r,'Hakata, 10/20 1274 — bez osłony','Hakata, 10/20 1274 — wieść od zastępcy'));r.ex.fate2=2;
  const d=r.ex.deed;if(d&&d.wit===SZW+' (szwagier)'){d.wit=null;r.ex.log.push(`Twój jedyny świadek, ${SZW}, nie żyje. Martwy świadek nie zezna.`);}return;}
 if(x<p+h){c.st='hurt';r.hurt.push('szw');r.ex.fate2=1;r.ex.log.push(`${SZW} dostał strzałę w bok. Żyje.`);return;}r.ex.fate2=0;}
function gonzaFate(r){const c=r.comp.gonza;if(c.st!=='alive')return;const F=r.fl;r.ex.fate=0;
 if(F.gonzaHome||r.ex.skip||r.ex.risk===0)return;const p=F.ownBoat?.04:(r.comp.gonza.b>=3?.6:.8)*lvGonzaMul(r),x=rr();
 if(x<p&&lvCare(r)){c.st='hurt';r.hurt.push('gonza');r.ex.fate=1;r.ex.log.push(T(r,'Gonza znika pod wodą. Skaczesz za nim w ciemność. Wyciągasz go za włosy, już bez tchu. Na brzegu wypluwa pół zatoki.','Gonza wraca wyłowiony z morza, siny. Grzejesz go przy ogniu do rana. Przeżywa.'));return;}
 if(x<p){addDeath(r,'gonza',T(r,'Shikanoshima, noc 1281 — na przeładowanej łodzi','Shikanoshima, noc 1281 — wieść od zastępcy').replace(' — na przeładowanej łodzi',F.ownBoat?' — w łodzi rodu':' — na przeładowanej łodzi'));r.ex.fate=2;return;}
 if(p>=.15&&x<p+.2){c.st='hurt';r.hurt.push('gonza');r.ex.fate=1;r.ex.log.push('Gonza wpadł do morza. Wyciągnęliście go za chorągiew.');}}
function kotaroSaves(r){if(!r.dead||r.ex.id!=='B1'||r.hero.sex!=='m')return;const c=r.comp.kotaro;if(c.b>=3&&c.st==='alive'&&rr()<.8){r.dead=0;r.fl.saved=1;c.st='hurt';r.hurt.push('kotaro');r.ex.log.push('Leżysz pod koniem. Ktoś ciągnie cię za pas po piasku, z dala od tarcz. To Kotarō. Ma krew na twarzy — nie swoją, mówi. Kłamie.');}}

/* ---------- śmierć w 3 krokach ---------- */
function addDeath(r,who,how){const D={who,how,s:r.s};r.comp[who].st='dead';
 D.n={kotaro:'Kotarō',gonza:'Gonza',szw:SZW}[who];D.role={kotaro:'młody sługa',gonza:'stary sługa ojca',szw:'szwagier'}[who];
 if(who!=='szw')r.men=Math.max(0,r.men-1);
 const it=MEMENTO[who](r);if(it&&!r.items.includes(it))r.items.push(it);D.item=it;
 r.lost.push(D);r.dq.push(who);chron(r,`${D.role} ${D.n} odchodzi. ${how}.`);}
const MEMENTO={kotaro:r=>'Woreczek-amulet Kotarō, przecięty',gonza:r=>'Chorągiew rodu z dziurą od strzały',szw:r=>`Pędzel ${SZW}, którym spisywał świadectwa`};
function flushDeath(r){if(r.dq&&r.dq.length&&!['death','deathres','end'].includes(r.phase)){r.deathRet=r.phase;r.phase='death';}}
const curDeath=r=>r.lost.find(d=>d.who===r.dq[0]);
const SCENE={
 kotaro:r=>{const F=r.fl,b=r.comp.kotaro.b;
  if(r.hero.sex==='m')return{m:`Kiedy dym opada, Kotarō siedzi na piasku, oparty o martwego konia. Ktoś inny. Nie jego. Zbroja, za duża, zsunęła mu się z ramienia. Jedną ręką ściska woreczek matki.${b>=2?' Patrzy na ciebie i próbuje wstać, bo pan nadjeżdża.':''} Potem już nie próbuje.`,
   th:F.foot?'„Szedł pieszo. Miałem o jednego konia za mało.”':F.front&&F.apart?'„Stanąłem na przedzie. A potem pojechałem sam. On pobiegł za mną.”':'„Obiecałem jego matce.”',war:1};
  return{m:`Zastępca wraca z oddziałem. Zsiada z konia wolno, jakby coś niósł. Podaje ci woreczek-amulet, przecięty strzałą. „Kotarō szedł w pierwszym szeregu. Nie zdążyłem go zawołać.”`,
   th:F.foot?'„Za mało koni. Ja liczyłam konie.”':'„Kazałam im stanąć na przedzie. Ja. Z Dazaifu, przy rachunkach.”',war:1};},
 gonza:r=>{const b=r.comp.gonza.b,own=r.fl.ownBoat;
  return{img:'g2_nocne_lodzie',m:(r.hero.sex==='m'?`${own?'Łódź rodu':'Cudza łódź, za ciężka od ludzi,'} przechyla się przy burcie statku. Z góry leci kamień. Gonza nie puszcza chorągwi — ani wtedy, ani w wodzie. Wyciągacie go za drzewce. Jest bardzo zimny.`:`Nad ranem zastępca przynosi chorągiew. Mokra, ciężka, z dziurą od strzały. „Gonza nie puścił jej do końca. Łódź była przeładowana. Wypadł przy burcie.”`)+(b>=2?' W pięści ma kawałek nici, którą cerował herb.':''),
   th:own?'„Mieliśmy własną łódź. I to nie wystarczyło.”':'„Gdybym kupił łódź… Osiem miar ryżu. Osiem.”'.replace('kupił',T(r,'kupił','kupiła')),war:1};},
 szw:r=>({m:`${SZW} leży w trawie za wydmą. Pancerz ma rozpięty — sam go rozpiął, żeby łatwiej oddychać. „Powiedz ${r.sp.n}… nie, nic nie mów. Sama wie.”`.replace('Sama wie',T(r,'Sama wie','Sam wie'))+' Śmieje się, krótko. Potem nic.',
  th:r.fl.front?'„Nikt go nie osłaniał. Byłem obok i patrzyłem na wroga, nie na niego.”'.replace('Byłem',T(r,'Byłem','Byłam')):'„On miał świadczyć o mnie. Kto teraz zaświadczy o nim?”',war:1})};
function farewells(r,d){const o=[['grob','Grób na wydmie, kamień zamiast stupy','Twoi ludzie to widzą'],['list',d.who==='kotaro'?'Kosmyk włosów i list do matki':'Kosmyk włosów i list do rodziny',d.who==='kotaro'?'Matka czeka przy drodze':'Ktoś musi im powiedzieć'],['nem','Nembutsu — dziesięć razy, cicho','Namu Amida Butsu. Wszystko przemija (mujō)']];
 if(r.hero.sex==='m')o.push(['zem','Zemsta: odszukaj tego, który strzelał','Zasługa, ale co potem?']);return o;}
function farewell(k){const r=G.run,d=curDeath(r);d.fw=k;let t='';const who=d.who;
 if(k==='grob')t=`Kopiecie płytki grób w piasku nad zatoką. Kładziesz kamień, bo nie macie nic innego. ${who==='gonza'?'Ktoś wbija obok drzewce bez chorągwi.':who==='kotaro'?'Naginatę kładziecie obok. Za długa, nawet tu.':''} `+fx(r,{l:2});
 if(k==='list'){t=`Obcinasz kosmyk włosów i zawijasz go w papier. List piszesz długo. Za każdym razem zaczynasz od „Nie cierpiał”. ${who==='kotaro'?'Goniec zawiezie go matce razem z woreczkiem. Przez czterdzieści dziewięć dni będzie palić kadzidło.':'Przez czterdzieści dziewięć dni w domu będzie się palić kadzidło.'} `+fx(r,{w:1});if(who==='kotaro')r.fl.motherLetter=1;}
 if(k==='nem')t='Namu Amida Butsu. Dziesięć razy. Słowa są cięższe niż strzały. Wszystko przemija — tak mówią mnisi. Nie wiesz, czy w to wierzysz. Ale ręce przestają ci drżeć. '+fx(r,{u:-4});
 if(k==='zem'){r.hero.bxp+=3;t='Szukasz go do wieczora wśród tarcz na plaży. Znajdujesz kogoś. Może to on. Wada spisuje głowę. Nie czujesz nic z tego, co miałeś poczuć. '+fx(r,{z:4});}
 ECHO[who](r,k).forEach(([n,tx])=>{if(r.s+n<=LAST_S)r.echo.push({s:r.s+n,t:tx});});
 r.dRes={n:d.n,t};r.phase='deathres';}
function deathNext(){const r=G.run;r.dq.shift();r.phase=r.deathRet;r.deathRet=null;flushDeath(r);}
const ECHO={
 kotaro:(r,k)=>[[k==='list'?1:2,k==='list'?'Matka Kotarō przysyła garść suszonych kasztanów. Bez listu. Wiesz, od kogo i dlaczego.':'Na straży ktoś woła „Kotarō!”. To inny chłopak, z sąsiedniego rodu. Odwracasz się za szybko.'],
  [4,k==='zem'?'Śni ci się twarz człowieka z plaży. Kotarō stoi w tym śnie obok, w za dużej zbroi, i milczy.':'Gniady koń z białą strzałką na czole stoi na targu w Hakacie. Nikt go nie kupuje.'],[8,'Twój syn bawi się drewnianą naginatą. Za długą. Ktoś mu ją wystrugał. Nie pytasz kto.']],
 gonza:(r,k)=>[[1,'Chorągiew z dziurą wisi nad ołtarzem. Przez dziurę po strzale przechodzi światło lampki.']],
 szw:(r,k)=>[[1,`${r.sp.n} czyta list o bracie trzy razy. Potem składa go na czworo i chowa do rękawa. Nosi go tam do zimy.`],[3,`Na budowie muru ktoś śmieje się jak ${SZW}. Ten sam krótki śmiech. Odkładasz kamień i długo nie możesz go podnieść.`]]};
const MOTHER=['Przy rozstajach stoi matka Kotarō. W dłoni trzyma woreczek-amulet, taki sam jak ten, który mu uszyła. Patrzy na ciebie i czeka, aż coś powiesz.','Matka Kotarō znów stoi przy drodze. Ludzie mówią, że przychodzi tu co dzień o zmierzchu.','Mijasz rozstaje. Matka Kotarō kłania się nisko. Nie pyta. To gorsze niż pytanie.','Przy drodze ktoś zostawił miskę ryżu i dwie pałeczki. Matka Kotarō siedzi obok na kamieniu.'];
function dueEchoes(r){const d=r.echo.filter(e=>e.s<=r.s&&!e.done);d.forEach(e=>e.done=1);const out=d.map(e=>e.t);
 if(r.comp.kotaro.st==='dead'&&!r.fl.motherLetter&&!r.hero.away){out.push(MOTHER[r.fl.motherN%MOTHER.length]);r.fl.motherN++;}return out;}
function timedOn(){return!G.meta.noLimit;}

/* ---------- co mogłem zrobić ---------- */
function whatIf(r,who){const F=r.fl,y=(ok,t)=>({ok:!!ok,t});
 if(who==='kotaro')return[y(!F.foot,'Mieć tyle koni, ilu ludzi — wtedy Kotarō jedzie konno, nie pieszo w pierwszym szeregu'),y(!F.front,'Nie stawać na przedzie pod Torikai-gata'),y(!F.apart,'Trzymać się razem przy pierwszym huku (bez samotnej szarży i bez wahania)'),y(r.comp.kotaro.b>=3,`Więź 3 — wtedy ma większą szansę przeżyć, a ${T(r,'ciebie wyciąga spod konia','do końca słucha rozkazów')} (była: ${r.comp.kotaro.b})`)];
 if(who==='gonza')return[y(F.ownBoat,'Kupić własną łódź przed 1281 (od 1276, 8 ryżu)'),y(F.gonzaHome,'Albo zostawić Gonzę w domu (cicha scena, lato 1279)'),y(r.comp.gonza.b>=3,`Więź 3 — mniejsze ryzyko na cudzej łodzi (była: ${r.comp.gonza.b})`)];
 if(who==='szw')return[y(F.shield,'Pod Hakatą osłaniać towarzysza i trzymać się razem'),y(!F.front,'Nie stawać na przedzie pod Torikai-gata — bez osłony tam się ginie')];
 return[];}

/* ---------- schemat rozdziału ---------- */
const BAT_L=['Chwała','Porządna walka','Zamęt','Klęska'];
function chapRows(r,id){const rows=[];
 EXP[id].steps.forEach((st,i)=>{const k=id+'.'+i;if(st.merit)return;if(st.battle){rows.push({k,o:BAT_L});return;}
  const o=st.ch.map(c=>{const t=lbl(c.l,r).replace(/[„”]/g,'');return t.length>24?t.slice(0,22)+'…':t;});if(st.timed)o.push('Wahanie');rows.push({k,o});});
 if(id==='B1'){rows.push({k:'B1.f',o:['Kotarō żyje','Kotarō ranny','Kotarō ginie']});rows.push({k:'B1.g',o:[SZW+' żyje',SZW+' ranny',SZW+' ginie']});}
 if(id==='B2')rows.push({k:'B2.f',o:['Gonza żyje','Gonza ranny','Gonza ginie']});return rows;}
function recPath(r,k,o){if(r.ex){r.ex.path=r.ex.path||[];r.ex.path.push(k+':'+o);}}
function closeChapter(r){const id=r.ex.id,p=(r.ex.path||[]).slice();if(id==='B1'){p.push('B1.f:'+(r.ex.fate||0));p.push('B1.g:'+(r.ex.fate2||0));}if(id==='B2')p.push('B2.f:'+(r.ex.fate||0));
 r.chap[id]=p;G.meta.found=G.meta.found||{};const f=G.meta.found[id]=G.meta.found[id]||[];p.forEach(x=>{if(!f.includes(x))f.push(x);});r.chapNew=id;}
function chapterHTML(r,id){const rows=chapRows(r,id),mine=r.chap[id]||[],found=(G.meta.found||{})[id]||[];let tot=0,got=0,h='';
 rows.forEach((row,ri)=>{if(ri)h+='<div class="carr">↓</div>';h+='<div class="crow">';
  row.o.forEach((lab,oi)=>{const key=row.k+':'+(lab==='Wahanie'?'h':oi);tot++;const my=mine.includes(key),fd=found.includes(key);if(fd)got++;h+=`<span class="cn ${my?'my':fd?'fd':''}">${my||fd?esc(lab):'?'}</span>`;});h+='</div>';});
 return`<div class="chap"><div class="row"><b style="flex:3">Schemat rozdziału</b><span class="tag" style="flex:0 0 auto">odkryte ${got}/${tot}</span></div>${h}<p class="xs mut">Złote — twoja droga. Szare — odkryte w innych partiach. „?” — tego jeszcze nie widziałeś.</p></div>`;}

/* ---------- myśli u bramy Adachiego ---------- */
function gateThought(r){const d=r.lost.filter(x=>x.s<=8);if(d.length)return`„${d.map(x=>x.n).join(', ')}. Czy oni też czekają w kolejce do tej bramy? Czy ktoś zapisze ich imiona?”`;
 return r.comp.szw.st==='hurt'?`„${SZW} jeszcze kuleje. Gdybym wrócił${T(r,'','a')} z niczym, jak mu spojrzę w oczy?”`:'„Za tą bramą siedzi człowiek, który nie widział Hakaty. Muszę mu ją opowiedzieć tak, żeby zobaczył.”';}

/* ---------- ROD2: pamięć ---------- */
function memLegacy(r){return{zmarli:r.lost.map(d=>({imie:d.n,kto:d.role,jak:d.how,pamiatka:d.item||'',pozegnanie:d.fw||''})),towarzysze:{Kotaro:r.comp.kotaro.st,Gonza:r.comp.gonza.st,szwagier:r.comp.szw.st,szwagierImie:SZW,malzonek:r.sp.n,dziecko:r.sp.child||''}};}

/* ---------- przerywniki: lata, które mijają ---------- */
function gapText(r){const k=r.comp&&alive(r,'kotaro'),g=r.comp&&alive(r,'gonza')&&!r.fl.gonzaHome,c=r.sp&&r.sp.child,y=yearOf(r.s)-yearOf(Math.max(0,r.s-1));
 const M={2:'Mijają dwa lata. Posłowie chana przychodzą i odchodzą bez odpowiedzi. Dwa razy żęliście ryż; raz grad zbił połowę pola. Pieczęć rodu przestała ci ciążyć w dłoni.',
  15:`Półtora roku przy murze i na straży. Kamienie, ulewy, znowu kamienie.${c?` ${c} chodzi już sam i boi się mew.`:''}${k?' Kotarō ma dziewiętnaście lat. Zbroja przestała być za duża.':''}`,
  16:`Kolejny rok na straży. Kupcy Song znikają z Hakaty jeden po drugim.${g?' Gonza coraz częściej siada bliżej ognia.':''}`,
  17:`Jeszcze jeden rok. Mur trzeba łatać po każdej burzy.${c?` ${c} liczy już do dziesięciu — na kamieniach muru.`:''}`,
  18:`Wiosna 1281. Siedem lat od Hakaty.${k?' Kotarō ma dwadzieścia dwa lata, własnego konia i dwóch ludzi pod sobą. Woreczek matki nosi nadal.':''}${r.lost.length?` Na ołtarzu stoją tabliczki: ${r.lost.map(d=>d.n).join(', ')}.`:''}`};
 return y>=1&&M[r.s]?M[r.s]:null;}
