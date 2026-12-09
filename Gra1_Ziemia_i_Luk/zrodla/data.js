/* ================= DANE: Ziemia i Łuk ================= */
const SEAS=['wiosna','lato','jesień','zima'];
const SEAS_I=['🌸','🌿','🍂','❄️'];
const LAST_S=20; // 0 = wiosna 1180 … 20 = wiosna 1185
const yearOf=s=>1180+Math.floor(s/4);
const NAMES_M=['Tarō','Jirō','Saburō','Gorō','Tōta','Matatarō','Hikojirō','Yasaburō','Kotarō'];
const NAMES_F=['Tsuru','Kame','Matsu','Tora','Fuji','Ume','Kiku','Yae'];
const VILLAGES=['Kurozawa','Ōtsuki','Koyato','Shimoyama','Isago','Nagasaka','Hikiwa','Akitani'];
const LORD_GIVEN=['Yoshikata','Yoshinobu','Yoshikage','Yoshitsura','Yoshinao'];
const MENTORS=['Sadahira','Kagesue','Morihisa','Nobutō'];
const STEWARDS=['Hachirō','Kurōji','Matagorō','Sukejirō'];
const MONKS=['Jōkai','Kakuen','Shōnen'];
const HOME_POS=[[139.62,35.20],[139.65,35.17],[139.60,35.235],[139.675,35.215]];

const RANKS_M=['Chłopiec ze wsi','Genin — sługa domu pana','Pachołek wojenny','Rōtō — zbrojny wasal','Rōtō z polem od pana'];
const RANKS_F=['Dziewczyna ze wsi','Służąca w domu pana','Szafarka dworu','Zaufana zarządczyni dworu','Zarządczyni z polem od pana'];

const ACT={
 field:{n:'Pole',i:'🌾',cost:22},
 lord:{n:'Służba u pana',i:'🏯',cost:18},
 forest:{n:'Las i morze',i:'🌲',cost:15},
 craft:{n:'Słoma',i:'🧺',cost:10},
 bow:{n:'Łuk',i:'🏹',cost:14},
 rest:{n:'Odpoczynek',i:'😴',cost:-40}
};
const FIELD_NEED=[4,3,4,0]; // praca na poletko: wiosna, lato, jesień, zima
const DUTY=[0,2,3,3, 3,3,3,3, 6,3,3,3, 3,4,3,5, 4,3,4,4, 4];
const CONS=1.5; // ryż na osobę na porę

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

// Miejsca na mapie regionu: [lon,lat,nazwa,opis]
const SITES={
 kinugasa:[139.665,35.255,'Kinugasa','Warownia rodu Miura (Kinugasa-jō). Pada 1180-08-26/27; Miura Yoshiaki ginie.'],
 kamakura:[139.552,35.319,'Kamakura','Yoritomo wkracza 1180-10-06 i czyni ją swoją bazą.'],
 kokufu:[139.32,35.31,'Siedziba Sagami','Siedziba urzędu prowincji (położenie przybliżone).'],
 hojo:[138.95,35.05,'Hōjō (Izu)','Dom Hōjō Tokimasy. 1180-08-17: napad na Yamakiego Kanetakę.'],
 mishima:[138.92,35.12,'Mishima','Siedziba prowincji Izu, chram Mishima.'],
 ishibashi:[139.13,35.215,'Ishibashiyama','1180-08-23: klęska Yoritomo z rąk Ōby Kagechiki.'],
 kotsubo:[139.575,35.297,'Kotsubo','1180-08-24: starcie Miurów z Hatakeyamą Shigetadą.'],
 manazuru:[139.14,35.155,'Manazuru','1180-08-28: Yoritomo odpływa łodzią do Awa.'],
 awa:[139.83,35.10,'Awa','1180-08-29: lądowanie Yoritomo; tu dociera ród Miura.'],
 chiba:[140.12,35.60,'Chiba','1180-09: Chiba Tsunetane dołącza do Yoritomo.'],
 hakone:[139.02,35.20,'Hakone','Przełęcz na drodze na zachód.'],
 fuji:[138.64,35.12,'Fujigawa','1180-10-20: Taira wycofują się prawie bez walki.']
};
const JSITES={
 kamakura:[139.55,35.32,'Kamakura',''],
 kyoto:[135.77,35.01,'Kioto','Stolica. 1183-07-25 Taira uciekają z miasta.'],
 kurikara:[136.82,36.68,'Kurikara','1183-05-11: Kiso Yoshinaka rozbija Tairów.'],
 uji:[135.80,34.89,'Uji','1184-01-20: Yoshinaka pokonany, ginie pod Awazu.'],
 ichi:[135.10,34.65,'Ichi-no-Tani','1184-02-07: Noriyori od frontu, Yoshitsune od tyłu.'],
 yashima:[134.10,34.36,'Yashima','1185-02-19: atak Yoshitsune.'],
 ashiya:[130.66,33.89,'Ashiya-ura','1185-02-01: wojsko Noriyoriego wygrywa w Kiusiu.'],
 dan:[130.96,33.96,'Dan-no-ura','1185-03-24: klęska Tairów, Antoku ginie w morzu.']
};

