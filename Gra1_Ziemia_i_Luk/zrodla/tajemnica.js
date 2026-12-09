/* ================= TAJEMNICA: „Węzeł na worku” ================= */
// Od jesieni 1180 ktoś po cichu pomaga rodzinie gracza. Kto — zależy od partii (5 możliwych prawd).
// Ślady fizyczne są wiarygodne. Plotki, sylwetki w nocy i obserwacje bywają mylące.
const MY_T=['mentor','steward','monk','mother','village'];
const GIFT_S=[2,5,7,12];      // pory, w których pojawia się dar
const CASE_S=[9,14,17];       // pory, w których można powiedzieć „to on / ona”
const myName=(r,t)=>({mentor:`Stary ${r.mentor}`,steward:`Zarządca ${r.steward}`,monk:`Mnich ${r.monk}`,mother:`Matka ${r.family[2].n}`,village:'Wielu ludzi naraz — cała wieś'})[t];
const CASE_SUB={mentor:'Stary rōtō z dworu pana',steward:'Człowiek od ksiąg i spichrza',monk:'Wędrowny mnich',mother:'Ktoś z waszego domu',village:'Nie jedna osoba, tylko wielu'};

function initMy(r){
 const R=seeded(((r.seed|0)^0x51ED5EED)>>>0),x=R(),W=[['mentor',.24],['steward',.2],['monk',.2],['mother',.22],['village',.14]];
 let t='mentor',a=0;for(const[k,w]of W){a+=w;if(x<a){t=k;break;}}
 r.my={t,clues:[],gd:{},cd:{},cost:0,ease:0,st:'open',wrong:[],seen:{},watch:0,cur:0,dutyUp:0,restN:0};
 GIFT_S.forEach((s,k)=>{if(r.s>s)r.my.gd[k]=1;});CASE_S.forEach(s=>{if(r.s>s)r.my.cd[s]=1;});}
function addClue(r,c){const m=r.my;if(m.clues.some(x=>x.id===c.id))return false;m.clues.push(Object.assign({s:r.s},c));return true;}
const others=(m,noVillage)=>MY_T.filter(x=>x!==m.t&&!(noVillage&&x==='village'));

/* ---------- dary ---------- */
const GIFT=[
 {t:'Worek pod progiem',obj:'worek i sznur',
  d:r=>'Rano pod drzwiami stoi niewielki worek ryżu. Nikt nie pukał i nikt nie zostawił słowa. Na rosie przy płocie nie widać śladów. Ojciec wącha ryż i milczy. Matka mówi: „Nie pytaj. Czasem coś się po prostu dostaje.”',
  th:r=>'„Kto wie, że straciliśmy ryż? Kto liczy nasze worki?”',fx:r=>fx(r,{r:3})},
 {t:'Pełne wiadra',obj:'wiadra przy rowie',
  d:r=>'Susza. Wieczorem wiadra przy rowie stały puste, a rano są pełne po brzegi. Ktoś nosił wodę całą noc. Pole pije jak chore dziecko.',
  th:r=>'„Ktoś nosi wodę, żebyśmy nie musieli. Ktoś, kto wie, że nie mamy już sił.”',fx:r=>{r.help=1;return'Woda dla pola. (pomoc w polu +5 pracy w tej porze)';}},
 {t:'Drewno i ryż na zimę',obj:'wiązkę drewna',
  d:r=>`Zima. Przy drzwiach leży wiązka suchego drewna i worek ryżu, a na wiązce szron jest nietknięty. Ktoś przyniósł je tuż przed świtem. ${sibM(r).n} patrzy na worek jak na cud.`,
  th:r=>'„Szron nietknięty. Więc przyszedł przed świtem. Albo nie spał całą noc.”',fx:r=>{r.my.wood=r.s;return fx(r,{r:4})+' Drewno na całą zimę.';}},
 {t:'Zawiniątko z ziarnem',obj:'zawiniątko',
  d:r=>'Wiosna blisko. Na progu leży zawiniątko: ziarno siewne, wybrane, bez plew. Takie, jakie trzeba dać ziemi, jeśli ma urodzić. Ktoś zna wasze pola lepiej, niż powinien.',
  th:r=>'„Ziarno siewne jest święte. Kto oddaje je cudzym, oddaje przyszłość.”',fx:r=>fx(r,{s:3})}
];
const PHYS={
 mentor:['Sznur na worku zawiązano podwójną pętlą, ściągniętą zębami. Tak wiąże się cięciwę.','Wiadra stoją w rzędzie, ucho do ucha. W błocie ślad kija i głębokie wgniecenie po prawej stopie. Ktoś ostrożny, kulejący.','Wiązka drewna związana tym samym podwójnym węzłem co worek. Węzeł łucznika.','Ziarno owinięto w kawałek starego sznura do cięciwy, tłustego od łoju.'],
 steward:['Sznur na worku ma supełki w równych odstępach, jak sznurek do liczenia worków.','Na krawędzi jednego wiadra wypalony znak dworu. To wiadro ze spichrza pana.','Wiązka drewna ma sznurek z nacięciem na końcu, takim jak na tabliczkach rachunkowych.','Ziarno zawinięto w skrawek rejestru dworu. Pismo zmazane, został urwany znak spichrza.'],
 monk:['Węzeł płaski, a w nim zaplątany drewniany paciorek.','W błocie ślad słomianych sandałów i cienki ślad laski pielgrzyma.','Przy drewnie leży liść z woskiem. Pachnie kadzidłem.','Ziarno w płóciennym woreczku, przewiązanym sznurem z trzema paciorkami.'],
 mother:['Węzeł taki, jakim matka wiąże worki z ziarnem siewnym: płaski, z zapętlonym końcem.','Przy wiadrach mokry ślad bosej, drobnej stopy.','Drewno ułożone w stos tak, jak ona układa pod strzechą: korą do dołu.','Ziarno zawinięto w kawałek płótna z zielonym ściegiem. Znasz ten ścieg.'],
 village:['Węzeł zwykły, niedbały. Tak wiąże każdy chłop.','W błocie mnóstwo śladów: duże, małe, bose, w sandałach. Jakby przeszła cała wieś.','Wiązka z trzech różnych gałęzi, związana trzema różnymi sznurami.','Ziarno z trzech garści, z różnych worków. Trzy odmiany.']};
