/* ================= DANE: Wiatr z Morza ================= */
const SEAS=['wiosna','lato','jesień','zima'];
const SEAS_I=['🌸','🌿','🍂','❄️'];
// tura = jedna pora wybranego roku (lata spokoju przeskakujemy)
const TURNS=[[1268,0],[1269,2],[1271,2],[1272,0],[1272,2],[1273,1],[1274,1],[1274,3],[1275,0],[1275,1],[1275,2],[1276,0],[1276,1],[1276,2],[1277,0],[1278,2],[1279,1],[1280,3],[1281,0],[1281,1],[1281,2],[1281,3]];
const LAST_S=TURNS.length-1;
const yearOf=s=>TURNS[Math.min(s,LAST_S)][0];
const szOf=s=>TURNS[Math.min(s,LAST_S)][1];
const NAMES_M=['Gorō','Saburō','Tarō','Jirō','Hikoshirō','Matajirō','Yasaburō','Tōta','Heiji','Kotarō'];
const NAMES_F=['Tsuru','Kame','Matsu','Tora','Fuji','Ume','Kiku','Yae'];
const VILLAGES=['Kurozawa','Ōtsuki','Koyato','Shimoyama','Isago','Nagasaka','Hikiwa','Akitani'];
const MENTORS=['Sadahira','Kagesue','Morihisa','Nobutō'];
const MONKS=['Jōkai','Kakuen','Shōnen'];
const WITNESSES=['Shiroishi Michiyasu','Kikuchi no Jirō','Mitsui Sukenaga','Ōyano Taneyasu','Kōda Gorō','Egami no Tarō'];
const HOME_POS=[[130.74,32.86],[130.70,32.70],[130.80,32.95],[130.66,32.80]];
const STEWARDS=[
 {n:'Hachirō',t:'uczciwy',d:'Ostrożny i uczciwy. Dochód nieco niższy, ale nic nie ginie.',m:.95,th:0,lr:0},
 {n:'Kurōji',t:'zaradny',d:'Sprytny handlarz. Dochód wyższy, ale lubi coś zatrzymać dla siebie.',m:1.15,th:.18,lr:0},
 {n:'Sukejirō',t:'młody',d:'Młody i chętny. Na początku słabszy, uczy się z każdą porą.',m:.85,th:0,lr:.025}];
const POLICY={eco:{n:'Oszczędnie',i:'🪙',d:'Niski dochód, spokojna wieś, zapas na złe czasy.',m:.85,u:-4,g:0},
 bal:{n:'Równowaga',i:'⚖️',d:'Zwykły dochód i spokój.',m:1,u:1,g:0},
 exp:{n:'Ekspansja',i:'📈',d:'Karczunek i więcej danin: dochód rośnie, ale wieś się burzy.',m:1.2,u:7,g:.2}};
const FOCUS={guard:{n:'Straż osobiście',i:'⛩',d:'Liczysz się za 2 ludzi na straży. Dowódca cię widzi.'},
 train:{n:'Łuk i koń',i:'🏹',d:'Ćwiczysz z ludźmi. Rośnie umiejętność.'},
 estate:{n:'Objazd posiadłości',i:'🌾',d:'Uspokajasz wieś (+20% dochodu), sprawdzasz zarządcę.'},
 docs:{n:'Pisma i świadkowie',i:'📜',d:'Zbierasz potwierdzenia zasług (do petycji).'},
 rest:{n:'Odpoczynek',i:'🍵',d:'Nic nie robisz osobiście. Siły wracają szybciej (+25).'}};
const FOCUS_F={train:{n:'Rachunki i zastępca',i:'🧮',d:'Uczysz zastępcę i liczysz zapasy. Rośnie umiejętność.'}};
const COST={men:3,horses:5,arrows:1,prov:1,boats:8};
const UPK={men:1,horses:.5};
const GOODS={men:['👥','Ludzie','wynajem 3, utrzymanie 1/porę'],horses:['🐎','Konie','5, utrzymanie 0,5/porę'],arrows:['🏹','Kołczany strzał','1 za kołczan'],prov:['🍙','Prowiant wojenny','1 za worek, psuje się 5%/porę'],boats:['⛵','Łodzie','8 za łódź']};