// Polecenia z odprawy u zarządcy (test pamięci)
const INTEL=[
 ()=>{const o=['Sosna','Żuraw','Księżyc','Fala','Jeleń','Mgła'];const v=pick(o);return{f:`Hasło nocnej straży przy dworze: „${v}”.`,q:'Jakie jest hasło nocnej straży?',a:v,o};},
 ()=>{const o=['przy kamiennym moście','pod wielką sosną','przy chramie','u brodu na rzece'];const v=pick(o);return{f:`Gdy będzie trwoga, rodziny zbierają się ${v}.`,q:'Gdzie zbierają się rodziny w razie trwogi?',a:v,o};},
 ()=>{const o=['trzy','pięć','siedem','dziewięć'];const v=pick(o);return{f:`Na sygnał zbiórki bęben uderzy ${v} razy.`,q:'Ile razy uderzy bęben na zbiórkę?',a:v,o};},
 ()=>{const o=['siwy','kary','gniady','srokaty'];const v=pick(o);return{f:`Ulubiony koń pana jest ${v} — nikt obcy go nie dosiada.`,q:'Jakiej maści jest koń pana?',a:v,o};},
 ()=>{const o=['Gonza','Kōroku','Yahei','Shinza'];const v=pick(o);return{f:`Klucz do spichrza dworu trzyma stary ${v}.`,q:'Kto trzyma klucz do spichrza dworu?',a:v,o};}
];