const PHYS_PL=(t,k)=>t==='steward'&&k===1?'dwor':t==='monk'&&(k===1||k===2)?'chram':'dom';
const RUM_T={mentor:'Pastuszek mówi, że o świcie widział kogoś barczystego z łukiem na plecach, kulejącego na prawą nogę.',steward:'Sąsiadka słyszała w nocy brzęk kluczy. Mówi, że szedł od strony dworu ktoś z czystym rękawem.',monk:'Dziecko sąsiadów widziało „dziadka w słomianym kapeluszu” przy chramie. Chował coś w liściach.',mother:'Stara sąsiadka słyszała w nocy znajome kroki. „Nie wiem czyje. Ktoś bosy, ktoś z naszej wsi.”',village:'Sąsiad uśmiecha się półgębkiem: „Ja? Nie ja. Ale pytaj, ilu u nas pomaga po cichu.”'};
const RUM_D={mentor:r=>`Pastuch przysięga, że widział starego ${r.mentor} wychodzącego o świcie z dworu z workiem na plecach.`,steward:r=>`Kowal mówi, że zarządca ${r.steward} chodzi nocami do spichrza z lampką. „Po co? Nie wiem.”`,monk:r=>`Młody sąsiad twierdzi, że mnich ${r.monk} nocował w jego stodole tuż przed tym, jak pojawił się dar.`,mother:r=>'Sąsiadka mówi, że widziała, jak twoja matka wymykała się nocą z chaty.'};
const SIL_T={mentor:'Szeroka sylwetka z łukiem przewieszonym przez plecy. Stawia nogi ostrożnie, jakby bolało kolano. Odłożył ciężar i zniknął bez szelestu.',steward:'Ktoś w czystym kosode, z kluczem u pasa. Klucz brzęknął raz i ucichł, przytrzymany dłonią. Szedł od strony dworu.',monk:'Postać w słomianym kapeluszu i płaszczu z trawy, pochylona jak pielgrzym. Zatrzymała się przed progiem i złożyła dłonie, jakby się modliła.',mother:'Niska postać, boso, w płaszczu naciągniętym na głowę. Zna każdy próg i każdą dechę, bo żadna nie skrzypi. Twarzy nie widać.',village:'Najpierw jeden cień z workiem, potem drugi z wiązką, potem trzeci z dzbanem. Każdy idzie sam i z innej strony. Żaden nie wie o pozostałych.'};
const SIL_D=(r,x)=>`Ktoś przemknął w mroku. Wydawało ci się, że to ${({mentor:'stary '+r.mentor,steward:'zarządca '+r.steward,monk:'mnich '+r.monk,mother:'twoja matka'})[x]}, ale było za daleko i ciemno.`;
const EXPL={mentor:r=>`Niósł ofiarę ryżu do chramu, za duszę swojego pana poległego pod Hōgen.`,steward:r=>'Liczył zapasy dla pana. Pisarz rodu Miura sprawdza spichrze.',monk:r=>'Spał w stodole, bo padało. Mnisi nocują, gdzie jest dach.',mother:r=>'Chodziła do chramu modlić się za ciebie.'};

