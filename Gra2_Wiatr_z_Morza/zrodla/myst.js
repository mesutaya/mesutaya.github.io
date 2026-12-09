/* ================= TAJEMNICA „Dwie pieczęcie” + łuk „Serce” (Gra 2, v3) ================= */
const RIVAL='Kashiwagi Morinao',SCRIBE='Tsuda no Sukemochi';
const SUSP=['szw','zarz','skryba','konk'];
const susN=(r,k)=>({szw:`${SZW} (szwagier)`,zarz:`${r.steward?r.steward.n:'zarządca'} (zarządca)`,skryba:`${SCRIBE} (pisarz w Dazaifu)`,konk:`${RIVAL} (konkurent)`})[k];
const susS=(r,k)=>({szw:SZW,zarz:r.steward?r.steward.n:'zarządca',skryba:'pisarz Tsuda',konk:RIVAL})[k];
const SEAL={
 szw:r=>'Druga pieczęć jest rozmazana. Widać w niej zarys ptaka z długą szyją.',
 zarz:r=>'Druga pieczęć jest krzywa, przybita w pośpiechu. Cynober ciemny, gęsty — taki, jakiego używa wiele domów w Higo. Twój też.',
 skryba:r=>'Papier jest gładki i gruby, taki, jakiego używa urząd w Dazaifu. Drobny gokenin takiego nie kupuje.',
 konk:r=>'Druga pieczęć ma okrągłe, miękkie brzegi. Jakby ktoś ją wyrzeźbił w drewnie, nie w kamieniu.'};
const TRUE={
 szw:[r=>`W karczmie w Hakacie widziano ${SZW} z Kashiwagim. Pili do rana i ani razu się nie zaśmiali.`,r=>`${SZW} nie przyjeżdża na Nowy Rok. ${r.sp.n} mówi, że jest chory. Jego żona mówi, że wyjechał do Kumamoto.`],
 zarz:[r=>'Lichwiarz z Kumamoto przestał nachodzić twojego zarządcę. Dług zniknął w jedną noc.',r=>'W skrzynce z pieczęcią rodu jest świeży cynober. Od miesięcy niczego nie pieczętowałeś.'.replace('pieczętowałeś',T(r,'pieczętowałeś','pieczętowałaś'))],
 skryba:[r=>'W raporcie Kashiwagiego jest twój błąd — to samo źle zapisane imię dowódcy, co w twoim. Ktoś przepisywał, nie słuchał.',r=>'Kopia twojego raportu w Dazaifu ma przycięty brzeg. Ktoś ją wynosił i oddał.'],
 konk:[r=>'W Hakacie syn Kashiwagiego kupował u rzemieślnika nóż do rzeźbienia w drewnie. Mówił, że na zabawki.',r=>'Kashiwagi stał pod Torikai niedaleko ciebie. Widział wszystko. Nikt nie musiał mu niczego mówić.']};
const KILLER={szw:'„Ten z żurawiem myślał, że chodzi tylko o papier. O nożu nie wiedział.”',zarz:'„Twój człowiek od ryżu wie, kiedy śpisz.” Śmieje się przez zęby.',skryba:'„Listę twoich ludzi dostałem z Dazaifu. Ładne pismo, urzędowe.”',konk:'„Mój pan sam wszystko widział pod Torikai. Nikt mu nic nie musiał mówić.”'};
const HERR={
 szw:{t:r=>`${SZW} nagle spłacił dług u lichwiarza.`,ex:r=>`Dług spłacił${T(r,'a','')} ${spW(r)} ${r.sp.n} — z posagu, w tajemnicy przed tobą.`},
 zarz:{t:r=>`Zarządca ${r.steward?r.steward.n:''} kupił pole ryżowe za rzeką.`,ex:r=>'Kupił je za pożyczkę od chramu, na procent. Spłaca do dziś.'},
 skryba:{t:r=>'Pisarz Tsuda jeździ na nowym, gniadym koniu.',ex:r=>'Wygrał go w kości od kupca Song. Pół Hakaty o tym wie.'},
 konk:{t:r=>'Kashiwagi wypytywał w karczmie, którędy jedziesz do Kamakury.',ex:r=>'Chciał wysłać własną petycję tym samym statkiem. Bał się, że będziesz pierwszy.'.replace('będziesz pierwszy',T(r,'będziesz pierwszy','będziesz pierwsza'))}};
