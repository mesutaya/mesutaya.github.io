/* ================= IMMERSJA: towarzysze, losy, śmierć, echa, schemat rozdziału ================= */
// Grafiki: wpisz tu nazwy plików .webp leżących obok index.html (np. 'g1_heiji'). Brak = brak <img>, zero błędów 404.
const IMG_HAVE=['g1_bohater','g1_heiji','g1_mentor','g1_okladka','g1_fujigawa_noc','g1_ichinotani_po','g1_puste_miejsce','g1_mapa_miura'];
// Na tych obrazach jest Tarō (syn) — córce ich nie pokazujemy.
const IMG_SON=['g1_bohater','g1_fujigawa_noc','g1_ichinotani_po'];
const IMG=(n,cls)=>IMG_HAVE.includes(n)&&!(IMG_SON.includes(n)&&G&&G.run&&G.run.hero&&G.run.hero.sex!=='m')?`<img class="${cls||'scene'}" src="${n}.webp" alt="" loading="lazy">`:'';
const TIMED_S=10;

function initImm(r){
 r.comp={heiji:{b:0,st:'alive'},mentor:{b:0,st:'alive'},sib:{b:0},father:{b:0},mother:{b:0,st:'alive'}};
 r.fl={sandals:0,tog:0,charge:0,near:0,hes:0,sibFever:0,fatherFever:0,cold:0,fatherW:0,prep4:0};
 r.dq=[];r.echo=[];r.lost=[];r.qs={};r.chap={};r.hurt=[];initLv(r,0);}
function ensureImm(r){if(r&&!r.comp){initImm(r);if(r.s>1)r.qs[1]=1;}if(r&&r.comp&&!r.comp.mother)r.comp.mother={b:0,st:'alive'};if(r&&!r.my)initMy(r);ensureLv(r);}
function bond(r,k,v){const c=r.comp[k];if(c)c.b=clamp(c.b+v,0,3);}
const sibM=r=>r.family[3],fatM=r=>r.family[1];
const sibIsF=r=>sibM(r).role.includes('siostra');

/* ---------- ciche sceny (więź) ---------- */
const practiceCh=(n)=>[
 {l:r=>T(r,'„Chodź, postrzelamy, póki widno”','„Pokażę ci, jak tamować krew ziołami”'),s:'Kosztuje twoje siły',g:1,f:r=>{r.fl.tog++;bond(r,'heiji',1);r.family[0].e=clamp(r.family[0].e-8,0,100);
  return T(r,['Strzelacie do snopka słomy, aż palce bolą od cięciwy. Heiji trafia raz na pięć i cieszy się jak dziecko.','Heiji strzela już lepiej. Uczysz go oddychać przed strzałem, tak jak uczył cię mentor.','Trzecia strzała Heijiego wbija się obok twojej. Patrzy na ciebie, jakby dostał konia.','Strzelacie w milczeniu. Heiji pyta tylko: „Będziemy blisko siebie, prawda?”'][n],
   ['Pokazujesz mu krwawnik i babkę. Heiji wącha liście i kicha. Śmiejecie się oboje.','Heiji powtarza nazwy ziół jak modlitwę. Myli dwie. Poprawiasz.','Heiji zawiązuje opatrunek na twoim przedramieniu. Za mocno. Ale dobrze.','„Gdybym sam musiał…” — zaczyna Heiji. „To dasz radę” — mówisz.'][n]);}},
 {l:r=>T(r,'„Nie dziś. Jestem zmęczony”','„Nie dziś. Mam spichrz na głowie”'),f:r=>{r.family[0].e=clamp(r.family[0].e+5,0,100);return'Heiji wzrusza ramionami i idzie sam. Słyszysz go jeszcze długo, jak nuci za stodołą.';}}];