function giftChoose(v){const r=G.run,m=r.my,k=m.cur,g=GIFT[k],P=[];
 m.gd[k]=1;if(m.t!=='village'&&m.st!=='solved')m.cost++;
 const first=g.fx(r);P.push(first);
 if(k===0)chron(r,'Pod progiem stanął worek ryżu. Nikt nie wie, od kogo.');
 if(m.watch){m.watch=0;if(!hasT(r,'noce'))fxE(r,-8);lvXp(r,{oko:1});const ok=rr()<(lvOf(r,'oko')>=3?.9:.75),x=ok?m.t:pick(others(m,true));
  if(ok)addClue(r,{id:'w'+k,txt:SIL_T[m.t],k:'T',who:m.t,pl:'dom'});else addClue(r,{id:'w'+k,txt:SIL_D(r,x),k:'D',who:x,pl:'dom',ex:EXPL[x](r)});
  P.push(T(r,'Czuwałeś całą noc przy progu','Czuwałaś całą noc przy progu')+(hasT(r,'noce')?'. ':' (siły −8). ')+(ok?SIL_T[m.t]:SIL_D(r,x)));}
 if(v==='phys'){addClue(r,{id:'p'+k,txt:PHYS[m.t][k],k:'T',who:m.t,pl:PHYS_PL(m.t,k)});P.push(`Oglądasz ${g.obj}. ${PHYS[m.t][k]}`);lvXp(r,{oko:1});if(lvOf(r,'oko')>=2&&addClue(r,{id:'e0',txt:OKO_T[m.t],k:'T',who:m.t,pl:'dom'}))P.push('Patrzysz dłużej, niż ktokolwiek by patrzył. '+OKO_T[m.t]);}
 else if(v==='ask'){const ok=rr()<.55+.08*lvOf(r,'oko'),x=ok?m.t:pick(others(m,false).filter(z=>RUM_D[z]));
  const txt=ok?RUM_T[m.t]:RUM_D[x](r);addClue(r,{id:'r'+k,txt,k:ok?'T':'D',who:ok?m.t:x,pl:null,ex:ok?null:EXPL[x](r)});P.push('Rozpytujesz we wsi. '+txt);}
 else if(v==='watch'){m.watch=1;P.push('Następnym razem będziesz czekać przy progu. Ktokolwiek to jest, nie będzie sam.');}
 else{P.push('Nie pytasz. Czasem dar ma zostać darem. '+fx(r,{e:3}));}
 m.res=P.join('\n\n');r.phase='giftres';}
function giftNext(){const r=G.run;r.phase=myDue(r)||'plan';}