/* -------- KRONIKA: wydarzenia stałe (indeks = pora) -------- */
const HIST={
 0:{t:'Wiosna w Sagami',dt:'1180, 2 mies.',txt:'Na tron wstępuje mały Antoku, wnuk Taira no Kiyomoriego. Taira rządzą stolicą. Do twojej wsi docierają tylko echa — tu liczy się woda w rowach i ziarno w spichrzu.',lesson:8},
 1:{t:'Wezwanie księcia',dt:'1180, 4–5 mies.',txt:'Kupcy szepczą o liście księcia Mochihito wzywającym Minamotów przeciw Tairom. Książę zginął pod Uji, ale list krąży dalej — także do wygnańca Yoritomo w Izu.',lesson:10},
 2:{t:'Ishibashiyama i Kinugasa',dt:'1180, 8 mies.',txt:'Yoritomo uderzył w Izu i przegrał pod Ishibashiyamą (8/23). Wojsko Miurów nie przebyło wezbranej rzeki, a po starciu pod Kotsubo wróg oblegał Kinugasę. Stary Miura Yoshiaki zginął, ród odpłynął do Awa. Twój pan płynie z nimi. We wsi zostają kobiety, starzy i dzieci — i obce oddziały na drogach.',th:r=>T(r,'„Ojciec mówi, że to nie nasza wojna. To czemu pali się niebo nad Kinugasą?”','„Matka chowa nóż za pas. Pierwszy raz widzę ją z nożem.”'),reveal:['ishibashi','kotsubo','manazuru','awa','hojo','mishima'],
  ch:[{l:'Ukryjmy ryż w lesie i wracajmy do pracy',s:'Kosztuje siły, chroni zapasy',g:1,p:10,f:r=>{fxE(r,-10);return'Zakopane worki przetrwały. Obcy jeźdźcy przeszli przez wieś i nic nie znaleźli. '+fx(r,{w:1});}},
   {l:'Uciekajmy całą rodziną w góry',s:'Bezpiecznie, ale pole zostaje',f:r=>{r.field.q*=.75;return'Przeżyliście w szałasie. Po powrocie pole jest zarośnięte. (plon tego roku −25%)';}},
   {l:'Zostańmy i pilnujmy domu',s:'Ryzyko rabunku',f:r=>{if(rr()<.6){const x=Math.round(r.rice*.4);r.rice-=x;return`Jeźdźcy zabrali ${x} ryżu.`;}return'Jeźdźcy ominęli waszą chatę. Mieliście szczęście.';}}]},
 3:{t:'Kamakura i Fujigawa',dt:'1180, 10 mies.',txt:'Yoritomo zebrał w Awa i Kazusie wielką armię. 10/6 wkroczył do Kamakury — ród Miura wrócił z nim. Teraz wojsko wschodu idzie na zachód, przeciw armii Tairów.',th:r=>'„Heiji mówi, że po wojnie każdy dostanie konia. Heiji mówi dużo rzeczy.”',reveal:['kamakura','chiba','hakone','fuji'],exp:'E1'},
 4:{t:'Śmierć Kiyomoriego',dt:'1181, 2 mies.',txt:'Umarł Taira no Kiyomori, najpotężniejszy człowiek kraju. W Kamakurze od zeszłej zimy działa urząd wojowników (samurai-dokoro); kieruje nim Wada Yoshimori z rodu Miura. To on spisuje zasługi.',lesson:9},
 5:{t:'Susza',dt:'1181, lato',txt:'Deszcz nie przyszedł. Na zachodzie zaczyna się wielki głód ery Yōwa. U was trzeba nosić wodę na pola wiadrami.',th:r=>'„Bark piecze od nosidła. Liczę kroki do rowu: sto dwanaście. I z powrotem.”',drought:1,lesson:6},
 8:{t:'Dankazura',dt:'1182, 3 mies.',txt:'Yoritomo buduje wyniesioną drogę do chramu Hachimana w intencji porodu żony, Masako. Pan wzywa ludzi do noszenia kamieni i ziemi. Mówią, że sam Hōjō Tokimasa nosi kamienie razem z nimi.',meet:'tokimasa',lesson:2},
 10:{t:'Syn Yoritomo',dt:'1182, 8 mies.',txt:'Urodził się Yoriie, dziedzic Yoritomo. Wieś świętuje. Ale ze wschodu dochodzą szepty, że w domu pana Kamakury nie wszystko układa się zgodnie.',
  ch:[{l:'Nie powtarzaj plotek o możnych',g:1,p:4,f:r=>'Mądrze. Zarządca słyszał, kto we wsi plotkuje. '+fx(r,{l:3})},{l:'Opowiedz plotkę w karczmie przy targu',f:r=>{if(rr()<.5)return'Ktoś doniósł zarządcy. '+fx(r,{l:-8});return'Śmiali się wszyscy. Na razie.';}}]},
 13:{t:'Kurikara',dt:'1183, 5–7 mies.',txt:'Kiso Yoshinaka, kuzyn Yoritomo, rozbił Tairów pod Kurikarą i wszedł do Kioto. Taira uciekli z małym cesarzem na zachód. Na wschodzie mówią: teraz Kamakura musi pokazać siłę.',jp:['kyoto','kurikara'],lesson:10},
 15:{t:'Wojsko na zachód',dt:'1183, 10 mies.',txt:'Dwór uznał władzę Yoritomo nad wschodem. Yoritomo wysyła braci, Noriyoriego i Yoshitsune, na zachód. Wiosną ruszą wszyscy ludzie Miurów. Pan każe się przygotować.',
  ch:[{l:'Wymień ryż na strzały i dobre sandały',s:'−4 ryżu, lepsze przygotowanie',g:1,p:8,f:r=>{r.prep=(r.prep||0)+1;return'Masz zapas. '+fx(r,{r:-4});}},{l:'Zostaw ryż rodzinie',s:'Rodzina bezpieczniejsza',f:r=>'Rodzina dziękuje. Pójdziesz z tym, co masz.'}]},
 16:{t:'Uji i Ichi-no-Tani',dt:'1184, 1–2 mies.',txt:'Wojsko Kamakury pokonało Yoshinakę pod Uji (1/20) i ruszyło na Tairów okopanych pod Ichi-no-Tani.',th:r=>T(r,'„Matka zaszyła mi w kołnierz ziarnko ryżu z naszego pola. Żebym wrócił do niego.”','„Pan odjeżdża o świcie. Ktoś musi policzyć każdy worek, zanim wróci. Ja.”'),jp:['uji','ichi'],exp:'E2'},
 17:{t:'Nagrody',dt:'1184, lato',txt:'Taira uciekli na wyspę Yashima. Wojownicy wracają do domów. Pan rozdziela nagrody tym, których zasługi spisano.',ceremony:1},
 18:{t:'Wyprawa Noriyoriego',dt:'1184, 8 mies.',txt:'Noriyori rusza na zachód, by odciąć Tairów od Kiusiu. Z nim Miura Yoshizumi i Wada Yoshimori — więc i twój pan.',jp:['kyoto'],exp:'E3'},
 19:{t:'Głód w wojsku',dt:'1184, zima',txt:'Wyprawa utknęła na zachodzie. Brakuje ryżu i łodzi, wojownicy chcą wracać na wschód. Mówią, że nawet Wada Yoshimori myślał o powrocie.',th:r=>T(r,'„Śni mi się miska ryżu. Gorąca. Budzę się z pustymi rękami.”','„Ludzie patrzą na spichrz jak na świątynię. Klucz ciąży mi u pasa.”'),exp:'E3b'},
 20:{t:'Dan-no-ura',dt:'1185, 2–3 mies.',txt:'Wojsko Noriyoriego wygrało pod Ashiya-urą w Kiusiu, Yoshitsune uderzył na Yashimę. Ostatnia flota Tairów stoi w cieśninie Shimonoseki. Miura Yoshizumi zna te wody — poprowadzi łodzie.',th:r=>T(r,'„Morze pachnie tu inaczej niż w domu. Słodko. Jak zgniłe wodorosty i smoła.”','„Ostatnia bitwa. Tak mówią. Mówili tak już trzy razy.”'),img:'g1_danoura',jp:['ashiya','yashima','dan'],exp:'E4'}
};