const QUIET={
 1:{who:'heiji',t:'Pieśni przy taue',d:r=>`Ostatnie sadzenie w dolinie, spóźnione poletka sąsiadów. Cała wieś w błocie po kolana, ludzie z ${r.village} i z sąsiedniej wsi, ramię w ramię. Bęben wybija rytm. Chudy chłopak z wyszczerbionym zębem zaczyna pieśń — o żurawiu, który zgubił drogę do domu. To Heiji. Od tego lata będziecie razem służyć w dworze pana.`,
  th:r=>'„Błoto chłodzi łydki. Plecy już bolą, a to dopiero trzeci rząd.”',
  ch:[{l:'Podejmij pieśń, zwrotka za zwrotką',s:'Heiji to zapamięta',g:1,f:r=>{bond(r,'heiji',1);return'Śpiewacie na zmianę, a cała grobla odpowiada refrenem. Wieczorem Heiji mówi: „Masz głos jak wrona. Ale dobrą wronę.”';}},
   {l:'Pracuj w milczeniu, rzędy muszą być równe',f:r=>{r.field.q=clamp(r.field.q+.04,.3,1.3);return'Twoje rzędy są najrówniejsze na całej grobli. Heiji śpiewa dalej, już nie do ciebie. (pole +4%)';}}]},
 3:{who:'sib',t:'Słomiany konik',d:r=>`Zima. Przy palenisku ${sibM(r).n} plecie ze słomy konika. Krzywego, z jedną nogą za krótką. „Dla ciebie. Na wojnę.”`,
  th:r=>'„Dym gryzie w oczy. A może nie dym.”',
  ch:[{l:'Pomóż dokończyć konika i opowiedz o dworze',g:1,f:r=>{bond(r,'sib',1);return`Do późna plececie razem. Konik dostaje grzywę. ${sibM(r).n} zasypia z nim w ręku.`;}},
   {l:'„Nie mam czasu na zabawki. Pleć sandały”',f:r=>{r.rice+=0.5;return`${sibM(r).n} odkłada konika pod matę i bierze się za sandały. (ryż +0,5)`;}}]},
 6:{who:'heiji',t:'Po żniwach',d:r=>T(r,'Ścierń na polach, dym z ognisk. Heiji czeka przy miedzy z pożyczonym łukiem. „Pan mówi, że na wiosnę mogą nas zabrać. Nauczysz mnie?”','Ścierń na polach. Heiji przychodzi do spichrza z rozciętą dłonią. „Pan mówi, że na wiosnę mogą nas zabrać. Nauczysz mnie opatrywać?”'),ch:practiceCh(0)},
 9:{who:'heiji',t:'Znowu taue',d:r=>T(r,'Drugie lato przy taue. Heiji śpiewa pieśń o żurawiu, ale słowa ma nowe — o gniadym koniu. Po pracy znowu przynosi łuk.','Drugie lato przy taue. Heiji śpiewa o gniadym koniu. Po pracy znajduje cię w dworze. „Te zioła… pokażesz jeszcze raz?”'),ch:practiceCh(1)},
 10:{who:'mentor',t:'Blizna spod Hōgen',d:r=>`Stary ${r.mentor} siedzi przy bramie i ostrzy groty. Blizna przez policzek bieleje na zimnie. „Hōgen. Dwadzieścia cztery lata temu. Mój pan zginął, bo ja patrzyłem na łupy.”`,
  ch:[{l:'Usiądź i słuchaj do końca',g:1,f:r=>{bond(r,'mentor',1);return`Mówi długo. O ogniu w stolicy, o panu, który osłonił go własnym koniem. Na koniec: „Stój blisko pana. Zawsze blisko.” Pierwszy raz mówi do ciebie po imieniu.`;}},
   {l:'Grzecznie się ukłoń i wróć do pracy',f:r=>{r.zas+=1;return`${r.mentor} kiwa głową i wraca do grotów. Zarządca widzi, że pracujesz. (zasługa +1)`;}}]},
 11:{who:'father',t:'Ojciec przy ogniu',d:r=>`Śnieg za drzwiami. Ojciec, ${fatM(r).n}, naprawia motykę i nagle mówi: „Mój ojciec też chciał, żebym poszedł do dworu. Wolałem pole. Ty nie musisz wybierać jak ja.”`,
  ch:[{l:'„Opowiedz o dziadku”',g:1,f:r=>{bond(r,'father',1);return'Ojciec opowiada do późna. O dziadku, który przeżył trzy głody i pochował dwoje dzieci. „Ziarno siewne jest święte. Pamiętaj.”';}},
   {l:'Zmień temat na pracę na wiosnę',f:r=>'Ojciec milknie i wraca do motyki. Plan na wiosnę jest dobry.'}]},
 12:{who:'heiji',t:'Wiosna 1183',d:r=>T(r,'Heiji ma już własny łuk — sam go zrobił z bambusa, krzywy, ale celny. „Sprawdźmy, kto lepszy.”','Heiji przynosi ci garść krwawnika z gór. „Zebrałem sam. Dobrze?”'),ch:practiceCh(2)},
 13:{who:'sib',t:'Pomysł na grobli',d:r=>`${sibM(r).n} pokazuje ci, jak przełożyć kamienie w grobli, żeby woda nie podmywała brzegu. „Widziałem u rybaków.”`.replace('Widziałem',sibIsF(r)?'Widziałam':'Widziałem'),
  ch:[{l:'Zróbcie to razem, od razu',g:1,f:r=>{bond(r,'sib',1);r.field.q=clamp(r.field.q+.03,.3,1.3);return'Grobla trzyma. Rodzeństwo chodzi dumne do wieczora. (pole +3%)';}},
   {l:'„Grobla jest dobra, jak jest”',f:r=>'Rodzeństwo wzrusza ramionami.'}]},
 14:{who:'heiji',t:'Sen o koniu',d:r=>T(r,'Jesień 1183. Mówią, że na wiosnę pójdą wszyscy. Heiji opowiada, że śnił mu się gniady koń, który nie chciał przejść przez rzekę.','Jesień 1183. Na wiosnę pójdą wszyscy ludzie pana. Heiji opowiada sen o koniu, który nie chciał przejść przez rzekę.'),ch:practiceCh(3)},
 15:{who:'heiji',sex:'f',t:'Sandały na drogę',d:r=>'Zima przed wymarszem. Heiji pokazuje ci podeszwy: dziury na wylot. „Dojdę. Stopy mam z kamienia.”',
  ch:[{l:'Uplecie mu dwie pary nowych sandałów',s:'Kosztuje twoje siły',g:1,f:r=>{r.fl.sandals=1;bond(r,'heiji',1);r.family[0].e=clamp(r.family[0].e-8,0,100);return'Plecie do północy przy łuczywie. Heiji wkłada sandały i tupie w klepisko. „Teraz dojdę do samego Kioto.”';}},
   {l:'„Zarządca da ci nowe”',f:r=>'Zarządca nie dał. Heiji nie prosił.'}]},
};
QUIET[15].alt={who:'mentor',sex:'m',t:'Cięciwy',d:r=>`Przed wymarszem ${r.mentor} sprawdza twoje cięciwy. Jedną zrywa w palcach. „Ta pęknie przy trzeciej strzale. Zapamiętaj: wszystko sprawdzasz sam.”`,
 ch:[{l:'Poproś, żeby nauczył cię skręcać cięciwy',g:1,f:r=>{bond(r,'mentor',1);r.prep=(r.prep||0)+1;return'Skręcacie konopie do świtu. Masz trzy zapasowe cięciwy. (lepsze przygotowanie)';}},
  {l:'Kup nową na targu',f:r=>'Cięciwa z targu wygląda dobrze. '+fx(r,{r:-1})}]};