/* ---------- obserwacje w raporcie pory (część prawdziwa, część myląca) ---------- */
const OBS=[
 {id:'m1',t:'mentor',s:[5,8],p:.8,pl:'dwor',txt:r=>`Przy posiłku w dworze stary ${r.mentor} odsuwa miskę, zostawiwszy połowę. „Zęby już nie te.” Potem zbiera palcem ziarenka z maty.`},
 {id:'m2',t:'mentor',s:[9,12],p:.7,pl:'dwor',need:r=>r.comp.mentor.b>=1,txt:r=>`${r.mentor} wiąże przy bramie cięciwę. Podwójna pętla, ściągnięta zębami. Gdzieś już ${T(r,'widziałeś','widziałaś')} taki węzeł.`},
 {id:'m3',t:'mentor',s:[12,15],p:.8,pl:'dwor',need:r=>r.my.cost>=2,txt:r=>`Stary ${r.mentor} kaszle w pięść i chowa ją za plecami. Kiedy ostatnio ${T(r,'widziałeś','widziałaś')}, że jadł do syta?`},
 {id:'s1',t:'steward',s:[4,7],p:.8,pl:'dwor',txt:r=>`W spichrzu zarządca ${r.steward} liczy worki na sznurku z supełkami. Przy waszym rodzie przesuwa supeł o jeden w dół i nie poprawia. Pewnie się pomylił.`},
 {id:'s2',t:'steward',s:[8,11],p:.7,pl:'dwor',txt:r=>`Zarządca ${r.steward} patrzy na waszą rodzinę przy wale dłużej niż na inne. Gdy łapiesz jego wzrok, odwraca się: „Do roboty!”`},
 {id:'s3',t:'steward',s:[12,15],p:.8,pl:'dwor',need:r=>r.my.cost>=2,txt:r=>`Zarządca ${r.steward} ma podkrążone oczy. Pisarz rodu pytał go przy wszystkich o „ubytki w spichrzu”. Zarządca odpowiedział spokojnie. Za spokojnie.`},
 {id:'k1',t:'monk',s:[4,7],p:.8,pl:'chram',txt:r=>'Przy chramie na skraju wsi ktoś palił małe ognisko: woskowy ogarek, liść z resztkami ryżu, odcisk słomianych sandałów.'},
 {id:'k2',t:'monk',s:[8,12],p:.7,pl:null,txt:r=>`Mnich ${r.monk} stoi przy rozstajach i patrzy na wasz dach. „Ta strzecha ma tę samą wadę co strzecha mojego ojca”, mówi do siebie.`},
 {id:'k3',t:'monk',s:[11,14],p:.8,pl:null,need:r=>r.my.cost>=2,txt:r=>`Mnich ${r.monk} jest chudszy niż wiosną. Trzęsą mu się ręce, kiedy zbiera jałmużnę.`},
 {id:'o1',t:'mother',s:[4,7],p:.8,pl:'dom',txt:r=>`Matka nakłada ci pełną miskę. Sobie ledwo dno. „Już jadłam.” ${T(r,'Nie widziałeś','Nie widziałaś')}, kiedy.`},
 {id:'o2',t:'mother',s:[8,11],p:.7,pl:'dom',txt:r=>'Matka ma rano mokry podołek i zimne dłonie. „Poszłam po wodę.” Ale studnia stoi tuż za chatą, a rów jest pełen.'},
 {id:'o3',t:'mother',s:[10,13],p:.8,pl:'dom',need:r=>r.my.cost>=2,txt:r=>'Matka siada na miedzy „na chwilę” i nie wstaje przez długi czas. Potem szybko wraca do pracy, jakby nic.'},
 {id:'v1',t:'village',s:[4,7],p:.8,pl:null,txt:r=>'Dwie sąsiadki milkną przy studni, gdy podchodzisz. Jedna szybko chowa za plecami garść sznurka.'},
 {id:'v2',t:'village',s:[8,11],p:.7,pl:null,txt:r=>'Na targu ktoś pyta ojca: „Dostaliście już?” Ojciec patrzy tępo: „Czego?” Tamten uśmiecha się i odchodzi.'},
 // zmyłki (pojawiają się, gdy prawdą jest ktoś inny)
 {id:'dm',x:'mentor',s:[6,10],p:.55,pl:'dwor',txt:r=>`O świcie stary ${r.mentor} wychodzi z dworu z workiem na plecach i skręca w stronę waszej wsi.`},
 {id:'ds',x:'steward',s:[5,9],p:.55,pl:'dwor',txt:r=>`W nocy w spichrzu świeci lampka. Zarządca ${r.steward} liczy coś cicho, półgłosem.`},
 {id:'dk',x:'monk',s:[5,9],p:.5,pl:'chram',txt:r=>`Sąsiad klnie, że mnich ${r.monk} nocował w jego stodole w noc, gdy ktoś kręcił się wokół waszej chaty.`},
 {id:'do',x:'mother',s:[4,8],p:.5,pl:'dom',txt:r=>'W nocy słyszysz, jak matka wymyka się z chaty. Wraca przed świtem, cicho.'}
];
function myObs(r){const m=r.my;if(!m||m.st==='solved'||r.hero.away)return[];const out=[];
 for(const o of OBS){if(out.length>=2)break;if(m.seen[o.id])continue;if(o.t&&o.t!==m.t)continue;if(o.x&&o.x===m.t)continue;
  if(r.s<o.s[0]||r.s>o.s[1])continue;if(o.need&&!o.need(r))continue;if(rr()>o.p)continue;
  m.seen[o.id]=1;const txt=o.txt(r);addClue(r,{id:o.id,txt,k:o.t?'T':'D',who:o.t||o.x,pl:o.pl,ex:o.x?EXPL[o.x](r):null});out.push('🔍 '+txt);}
 return out;}

/* ---------- konsekwencje ukrytego kosztu (gdy sprawa nierozwiązana) ---------- */
function myDue(r){const m=r.my;if(!m||r.hero.away)return null;
 const gk=GIFT_S.indexOf(r.s);
 if(gk>=0&&!m.gd[gk]){
  if(m.st==='solved'){m.gd[gk]=1;if(!m.noGifts){const tx=GIFT[gk].fx(r);r.echo.push({s:r.s,t:`${myName(r,m.t)} nie ukrywa już, że pomaga. ${tx}`});}return null;}
  m.cur=gk;return'gift';}
 if(CASE_S.includes(r.s)&&!m.cd[r.s]&&m.st!=='solved'&&m.gd[0]&&(r.s===CASE_S[2]||m.clues.length>=(hasT(r,'ludzie')?1:2)))return'case';
 return null;}
function myTick(r){const m=r.my;if(!m||m.st==='solved')return;
 if(m.t==='steward'&&r.s===15&&m.cost>=3&&!m.steDown){m.steDown=1;m.dutyUp=99;r.laska=clamp(r.laska-4,0,100);chron(r,`Zarządca ${r.steward} odesłany ze dworu.`);
  r.echo.push({s:r.s,t:`Nowy zarządca liczy każdy worek. ${r.steward} odszedł rano, bez słowa. Pan mówi, że w księgach brakowało. Kto wie, ile. (służba +1 do końca wojny, łaska −4)`});}
 if(m.t==='monk'&&r.s===13&&m.cost>=3&&!m.gone){m.gone=1;}
 if(m.t==='mother'&&r.s===10&&m.cost>=3&&r.family[2].alive&&!m.sickDone){m.sickDone=1;r.family[2].sick=2;chron(r,`Matka ${r.family[2].n} choruje.`);r.echo.push({s:r.s,t:'Matka kaszle w rękaw. „To od dymu.” Nie wygląda, jakby to było od dymu.'});}}