const EXCL={zarz:'Pieczęć rodu leży nietknięta, na wieczku kurz. Księgi się zgadzają co do garści.',skryba:'Kopia w Dazaifu jest cała, brzeg równy. Pisarz pokazuje ją bez wahania.',szw:`${SZW} naprawia płot i cieszy się na twój widok. Pokazuje ci swoją pieczęć z żurawiem — czystą, nieużywaną od miesięcy.`};
const TRUTH_T={
 szw:r=>`${SZW} nie patrzy ci w oczy. „Ziemia była zastawiona. Kashiwagi powiedział: Kamakura da każdemu po trochu, nikt nie straci. Przybiłem żurawia. O nożu nie wiedziałem. Przysięgam na grób ojca.” ${r.sp.n} stoi w drzwiach i słyszy każde słowo.`,
 zarz:r=>`${r.steward.n} klęczy w spichrzu.${r.steward.t==='uczciwy'?' Ten, który przez lata nie wziął garści ryżu.':''} „Lichwiarz chciał moją córkę za dług. Sprzedałem odpis raportu i godzinę twojego wyjazdu. Pieczęć rodu przybiłem w nocy. Nie wiedziałem, że przyjdą z nożem.”`,
 skryba:r=>`Pisarz Tsuda nie klęka. Uśmiecha się zmęczony. „Kashiwagi zapłacił monetami Song. Ty płaciłeś ukłonami. Przepisałem raport, który i tak nikt by nie przeczytał. Tak tu jest. Tak było zawsze.”`,
 konk:r=>`Kashiwagi Morinao jest chudy jak jego dzieci. „Byłem pod Torikai. Widziałem, co zrobiłeś, i pomyślałem: on ma konie, ja nie mam nic. Pieczęć wyrzeźbił mój syn. Człowiek z nożem — to też ja.” Twoi ludzie byli wierni. Przez cały ten czas.`.replace('zrobiłeś',T(r,'zrobiłeś','zrobili twoi ludzie'))};

function initMyst(r,L){const x=rr();const k=x<.30?'szw':x<.55?'zarz':x<.80?'skryba':'konk';
 let knot=null;if(L&&L.tajemnica&&L.tajemnica.kto){const s=String(L.tajemnica.kto).toLowerCase();knot={k:/ment/.test(s)?'mentor':/zarz/.test(s)?'zarz':/mnich|jir/.test(s)?'mnich':/mat/.test(s)?'matka':/wie/.test(s)?'wies':'wies',sol:!!L.tajemnica.rozwiazana,boh:L.boh};}
 if(!knot)knot={k:pick(['mentor','zarz','mnich','matka','wies']),sol:false,boh:L?L.boh:null};
 r.my={k,ch:0,cl:[],done:{},solved:0,forced:0,wrong:[],reac:null,log:[],place:'Torikai-gata',knot,th:{},usedT:[],usedH:[],ally:0};}
function ensureMyst(r){if(r&&!r.my){initMyst(r,null);if(r.s>8)r.my.off=1;}}
function cold(r,v,why){const m=r.my;const a=m.ch;m.ch=clamp(m.ch+v,0,10);if(m.ch!==a||why)m.log.push({s:r.s,v:Math.sign(v),t:why||''});}
const serceW=c=>c<=1?'Ciepłe':c<=3?'Czujne':c<=5?'Zranione':c<=7?'Chłodne':'Kamień';
const serceDots=c=>'●'.repeat(c)+'○'.repeat(10-c);
function drogaOf(c){return c>=7?'odosobnienie':c>=4?'blizna':'czlowiek';}

/* ---------- ślady ---------- */
function clue(r,o){r.my.cl.push(Object.assign({s:r.s},o));return o.t;}
function trueClue(r,kill){const k=r.my.k;if(kill)return clue(r,{t:'Zabójca: '+KILLER[k],pt:k,tr:1});
 const pool=TRUE[k].map((f,i)=>i).filter(i=>!r.my.usedT.includes(i));if(!pool.length)return herrClue(r);const i=pool[0];r.my.usedT.push(i);return clue(r,{t:TRUE[k][i](r),pt:k,tr:1});}
function herrClue(r){const pool=SUSP.filter(s=>s!==r.my.k&&!r.my.usedH.includes(s));if(!pool.length)return clue(r,{t:'Plotki w Hakacie mówią wszystko i nic.',pt:null,tr:1});
 const s=pick(pool);r.my.usedH.push(s);return clue(r,{t:HERR[s].t(r),pt:s,tr:0,ex:HERR[s].ex(r)});}
function lookClue(r,who){if(r.my.k===who)return trueClue(r);return clue(r,{t:EXCL[who],pt:who,tr:1,excl:1});}
const nClues=r=>r.my.cl.length;
function guess(r){const sc={};SUSP.forEach(s=>sc[s]=0);r.my.cl.forEach(c=>{if(!c.pt)return;sc[c.pt]+=c.excl?-9:1;});r.my.wrong.forEach(w=>sc[w]=-99);
 let b=null;SUSP.forEach(s=>{if(b===null||sc[s]>sc[b])b=s;});return{b,v:sc[b]};}