function quietFor(r){if(r.hero.away)return null;let q=QUIET[r.s];if(!q||r.qs[r.s])return null;
 if(q.sex&&q.sex!==r.hero.sex)q=q.alt;if(!q)return null;
 if(q.who==='heiji'&&r.comp.heiji.st!=='alive')return null;if(q.who==='mentor'&&r.comp.mentor.st==='dead')return null;
 if(q.who==='sib'&&!sibM(r).alive)return null;if(q.who==='father'&&!fatM(r).alive)return null;return q;}
function planOrQuiet(r){ensureImm(r);return quietFor(r)?'quiet':(myDue(r)||'plan');}
function goAfter(r){r.phase=r.after==='plan'?planOrQuiet(r):r.after;flushDeath(r);}
function quietChoose(i){const r=G.run,q=quietFor(r);r.qs[r.s]=1;r.qRes={t:q.t,txt:q.ch[i].f(r)};r.phase='quietres';}

/* ---------- losy warunkowe (losowość ≤ 20%) ---------- */
function heijiRisk(r){return heijiRisk0(r)*lvHeijiMul(r);}
function heijiRisk0(r){const F=r.fl,tog=F.tog>=2;if(F.charge||(!F.sandals&&!tog))return .85;if(!F.sandals||!tog)return .2;return .05;}
function heijiFate(r){const c=r.comp.heiji;if(c.st!=='alive')return;const p=heijiRisk(r),x=rr();
 if(x<p&&lvHeijiCarry(r)){c.st='hurt';r.hurt.push('heiji');r.fl.carried=1;chron(r,'Heiji ciężko ranny pod Ichi-no-Tani. Wyniesiono go z pola na plecach.');if(r.ex){r.ex.fate=1;r.ex.log.push(T(r,'Heiji pada. Bierzesz go na plecy i niesiesz przez piasek, aż ktoś odbiera ci go przy łodziach. Żyje.','Heiji żyje.'));}return;}
 if(x<p){addDeath(r,'heiji',T(r,'Ikuta-no-mori, 1184 — strzała','Ichi-no-Tani, 1184 — wieść z wojska'));if(r.ex)r.ex.fate=2;return;}
 if(p>=.15&&x<p+.35){c.st='hurt';r.hurt.push('heiji');chron(r,'Heiji ranny pod Ichi-no-Tani. Kuleje, ale żyje.');if(r.ex){r.ex.fate=1;r.ex.log.push('Heiji dostał strzałę w udo. Żyje.');}return;}
 if(r.ex)r.ex.fate=0;}