const RANKS_M=['Głowa drobnego rodu gokenin','Zasługi uznane przez dowódcę','Nagrodzony przez Kamakurę','Jitō — nadanie posiadłości'];
const RANKS_F=['Głowa drobnego rodu gokenin','Zasługi uznane przez dowódcę','Nagrodzona przez Kamakurę','Jitō — nadanie posiadłości'];
// Zasady w duchu „Extreme Ownership” (Willink, Babin) — słowami mentora z epoki
const PR=[
 ['Ekstremalna odpowiedzialność','Gdy strzała chybi, łucznik nie wini wiatru. Wszystko w twoim polu i w twoim domu jest twoje — także błędy innych.','„To moja wina” w raporcie pory podnosi siły rodziny i daje Rozwagę.'],
 ['Nie ma złych ludzi, są źli przywódcy','Jaki pan, taki oddział. Jaki gospodarz, takie pole. Na co pozwalasz, to staje się zwyczajem.','Zmęczenie rodziny to skutek twojego planu, nie lenistwa.'],
 ['Wiara w sprawę','Kto nie wie, po co idzie, ucieka pierwszy. Pytaj pana, aż zrozumiesz — potem tłumacz swoim.','Wyjaśnianie celu dodaje rodzinie sił.'],
 ['Okiełznaj pychę','Pyszny wojownik nie słyszy, że wróg obchodzi go od tyłu. Wygrywa lepszy pomysł, nawet młodszej siostry.','Przyjęcie cudzego, lepszego pomysłu poprawia plon.'],
 ['Osłaniaj i idź naprzód','Jeden łucznik strzela, drugi biegnie. Wieś przetrwa razem albo wcale.','Dwie osoby przy tej samej pracy: +25%.'],
 ['Prostota','Rozkaz, którego nie powtórzy pachołek, rozsypie się w bitwie.','Więcej niż 3 różne prace jednej pory: −15% (bałagan).'],
 ['Najpierw najważniejsze','Gdy wszystko płonie, gaś najpierw spichrz. Potem resztę.','Priorytet pory: +30% dla jednej pracy.'],
 ['Każdy musi znać cel','Pan nie stoi przy każdym. Gdy wszyscy znają cel, oddział działa i bez rozkazu.','Na wyprawie rodzina pracuje według zostawionego przez ciebie listu.'],
 ['Plan','Zanim wyruszysz, wiedz dokąd, po co i co zrobisz, gdy most będzie zerwany.','Zachowaj ziarno siewne. Bez niego wiosna nie da plonu.'],
 ['Prowadź w górę i w dół','Mów panu o kłopocie, zanim sam go zobaczy. Mów rodzinie, co dzieje się w świecie.','Szczera rozmowa z zarządcą daje łaskę.'],
 ['Decyduj mimo niepewności','Pełnej wiedzy o wrogu nie będzie nigdy. Wybierz, patrz, poprawiaj.','Zwlekanie zwykle kosztuje więcej niż błąd.'],
 ['Dyscyplina daje wolność','Codzienne strzelanie do celu sprawia, że w bitwie ręka nie drży.','Trening łuku i misje dnia w zakładce Życie.'],
 ['„Dobrze.”','Wylało? Dobrze — ziemia będzie żyźniejsza. Szukaj w porażce korzyści.','„Dobrze.” zamienia stratę w Rozwagę.']
];
const MISSIONS=['Wstań o zaplanowanej godzinie — bez drzemki.','Zrób najtrudniejsze zadanie dnia przed południem.','20 minut ruchu: spacer, trening, rower.','Pierwsza godzina dnia bez telefonu.','Posprzątaj jedno miejsce przez 10 minut.','Zrób jedną rzecz, którą odkładasz od tygodnia.','Gdy coś pójdzie źle, powiedz: „to moja odpowiedzialność, naprawię to”.','Przeczytaj 10 stron książki.','Wypij szklankę wody, zanim wypijesz kawę.','Zapisz 3 priorytety na jutro (w tej zakładce).','Połóż się spać o stałej porze.','Zapytaj kogoś bliskiego, w czym możesz pomóc — i pomóż.','Zapisz jedną lekcję z dzisiejszego błędu.','Skończ jedno rozpoczęte zadanie, zanim zaczniesz nowe.','Pracuj 45 minut w pełnym skupieniu.','Przygotuj rzeczy na jutro wieczorem.','Zjedz jeden posiłek bez ekranu.','Wyślij wiadomość, którą odkładasz.','Przejdź się bez słuchawek i pomyśl o swoim celu.','Podziękuj komuś konkretnie za jego pracę.'];

const PR2=['„Moja odpowiedzialność” w raporcie podnosi morale ludzi i daje Rozwagę.','Ludzie dezerterują przez twój plan zapasów, nie przez lenistwo.','Wyjaśnianie celu dodaje ludziom ducha.','Przyjęcie cudzego, lepszego pomysłu daje przewagę.','W bitwie: kto osłania towarzysza, ma świadka.','Mniej zakupów, ale właściwych: konie, strzały, prowiant.','Jedno zadanie osobiście w porze — wybierz najważniejsze.','Zarządca prowadzi posiadłość według twojej polityki.','Przed najazdem: prowiant na cały pochód, nie na dzień.','Petycja: fakty, świadkowie, pisma — prosto do urzędnika.','Na wieść o statkach zdecyduj od razu.','Codzienny trening łuku i misje dnia w zakładce Życie.','„Dobrze.” Brak nagrody to powód, by jechać do Kamakury.'];
PR.forEach((p,i)=>{p[2]=PR2[i];});
PR[0][1]='Gdy łódź nie dopłynie, wioślarz nie wini fali. Wszystko w twoim rodzie jest twoje — także błędy zarządcy.';
PR[9][1]='Pan w Kamakurze nie widzi Hakaty. Jeśli ty mu nie powiesz, nikt nie powie.';