/* ---------- sceny ---------- */
function reacCh(r,forced){const k=r.my.k;return[
 {l:'Zrozum. Ludzie robią złe rzeczy z biedy. Ty też mógłbyś.'.replace('mógłbyś',T(r,'mógłbyś','mogłabyś')),s:'Serce się nie zamyka',g:1,f:r=>{cold(r,forced?-1:-2,'Zrozumienie');r.my.reac='zrozum';
   if(k==='szw'){bond(r,'szw',1);return`${SZW} płacze jak dziecko. Od tej pory jest przy tobie zawsze pierwszy. Nikt w rodzie nie wie, co się stało — tylko wy dwoje${T(r,' i twoja żona','')}.`;}
   if(k==='zarz'){r.steward.th=0;r.estate.unrest=clamp(r.estate.unrest-5,0,100);return`Wykupujesz dług ${r.steward.n} ze swojego ryżu. Zostaje. Pracuje za dwóch i nigdy już o tym nie mówi.`;}
   if(k==='skryba'){r.zas+=6;return'Nie zgłaszasz go. Tydzień później w Dazaifu ktoś po cichu poprawia listę. Twój czyn wraca na twoje imię. (zasługa +6)';}
   r.my.ally=1;r.zas+=3;return'Dzielicie się czynem przed dowódcą: ty prowadziłeś, on szedł obok. To prawie prawda. W 1281 Kashiwagi stanie przy tobie. (zasługa +3)';}},
 {l:'Ukarz zgodnie z prawem — zgłoś to Shōniemu',s:'Sprawiedliwość, zasługa wraca',f:r=>{cold(r,1,'Kara według prawa');r.my.reac='kara';r.rep=clamp(r.rep+4,0,100);r.zas+=6;
   if(k==='szw'){r.comp.szw.b=0;bond(r,'sp',-1);return`Shōni przyjmuje skargę. ${SZW} traci połowę ziemi. ${r.sp.n} nie odzywa się do ciebie przez miesiąc. (zasługa +6, reputacja +4)`;}
   if(k==='zarz'){const old=r.steward.n;r.steward={n:'Yoichi',t:'nowy',d:'Nowy zarządca.',m:.9,th:0,lr:.02};return`${old} zostaje wygnany z Higo. Nowym zarządcą jest Yoichi. (zasługa +6, reputacja +4)`;}
   return`Dowódca oddaje ci czyn i spisuje sprawę. ${k==='skryba'?'Pisarz Tsuda znika z Dazaifu.':'Kashiwagi traci status przed dowódcą.'} (zasługa +6, reputacja +4)`;}},
 {l:'„Od dziś liczę tylko na siebie”',s:'Nikt cię już nie zrani. Nikt nie podejdzie.',f:r=>{cold(r,3,'Odcięcie');r.my.reac='odciecie';r.rice+=4;
   if(k==='szw'){r.comp.szw.b=0;bond(r,'sp',-1);}if(k==='zarz')r.steward={n:'Yoichi',t:'nowy',d:'Nowy zarządca.',m:.9,th:0,lr:.02};
   return`Nie krzyczysz. Nie karzesz. Po prostu ${k==='szw'?`${SZW} przestaje istnieć w twoim domu`:k==='zarz'?'zarządca znika z twojej ziemi z jednym tobołkiem':'zamykasz bramę'}. Zabierasz, co ci się należy (ryż +4). ${spW(r)[0].toUpperCase()+spW(r).slice(1)} patrzy na ciebie jak na obcego.`.replace('jak na obcego',T(r,'jak na obcego','jak na obcą'));}}];}

function accScene(r,id,min,t){const g=guess(r);const fin=id==='A3';const go=fin?g.v>-50:g.v>=2;
 const ch=SUSP.map(s=>({l:susN(r,s),s:r.my.wrong.includes(s)?'już raz oskarżony':'',k:s,g:go&&s===g.b?1:0,need:r=>!r.my.wrong.includes(s),f:r=>accuse(r,s)}));
 ch.push({l:fin?'Nie oskarżaj nikogo. Niech sprawa umrze.':'Jeszcze nie. Za mało wiem.',g:go?0:1,f:r=>{if(fin)cold(r,1,'Niewiedza');return fin?'Odkładasz pismo do skrzyni. Ale nie przestajesz patrzeć ludziom na ręce.':'Czekasz. Patrzysz. Liczysz.';}});
 return{id,lab:'DWIE PIECZĘCIE · OSKARŻENIE',t,d:r=>`Masz ${nClues(r)} ${nClues(r)===1?'ślad':'śladów'} (zakładka Ród). Kto dał Kashiwagiemu twoje szczegóły i drugą pieczęć? Jedna próba teraz. Pomyłka zrani niewinnego.`,th:r=>r.my.ch>=4?'„Każdy z nich mógł. To jest najgorsze.”':'„Jeśli się pomylę, zrobię mu to samo, co ktoś zrobił mnie.”',ch};}