function mentorRisk(r){return Math.max(.02,Math.min(.95,mentorRisk0(r)+myMentorExtra(r))-lvMentorMinus(r));}
function mentorRisk0(r){const F=r.fl;if(r.hero.sex==='f')return F.near?.08:.7;if(!r.ex)return .5;if(F.near&&r.hero.rank>=3)return .05;if(F.near)return .2;return .8;}
function mentorFate(r){const c=r.comp.mentor;if(c.st==='dead')return;const p=mentorRisk(r),x=rr();
 if(x<p){addDeath(r,'mentor',T(r,'Dan-no-ura, 1185 — zasłonił pana','Dan-no-ura, 1185 — zmarł od ran w dworze'));if(r.ex)r.ex.fate=2;return;}
 if(p>=.2&&x<p+.3){c.st='hurt';r.hurt.push('mentor');if(r.ex){r.ex.fate=1;r.ex.log.push(`${r.mentor} ranny, ale żywy.`);}return;}
 if(r.ex)r.ex.fate=0;}
function sibWinter(r){const m=sibM(r);if(!m.alive)return;let sc=0;
 r.fl.sibHunger=r.rice<3?1:0;if(r.rice<3)sc+=2;if(r.fl.cold)sc+=1;if(r.fl.sibFever)sc+=2;if(m.sick)sc+=1;if(r.comp.sib.b>=2)sc-=1;r.fl.sibScore=sc;
 const p=sc>=3?.85:sc===2?.15:0;if(rr()<p)addDeath(r,'sib','Zima 1181/82 — '+(r.fl.sibFever?'gorączka':'głód i zimno'));}
function fatherStrain(r,lines){const m=fatM(r);if(!m.alive||m.sick||!r.unl.duty||r.assign[1]!=='lord'||m.e>=25)return;
 if(!r.fl.fatherW){if(rr()<.8){r.fl.fatherW=1;r.comp.father.st='hurt';r.hurt.push('father');m.base=3;m.sick=2;chron(r,`Ojciec ${m.n} ranny przy wale dworu.`);lines.push(`🩹 Ojciec ${m.n} osunął się z koszem ziemi przy wale. Noga złamana. Będzie kulał.`);r.echo.push({s:r.s+1,t:'Ojciec kuśtyka do pola o kiju. Nie skarży się. To gorsze niż skarga.'});}}
 else if(rr()<.8)addDeath(r,'father',`${seasonLabel(r.s)} — przy wale dworu, przemęczony`);}