/* -------- WYPRAWY -------- */
const EXP={
 E1:{n:'Marsz do Fujigawy',steps:[
  {d:r=>T(r,'Pan zabiera cię jako pachołka: nosisz zapas strzał i prowadzisz konia. Co bierzesz na drogę?','Pan wyrusza, a ty jako szafarka pakujesz zapasy oddziału. Jak?'),ch:[
   {l:'Zapas sandałów ze słomy i ryż od rodziny',s:'−2 ryżu',g:1,p:8,f:r=>{r.ex.prep++;return'Na kamienistej drodze przez Hakone inni kuleją, ty idziesz. '+fx(r,{r:-2});}},
   {l:'Jak najlżej — byle szybko',f:r=>{r.ex.prep--;return'Po trzech dniach sandały się rozpadają.';}}]},
  {night:1,img:'g1_fujigawa_noc',d:r=>T(r,'Noc przed Fujigawą. Trzymacie z Heijim konia pana przy małym ognisku. Za rzeką setki ognisk Tairów, jak drugie niebo. Pachnie bagnem i mokrą słomą. Heiji szepcze: „Jak wrócimy, kupię gniadego. Takiego z białą strzałką na czole.”','Noc przed wymarszem. Heiji czyści przy bramie kołczan pana i nuci pod nosem. „Jak wrócę, kupię gniadego. Z białą strzałką na czole. Przejadę się pod twoim oknem.”'),th:r=>T(r,'„Ręce mi drżą. Kładę je na szyi konia, żeby Heiji nie widział.”','„Mógłby zostać. Ktoś musi nosić wodę do dworu.”'),ch:[
   {l:r=>T(r,'„Opowiedz mi o tym koniu”','„Opowiedz mi o tym koniu”'),s:'Zostajecie przy ogniu do późna',g:1,f:r=>{bond(r,'heiji',1);r.family[0].e=clamp(r.family[0].e-6,0,100);return T(r,'Heiji opowiada, jak będzie się nazywał koń, a potem zasypia w pół zdania. Ty nie śpisz już do rana.','Heiji opowiada o koniu tak długo, aż zarządca każe gasić ogień. Na odchodne macha ci kołczanem.');}},
   {l:r=>T(r,'„Śpij. Jutro trzeba mieć siły”','„Idź spać, Heiji. Jutro daleko”'),f:r=>T(r,'Heiji milknie i odwraca się do ognia. Śpisz krótko i twardo.','Heiji kiwa głową i odchodzi. Rano już go nie ma.')}]},
  {d:r=>T(r,'Nad ranem rzeka paruje. Nagle zrywa się chmara ptaków z bagien — tysiące skrzydeł, krzyk nad wodą. Ogniska za rzeką gasną jedno po drugim.','Noc w dworze. Gońcy mówią, że armie stoją nad rzeką Fuji. Wartownik zasnął.'),ch:[
   {l:r=>T(r,'Trzymaj konia pana i czekaj na rozkaz','Sama obejdź wał i obudź wartownika'),g:1,p:7,f:r=>{r.ex.mod+=1;return'Rano okazuje się, że Taira uciekli w nocy. Pan widział, że '+T(r,'byłeś','byłaś')+' na miejscu. '+fx(r,{z:5,l:5});}},
   {l:r=>T(r,'Biegnij do opuszczonego obozu po łupy','Zgań go przy wszystkich'),f:r=>{r.stats.blamed+=r.hero.sex==='f'?1:0;return T(r,'Wracasz z workiem ryżu, ale koń pana uciekł. ','Wartownik się wstydzi, inni milkną. ')+fx(r,{r:3,l:-8});}}]},
  {d:r=>T(r,'W drodze powrotnej, w Kamakurze, widzisz z daleka Yoritomo na koniu, otoczonego wojownikami wschodu.','Pan wraca. Opowiada, że w Kamakurze widział Yoritomo w otoczeniu wojowników wschodu.'),ch:[
   {l:'Zapamiętaj i opowiedz rodzinie, o co toczy się wojna',g:1,p:2,f:r=>{r.met.yoritomo=1;return'Rodzina rozumie, czemu pan tyle wymaga. '+fx(r,{e:8,w:1});}},
   {l:'Nie zawracaj sobie głowy wielkimi panami',f:r=>{r.met.yoritomo=1;return'Wracasz do domu.';}}]}
 ],risk:0},
 E2:{n:'Ichi-no-Tani',steps:[
  {d:r=>T(r,'Długi marsz Tōkaidō do Kioto. Heiji kuleje coraz bardziej. Jego sandały to już tylko sznurek i krew. Śmieje się, że stopy ma z kamienia.','Pan odjechał na zachód. W dworze zostało mało ludzi, a spichrz ma wyżywić rodziny wojowników do lata.'),ch:[
   {l:r=>T(r,'Oddaj mu swoje zapasowe sandały','Policz zapasy i rozdziel je na tygodnie'),g:1,p:4,f:r=>{r.ex.mod+=1;if(r.hero.sex==='m'){r.fl.sandals=1;bond(r,'heiji',1);}return T(r,'Idziecie razem. W bitwie będziecie się osłaniać. ','Rodziny dostają mniej, ale do lata wystarczy. ')+fx(r,{w:1});}},
   {l:r=>T(r,'Każdy dba o siebie','Dawaj, ile kto chce — potem się zobaczy'),f:r=>{r.ex.mod-=1;return T(r,'Heiji zostaje w tyle. Na postojach dogania was ostatni.','Po miesiącu spichrz jest w połowie pusty.');}}]},
  {timed:1,hes:{f:r=>{r.ex.mod-=1;r.laska=clamp(r.laska-4,0,100);return T(r,'Stoisz. Strzała trafia pana w naramiennik. Przeżył, ale widział, że stałeś. (łaska −4)','Wahasz się. Zbiegowie wpychają się w bramę, zanim zdążysz cokolwiek powiedzieć. (łaska −4)');}},d:r=>T(r,'Ikuta-no-mori, front Noriyoriego. Strzały gęste jak deszcz. Pan zsiada, by wyciągnąć rannego rōtō. Widzisz łucznika na skarpie — celuje w pana.','Wieść: oddział pana walczył pod Ikuta-no-mori. Do dworu przychodzą ranni, a u bram włóczą się zbiegowie szukający łupu.'),ch:[
   {l:r=>T(r,'Osłaniaj pana tarczą i podawaj strzały','Zamknij bramę, rannych do środka, zbiegom daj miskę ryżu i drogę'),g:1,p:4,f:r=>{r.ex.mod+=1;return'';}},
   {l:r=>T(r,'Rzuć się sam na wroga po głowę','Wpuść wszystkich, niech sami się układają'),f:r=>{r.ex.mod+=rr()<.4?2:-2;if(r.hero.sex==='m')r.fl.charge=1;return'';}},
   {l:'Zdejmij łucznika ze skarpy, zanim wypuści strzałę',when:r=>r.hero.sex==='m'&&lvOf(r,'luk')>=4,g:1,p:4,f:r=>{r.ex.mod+=2;r.laska=clamp(r.laska+3,0,100);r.hero.bxp+=2;return'Jeden oddech. Strzała. Łucznik na skarpie znika w trawie. Pan nawet nie wie, że celował w niego. Mentor wie. (łaska +3)';}}]},
  {battle:1},
  {merit:1}
 ],risk:.28},
 E3:{n:'Na zachód z Noriyorim',steps:[
  {d:r=>T(r,'Wojsko idzie Sanyōdō na zachód. Zanim wyruszysz, piszesz list do rodziny: jak mają gospodarować bez ciebie?','Pan znów rusza. Zostajesz w dworze na całą zimę. Wysyłasz do rodziny list: jak mają gospodarować bez ciebie?'),letter:1},
  {d:r=>T(r,'Prowiant się kończy. Wojownicy z innych rodów kradną ryż z wozów.','Do dworu dociera prośba pana o ryż i sandały dla oddziału.'),ch:[
   {l:r=>T(r,'Pilnuj wozu pana i dziel racje uczciwie','Wyślij, co możesz, z dokładnym spisem'),g:1,p:0,f:r=>{r.ex.mod+=1;return'Pan to widzi. '+fx(r,{l:6,z:3});}},
   {l:r=>T(r,'Weź coś dla siebie, jak inni','Wyślij połowę, resztę zachowaj „na wszelki wypadek”'),f:r=>{if(rr()<.5){return'Wydało się. '+fx(r,{l:-12});}return'Nikt nie zauważył. '+fx(r,{e:5});}}]}
 ],risk:0},
 E3b:{n:'Zima na zachodzie',steps:[
  {d:r=>T(r,'Głód. Kilku towarzyszy chce w nocy uciec na wschód. Namawiają cię.','Zima. Dwór głoduje, a kilku sług chce uciec do domów na przednówek.'),ch:[
   {l:'Przypomnij, po co tu jesteście, i podziel się swoją racją',g:1,p:2,f:r=>{r.ex.mod+=1;return'Zostają. Rano nikt nie brakuje. '+fx(r,{z:4,l:4});}},
   {l:'Uciekaj z nimi',s:'Do domu, do rodziny',f:r=>{r.deserted=1;return'Wracasz do wsi. Pan tego nie zapomni. '+fx(r,{l:-25,z:-10});}},
   {l:'Nie mieszaj się',f:r=>'Uciekło trzech. Oddział słabnie. '+fx(r,{z:1})}]},
  {d:r=>T(r,'Trzeba przeprawić wojsko na Kiusiu. Łodzi jest za mało. Mentor mówi: „Spokojnie. Krok w tył. Co najważniejsze?”','Wiosna blisko. Mentor pyta: „Co najważniejsze na przednówku?”'),ch:[
   {l:r=>T(r,'Najpierw konie i strzały, ludzie drugim kursem','Ziarno siewne pana — tego nie ruszamy'),g:1,p:6,f:r=>{r.ex.mod+=1;return'Dobrze ułożona kolejność. '+fx(r,{w:1});}},
   {l:'Wszystko naraz, jak najszybciej',f:r=>'Zamieszanie, coś przepadło. '+fx(r,{l:-3})}]}
 ],risk:0},
 E4:{n:'Dan-no-ura',steps:[
  {timed:1,hes:{f:r=>{r.ex.mod-=1;r.fl.near=0;return T(r,'Za długo. Prąd obraca łódź i niesie was daleko od łodzi pana.','Czekasz. Gdy przychodzą wieści, jest już za późno, żeby cokolwiek przygotować.');}},d:r=>T(r,'Cieśnina Shimonoseki. Rano prąd płynie na waszą niekorzyść. Łodzie Tairów nacierają, a wasza łódź zaczyna dryfować od łodzi pana.'+(r.comp&&r.comp.heiji.st==='dead'?' Na ławce obok siedzi obcy chłopak. Nie śpiewa.':''),'Do dworu dociera wieść: rozstrzygająca bitwa morska zbliża się. Pan przed odjazdem zostawił ci władzę nad spichrzem i ludźmi.'),ch:[
   {l:r=>T(r,'Trzymaj się blisko pana, oszczędzaj strzały na abordaż','Przygotuj dwór na powrót wojska: ryż, opatrunki, miejsca'),g:1,p:6,f:r=>{r.ex.mod+=1;r.fl.near=1;return'';}},
   {l:r=>T(r,'Strzelaj, ile się da, od razu','Czekaj na wieści, nic nie rób'),f:r=>{r.ex.mod-=1;return'';}}]},
  {battle:1},
  {merit:1}
 ],risk:.3}
};