function accuse(r,s){if(s===r.my.k){r.my.solved=1;return`Zbierasz ślady w jedną linię. Wszystkie prowadzą w to samo miejsce. Jedziesz tam przed świtem.`;}
 r.my.wrong.push(s);cold(r,1,'Fałszywe oskarżenie');let t='';
 if(s==='szw'){r.comp.szw.b=0;bond(r,'sp',-1);t=`${SZW} słucha oskarżenia bez słowa. Potem kładzie przed tobą swoją pieczęć z żurawiem — czystą. „Wiesz, gdzie mieszkam.” Odchodzi. ${r.sp.n} płacze w nocy.`;}
 else if(s==='zarz'){const n=r.steward.n;r.steward={n:'Yoichi',t:'nowy',d:'Nowy zarządca.',m:.9,th:0,lr:.02};r.rep=clamp(r.rep-2,0,100);t=`${n} oddaje klucze do spichrza. „Służyłem twojemu ojcu.” Odchodzi tego samego dnia. Nowym zarządcą jest Yoichi. (reputacja −2)`;}
 else if(s==='skryba'){r.rep=clamp(r.rep-5,0,100);t='W Dazaifu twoja skarga wraca z dopiskiem: „bezpodstawna”. Urzędnicy pamiętają takie rzeczy. (reputacja −5)';}
 else{r.rep=clamp(r.rep-2,0,100);t='Kashiwagi przysięga przed chramem, że druga pieczęć nie jest jego dziełem. Jego ludzie od tej pory nie kłaniają się twoim. (reputacja −2)';}
 return t+'\n\nTo nie on.';}