/* ---------- śmierć w 3 krokach ---------- */
function addDeath(r,who,how){const D={who,how,s:r.s};
 if(who==='heiji'){r.comp.heiji.st='dead';D.n='Heiji';D.role='towarzysz';}
 if(who==='mentor'){r.comp.mentor.st='dead';D.n=r.mentor;D.role='mentor';}
 if(who==='mother'){r.comp.mother.st='dead';r.family[2].alive=0;D.n=r.family[2].n;D.role='Matka';r.lostFam=(r.lostFam||0)+1;}
 if(who==='monk'){r.comp.monk={b:0,st:'dead'};D.n=r.monk;D.role='Mnich, brat ojca';}
 if(who==='sib'||who==='father'){const m=who==='sib'?sibM(r):fatM(r);m.alive=0;r.comp[who].st='dead';D.n=m.n;D.role=m.role;r.lostFam=(r.lostFam||0)+1;}
 const it=MEMENTO[who](r);if(it&&!r.items.includes(it))r.items.push(it);D.item=it;
 r.lost.push(D);r.dq.push(who);chron(r,`${D.role} ${D.n} odchodzi. ${how}.`);}
const MEMENTO={heiji:r=>T(r,'Grot strzały, która zabiła Heijiego','Drewniany konik-amulet Heijiego'),mentor:r=>`Łuk mentora ${r.mentor}`,sib:r=>`Słomiany konik ${sibM(r).n}`,father:r=>'Sierp ojca'};
function flushDeath(r){if(r.dq&&r.dq.length&&r.phase!=='death'&&r.phase!=='deathres'&&r.phase!=='end'){r.deathRet=r.phase;r.phase='death';}}
const curDeath=r=>r.lost.find(d=>d.who===r.dq[0]);
const SCENE={
 heiji:r=>{const F=r.fl,b=r.comp.heiji.b;
  if(r.hero.sex==='m'&&r.ex)return{img:'g1_ichinotani_po',m:`Strzały przestają padać nagle, jak deszcz. Heiji leży na piasku, twarzą do morza. Klękasz i bierzesz go za rękę. Jest jeszcze ciepła. Obok drewniany konik na sznurku i jeden słomiany sandał.${b>=2?' Wczoraj nucił pieśń o żurawiu.':''}`,
   th:F.charge?'„Pobiegłem po głowę. On pobiegł za mną.”':!F.sandals?'„Gdybym dał mu sandały… Szedłby obok mnie, nie z tyłu.”':'„Jeszcze wczoraj śpiewał.”',war:1};
  return{img:'g1_ichinotani_po',m:`Wraca pan i wóz z rannymi. Heijiego na nim nie ma. ${r.hero.sex==='f'?'Ktoś podaje ci':'Ktoś ze wsi podaje ci'} drewnianego konika na sznurku. „Kazał oddać tobie. Mówił, że ty zrozumiesz.”`,
   th:r.hero.sex==='f'&&!F.sandals?'„Szedł w podartych sandałach. Widziałam to.”':'„Gdybym tam był…”'};},
 mentor:r=>{const b=r.comp.mentor.b;
  if(r.hero.sex==='m'&&r.ex)return{m:`Strzała leci w pana. ${r.mentor} staje między nimi tak zwyczajnie, jakby robił to codziennie. Siada na dnie łodzi. ${b>=2?'Patrzy na ciebie i mówi: „Weź łuk. I nie płacz przy ludziach.”':'Mówi coś, ale prąd i krzyki zabierają słowa.'}`,
   th:r.fl.near?'„Stałem blisko. Za mało blisko.”':'„Mówił: stój blisko pana. Prąd mnie zabrał. A może ja się dałem zabrać.”',war:1,img:'g1_danoura'};
  return{m:`Przywożą ${r.mentor} na drzwiach zdjętych z chaty. W dworze ${r.fl.near?'jest gorąca woda i płótno, ale rana jest za głęboka':'brakuje płótna i ciepłej wody'}. Umiera nad ranem. ${b>=2?'Ostatnie, co mówi: „Dobrze liczysz. Licz dalej.”':''}`,th:r.fl.near?'„Zrobiłam, co mogłam. Czy na pewno?”':'„Pan mówił: przygotuj dwór. A ja czekałam na wieści.”'};},
 sib:r=>{const m=sibM(r),f=sibIsF(r);return{img:'g1_puste_miejsce',m:`Rano ${m.n} nie wstaje. Zimne dłonie, gorące czoło. Matka grzeje wodę, której nie ma już po co grzać. Pod matą leży słomiany konik.`,
  th:r.fl.sibFever?`„Kazałem ${f?'jej':'mu'} iść do pola z gorączką.”`.replace('Kazałem',T(r,'Kazałem','Kazałam')):r.rice<3?'„Ryż na ziarno leżał w kącie. Pełny worek.”':'„Za mało drewna. Wiedziałem, że za mało.”'.replace('Wiedziałem',T(r,'Wiedziałem','Wiedziałam'))};},
 father:r=>({m:`Przy wale dworu osuwa się ziemia razem z koszem. Ojciec długo nie wstaje. Zarządca coś krzyczy, potem milknie. Niesiecie go do domu na macie. Jest lekki. Nigdy nie myślałeś, że jest taki lekki.`.replace('myślałeś',T(r,'myślałeś','myślałaś')),th:'„Był zmęczony. Widziałem to rano.”'.replace('Widziałem',T(r,'Widziałem','Widziałam'))})};