function myEnd(r){const m=r.my;if(!m)return;
 if(m.dutyUp>0&&m.dutyUp<99)m.dutyUp--;
 if(m.t==='mother'&&m.st!=='solved'&&r.family[2].alive&&r.s>=6&&r.assign[2]==='rest'){m.restN++;m.cost=Math.max(0,m.cost-.5);}
 if(r.s===19)myFate(r);}
function myFate(r){const m=r.my;if(!m||m.st==='solved'||m.ease)return;
 if(m.t==='mother'&&m.cost>=4&&r.family[2].alive)addDeath(r,'mother','Zima 1184/85 — wycieńczenie, o którym nikt nie wiedział');}
function myFinale(r){const m=r.my;if(!m||m.st==='solved')return;
 if(m.t==='monk'&&m.gone&&!r.lost.some(d=>d.who==='monk'))addDeath(r,'monk','Zima 1183/84 — w drodze, w górach Hakone');}
function myMentorExtra(r){const m=r.my;return m&&m.t==='mentor'&&m.st!=='solved'&&!m.ease?Math.min(.2,m.cost*.05):0;}

/* ---------- oskarżenie i odsłona ---------- */
function caseOpts(r){return MY_T.filter(t=>!r.my.wrong.includes(t));}
const WRONG={
 mentor:r=>`Stary ${r.mentor} marszczy brwi. „Ja? Mam dość własnych kłopotów.” Rano wyjaśnia, że o świcie chodzi do chramu z ofiarą za zmarłego pana. Czujesz, że przesadziłeś.`.replace('przesadziłeś',T(r,'przesadziłeś','przesadziłaś')),
 steward:r=>`Zarządca ${r.steward} pyta chłodno, czy zarzucasz mu coś przed świadkami. „Mam sześć gąb i księgę. Liczę nocą, bo pisarz liczy każdy worek.” Wieś słyszy każde słowo.`,
 monk:r=>`Mnich ${r.monk} uśmiecha się łagodnie. „Nocowałem w stodole, bo padało. Nie rozdaję ryżu, sam żyję z cudzego.”`,
 mother:r=>'Matka patrzy zdumiona, potem śmieje się cicho. „Przed świtem chodzę do chramu. Modlę się za ciebie.” Nie wie, że właśnie ją o coś oskarżyłeś.'.replace('oskarżyłeś',T(r,'oskarżyłeś','oskarżyłaś')),
 village:r=>'Pytasz ludzi pod chramem, czy to oni. Wszyscy kręcą głowami, ktoś się śmieje. Wieś zaczyna plotkować, że ci odbiło.'};
function caseChoose(v){const r=G.run,m=r.my;m.cd[r.s]=1;
 if(v==='no'){r.phase='plan';return;}
 if(v===m.t){m.q=m.clues.filter(c=>c.k==='T'&&c.who===m.t).length;m.st='solved';m.ss=r.s;r.phase='reveal';return;}
 m.wrong.push(v);const pen=v==='steward'?6:4;r.laska=clamp(r.laska-pen,0,100);
 m.res=WRONG[v](r)+` (łaska −${pen})\n\nTo nie on. Tracisz trop, ale zyskujesz pewność: ${v==='village'?'to jednak ktoś jeden':myName(r,v).toLowerCase()+' odpada'}.`;
 r.phase='caseres';}
function caseNext(){G.run.phase='plan';}
function revChoose(i){const r=G.run,m=r.my,c=REV[m.t].ch[i];let t=c.f(r,m);
 const bonus=m.q>=3?1:0;if(bonus)t+=' '+fx(r,{w:1})+'\n\n'+T(r,'Doszedłeś do tego rozumem, nie zgadując.','Doszłaś do tego rozumem, nie zgadując.');
 else if(m.q<2)t+='\n\n'+T(r,'Trafiłeś, choć wiedziałeś niewiele. Ktoś nad tobą czuwał.','Trafiłaś, choć wiedziałaś niewiele. Ktoś nad tobą czuwał.');
 chron(r,`Sprawa węzła wyjaśniona: ${myName(r,m.t).toLowerCase()}.`);
 m.res=t;r.phase='caseres';}