// Mapa zatoki Hakata: [lon,lat,nazwa,opis]
const HSITES={
 imazu:[130.262,33.598,'Imazu','1274-10-20: lądowanie zachodniego skrzydła. Zachodni koniec muru.'],
 ikino:[130.312,33.583,'Ikinomatsubara','Odcinek muru prowincji Higo. 1281: Kikuchi Takefusa na murze.'],
 torikai:[130.362,33.588,'Torikai-gata','1274-10-20: szarża Takezakiego Suenagi.'],
 akasaka:[130.386,33.588,'Akasaka','1274-10-20: walki z Mongołami, Kikuchi Takefusa.'],
 hakata:[130.41,33.597,'Hakata','Port i dzielnica kupców Song.'],
 hakozaki:[130.425,33.617,'Hakozaki','1274-10-20: chram Hachimana spalony.'],
 kashii:[130.443,33.658,'Kashii','Wschodni koniec muru.'],
 noko:[130.305,33.628,'Nokonoshima','Wyspa w zatoce.'],
 shika:[130.29,33.668,'Shikanoshima','1281-06-06/08: Mongołowie zajmują wyspę; nocne napady łodziami.']
};
const WALL=[[130.255,33.595],[130.312,33.581],[130.362,33.586],[130.40,33.594],[130.425,33.614],[130.443,33.656]];
// Mapa Kiusiu
const KSITES={
 dazaifu:[130.53,33.51,'Dazaifu','Siedziba Shōnich i urzędu Kiusiu.'],
 hakata:[130.41,33.60,'Zatoka Hakata','1274 i 1281: tu lądują najeźdźcy.'],
 tsushima:[129.32,34.42,'Cuszima','1274-10-05 i 1281-05-21: pierwszy cel najazdów.'],
 iki:[129.72,33.79,'Iki','1274-10-14: obrońcy giną. 1281: znów zajęta.'],
 hirado:[129.55,33.36,'Hirado','1281, 7 mies.: łączenie się flot.'],
 takashima:[129.75,33.44,'Takashima','1281-閏7-01: tajfun; 閏7-05/07: walki z rozbitkami.'],
 mizuki:[130.51,33.535,'Mizuki','Stary wał obronny (VII w.); tu cofnęli się obrońcy w 1274.']
};
const JSITES={
 kamakura:[139.55,35.32,'Kamakura','Siedziba siogunatu. 1275-09-07: posłowie ścięci w Tatsunokuchi.'],
 kyoto:[135.77,35.01,'Kioto','Dwór cesarski i urząd Rokuhara (od 1221).'],
 uji:[135.80,34.89,'Uji','1221-06-13/14: przeprawa wojsk Kamakury.'],
 hakata:[130.41,33.60,'Hakata','Brama do kontynentu.']
};

/* -------- PRZERYWNIK 1221 -------- */
const INTER=[
 {l:'Pierwsi przez wezbraną rzekę Uji',s:'Wielka nagroda albo wielkie straty',u:U=>U.luk>=4||U.cialo>=4?'Łuk i Ciało przodka: większa szansa':'',f:(r,L)=>{const U=lvAnc(r),hu=!!(U&&(U.luk>=4||U.cialo>=4));const ok=(L&&L.ranga>=3)||rr()<.6+(hu?.25:0);if(ok){r.estate.lvl=3;r.men=2;r.rep+=5;r.items.push('Grot spod Uji (1221)');return'Twój pradziad przebył rzekę przy pierwszych sztandarach.'+(hu?(ancF(r)?` Prowadził go syn ${L.boh}. Matka nauczyła go łuku i dała mu swoją cięciwę.`:` ${L.boh} miał pięćdziesiąt cztery lata. Młodsi trzymali się jego strzemienia.`):'')+' Nagroda: większy udział ziemi w Higo.';}r.estate.lvl=2;r.men=1;return'Rzeka porwała ludzi i konie. Ród dostał tylko mały udział ziemi w Higo.';}},
 {l:'Prowadź tabory i konie armii',s:'Logistyka: konie, strzały, doświadczenie',u:U=>U.ziemia>=3||U.slowo>=3?'Ziemia i Słowo przodka: więcej ryżu':'',g:1,f:r=>{const U=lvAnc(r),hu=!!(U&&(U.ziemia>=3||U.slowo>=3));r.estate.lvl=2;r.men=3;r.horses+=2;r.arrows+=3;r.roz+=1;if(hu)r.rice+=3;return'Wojsko szło szybko, bo miało co jeść.'+(hu?(ancF(r)?` Pradziad liczył tak, jak nauczyła go matka, ${r.leg.boh}: ile je człowiek i ile dźwiga koń.`:` ${r.leg.boh} wiedział, ile je człowiek i ile dźwiga koń — liczył to od dziecka na polu w Sagami.`)+' Z taborów zostało jeszcze ziarno dla rodu (ryż +3).':'')+' Wodzowie zapamiętali twój ród. Mały udział ziemi w Higo i dobre konie.';}},
 {l:'Zostań przy ziemi, wyślij zastępcę',s:'Bezpiecznie, zapasy zamiast chwały',u:U=>U.slowo>=4?'Słowo przodka: bez utraty imienia':'',f:r=>{const U=lvAnc(r),hu=!!(U&&U.slowo>=4);r.estate.lvl=2;r.men=2;r.rice+=8;if(!hu)r.rep-=5;return'Zastępca walczył uczciwie. Ród dostał mały udział ziemi w Higo'+(hu?`. ${ancF(r)?'Prababka':'Pradziad'} ${r.leg.boh} ${ancF(r)?'pisała':'pisał'} do Kamakury o każdym kroku zastępcy, z datami i świadkami — wasze imię nie zginęło.`:', ale w Kamakurze mało kto zna wasze imię.');}}];