function mystScenes(r){const m=r.my,k=m.k;return[
 {id:'M1',when:r=>r.s>=8,lab:'ZDRADA · DWIE PIECZĘCIE',t:'Dwie pieczęcie',d:r=>`Pisarz Shōniego czyta listę nagród na głos. Przy ${(r.deeds.find(x=>x.b===EXP.B1.n)||{}).place||'Torikai-gata'} pada nie twoje imię. ${RIVAL}, drobny gokenin z Higo: „pierwszy w szarży”. Twoi ludzie — wpisani jako jego. Pisarz unosi raport. Na dole, w cynobrze, dwie pieczęcie. Jedna Kashiwagiego. Druga…`,
  th:r=>'„To był mój czyn. Ktoś mu go oddał. Ktoś, kto wiedział.”',ch:[
  {l:'Zachowaj spokój i obejrzyj raport z bliska',s:'Ślad',g:1,f:r=>{cold(r,1,'Pierwsza zdrada: cudza pieczęć');return'Ręce ci drżą, ale patrzysz. '+clue(r,{t:SEAL[k](r),pt:k,tr:1})+(lvOf(r,'oko')>=3?'\n\nPatrzysz dłużej niż inni. '+trueClue(r):'')+'\n\nŚlad zapisany w zakładce Ród.';}},
  {l:'Uderz w stół: „To kłamstwo!”',s:'reputacja −3',f:r=>{cold(r,2,'Pierwsza zdrada: gniew');r.rep=clamp(r.rep-3,0,100);return'Pisarz cofa raport. Ludzie dowódcy patrzą na ciebie jak na pieniacza. Ktoś obok szepcze: '+herrClue(r)+' (reputacja −3)';}},
  {l:'Odejdź bez słowa. Ludzie są, jacy są.',s:'Serce się zamyka',f:r=>{cold(r,3,'Pierwsza zdrada: milczenie');return'Wychodzisz. Na dworze świeci słońce, jakby nic się nie stało. Pierwszy raz myślisz, że może nic się nie stało — że tacy po prostu są ludzie.';}}]},
 {id:'M2',when:r=>r.s>=11,lab:'ZDRADA · NÓŻ W NOCY',t:r=>r.met.adachi?'Przełęcz Hakone':'Stajnia',d:r=>(r.met.adachi?'Droga powrotna z Kamakury. Karczma pod przełęczą. Budzisz się, bo ktoś nie oddycha tak jak śpiący. Cień nad tobą. Ostrze w świetle żaru.':'Noc w Higo. Konie niespokojne. Wchodzisz do stajni z kagankiem — i ktoś rzuca się na ciebie z nożem. ')+` Zdążasz się przetoczyć. ${alive(r,'gonza')?'Gonza':'Twój człowiek'} przygniata go do ziemi. Człowiek z blizną na nadgarstku. Obcy. Przyszedł cię zabić — za papier z dwiema pieczęciami.`,
  th:r=>'„Ktoś chce mnie martwego. Nie za wojnę. Za zasługę.”',ch:[
  {l:'Każ go przytrzymać i pytaj do świtu',s:'Ślad',g:1,f:r=>{cold(r,1,'Ktoś chciał mnie zabić');return'Długo milczy. Nad ranem mówi. '+trueClue(r,1)+'\n\nPotem puszczasz go w las. Nie wiesz, dlaczego.';}},
  {l:'Zabij go',s:'Nikt już nie przyjdzie stąd',f:r=>{cold(r,2,'Zabiłem nożownika'.replace('Zabiłem',T(r,'Zabiłem','Kazałam zabić')));return T(r,'Robisz to szybko. Potem siedzisz przy ciele do świtu i czekasz, aż coś poczujesz. Nie czujesz nic. To cię przeraża bardziej niż nóż.','Dajesz znak. Twoi ludzie robią to szybko. Czekasz do świtu, aż coś poczujesz. Nie czujesz nic. To cię przeraża bardziej niż nóż.');}},
  {l:'Puść go. Niech wie, że ktoś go oszczędził.',s:'rozwaga +1',f:r=>{r.roz++;return'Patrzy na ciebie, jakbyś był szalony. Potem biegnie. (rozwaga +1)'.replace('jakbyś był szalony',T(r,'jakbyś był szalony','jakbyś była szalona'));}}]},
 {id:'I1',when:r=>r.s>=12&&!m.solved,lab:'DWIE PIECZĘCIE · ŚLEDZTWO',t:'Kto wiedział?',d:r=>`Szczegóły czynu znało kilka osób. ${SZW}, który świadczył. Zarządca ${r.steward.n}, który trzyma pieczęć rodu i księgi. Pisarz w Dazaifu, który spisywał raporty. I sam Kashiwagi, który był pod Torikai.`,
  th:r=>r.my.ch>=4?'„Patrzę na własnych ludzi jak na wrogów. Od kiedy?”':'„Nie chcę, żeby to był ktoś z nas.”',ch:[
  {l:'Sprawdź skrzynkę z pieczęcią rodu i księgi',s:'Pewny ślad: potwierdza albo wyklucza zarządcę',g:1,f:r=>lookClue(r,'zarz')},
  {l:'Rozpytaj w Hakacie',s:'Plotki: prawda albo zmyłka',f:r=>rr()<lvRumor(r)?trueClue(r):herrClue(r)},
  {l:'Śledź nocą (−2 ryżu na ludzi)',s:'Częściej prawda',need:r=>r.rice>=2,f:r=>{r.rice-=2;return rr()<lvTrack(r)?trueClue(r):herrClue(r);}},
  {l:'Zostaw to. Nie chcę wiedzieć, kto jeszcze.',f:r=>{cold(r,1,'Nie chcę wiedzieć');return'Zamykasz sprawę w sobie. Nie znika. Leży jak kamień.';}}]},
 Object.assign(accScene(r,'A1',2,'Oskarżenie'),{when:r=>r.s>=13&&!m.solved&&nClues(r)>=lvAccMin(r)}),
 {id:'K',when:r=>r.s>=14,lab:'PAMIĘĆ RODU · WĘZEŁ NA WORKU',t:'Węzeł na worku',d:r=>{const kn=m.knot,who={mentor:'stary wojownik, który spłacał dług za to, że ktoś z rodu ukrył go po Hōgen',zarz:'zarządca dworu, który fałszował księgi, bo ktoś z rodu ukrył kiedyś jego syna',mnich:'wędrowny mnich — brat pradziada, który odszedł w czasie głodu',matka:'matka, która wymieniła ślubną kosode na ryż i nocami nosiła wodę',wies:'cała wieś, po garści, za wodę, ziarno i pieśni'}[kn.k];
   return`Ciotka Sayo, najstarsza w rodzie, przychodzi bez zaproszenia. Siada przy palenisku i wyjmuje kawałek sznurka z dziwnym węzłem. „Słyszałam o pieczęciach. Posłuchaj. Za wojny Genpei, w złe zimy, ktoś zostawiał naszym worki ryżu. Zawsze ten sam węzeł. ${kn.sol?`${kn.boh||'Twój przodek'} wiedział, kto to był.`:`${kn.boh||'Twój przodek'} nigdy się nie dowiedział. Ja wiem.`} To był ${who}. Niczego nie chciał w zamian.”`.replace('To był cała wieś','To była cała wieś').replace('To był matka','To była matka');},
  th:r=>r.my.ch>=4?'„Dawno. Wtedy ludzie byli inni. Albo to ja byłem inny.”'.replace('byłem inny',T(r,'byłem inny','byłam inna')):'„Nie wszyscy biorą.”',ch:[
  {l:'Słuchaj do końca. Weź sznurek.',s:'Serce mięknie',g:1,f:r=>{cold(r,-2,'Węzeł na worku');if(!r.items.includes('Sznurek z węzłem'))r.items.push('Sznurek z węzłem');return'Ciotka opowiada do późna. O wodzie w suszy, o ziarnie siewnym, o pieśniach. Kiedy wychodzi, zostaje sznurek. Wiążesz go przy pasie. Nie wiesz po co. (pamiątka: Sznurek z węzłem)';}},
  {l:'„To było dawno. Dziś ludzie są inni.”',f:r=>{cold(r,1,'Odrzucony węzeł');return'Ciotka kiwa głową, jakby się tego spodziewała. Zostawia sznurek na macie. Rano już go nie ma — albo nie szukasz.';}}]},
 {id:'I2',when:r=>r.s>=15&&!m.solved,lab:'DWIE PIECZĘCIE · ŚLEDZTWO',t:'Drugi trop',d:r=>'Mur stoi, a ty wciąż nosisz w sobie dwie pieczęcie. Możesz pojechać do Dazaifu i obejrzeć kopię swojego raportu. Albo odwiedzić szwagra bez zapowiedzi.',
  th:r=>'„Prawda albo spokój. Nie da się mieć obu.”',ch:[
  {l:'Jedź do Dazaifu, obejrzyj kopię raportu',s:'Pewny ślad: potwierdza albo wyklucza pisarza',g:1,f:r=>lookClue(r,'skryba')},
  {l:`Odwiedź ${SZW} bez zapowiedzi`,s:'Pewny ślad: potwierdza albo wyklucza szwagra',f:r=>lookClue(r,'szw')},
  {l:'Śledź nocą (−2 ryżu)',s:'Częściej prawda',need:r=>r.rice>=2,f:r=>{r.rice-=2;return rr()<lvTrack(r)?trueClue(r):herrClue(r);}},
  {l:'Zostaw to',f:r=>{cold(r,1,'Nie chcę wiedzieć');return'Odkładasz. Ale w nocy liczysz, kto mógł.';}}]},
 Object.assign(accScene(r,'A2',2,'Oskarżenie'),{when:r=>r.s>=16&&!m.solved&&nClues(r)>=lvAccMin(r)}),
 Object.assign(accScene(r,'A3',1,'Ostatnia szansa'),{when:r=>r.s>=17&&!m.solved&&nClues(r)>=1}),
 {id:'FR',when:r=>r.s>=18&&!m.solved,lab:'ZDRADA · PRAWDA PRZYCHODZI SAMA',t:'Za późno',d:r=>{const pre={szw:`Goniec przynosi list od ${SZW}. „Nie przyjdę na wojnę. Nie umiem stanąć obok ciebie. To ja przybiłem żurawia. Wybacz albo nie.”`,zarz:`Rano spichrz jest otwarty. ${r.steward.n} zniknął w nocy z jedną trzecią ryżu. W skrzynce zostawił pieczęć rodu — i kartkę z imieniem Kashiwagiego.`,skryba:'Na liście gokeninów do obrony 1281 twojego imienia nie ma. Wykreślone ładnym, urzędowym pismem. Pisarz Tsuda mówi, że to pomyłka. Uśmiecha się.',konk:`Nocą ludzie Kashiwagiego wracają z nożami. Ten sam człowiek z blizną. Tracisz jednego z ludzi, zanim uciekną. Rano Kashiwagi przysyła list: „Byłem pod Torikai. Sam wszystko widziałem. Pieczęć wyrzeźbił mój syn.”`}[k];return pre+'\n\n'+TRUTH_T[k](r);},
  th:r=>'„Siedem lat. Wiedziałem i nie wiedziałem.”'.replace('Wiedziałem i nie wiedziałem',T(r,'Wiedziałem i nie wiedziałem','Wiedziałam i nie wiedziałam')),
  pre:r=>{m.forced=1;m.solved=1;cold(r,3,'Prawda za późno');if(k==='zarz')r.rice=Math.round(r.rice*2/3);if(k==='skryba')r.rep=clamp(r.rep-6,0,100);if(k==='konk')r.men=Math.max(0,r.men-1);if(k==='szw')bond(r,'sp',-1);},
  ch:reacCh(r,1)},
 {id:'RV',when:r=>m.solved&&!m.forced&&!m.reac,lab:'ZDRADA · ODSŁONA',t:'Prawda',d:r=>TRUTH_T[k](r),th:r=>k==='konk'?'„Podejrzewałem własnych ludzi. To była moja zdrada.”'.replace('Podejrzewałem',T(r,'Podejrzewałem','Podejrzewałam')):'„Ze wszystkich ludzi — ty.”',
  pre:r=>cold(r,k==='konk'?1:3,k==='konk'?'Prawda: wierni byli wierni':'Zdrada bliskiego'),ch:reacCh(r,0)}];}