function farewells(r,d){const war=SCENE[d.who](r).war,o=[];
 o.push(war?['grob','Grób nad morzem, kamień zamiast stupy','Pan to widzi']:['grob','Pogrzeb we wsi i wotywa w chramie','−2 ryżu, rodzina razem w żałobie']);
 o.push(['list','Kosmyk włosów i list do rodziny','Ktoś musi im powiedzieć']);
 o.push(['nem','Nembutsu — dziesięć razy, cicho','Namu Amida Butsu. Wszystko przemija (mujō)']);
 if(war&&r.hero.sex==='m')o.push(['zem','Zemsta: odnajdź tego, który strzelał','Zasługa, ale co potem?']);return o;}
function farewell(k){const r=G.run,d=curDeath(r);d.fw=k;let t='';const who=d.who;
 if(k==='grob'){t=SCENE[who](r).war?`Kopiecie płytki grób w piasku nad zatoką. Kładziesz kamień, bo nie macie nic innego. ${who==='heiji'?'Ktoś z oddziału zaczyna pieśń o żurawiu. Urywa w połowie.':''} `+fx(r,{l:2}):`Ogień pogrzebowy za wsią. Dym idzie prosto w górę, bo nie ma wiatru. Przez czterdzieści dziewięć dni rodzina pali kadzidło. `+fx(r,{r:-2,e:6});}
 if(k==='list'&&(who==='mother'||who==='monk')){t=who==='mother'?'Zawijasz sznur z płaskim węzłem w papier i piszesz do ojca. Nie piszesz „nie wiedziałem”. Piszesz: „Ona wolała, żebyś się nie martwił. Ja też wolę.” ':'Zanosisz sznur z paciorkiem ojcu. Ojciec długo go trzyma, potem kładzie na macie i mówi tylko: „Wiedziałem, że patrzy.” ';t+=fx(r,{w:1});}
 else if(k==='list'){t=`Obcinasz kosmyk włosów i zawijasz go w papier. List piszesz długo — ${who==='heiji'?'wędrowny mnich zaniesie go matce Heijiego':'zaniesiesz go sam'}. Za każdym razem zaczynasz od „Nie cierpiał”. `+fx(r,{w:1});}
 if(k==='nem'){t='Namu Amida Butsu. Dziesięć razy. Słowa są cięższe niż strzały. Wszystko przemija — tak mówią mnisi. Nie wiesz, czy w to wierzysz. Ale ręce przestają ci drżeć. '+fx(r,{e:6});}
 if(k==='zem'){r.hero.bxp+=3;t='Znajdujesz go na skarpie. Młodszy od ciebie. Wada spisuje głowę. Nie czujesz nic z tego, co miałeś poczuć. '+fx(r,{z:4});}
 const E=ECHO[who](r,k);E.forEach(([n,tx])=>{if(r.s+n<=LAST_S)r.echo.push({s:r.s+n,t:tx});});
 r.dRes={n:d.n,t};r.phase='deathres';}