const REV={
 mentor:{d:r=>`Stary ${r.mentor} nie udaje zaskoczenia. Siedzi na progu dworu z łukiem na kolanach. „Długo ci to zajęło.” Potem mówi o zimie po Hōgen: ranny, bez pana, w śniegu. Wasz dziadek znalazł go przy drodze i trzymał trzy miesiące w stodole, choć ludzie z obcego rodu szukali takich jak on. „Dług nie ginie z człowiekiem. Przechodzi na dzieci.”`,
  th:r=>'„Nigdy nie powiedział ani słowa. Ani razu. Nawet gdy karał mnie za krzywą strzałę.”',
  ch:[{l:'„Dość. Teraz ja dzielę z tobą miskę.”',f:(r,m)=>{bond(r,'mentor',1);m.cost=0;m.ease=1;return'Kiwa głową, jakby ktoś zdjął mu kamień z pleców. Od dziś jada z waszą rodziną przy palenisku, a ojciec przestaje pytać, czemu stary tyle sypia w dworze. '+fx(r,{w:1,l:2});}},
   {l:'„Nie przyjmę już ani ziarnka.”',f:(r,m)=>{m.cost=Math.max(0,m.cost-2);m.noGifts=1;return'Milczy dłuższą chwilę. „Dumny jak dziadek.” Sznurów na worku już nie znajdujesz. '+fx(r,{w:1});}},
   {l:'„Opowiedz mi o dziadku.”',f:(r,m)=>{bond(r,'mentor',1);m.cost=Math.max(0,m.cost-1);r.hero.bxp+=3;return'Opowiada do zmroku: jak dziadek strzelał z łuku, którego nie umiał naciągnąć, i jak się z tego śmiał. Pierwszy raz widzisz, że stary rōtō się uśmiecha. '+fx(r,{w:1});}}]},
 steward:{d:r=>`Zarządca ${r.steward} zamyka drzwi spichrza. Liczy sznurek do końca, jakbyś ${T(r,'nie stał','nie stała')} obok. „Wasz ojciec ukrył mojego syna w stodole, kiedy obcy jeźdźcy przeszli przez wieś tej jesieni. Nigdy nie spytał o nagrodę. Ja piszę dwa tam, gdzie jest trzy. To nie dar. To fałsz w księgach.”`,
  th:r=>'„Surowy, bo musi. Dobry, bo nie umie inaczej. Ale księgi to księgi.”',
  ch:[{l:'„To moja sprawa. Dopiszę swoją pracę do dworu.”',f:(r,m)=>{m.cost=0;m.ease=1;m.dutyUp=6;return'Zarządca patrzy długo. Potem przesuwa sznurek z powrotem o jeden supeł. „Od teraz liczę uczciwie. Ty też.” Przez sześć pór pracujesz u pana o jeden dzień więcej. '+fx(r,{w:2,l:3});}},
   {l:'„Nikomu nie powiem. Ale to ostatni raz.”',f:(r,m)=>{m.cost=Math.max(0,m.cost-1);if(rr()<.4)later(r,2,{l:-10,z:-3},'Pisarz rodu sprawdził spichrz i znalazł rozbieżności. Zarządca stanął przed panem.');return'Zarządca kiwa głową. „Dobrze.” Nie wiesz, czy to dobrze.';}},
   {l:r=>T(r,'„Jestem winien panu prawdę.”','„Jestem winna panu prawdę.”'),f:(r,m)=>{m.noGifts=1;m.steDown=1;m.dutyUp=99;chron(r,`Zarządca ${r.steward} odesłany ze dworu po zgłoszeniu.`);return'Zarządca nie broni się. Rano pan odsyła go ze dworu. Nowy liczy ściśle (służba +1 do końca wojny). Ojciec nie patrzy ci w oczy przez tydzień. '+fx(r,{l:5,z:1});}}]},
 monk:{d:r=>`Mnich ${r.monk} zdejmuje słomiany kapelusz. Twarz ma ojca, tylko starszą. „Jirō. Brat twojego ojca. Zostawiłem ziemię w czasie głodu, żeby było mniej gęb przy misce. Obiecałem sobie, że nie pokażę się nigdy. Ale patrzeć nie przestałem.”`,
  th:r=>'„Ojciec mówił, że brat poszedł do mnichów. Nie mówił, że wciąż stoi pod naszym płotem.”',
  ch:[{l:'„Chodź. Ojciec ma drugą miskę.”',f:(r,m)=>{bond(r,'father',1);m.cost=0;m.ease=1;r.roz+=2;return'Ojciec i brat patrzą na siebie długo. Potem ojciec stawia na macie drugą miskę. Nikt nic nie mówi. Mnich zostawia ziołowy wywar na zimę. '+fx(r,{e:10,w:2});}},
   {l:r=>T(r,'„Nie mów jeszcze ojcu. Sam nie wiem, co powiedzieć.”','„Nie mów jeszcze ojcu. Sama nie wiem, co powiedzieć.”'),f:(r,m)=>{m.cost=Math.max(0,m.cost-1);return'Mnich kiwa głową. „Dobrze. Poczekam. Umiem czekać.” '+fx(r,{w:1});}},
   {l:'„Dlaczego nie wróciłeś?”',f:(r,m)=>{m.cost=Math.max(0,m.cost-1);return'„Bo wstyd cięższy niż worek.” Mówi to spokojnie, jakby o pogodzie. Od tej pory przystaje przy waszej chacie częściej. '+fx(r,{w:1,l:1});}}]},
 mother:{d:r=>`Czekasz w ciemności. Drzwi skrzypią i wchodzi matka, boso, z workiem przy piersi. Zatrzymuje się, jakby to ona została przyłapana. „Wymieniłam u mnichów ślubną kosode na ryż. Wodę nosiłam w nocy, bo za dnia byłoby widać. Nie mów ojcu. Zmartwi się.” Mówi to cicho, bez żalu, tak jak się mówi o pogodzie.`,
  th:r=>'„Odsuwała miskę. Dopiero teraz rozumiem, komu ją oddawała.”',
  ch:[{l:'„Odtąd to ja noszę.”',f:(r,m)=>{m.cost=0;m.ease=1;r.family[2].e=clamp(r.family[2].e+30,0,100);return'Matka milczy, potem kładzie ci dłoń na policzku. Zimna jak woda z rowu. Od dziś pracujesz za nią, kiedy trzeba, a ona je z wami do syta. '+fx(r,{w:1,e:6});}},
   {l:'„Zawołajmy ojca.”',f:(r,m)=>{m.cost=0;m.ease=1;bond(r,'father',1);return'Ojciec nic nie mówi. Bierze worek z jej rąk i stawia go na macie. Po raz pierwszy w życiu widzisz, jak płacze, choć nie wydaje żadnego dźwięku. '+fx(r,{e:8,l:2});}},
   {l:'„Dobrze, nikomu nie powiem. Ale będziesz jadła.”',f:(r,m)=>{m.cost=Math.max(0,m.cost-1.5);r.family[2].e=clamp(r.family[2].e+15,0,100);return'Matka się uśmiecha. „Dobrze.” Tej nocy zjada całą miskę. Pilnujesz, żeby następnej też. '+fx(r,{w:1});}}]},
 village:{d:r=>'Zbierasz sąsiadów pod chramem. Nikt nie przyznaje się pierwszy. W końcu stara Fuji mówi: „To nie ja. To nie on. To my.” Za wodę, której nikomu nie odmówiliście. Za ziarno pożyczone w głodzie. Za pieśń przy sadzeniu ryżu. Zbierali po garści i zostawiali po ciemku, żeby nikt nie musiał dziękować.',
  th:r=>'„Nie byliśmy sami. Przez cały ten czas nie byliśmy sami.”',
  ch:[{l:'Zaproś wszystkich na ucztę po żniwach',f:(r,m)=>{m.ease=1;return`Wieś przychodzi z miskami. Ryżu jest mało, śmiechu dużo. ${fx(r,{r:-Math.min(3,Math.floor(r.rice)),e:8,l:3,w:1})}`;}},
   {l:'Ustal kolejkę wody i wymianę pracy',f:(r,m)=>{m.ease=1;return'Od tej pory nawadniacie pola na zmianę, bez kłótni o rów. '+fx(r,{q:.06,w:1,e:4});}},
   {l:'Podziękuj każdemu osobno',f:(r,m)=>{m.ease=1;return'Idziesz od chaty do chaty z garścią soli. Niektórzy się wstydzą, inni płaczą. '+fx(r,{e:6,l:2,w:1});}}]}};