function mystFor(r){ensureMyst(r);const m=r.my;if(m.off||r.hero.away)return null;
 for(const sc of mystScenes(r)){if(m.done[sc.id])continue;if(!sc.when(r))continue;if(sc.id==='FR'&&m.reac)continue;
  const t=typeof sc.t==='function'?sc.t(r):sc.t;return Object.assign({},sc,{t,myst:1});}return null;}
const _quietFor=quietFor,_quietChoose=quietChoose;
quietFor=function(r){return mystFor(r)||_quietFor(r);};
quietChoose=function(i){const r=G.run,q=mystFor(r);
 if(q){const c=q.ch[i];if(!c||(c.need&&!c.need(r)))return false;if(q.pre&&!r.my.done[q.id+'p']){r.my.done[q.id+'p']=1;q.pre(r);}r.my.done[q.id]=1;r.qRes={t:q.t,txt:c.f(r)};r.phase='quietres';return true;}
 const q0=_quietFor(r),c0=q0&&q0.ch[i],b0=JSON.stringify(Object.keys(r.comp).map(k=>r.comp[k].b));const ok=_quietChoose(i);if(!ok)return ok;
 if(r.my&&r.my.ch>=7){const b1=Object.keys(r.comp).map(k=>r.comp[k].b);const old=JSON.parse(b0);let up=0;Object.keys(r.comp).forEach((k,j)=>{if(b1[j]>old[j]){r.comp[k].b=old[j];up=1;}});if(up)r.qRes.txt+='\n\nSłuchasz. Kiwasz głową. Ale coś w tobie milczy. (więź nie rośnie — serce: '+serceW(r.my.ch).toLowerCase()+')';}
 else if(r.my&&c0&&c0.g&&r.my.ch>0&&['sp','kotaro'].includes(q0.who)){cold(r,-1,'Ciepła chwila');}
 return ok;};