/* -------- KRONIKA (indeks = tura) -------- */
const HIST={
 0:{t:'List z kontynentu',dt:'1268, 1–3 mies.',txt:'Do Dazaifu przybył poseł z Goryeo z listem wielkiego chana Kubilaja. Pisze o „przyjaźni”, ale grozi wojną. Kamakura nie odpowiada. Młody Hōjō Tokimune, 18 lat, zostaje regentem (shikken). Ty właśnie przejąłeś ród po ojcu.',lesson:7},
 1:{t:'Posłowie wracają',dt:'1269',txt:'Kolejni posłowie. Na Cuszimie porwano dwóch wyspiarzy, by pokazać im potęgę chana. Shōni z Dazaifu każe gokeninom sprawdzić konie i broń. Wojownik wystawia ludzi i zaopatrzenie na własny koszt.',unlock:'log',lesson:8},
 2:{t:'Rozkaz z Kamakury',dt:'1271, 9 mies.',txt:'Kamakura nakazuje wojownikom wschodu, którzy mają ziemię w Kiusiu, przybyć i bronić wybrzeża. W Imazu stoi nowy poseł chana. Na drogach do Hakaty coraz więcej obcych sztandarów.',ks:['tsushima','iki'],lesson:2},
 3:{t:'Straż na wybrzeżu',dt:'1272, 2 mies.',txt:'Zaczyna się straż przeciw obcym (ikoku keigo). Każdy gokenin z Kiusiu wysyła ludzi na wybrzeże Chikuzen i Hizen na zmiany. Nie wyślesz — dowódca to zapamięta.',unlock:'guard',hs:['hakata','hakozaki','imazu'],lesson:0},
 5:{t:'Statki w Goryeo',dt:'1273',txt:'Kupcy z Hakaty mówią: w Goryeo upadł ostatni bunt przeciw Mongołom. Teraz cały kraj buduje dla chana statki. Setki statków.',lesson:10,
  ch:[{l:'Zapłać kupcowi za dokładne wieści',s:'−2 ryżu, lepsze przygotowanie',g:1,p:10,f:r=>{r.prep++;return'Kupiec mówi o koniach na statkach i o łukach strzelających z daleka. Wiesz, czego się spodziewać. '+fx(r,{r:-2});}},{l:'Plotki kupców to nie twoja sprawa',f:r=>'Wracasz do posiadłości.'}]},
 6:{t:'Przed burzą',dt:'1274, lato',txt:'Gońcy z Cuszimy: w portach Goryeo stoją gotowe statki. Shōni Kakue wzywa wszystkich gokeninów, by byli w gotowości do 10 miesiąca. Ile prowiantu i strzał zabierzesz?',lesson:8},
 7:{t:'Najazd Bun\'ei',dt:'1274, 10 mies.',txt:'10/5 flota chana uderzyła na Cuszimę, 10/14 na Iki. Obrońcy zginęli. 10/20 statki weszły do zatoki Hakata. Bijcie w bębny — wszyscy do Hakaty!',ks:['hakata','dazaifu','mizuki'],hs:['torikai','akasaka','hakata'],exp:'B1'},
 8:{t:'Lista nagród',dt:'1275, wiosna',txt:'Rano po bitwie flota zniknęła. Tradycja mówi o burzy; być może najeźdźcy po prostu się wycofali. Teraz Shōni Kakue spisuje zasługi i wysyła listę do Kamakury.',list:1,lesson:9},
 9:{t:'Petycja',dt:'1275, 6 mies.',txt:'Nagród jest mało — wojna obronna nie daje zdobytej ziemi. Słyszysz o Takezakim Suenadze z Higo: sprzedał konie i siodła, by pojechać do Kamakury i samemu opowiedzieć o swoich czynach. Co robisz?',petition:1,lesson:9},
 10:{t:'Kamakura',dt:'1275, jesień',txt:'Posłów chana — Du Shizhonga i jego towarzyszy — ścięto w Tatsunokuchi koło Kamakury (9/7). Odpowiedź Tokimune jest jasna: wojna.',lesson:11},
 11:{t:'Kamienny mur',img:'g2_mur',dt:'1276, 3 mies.',txt:'Kamakura każe zbudować kamienny mur wzdłuż całej zatoki Hakata, od Imazu po Kashii. Każda prowincja dostaje odcinek według ziemi swoich gokeninów. Odcinek Higo leży pod Ikinomatsubarą. Płacisz kamieniem, ryżem i ludźmi. Kupcy oferują też łodzie.',unlock:'wall',hs:['ikino','kashii'],lesson:6},
 14:{t:'Mur stoi',dt:'1277, wiosna',txt:'Mur prawie gotowy: kamień od strony morza, ziemia od lądu, wysokość człowieka i więcej. Teraz trzeba go strzec i naprawiać po każdej ulewie.',lesson:11},
 16:{t:'Upadek Song',dt:'1279',txt:'Ostatni cesarz Song zginął w morzu pod Yamen. Chan rządzi całymi Chinami. Nowi posłowie przybyli do Hakaty — tym razem ścięto ich na miejscu. Kupcy Song w Hakacie milkną.',lesson:10},
 17:{t:'Dwie floty',dt:'1280, zima',txt:'Wieści z Dazaifu: chan szykuje dwie armie — jedną z Goryeo, drugą, większą, z południowych Chin. Tym razem przypłyną z pługami i ziarnem, by zostać.',lesson:8,
  ch:[{l:'Zbuduj z ludźmi tratwy i ćwicz nocne wypady',s:'−2 ryżu, łodzie się przydadzą',g:1,p:6,f:r=>{r.prep++;return'Twoi ludzie uczą się wiosłować nocą. '+fx(r,{r:-2});}},{l:'Mur nas obroni',f:r=>'Mur jest mocny. Ale czy wystarczy?'}]},
 18:{t:'Ostatnie przygotowania',dt:'1281, wiosna',txt:'Armia z Goryeo wyrusza (5 mies.). Mówi się o długiej kampanii. Prowiant na tygodnie, strzały, łodzie na nocne wypady.',lesson:8},
 19:{t:'Najazd Kōan',dt:'1281, 5–6 mies.',txt:'5/21 Cuszima, potem Iki. 6/6 statki wpływają do zatoki Hakata — i widzą mur. Lądowania nie ma. Najeźdźcy zajmują Shikanoshimę. Nocą obrońcy wypływają małymi łodziami na statki.',hs:['shika','noko'],exp:'B2'},
 20:{t:'Tajfun',dt:'1281, 閏7 mies.',txt:'Flota z Goryeo odpłynęła ku Hirado i połączyła się z wielką flotą z południa pod Takashimą. W pierwszym dniu 閏7 miesiąca uderzył tajfun. Rano zatoka pełna jest wraków i rozbitków.',ks:['hirado','takashima'],exp:'B3'},
 21:{t:'Rachunek',dt:'1281, zima',txt:'Najazd odparty. Teraz każdy chce nagrody — a ziemi do rozdania nie ma. Dowódcy spisują zasługi.',final:1}
};