/* ---------- koniec: odsłona dla nierozwiązanej sprawy i epilogi ---------- */
const MY_RETRO={mentor:['Odsuwał miskę. Bo oddawał ją tobie.','Podwójny węzeł. Nie cięciwa. Worek.'],mother:['Odsuwała miskę. Bo oddawała ją tobie.','Mokry podołek, zimne dłonie. Ktoś nosił wodę w nocy.','Płaski węzeł. Ten sam, co na ziarnie.'],monk:['Strzecha z tą samą wadą co u ojca. Mówił to do siebie.','Paciorek w węźle. Przez pięć lat był tuż obok.']};
function myRet(r){const m=r.my;if(!m)return[];const k=m.t,s=m.st==='solved',md=r.comp.mentor.st==='dead',ma=r.family[2].alive;
 const S={mentor:`Nad paleniskiem wisi sznur z podwójnym węzłem. Ojciec mówi, że dług nie ginie, tylko zmienia ręce.`,steward:m.steDown?'Po zarządcy został pusty kąt w spichrzu. Czasem ojciec zostawia tam garść ziarna, tak dla zasady.':`Zarządca ${r.steward} liczy worki i nie przesuwa żadnego sznurka bez powodu. Przy waszym nazwisku patrzy ci w oczy.`,monk:'Brat ojca siada przy waszym palenisku, gdy bywa w okolicy. Przynosi zioła i milczenie.',mother:'Matka stoi w drzwiach. Jest chuda, ale je z wami z jednej miski. Na belce wiszą sznury z płaskim węzłem. Nikt ich nie zdejmuje.',village:'Przy drodze czeka stara Fuji z garścią ziarna. Wieś nie zapomina.'};
 const U={mentor:md?'':`Stary ${r.mentor} nie wyszedł na drogę. Siedzi przy bramie dworu, chudy jak cięciwa. Dopiero teraz ojciec opowiada o zimie po Hōgen i o stodole dziadka. ${T(r,'Rozumiesz','Rozumiesz')}, kto przez pięć lat zostawiał worki pod progiem.`,
  steward:m.steDown?`Ojciec podaje ci zawiniątko od odchodzącego zarządcy: sznurek z supełkami i jedna linijka: „Za stodołę”. Rozumiesz, czyje to były worki.`:`Zarządca ${r.steward} nie ukrywa, że patrzył. „Za stodołę”, mówi tylko. Rozumiesz, czyje to były worki.`,
  monk:m.gone?'':`Przy rozstajach mnich ${r.monk} zdejmuje kapelusz. Twarz ma ojca. „Jirō”, mówi. Rozumiesz, kto zostawiał worki.`,
  mother:ma?'Matka stoi w drzwiach. Dopiero teraz widzisz, jak jest chuda. Pod strzechą wiszą sznury z płaskim węzłem. Rozumiesz, czyje to były worki.':'',
  village:'Stara Fuji stawia ci miskę ryżu przy drodze. „To od nas. Zawsze było od nas.” Rozumiesz, że nigdy nie byliście sami.'};
 return [(s?S:U)[k]].filter(Boolean);}