function deathNext(){const r=G.run;r.dq.shift();r.phase=r.deathRet;r.deathRet=null;flushDeath(r);}
const ECHO={
 heiji:(r,k)=>[[1,k==='list'?'Wędrowny mnich przynosi od matki Heijiego garść suszonych kasztanów. Bez słowa. Wiesz, od kogo.':'Na drodze zaczepia cię kobieta z sąsiedniej wsi. „'+T(r,'Widziałeś','Widziałaś')+' mojego Heijiego? Mówią, że wojsko wraca.”'],
  [2,k==='zem'?'Śni ci się twarz człowieka ze skarpy. Heiji stoi w tym śnie obok i milczy.':'Przy pracy ktoś zaczyna pieśń o żurawiu. Nikt nie zna drugiej zwrotki.'],
  [4,'Na targu ktoś prowadzi gniadego konia z białą strzałką na czole. Przez chwilę szukasz wzrokiem Heijiego, żeby mu pokazać.']],
 mentor:(r,k)=>[],
 sib:(r,k)=>[[1,'Słomiany konik stoi na półce przy palenisku. Nikt go nie przestawia.'],[3,'Matka nakłada o jedną miskę za dużo. Potem odstawia ją bez słowa.'],[6,k==='grob'?'W chramie wisi wotywa z imieniem. Deszcz zmył już połowę znaków.':'Ojciec chodzi do chramu w dni targowe. Mówi, że po sól.']],
 father:(r,k)=>[[1,'Sierp ojca wisi na kołku. Nikt go nie bierze do ręki.'],[2,'Matka orze sama. Pług idzie krzywo. Nikt nie mówi ani słowa.'],[5,'W nocy słyszysz, jak matka mówi do kogoś przy palenisku. Nikogo tam nie ma.']]};
function dueEchoes(r){const d=r.echo.filter(e=>e.s<=r.s&&!e.done);d.forEach(e=>e.done=1);return d.map(e=>e.t).concat(myObs(r));}

/* ---------- wybory na czas ---------- */
function timedOn(){return!G.meta.noLimit;}

/* ---------- powrót do wsi ---------- */
function returnScene(r){const L=[],F=fatM(r),S=sibM(r),H=r.comp.heiji;
 L.push(`Droga do ${r.village} pachnie dymem i świeżo zaoraną ziemią. ${T(r,'Z daleka widzisz','Z progu dworu widzisz')} groblę, na której stoi ktoś mały.`);
 L.push(S.alive?`To ${S.n}. Biegnie, potyka się, biegnie dalej.`:`To nikt. Na słupku przy grobli ktoś postawił słomianego konika.`);
 L.push(F.alive?(r.comp.father.st==='hurt'?`Ojciec idzie wolno, o kiju. Kiwa głową. Więcej nie trzeba.`:`Ojciec stoi przy pługu i udaje, że nie widzi. Potem rzuca pług.`):`Matka stoi sama w drzwiach. Za nią w chacie jest bardzo cicho.`);
 L.push(H.st==='dead'?`Przy drodze do sąsiedniej wsi czeka kobieta. Patrzy na każdego, kto wraca. Nie na ciebie.`:H.st==='hurt'?`Heiji macha z grobli kulą. „Odłożyłem już na pół konia!”`:`Heiji wyprzedza cię na drodze, śpiewając. Pieśń o żurawiu ma teraz zwrotkę o powrocie.`);
 if(r.comp.mentor.st==='dead')L.push(`${r.items.find(i=>i.startsWith('Łuk mentora'))?'Łuk mentora wieszasz nad paleniskiem.':'Myślisz o starym '+r.mentor+'.'} Nikt nie zapyta już, czy ${T(r,'sprawdziłeś','sprawdziłaś')} cięciwę.`);
 return L;}

/* ---------- co mogłem zrobić ---------- */
function whatIf(r,who){const F=r.fl,y=(ok,t)=>({ok:!!ok,t});
 if(who==='mother'||who==='monk')return myWhatIf(r,who);
 if(who==='heiji')return r.hero.sex==='m'?[y(F.sandals,'Oddać mu zapasowe sandały w marszu do Kioto'),y(F.tog>=2,`Ćwiczyć z nim łuk co najmniej 2 razy (było: ${F.tog})`),y(!F.charge,'Nie rzucać się samemu po głowę pod Ikutą'),y(r.comp.heiji.b>=3,`Więź 3 — wtedy to on ratuje ciebie (była: ${r.comp.heiji.b})`)]:
  [y(F.sandals,'Upleść mu sandały przed wymarszem (zima 1183)'),y(F.tog>=2,`Uczyć go opatrywać ran co najmniej 2 razy (było: ${F.tog})`)];
 if(who==='mentor')return r.hero.sex==='m'?[y(r.hero.rank>=3,'Zostać rōtō przed Dan-no-ura (stoisz wtedy przy panu zamiast niego)'),y(F.near,'Trzymać się blisko pana i nie zawahać się w prądzie')]:[y(F.near,'Przygotować dwór na powrót rannych: płótno, woda, miejsca')];
 if(who==='sib')return[y(!F.sibHunger,'Zostawić dość ryżu na zimę 1181/82'),y(!F.cold,'Drewno na zimę: las ≥2'),y(!F.sibFever,'Nie posyłać chorego do pracy (zdarzenie „Gorączka”)'),y(r.comp.sib.b>=2,`Więź ≥2 — wcześniej zauważasz gorączkę (była: ${r.comp.sib.b})`)];
 if(who==='father'){const d=r.lost.find(x=>x.who==='father');return d&&d.how.includes('głód')?[y(false,'Mieć zapas ryżu na przednówek (plan zimowy i ziarno siewne)')]:[y(false,'Nie posyłać ojca do służby u pana, gdy ma mniej niż 25 sił'),y(F.fatherW,'Po pierwszym wypadku dać mu odpocząć')];}
 return[];}