/* -------- BITWY -------- */
const EXP={
 B1:{n:'Hakata 1274',d:'10/20',need:1,steps:[
  {night:1,d:r=>T(r,'Noc przed 10/20. Zatoka świeci: setki latarni na statkach, jak drugie miasto na wodzie. Konie nie śpią. Kotarō siedzi przy ogniu i ściska woreczek matki. Gonza woskuje cięciwy. Od strony Hakozaki słychać bęben chramu.','Noc przed 10/20. Z Dazaifu widać łunę nad zatoką. Ludzie twojego zastępcy wyruszają przed świtem. Kotarō siedzi przy bramie i ściska woreczek matki. Gonza woskuje cięciwy.'),
   th:r=>T(r,'„Tyle świateł. Każde to łódź. Każda łódź to ludzie.”','„Jutro będę liczyć strzały. Oni będą je wypuszczać.”'),ch:[
   {l:'Usiądź przy Kotarō i porozmawiaj',s:'Kotarō to zapamięta',g:1,f:r=>{bond(r,'kotaro',1);return'Pytasz o matkę. Kotarō opowiada o kasztanach, które suszy na dachu. Potem pyta cicho: „Czy boli?” Mówisz, że nie wiesz. To prawda.';}},
   {l:'Napinaj z Gonzą cięciwy do świtu',s:'Lepiej przygotowani',f:r=>{r.ex.mod+=.5;return'Gonza sprawdza każdą cięciwę zębami. Dwie pękają w rękach. Lepiej teraz niż jutro.';}},
   {l:'Idź do chramu Hakozaki pomodlić się',s:'Spokojniejsze ręce',f:r=>{r.ex.risk=Math.max(0,r.ex.risk-.03);return'Kapłani palą ogniska przed chramem. Ktoś obok ciebie modli się głośno o wiatr. Ty prosisz tylko o spokojne ręce.';}}]},
  {d:r=>T(r,'Pędzisz z ludźmi do Hakaty. Nad zatoką dym. Shōni Kagesuke każe czekać, aż zbierze się całe wojsko. Gdzie stajesz?','Ty prowadzisz zaopatrzenie z Dazaifu. Twój zastępca z ludźmi pędzi do Hakaty. Gdzie każesz mu stanąć?'),place:1,ch:[
   {l:'Torikai-gata, na przedzie',s:'Pierwsza szarża = wielka zasługa i ryzyko',v:'Torikai-gata',f:r=>{r.ex.mod+=1;r.ex.risk+=.1;r.fl.front=1;return'Na piaskach Torikai widać szyk wroga. Bębny, gongi, chorągwie.';}},
   {l:'Akasaka, z Kikuchim',s:'Obok sławnego wojownika z Higo',g:1,p:4,v:'Akasaka',f:r=>{r.ex.mod+=1;return'Kikuchi Takefusa wita was skinieniem. Będzie wielu świadków.';}},
   {l:'Hakozaki, przy chramie',s:'Bezpieczniej, mniej sławy',v:'Hakozaki',f:r=>{r.ex.mod-=.5;r.ex.risk-=.05;return'Pod chramem jest spokojniej. Na razie.';}}]},
  {timed:1,img:'g2_torikai',hes:{f:r=>{r.fl.apart=1;r.ex.mod-=.5;return T(r,'Stoisz. Huk zabiera ci słuch. Koń staje dęba, a ludzie rozbiegają się na boki, każdy sam.','Goniec czeka na odpowiedź. Czekasz za długo. Zastępca rozkazuje sam — i każdy walczy osobno.');}},
   d:r=>T(r,`Pierwszy huk tetsuhau. Żelazna kula pęka w powietrzu, ogień i dym. Koń staje dęba. W uszach cisza, jakby ktoś zatkał je wełną. ${SZW} ma rannego konia, Kotarō biegnie pieszo za tobą.`,'Goniec od zastępcy, bez tchu: wróg walczy w szyku, nie pojedynkami, i rzuca żelazne kule z ogniem. Ludzie się rozbiegają. Rozkaz — teraz.'),
   th:r=>T(r,'„Patrz na mnie, nie na huk — tak go uczyłem.”','„Tam jest Kotarō. I brat mojego męża.”'),ch:[
   {l:r=>T(r,'Osłaniaj szwagra i trzymajcie się razem','Trzymać się razem i osłaniać się nawzajem'),g:1,p:4,f:r=>{r.ex.mod+=1;r.fl.shield=1;r.ex.wit=SZW+' (szwagier)';return`Osłaniacie się nawzajem. ${SZW} widzi każdy twój ruch — będzie świadek.`;}},
   {l:r=>T(r,'Szarżuj sam po sławę','Szarżować po sławę, każdy jak umie'),f:r=>{r.fl.apart=1;r.ex.mod+=rr()<.4?2:-2;r.ex.risk+=.1;return'Konie płoszą się od huku. Pędzisz przed siebie i nie oglądasz się.';}}]},
  {battle:1},{merit:1}],risk:.3},
 B2:{n:'Nocne łodzie 1281',d:'6/8',need:1.5,boat:1,steps:[
  {d:r=>T(r,'Mur trzyma. Na murze pod Ikinomatsubarą siedzi Kikuchi Takefusa. Nocą wojownicy wypływają łodziami na statki pod Shikanoshimą.','Mur trzyma. Zastępca pyta, czy wypłynąć nocą na statki pod Shikanoshimą.'),ch:[
   {l:r=>r.boats>0?'Wypłyń łodzią rodu':'Szukaj miejsca na cudzej łodzi',s:r=>r.boats>0?'Masz łódź — pewny wypad':'Może się nie udać, łódź przeładowana',g:1,p:10,f:r=>{if(r.boats>0){r.fl.ownBoat=1;r.ex.mod+=2;return'Twoi ludzie wiosłują cicho. Statek wroga jest coraz bliżej.';}if(rr()<.45){r.fl.otherBoat=1;r.ex.mod+=.5;return'Po długich prośbach ktoś zabiera was na swoją łódź. Woda sięga prawie burty.';}r.ex.mod-=1.5;r.ex.skip=1;return'Odprawiono cię z łodzi dowódcy. Tej nocy zostajesz na brzegu.';}},
   {l:'Strzeż muru, niech płyną inni',s:'Bezpiecznie, mało sławy',f:r=>{r.ex.mod-=1;r.ex.risk=0;return'Stoisz na murze całą noc.';}}]},
  {timed:1,img:'g2_nocne_lodzie',if:r=>!r.ex.skip&&r.ex.risk>0,hes:{f:r=>{r.ex.mod-=.5;return T(r,'Za długo. Z góry leci kamień i łódź odbija od burty. Wracacie z niczym.','Czekasz na brzegu, aż ktoś coś powie. Łódź zastępcy odbija od burty bez rozkazu.');}},
   d:r=>T(r,`Burta statku jak ściana. Mokre drewno, smoła, z góry krzyki w obcej mowie. Łódź uderza o kadłub.${alive(r,'gonza')&&!r.fl.gonzaHome?' Gonza stoi na dziobie z chorągwią i nie kuca.':''}`,'Na brzegu przy ognisku czekasz na znak. Z wody dobiega trzask drewna i krzyk. Ktoś przybiega: łódź zastępcy jest przy burcie. Co mają robić?'),
   th:r=>T(r,'„Jeden ruch. Ręka, lina, burta.”','„Nie widzę ich. Słyszę tylko wodę.”'),ch:[
   {l:r=>T(r,'Wspinaj się pierwszy po burcie','Wejść na pokład, zanim wróg się zbierze'),s:'Wielka zasługa i ryzyko',f:r=>{r.ex.mod+=1;r.ex.risk+=.05;return'Chwytasz linę. Drewno jest śliskie od wody.';}},
   {l:r=>T(r,'Trzymaj łódź przy burcie i osłaniaj ludzi','Trzymać łódź i osłaniać wspinających się'),g:1,f:r=>{r.ex.mod+=.5;if(alive(r,'gonza'))bond(r,'gonza',1);return'Odpychasz tarczą kamienie lecące z góry. Nikt nie wypada.';}}]},
  {battle:1},{merit:1}],risk:.25},
 B3:{n:'Takashima 1281',d:'閏7/7',need:1,steps:[
  {img:'g2_po_tajfunie',d:r=>T(r,'Poranek po tajfunie. Szare morze, spokojne jak miska. Deski, maszty, ciała. Mewy. Dowódcy każą dobić resztki armii na wyspie Takashima. Droga daleka, z Hakaty do Hizen.','Poranek po tajfunie. Dowódcy wzywają do Takashimy, żeby dobić resztki armii. Droga daleka. Co z ludźmi?'),
   th:r=>'„Wczoraj bałem się tych statków. Dziś to tylko drewno.”'.replace('bałem',T(r,'bałem','bałam')),ch:[
   {l:'Prowiant na drogę dla wszystkich i porządek marszu',s:'Zużywa prowiant',g:1,p:8,f:r=>{if(r.prov>=r.men+1){r.prov-=r.men+1;r.ex.mod+=1;return'Twoi ludzie dochodzą syci i gotowi.';}r.ex.mod-=1;return'Prowiantu za mało. Ludzie głodni po drodze.';}},
   {l:'Pędź naprzód, jedzenie znajdzie się po drodze',f:r=>{r.ex.mod-=.5;return'Po drodze rabuje się wsie. Twoi ludzie też.';}}]},
  {timed:1,hes:{f:r=>{r.ex.mod-=.5;return T(r,'Stoisz. Inny wojownik podchodzi, nie patrzy na ciebie i robi to, czego ty nie zrobiłeś.','Zastępca czeka na twoje słowo. Nie mówisz nic. Rozbitka zabiera ktoś inny.');}},
   d:r=>T(r,'W płyciźnie klęczy rozbitek. Mokry, bez broni. Unosi ręce i mówi coś szybko. Jedno słowo powtarza kilka razy: „Song. Song.” Za tobą ktoś woła, że rozkaz to nie brać jeńców.','Zastępca przyprowadza rozbitka z płycizny. Mokry, bez broni. Powtarza: „Song. Song.” Rozkaz dowódców: nie brać jeńców. Co robisz?'),
   th:r=>'„Ma ręce rybaka. Albo wioślarza. Albo kogoś, kto ma matkę.”',ch:[
   {l:'Oddaj go dowódcy — mówi, że jest z Song',s:'Ludzi z Song oszczędzano',g:1,f:r=>{r.ex.mod+=.5;r.rep=clamp(r.rep+1,0,100);return'Pisarz dowódcy notuje: jeniec z południowych Chin. Ludzi Song oszczędza się — kupcy z Hakaty ich znają. (reputacja +1)';}},
   {l:'Weź głowę — dowódca liczy głowy',s:'Zasługa',f:r=>{r.ex.mod+=1;return'Szybko. Pisarz zapisze głowę. Ty zapamiętasz twarz.';}},
   {l:'Puść go w stronę skał',s:r=>r.my&&r.my.ch>=7?'Twoje serce milczy':'Litość wbrew rozkazowi',need:r=>!(r.my&&r.my.ch>=7),f:r=>{r.fl.mercy=1;r.ex.mod-=.5;r.roz+=1;return'Pokazujesz mu skały na północy. Biegnie, potyka się, nie ogląda. Nikt nic nie widział. Chyba. (rozwaga +1)';}}]},
  {battle:1},{merit:1}],risk:.2}
};