function mySummary(r){const m=r.my;if(!m)return null;
 const WHY={mentor:`Stary ${r.mentor} spłacał dług wobec dziadka, który po Hōgen ukrył go w stodole.`,steward:`Zarządca ${r.steward} fałszował księgi, bo ojciec ukrył jego syna w czasie napadu.`,monk:`Mnich ${r.monk} to Jirō, brat ojca, który odszedł w czasie głodu i nigdy nie przestał patrzeć.`,mother:`Matka ${r.family[2].n} wymieniła ślubną kosode na ryż i nosiła wodę nocami, nie mówiąc nikomu.`,village:'Cała wieś odwdzięczała się po garści za wodę, ziarno i pieśni. Nikt nie chciał podziękowań.'};
 return{t:m.t,name:myName(r,m.t),st:m.st,why:WHY[m.t],clues:m.clues.map(c=>({txt:c.txt,k:c.k,ex:c.ex||'',who:c.who}))};}
function myWhatIf(r,who){const m=r.my,y=(ok,t)=>({ok:!!ok,t});
 if(who==='mother')return[y(m.st==='solved','Rozwiązać sprawę węzła, zanim było za późno (do lata 1184)'),y(m.restN>=2,`Pozwalać matce odpoczywać, gdy gasła (było: ${m.restN} pór)`),y(false,'Zauważyć, kto odsuwa miskę przy każdym posiłku')];
 if(who==='monk')return[y(m.st==='solved','Rozwiązać sprawę węzła i zaprowadzić mnicha do ojca'),y(m.clues.some(c=>c.who==='monk'&&c.k==='T'),'Zauważyć ślady przy chramie i paciorek w węźle')];
 return[];}
// późne odsłony przy śmierci
const _sceneMentor=SCENE.mentor;
SCENE.mentor=r=>{const S=_sceneMentor(r);if(r.my&&r.my.t==='mentor'&&r.my.st!=='solved')S.retro=MY_RETRO.mentor;return S;};
SCENE.mother=r=>({m:`${r.hero.away?'List z domu dociera do obozu nad cieśniną.':'Wracasz do domu i drzwi są zamknięte od środka.'} Pisze ojciec, ${fatM(r).n}, nieudolnie, krzywymi znakami: matka zmarła w nocy, po tygodniu, gdy kaszel nie przeszedł. „Nie chciała, żebyśmy ci mówili. Mówiła, że masz wojnę.” Na końcu pisarz dopisał: pod jej matą znaleziono sznury od worków, wszystkie z tym samym płaskim węzłem.`,
 th:'„Wiedziałam, że coś jest nie tak. Nie zapytałam.”'.replace('Wiedziałam',T(r,'Wiedziałem','Wiedziałam')).replace('zapytałam',T(r,'zapytałem','zapytałam')),retro:r.my.st==='solved'?[]:MY_RETRO.mother});
SCENE.monk=r=>({m:`Do wsi dociera kupiec z gór. Kładzie na macie różaniec z drzewa i sznur z trzema paciorkami. „Zmarł w zimie pod Hakone, w drodze. Prosił, żeby oddać rodzinie ojca. Mówił: Jirō. Powiedzcie bratu.” Ojciec długo trzyma sznur w dłoni. Węzeł jest płaski, z wplecionym paciorkiem.`,
 th:'„Mnich. Ten, który zostawiał ślady przy chramie. Znałem go z imienia i nie znałem wcale.”'.replace('Znałem',T(r,'Znałem','Znałam')).replace('znałem',T(r,'znałem','znałam')),retro:r.my.st==='solved'?[]:MY_RETRO.monk});
MEMENTO.mother=r=>'Sznur matki z płaskim węzłem';
MEMENTO.monk=r=>'Różaniec stryja Jirō';
ECHO.mother=(r,k)=>[[1,'Na belce wisi sznur z płaskim węzłem. Nikt go nie zdejmuje.'],[2,'Ojciec odstawia jedną miskę za dużo. Potem ją zabiera.']];
ECHO.monk=(r,k)=>[[1,'Ojciec chodzi na rozstaje i patrzy w stronę gór. Wraca bez słowa.']];