/* ---------- wpięcia w petycję, bitwy, raporty, koniec, ROD2 ---------- */
const _newRun=newRun;newRun=function(o){_newRun(o);initMyst(G.run,parseLeg(o.code));};
const _petEnd=petEnd;petEnd=function(r){const m=r.my;let add='';
 if(m&&!m.off&&m.done.M1){const has=m.cl.some(c=>c.tr&&c.pt===m.k&&!c.excl);if(!has&&bestDeed(r))r.pet.score-=1;
  add=`\n\nAdachi kładzie obok siebie dwa raporty. Dwie pieczęcie przy jednym czynie. ${has?'Pokazujesz mu ślad, który masz. Kiwa głową: „Ktoś tu kłamie. Nie ty.”':'„Ktoś tu kłamie. Nie wiem kto.” To ci szkodzi.'} Sekretarz pozwala ci rzucić okiem na raport Kashiwagiego. `+trueClue(r);}
 _petEnd(r);if(add)r.pet.res+=add;};
const _beginExp=beginExp;beginExp=function(r,id){_beginExp(r,id);if(r.my&&r.my.ch>=5)r.ex.mod+=.5;if(r.my&&r.my.ally&&id!=='B1')r.ex.mod+=.5;};
const _execSeason=execSeason;execSeason=function(){const r=G.run;_execSeason();ensureMyst(r);
 if(r.ex&&r.ex.id==='B2'&&!r.fl.ownBoat&&!r.ex.skip&&r.ex.risk>0&&!r.my.boat){r.my.boat=1;cold(r,1,'Odprawiony od burty');r.rep2.echo.unshift(T(r,'Przy statku Adachiego Morimune prosisz, żeby wziął twoich ludzi. Jego człowiek odpycha twoją łódź wiosłem: „Nie ma miejsca dla obcych.” Tak samo odprawili kiedyś Takezakiego. Swoi. Japończycy. Patrzysz, jak odpływają.','Zastępca wraca mokry. Statek Adachiego Morimune odepchnął waszą łódź wiosłem: „Nie ma miejsca dla obcych.” Swoi. Japończycy.'));}
 const c=r.my.ch,L={4:T(r,'„Skoro chcą mnie zabić, dlaczego ja mam być inny?”','„Skoro chcą mnie zabić, dlaczego ja mam być inna?”'),6:'„Ludzie. Każdy ma swoją cenę. Trzeba tylko wiedzieć, jaką.”',8:'„Nic nie czuję. Może tak jest lepiej. Tak jest bezpieczniej.”'};
 [4,6,8].forEach(l=>{if(c>=l&&!r.my.th[l]){r.my.th[l]=1;r.rep2.echo.push(L[l]);}});};
const EPI={odosobnienie:r=>`Odosobnienie: po wojnie budujesz dom dalej od wsi. Jesz ${T(r,'sam','sama')}. ${r.sp.n} przychodzi coraz rzadziej, ${r.sp.child||'dziecko'} boi się twojego milczenia. Ludzie mówią, że jesteś ${T(r,'sprawiedliwy','sprawiedliwa')}. Nikt nie mówi, że ${T(r,'dobry','dobra')}. Nocą liczysz, kto mógłby cię zdradzić. Lista jest długa. Twoje imię też na niej jest.`,
 blizna:r=>'Blizna: ufasz mniej niż dawniej i sprawdzasz każdą pieczęć dwa razy. Ale przy palenisku wciąż siadasz z innymi.',
 czlowiek:r=>`Człowiek: zdradzono cię i chciano cię zabić. Mimo to zostajesz ${T(r,'człowiekiem, który','człowiekiem, która')} siada z innymi do miski ryżu. To było trudniejsze niż każda bitwa.`};