/* ---------- schemat rozdziału ---------- */
const BAT_L=r=>T(r,['Chwała','Przetrwanie','Rana'],['Dwór obroniony','Przetrwanie','Rana']);
function chapRows(r,id){const ids=id==='E3b'?['E3','E3b']:[id],rows=[];
 ids.forEach(eid=>EXP[eid].steps.forEach((st,i)=>{const k=eid+'.'+i;
  if(st.letter)rows.push({k,o:['Oszczędnie','Równowaga','Ile się da']});
  else if(st.battle)rows.push({k,o:BAT_L(r)});
  else if(st.merit)return;
  else{const o=st.ch.map(c=>{const t=lbl(c.l,r).replace(/[„”]/g,'');return t.length>24?t.slice(0,22)+'…':t;});if(st.timed)o.push('Wahanie');rows.push({k,o});}}));
 if(id==='E2')rows.push({k:'E2.f',o:['Heiji żyje','Heiji ranny','Heiji ginie']});
 if(id==='E4')rows.push({k:'E4.f',o:['Mentor żyje','Mentor ranny','Mentor ginie']});
 return rows;}
function recPath(r,k,o){if(r.ex){r.ex.path=r.ex.path||[];r.ex.path.push(k+':'+o);}}
function closeChapter(r){const id=r.ex.id;r.chap[id]=(r.ex.path||[]).slice();if(id==='E2'||id==='E4')r.chap[id].push(id+'.f:'+(r.ex.fate||0));
 if(id==='E3')return;const all=id==='E3b'?(r.chap.E3||[]).concat(r.chap.E3b):r.chap[id];
 G.meta.found=G.meta.found||{};const f=G.meta.found[id]=G.meta.found[id]||[];all.forEach(p=>{if(!f.includes(p))f.push(p);});r.chapNew=id;}
function chapterHTML(r,id){const rows=chapRows(r,id),mine=id==='E3b'?(r.chap.E3||[]).concat(r.chap.E3b||[]):(r.chap[id]||[]),found=(G.meta.found||{})[id]||[];
 let tot=0,got=0,h='';rows.forEach((row,ri)=>{if(ri)h+='<div class="carr">↓</div>';h+='<div class="crow">';
  row.o.forEach((lab,oi)=>{const key=row.k+':'+(lab==='Wahanie'?'h':oi);tot++;const my=mine.includes(key),fd=found.includes(key);if(fd)got++;
   h+=`<span class="cn ${my?'my':fd?'fd':''}">${my||fd?esc(lab):'?'}</span>`;});h+='</div>';});
 return`<div class="chap"><div class="row"><b style="flex:3">Schemat rozdziału</b><span class="tag" style="flex:0 0 auto">odkryte ${got}/${tot}</span></div>${h}<p class="xs mut">Złote — twoja droga. Szare — odkryte w innych partiach. „?” — tego jeszcze nie widziałeś.</p></div>`;}

/* ---------- ROD1: pamięć ---------- */
function memLegacy(r){return{zmarli:r.lost.map(d=>({imie:d.n,kto:d.role,jak:d.how,pamiatka:d.item||'',pozegnanie:d.fw||''})),towarzysze:{Heiji:r.comp.heiji.st,mentor:r.comp.mentor.st,mentorImie:r.mentor}};}