/* -------- ZDARZENIA (losowe) -------- */
// fx: r ryż, l reputacja, z zasługa, w rozwaga, m ludzie, h konie, a strzały, p prowiant, u niepokój wsi
const EV=[
 {t:'Spór o miedzę',d:v=>`Sąsiedni gokenin ${v.nb} przesunął kamienie graniczne na twoją ziemię.`,ch:[
  {l:'Zbierz świadków i pisma, złóż skargę u Shōniego',g:1,p:9,f:r=>{if(rr()<.7)return'Sąd przyznaje ci rację. '+fx(r,{l:3,w:1});return'Sprawa się wlecze. '+fx(r,{w:1});}},
  {l:'Przesuń kamienie z powrotem nocą',f:r=>{later(r,1,{l:-6},'Sąsiad poskarżył się w Dazaifu.');return'Kamienie wracają na miejsce.';}},
  {l:'Odpuść, są ważniejsze sprawy',f:r=>'Tracisz kawałek pola. '+fx(r,{u:3})}]},
 {t:'Kupiec z Hakaty',d:v=>'Kupiec Song proponuje tanie strzały z Chin: 4 kołczany za 3 ryżu.',ch:[
  {l:'Kup',s:'−3 ryżu, +4 kołczany',g:1,f:r=>fx(r,{r:-3,a:4})},
  {l:'Nie ufaj obcym towarom',f:r=>'Kupiec wzrusza ramionami.'}]},
 {t:'Lichwiarz',d:v=>'Lichwiarz z Hakaty pożyczy 10 ryżu pod zastaw kawałka ziemi.',ch:[
  {l:'Weź pożyczkę',s:'+10 ryżu teraz, potem −14',f:r=>{later(r,3,{r:-14},'Lichwiarz upomina się o dług z procentem.');return fx(r,{r:10});}},
  {l:'Odmów i tnij wydatki',g:1,p:8,f:r=>'Zaciskasz pas. Ziemia zostaje twoja. '+fx(r,{w:1})}]},
 {t:'Dziedzictwo',d:v=>`Młodszy brat ${v.nb2} chce swojej części ziemi — tak każe zwyczaj dzielenia majątku.`,ch:[
  {l:'Daj mu część, ale niech służy w twoim oddziale',g:1,p:4,f:r=>{r.estate.lvl=Math.max(1,r.estate.lvl-.25);return'Brat dostaje pole i staje przy tobie w bitwie. '+fx(r,{m:1});}},
  {l:'Odmów — ród musi być silny w jednym ręku',f:r=>{later(r,1,{l:-4,u:6},'Brat skarży się krewnym i w Dazaifu.');return'Brat odchodzi obrażony.';}}]},
 {t:'Chory koń',when:r=>r.horses>0,d:v=>'Jeden z koni kuleje i nie je.',ch:[
  {l:'Wezwij koniarza',s:'−2 ryżu',g:1,f:r=>'Koń wraca do sił. '+fx(r,{r:-2})},
  {l:'Przeczekaj',f:r=>{if(rr()<.5){r.horses--;return'Koń padł.';}return'Koń wyzdrowiał sam.';}}]},
 {t:'Zen w Hakacie',d:v=>`Mnich ${v.monk} ze świątyni w Hakacie mówi: „Regent Tokimune ćwiczy zen. Strach to tylko myśl.”`,ch:[
  {l:'Siedź z mnichem w ciszy przez kilka dni',g:1,p:11,f:r=>fx(r,{w:2})},
  {l:'Nie ma czasu na siedzenie',f:r=>'Wracasz do spraw.'}]},
 {t:'Dezerter ze straży',when:r=>r.unl.guard,d:v=>`Jeden z twoich ludzi uciekł ze straży do domu. Mówi, że rodzina głoduje.`,ch:[
  {l:'„To mój błąd — nie dopilnowałem zapasów jego rodziny.” Pomóż im',s:'−2 ryżu',g:1,p:0,f:r=>{r.stats.owned++;return'Wraca na straż i mówi o tobie dobrze. '+fx(r,{r:-2,l:2,w:1});}},
  {l:'Ukarz go przy wszystkich',f:r=>{r.stats.blamed++;if(rr()<.5)return'Inni milkną i patrzą w ziemię. '+fx(r,{m:-1});return'Porządek jest. Zaufanie mniejsze.';}}]},
 {t:'Rozbity statek',when:r=>r.s>=8,d:v=>'Na brzeg wyrzuciło szczątki statku. Rybacy zbierają drewno i żelazo.',ch:[
  {l:'Weź drewno na łódź i oddaj resztę rybakom',g:1,f:r=>{if(r.unl.wall)return'Masz deski na łódź. '+fx(r,{r:2});return'Masz drewno na opał i wdzięcznych rybaków. '+fx(r,{u:-4});}},
  {l:'Zabierz wszystko dla siebie',f:r=>'Rybacy patrzą krzywo. '+fx(r,{r:4,u:5})}]},
 {t:'Pomysł z ludu',d:v=>`Twój stary sługa mówi: „Panie, zamiast kupować strzały, niech chłopi robią je zimą z trzciny.”`,ch:[
  {l:'Dobry pomysł — zróbmy tak',g:1,p:3,f:r=>fx(r,{a:3})},
  {l:'Strzały ma robić rzemieślnik',f:r=>'Sługa milknie.'}]},
 {t:'Wezwanie do Dazaifu',when:r=>r.unl.guard,d:v=>'Shōni wzywa gokeninów na naradę o straży. Daleka droga.',ch:[
  {l:'Jedź osobiście i zgłoś, czego brakuje na twoim odcinku',g:1,p:9,f:r=>'Dowódca docenia jasny raport. '+fx(r,{l:4,r:-1})},
  {l:'Wyślij sługę z listem',f:r=>fx(r,{l:-1})}]},
 {t:'Za dużo planów',d:v=>'Zarządca chce karczować las, ludzie chcą naprawić dachy, a ty chcesz kupić konie.',ch:[
  {l:'Jedna rzecz na tę porę — reszta poczeka',g:1,p:5,f:r=>'Zrobione porządnie. '+fx(r,{w:1,u:-2})},
  {l:'Wszystko naraz',f:r=>'Nic nie skończone. '+fx(r,{u:4,r:-2})}]},
 {t:'Burza nad wybrzeżem',when:r=>r.unl.wall,d:v=>'Ulewa podmyła twój odcinek muru.',ch:[
  {l:'Naprawić od razu',s:'−2 ryżu',g:1,p:8,f:r=>'Mur znów stoi. '+fx(r,{r:-2,l:2})},
  {l:'Po żniwach',f:r=>{later(r,1,{l:-5},'Inspektor Shōniego znalazł dziurę w twoim odcinku muru.');return'Na razie nikt nie patrzy.';}}]}
];