const _end=end;end=function(win,reason){const r=G.run;if(r.phase==='end')return true;ensureMyst(r);const m=r.my,dr=drogaOf(m.ch);const ep=m.off?'':' '+EPI[dr](r);
 _end(win,reason+ep);if(!m.off){r.res.lessons.push(dr==='odosobnienie'?'Zdrady zamknęły cię w sobie. Odpowiedzialność za ludzi wymaga, żeby nadal byli przy tobie.':dr==='czlowiek'?'Zostać człowiekiem po zdradzie to też dyscyplina.':'Zaufanie można odbudować. Ty zacząłeś.'.replace('zacząłeś',T(r,'zacząłeś','zaczęłaś')));
  if(G.meta.mem)G.meta.mem.myst={k:m.k,solved:m.solved,forced:m.forced,reac:m.reac,wrong:m.wrong,cl:m.cl,ch:m.ch,log:m.log,dr,names:SUSP.reduce((o,s)=>(o[s]=susN(r,s),o),{}),truth:TRUTH_T[m.k](r)};}
 return true;};
const _memLegacy=memLegacy;memLegacy=function(r){const o=_memLegacy(r);if(r.my&&!r.my.off){o.tajemnica2={kto:r.my.k,rozwiazana:!!r.my.solved&&!r.my.forced,reakcja:r.my.reac||''};o.serce={chlod:r.my.ch,droga:drogaOf(r.my.ch),zdrady:r.my.log.filter(x=>x.v>0).length};}return o;};

/* ---------- widoki ---------- */
function mystCard(r){ensureMyst(r);const m=r.my;if(m.off||!m.done.M1)return'';
 return`<div class="card"><h2>🔏 Dwie pieczęcie</h2><p class="xs mut">Kto dał ${RIVAL} twoje szczegóły i drugą pieczęć? Podejrzani: ${SUSP.map(s=>esc(susS(r,s))).join(', ')}.</p>${m.cl.map(c=>`<p class="sm">• ${esc(c.t)}${c.excl?' <span class="tag">wyklucza</span>':''}${hasT(r,'nicnie')&&c.tr===0?' <span class="tag">?</span>':''}</p>`).join('')||'<p class="sm mut">Brak śladów.</p>'}${m.wrong.length?`<p class="xs bad">Fałszywie oskarżeni: ${m.wrong.map(s=>esc(susS(r,s))).join(', ')}</p>`:''}${m.solved?'<p class="sm good">Sprawa wyjaśniona.</p>':`<p class="xs mut">Oskarżyć możesz w 1277 i 1279 (od ${lvAccMin(r)===1?'1 śladu':'2 śladów'}) i ostatni raz w 1280.</p>`}</div>`;}
function serceCard(c,log,end){return`<div class="card"><h2>🫀 Serce</h2><p class="sm"><b>${serceW(c)}</b> <span class="mut" style="letter-spacing:2px">${serceDots(c)}</span></p><p class="xs mut">Zdrady zamykają serce. Ciepłe chwile i przebaczenie je otwierają. Zamknięte serce daje zimne ręce w bitwie, ale ludzie przestają podchodzić.</p>${end&&log&&log.length?log.map(x=>`<p class="wi"><span class="${x.v>0?'bad':'good'}">${x.v>0?'▼':'▲'}</span> ${esc(x.t)} <span class="xs mut">${seasonLabel(x.s)}</span></p>`).join(''):''}</div>`;}
function mystEnd(M){const x=M.myst;if(!x)return'';const rv={zrozum:'zrozumienie',kara:'kara według prawa',odciecie:'odcięcie się'}[x.reac]||'brak';
 return serceCard(x.ch,x.log,1)+`<div class="card"><h2>Dwie pieczęcie — co naprawdę się działo</h2><p class="sm">Sprawca: <b>${esc(x.names[x.k])}</b>. ${x.solved&&!x.forced?(M.sex==='f'?'Wyjaśniłaś to sama.':'Wyjaśniłeś to sam.'):'Prawda przyszła sama, za późno.'} Reakcja: ${rv}.</p><p class="sm mut">${esc(x.truth)}</p>${x.cl.map(c=>`<p class="wi"><span class="${c.tr?'good':'bad'}">${c.tr?'✓':'✗'}</span> ${esc(c.t)}${c.ex?`<br><span class="xs mut">Naprawdę: ${esc(c.ex)}</span>`:''}</p>`).join('')}${x.wrong.length?`<p class="xs bad">Niewinni, których oskarżył${M.sex==='f'?'aś':'eś'}: ${x.wrong.map(s=>esc(x.names[s])).join(', ')}</p>`:''}<p class="xs mut">Prawdziwe ślady prowadziły do sprawcy od początku. Sprawdzenie pieczęci, kopii w Dazaifu i domu szwagra wyklucza niewinnych.</p></div>`;}