/* -------- ZDARZENIA LOKALNE (losowe) -------- */
// fx: r ryż, l łaska, z zasługa, w rozwaga, e siły rodziny, q jakość pola, s ziarno
const EV=[
 {t:'Spór o wodę',when:r=>r.s%4<2,d:v=>`Sąsiad ${v.nb} w nocy przekopał rów i woda płynie tylko na jego pole.`,ch:[
  {l:'Porozmawiaj i ustal kolejność nawadniania',g:1,p:4,f:r=>'Woda płynie na zmianę. Sąsiad pomoże wam przy żniwach. '+fx(r,{q:.05,e:5})},
  {l:'Przekop rów z powrotem, też nocą',f:r=>{later(r,1,{l:-6,q:-.05},'Kłótnia o wodę dotarła do zarządcy.');return'Woda wraca do was. Na razie. '+fx(r,{q:.05});}},
  {l:'Poskarż się zarządcy',f:r=>'Zarządca rozstrzyga, ale woli nie mieć takich spraw. '+fx(r,{l:-2,q:.03})}]},
 {t:'Złamana motyka',d:v=>`${v.sib} złamał(a) motykę, bo pracował(a) zbyt zmęczony(a).`,ch:[
  {l:r=>T(r,'„To ja źle ułożyłem pracę.” Naprawcie ją razem','„To ja źle ułożyłam pracę.” Naprawcie ją razem'),g:1,p:0,f:r=>{r.stats.owned++;return'Rodzeństwo patrzy na ciebie inaczej. '+fx(r,{e:6,w:1});}},
  {l:'Zbesztaj przy wszystkich',f:r=>{r.stats.blamed++;return'Następnym razem nikt się nie przyzna. '+fx(r,{e:-6});}}]},
 {t:'Wędrowny mnich',d:v=>`Mnich ${v.monk} prosi o nocleg i miskę ryżu.`,ch:[
  {l:'Przyjmij go',s:'−1 ryżu',g:1,f:r=>{later(r,2,{w:1,e:10},`Mnich wrócił z ziołami i pokazał, jak leczyć gorączkę.`);return'Mnich błogosławi dom. '+fx(r,{r:-1});}},
  {l:'Odmów — sami mamy mało',f:r=>'Mnich odchodzi w milczeniu.'}]},
 {t:'Gorączka',d:v=>`${v.fam} ma gorączkę, ale chce iść do pracy.`,ch:[
  {l:'Niech leży, aż wydobrzeje',s:'Tracisz ręce do pracy',g:1,f:(r,v)=>{const m=r.family[v.fi];m.sick=1;return'Wraca do zdrowia. '+fx(r,{w:0});}},
  {l:'Niech pracuje, każde ręce się liczą',f:(r,v)=>{const m=r.family[v.fi];if(v.fi===3)r.fl.sibFever=1;if(v.fi===1)r.fl.fatherFever=1;m.e=Math.min(m.e,15);if(rr()<.5)later(r,1,{e:-15},'Gorączka rozeszła się po domu.');return`${m.n} ledwo trzyma się na nogach.`;}}]},
 {t:'Dodatkowa praca',when:r=>r.unl.duty,d:v=>`Zarządca ${v.st} chce od was dodatkowych dni pracy przy wale dworu — akurat teraz.`,ch:[
  {l:'Przyjmij bez słowa',f:r=>{r.dutyExtra=(r.dutyExtra||0)+2;return'W tej porze pan wymaga o 2 więcej pracy.';}},
  {l:'Pokaż, ile pracy wymaga pole, i zaproponuj inny termin',s:'Kosztuje 1 Rozwagę',need:1,g:1,p:9,f:r=>'Zarządca kiwa głową: „Dobrze, że mówisz wprost.” '+fx(r,{w:-1,l:4})},
  {l:'Odmów',f:r=>{later(r,1,{l:-10},'Zarządca zapamiętał odmowę.');return'Zarządca odchodzi bez słowa.';}}]},
 {t:'Pomysł rodzeństwa',d:v=>`${v.sib} mówi: „Sadźmy ryż w równych rzędach, łatwiej pielić.” To prostsze niż twój sposób.`,when:r=>r.s%4<2,ch:[
  {l:'Masz rację — robimy po twojemu',g:1,p:3,f:r=>'Pielenie idzie szybciej. '+fx(r,{q:.08,e:4})},
  {l:'Zawsze robiliśmy inaczej',f:r=>'Rodzeństwo milknie. '+fx(r,{e:-4})}]},
 {t:'Pokusa skrótu',d:v=>'Grobla przy polu jest nadkruszona. Naprawa zajmie czas, który można dać innej pracy.',ch:[
  {l:'Naprawić teraz',s:'Siły rodziny −8',g:1,p:8,f:r=>'Grobla stoi mocno. '+fx(r,{e:-8})},
  {l:'Później, teraz nie ma czasu',f:r=>{if(rr()<.55)later(r,1,{q:-.2,r:-2},'Ulewa przerwała groblę i zalała pole.');return'Na razie trzyma.';}}]},
 {t:'Pożar u sąsiadów',timed:1,hes:r=>{later(r,1,{l:-2},'Wieś pamięta, kto stał z rękami przy sobie.');return'Stoisz. Dym gryzie w oczy. Zanim ruszysz, ogień jest już na dachu. Ratujecie tylko kocioł. '+fx(r,{e:-4});},d:v=>`Nocą krzyk. Pali się chata ${v.nb}. Iskry lecą w stronę waszej strzechy.`,ch:[
  {l:'Biegnijcie wszyscy gasić',s:'Siły −10',g:1,p:4,f:r=>{later(r,1,{q:.06},'Sąsiedzi odwdzięczają się pomocą w polu.');return'Ugaszone. '+fx(r,{e:-10,l:2});}},
  {l:'Pilnujcie własnej chaty',f:r=>'Chata sąsiada spłonęła. Wieś to zapamięta. '+fx(r,{l:-2})}]},
 {t:'Plotka o jeźdźcach',d:v=>'Ktoś widział obcych jeźdźców na przełęczy. Nie wiadomo, czyi są.',ch:[
  {l:'Ukryj część ryżu od razu',g:1,p:10,f:r=>{if(rr()<.35)return'Jeźdźcy przeszli wsią, ale twój ryż był bezpieczny. '+fx(r,{w:1});return'Fałszywy alarm. Kosztowało trochę sił. '+fx(r,{e:-4});}},
  {l:'Poczekaj na pewne wieści',f:r=>{if(rr()<.35){const x=Math.round(r.rice*.3);r.rice-=x;return`Jeźdźcy zabrali ${x} ryżu.`;}return'Nikt nie przyjechał.';}}]},
 {t:'Złodziej w spichrzu',d:v=>`${v.f?'Złapałaś':'Złapałeś'} nocą chłopaka z sąsiedniej wsi przy waszym ryżu. Jest chudy jak trzcina.`,ch:[
  {l:'Odbierz ryż, daj mu garść i odeślij',g:1,f:r=>{later(r,2,{r:2},'Ojciec chłopaka przyniósł ryby w podzięce.');return'Odchodzi zawstydzony. '+fx(r,{r:-1});}},
  {l:'Zaprowadź go do zarządcy',f:r=>'Zarządca chwali czujność. '+fx(r,{l:3})}]},
 {t:'Pochwała pana',when:r=>r.unl.duty,d:v=>'Pan chwali porządek w waszym gospodarstwie przed zarządcą.',ch:[
  {l:'„To praca całej rodziny”',g:1,p:0,f:r=>'Rodzina rośnie w siłę. '+fx(r,{e:10,l:3})},
  {l:'Przyjmij pochwałę dla siebie',f:r=>'Zarządca się uśmiecha. Rodzina — mniej. '+fx(r,{l:4,e:-6})}]},
 {t:'Po co nam pan?',when:r=>r.unl.duty,d:v=>`${v.sib} pyta: „Po co pracujemy u pana, skoro własne pole czeka?”`,ch:[
  {l:'Wytłumacz: pan chroni wieś, a jego łaska to nasza przyszłość',g:1,p:2,f:r=>'Rozumie i pracuje z sercem. '+fx(r,{e:8,l:1})},
  {l:'„Bo tak ma być. Rób, co mówię”',f:r=>'Robi. Bez serca. '+fx(r,{e:-5})}]},
 {t:'Za dużo planów',d:v=>'Ojciec chce karczować nowe pole, matka naprawiać dach, a ty chcesz więcej czasu u pana.',ch:[
  {l:'Jedna rzecz na tę porę — dach przed deszczami',g:1,p:5,f:r=>'Dach szczelny, wszyscy spokojni. '+fx(r,{e:6,w:1})},
  {l:'Róbmy wszystko naraz',f:r=>'Nic nie zostało skończone. '+fx(r,{e:-10})}]},
 {t:'Nadciąga burza',when:r=>r.s%4===2,d:v=>'Niebo ciemnieje nad morzem. Ryż jeszcze nie całkiem dojrzał.',ch:[
  {l:'Zbieraj od razu, nawet niedojrzały',g:1,p:10,f:r=>'Zebraliście przed burzą. Ziarno drobniejsze, ale całe. '+fx(r,{q:-.05})},
  {l:'Czekaj, aż dojrzeje',f:r=>{if(rr()<.5){r.field.q-=.3;return'Wiatr położył ryż. Plon dużo mniejszy.';}return'Burza przeszła bokiem. Pełne kłosy. '+fx(r,{q:.05});}}]},
 {t:'Mentor sprawdza łuk',when:r=>r.unl.bow,d:v=>`Stary ${v.mentor} stawia cel i mówi: „Trzy strzały. Pokaż, co ${v.f?'ćwiczyłaś':'ćwiczyłeś'}.”`,ch:[
  {l:'Strzelaj spokojnie, oddech po każdej strzale',g:1,p:11,f:r=>{bond(r,'mentor',1);const ok=rr()<.35+r.hero.bow*.13;if(ok){r.hero.bxp+=4;return'Dwie w celu. Mentor kiwa głową. '+fx(r,{z:3});}return T(r,'Chybiłeś.','Chybiłaś.')+' „Dobrze — teraz wiesz, co ćwiczyć.” '+fx(r,{w:1});}},
  {l:'Strzelaj szybko, żeby się popisać',f:r=>{if(rr()<.25)return T(r,'Trafiłeś','Trafiłaś')+' raz. '+fx(r,{z:1});return'Wszystkie obok. Mentor milczy.';}}]},
 {t:'Rybacy',d:v=>'Rybacy z wybrzeża potrzebują rąk do wyciągania sieci. Płacą rybą.',ch:[
  {l:'Wyślij kogoś na dwa dni',s:'Siły −6',g:1,f:r=>fx(r,{r:2,e:-6})},
  {l:'Nie teraz',f:r=>'Rybacy znajdą kogoś innego.'}]}
];
