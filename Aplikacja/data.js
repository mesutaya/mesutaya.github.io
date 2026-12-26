// Dane, daty, zapis i statystyki. Bez rysowania.
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pl=(n,a,b,c)=>{n=Math.abs(n);const d=n%10,h=n%100;return Number.isInteger(n)?n===1?a:d>1&&d<5&&(h<12||h>14)?b:c:b};
const num=(v,d=1)=>v==null||isNaN(v)?"–":(+(+v).toFixed(d)).toLocaleString("pl-PL").replace("-","−");
const hm=m=>m<60?m+" min":Math.floor(m/60)+" h"+(m%60?" "+m%60+" min":"");
const sum=a=>a.reduce((x,y)=>x+y,0),avg=a=>a.length?sum(a)/a.length:null;

// ---------- daty: klucz dnia to lokalne RRRR-MM-DD ----------
const P2=n=>String(n).padStart(2,"0");
const key=d=>d.getFullYear()+"-"+P2(d.getMonth()+1)+"-"+P2(d.getDate());
const dt=k=>{const[a,b,c]=k.split("-").map(Number);return new Date(a,b-1,c)};
const add=(k,n)=>{const d=dt(k);d.setDate(d.getDate()+n);return key(d)};
const diff=(a,b)=>Math.round((dt(a)-dt(b))/864e5);
const now=()=>key(new Date());
const dow=k=>(dt(k).getDay()+6)%7;
const fmt=(k,o)=>dt(k).toLocaleDateString("pl-PL",o);
const dl=k=>fmt(k,{weekday:"long",day:"numeric",month:"long"}),ds=k=>fmt(k,{day:"numeric",month:"short"});
const ROM=["","I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"];

// ---------- katalogi ----------
const RUCH={sila:{n:"Siłownia",k:"sila",i:"sila",m:60},core:{n:"Core",k:"core",i:"core",m:10},wznos:{n:"Chód na wzniesieniu",k:"aero",i:"wznos",m:20},praca:{n:"Pieszo do pracy i z pracy",s:"Do pracy pieszo",k:"aero",i:"praca",m:90},bieg:{n:"Bieganie",k:"aero",i:"bieg",m:20},orbitrek:{n:"Orbitrek",k:"aero",i:"orbitrek",m:20},plywanie:{n:"Pływanie",k:"aero",i:"plywanie",m:30},schody:{n:"Schody",k:"aero",i:"schody",m:15},rest:{n:"Odpoczynek",k:"rest",i:"rest",m:0}};
const UMYSL={ksiazka:{n:"Książka",i:"ksiazka",m:20},excel:{n:"Excel",i:"excel",m:20},prog:{n:"Programowanie",i:"prog",m:30},medytacja:{n:"Medytacja",i:"medytacja",m:10},inne:{n:"Inne",i:"inne",m:20}};
const LAD={rzeczy:{n:"Rzeczy",i:"rzeczy",m:15},mieszkanie:{n:"Mieszkanie",i:"mieszkanie",m:15},telefon:{n:"Telefon",i:"telefon",m:10},komputer:{n:"Komputer",i:"komputer",m:15},inne:{n:"Inne",i:"inne",m:15}};
const KULT={kino:{n:"Kino",i:"kino"},teatr:{n:"Teatr",i:"teatr"},koncert:{n:"Koncert",i:"koncert"},muzeum:{n:"Muzeum",i:"muzeum"},gra:{n:"Gra",i:"gra"},inne:{n:"Inne",i:"inne"}};
const JAK={czyste:{n:"Czyste",i:"czyste"},mieszane:{n:"Mieszane",i:"mieszane"},smieci:{n:"Śmieciowe",i:"smieci"}};
const OCENA={3:{n:"Udany",v:"--ok"},2:{n:"Przeciętny",v:"--mid"},1:{n:"Nieudany",v:"--bad"}};
const CZEMU={zmeczenie:"Zmęczenie",sen:"Mało snu",bol:"Ból",czas:"Brak czasu",chec:"Brak chęci",jedzenie:"Głód albo ciężki posiłek",sprzet:"Tłok, brak sprzętu",inne:"Inne"};
// Ikony do wyboru przy własnych pozycjach i książkach, najpierw pasujące do grupy
const IKONY={
umysl:{jezyk:"Język",gitara:"Gitara",pianino:"Pianino",pisanie:"Pisanie",rysunek:"Pędzel",lamiglowka:"Łamigłówka",sluchawki:"Słuchawki",nauka:"Nauka",notatnik:"Notatnik",kalkulator:"Kalkulator",swiat:"Świat",pomysl:"Pomysł",gazeta:"Gazeta",ksiazki:"Książki",robot:"Robot",atom:"Atom",wykres:"Wykres"},
ruch:{rower:"Rower",taichi:"Tai-chi",boks:"Boks",pilka:"Piłka nożna",koszykowka:"Koszykówka",tenis:"Tenis",narty:"Narty",snowboard:"Snowboard",serce:"Serce",ogien:"Ogień",stoper:"Stoper"},
lad:{klucz:"Klucz płaski",mlotek:"Młotek",malowanie:"Malowanie",roslina:"Roślina",ubrania:"Ubrania",pranie:"Pranie",samochod:"Samochód",finanse:"Finanse",teczka:"Teczka",woda:"Woda",zakupy:"Zakupy"},
kultura:{podroz:"Podróż",namiot:"Namiot",ognisko:"Ognisko",mapa:"Mapa",kawa:"Kawa",gotowanie:"Gotowanie",mikrofon:"Mikrofon",ludzie:"Ludzie",rozmowa:"Rozmowa",pies:"Pies",ryba:"Ryba",trofeum:"Trofeum",cel:"Cel"}};
const PORA=["Pierwszy posiłek","Drugi posiłek","Kolacja","Przekąska"];
const FIL={ruch:"Trening",umysl:"Umysł",jedzenie:"Jedzenie",lad:"Porządek",stan:"Stan dnia",kultura:"Kultura"};
const RDZ=["ruch","umysl","jedzenie","lad","stan"];
const MIAR={waga:{n:"Waga",j:"kg",s:.1},pas:{n:"Pas",j:"cm",s:.5},klatka:{n:"Klatka",j:"cm",s:.5},biceps:{n:"Lewy biceps",j:"cm",s:.5},przedramie:{n:"Lewe przedramię",j:"cm",s:.5}};
const CELE0={sila:3,core:5,aero:480,czyt:70,lad:45,waga:91,pas:98};
const CELN={sila:"Siłownia, razy w tygodniu",core:"Core, razy w tygodniu",aero:"Aeroby, minut w tygodniu",czyt:"Czytanie, minut w tygodniu",lad:"Porządek, minut w tygodniu",waga:"Waga docelowa, kg",pas:"Pas docelowy, cm"};

// ---------- stan i zapis ----------
const COLS=["days","pomiary","ksiazki","typy","analizy","ustawienia"],blank=()=>Object.fromEntries(COLS.map(c=>[c,{}]));
const REAL=blank();let DEMO=null;
const D=()=>DEMO||REAL;
const LS="dz1",PK=LS+"|",mem={};
const pend=()=>{const m={},a=(k,v)=>{const[,p,f]=k.split("|");(m[p]??={})[f]=v};for(const k in mem)a(k,mem[k]);try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(PK))a(k,JSON.parse(localStorage.getItem(k)))}}catch{}return m};
const pset=(p,f,v)=>{const k=PK+p+"|"+f;try{localStorage.setItem(k,JSON.stringify(v));delete mem[k]}catch{mem[k]=v}};
const pdel=(p,f)=>{const k=PK+p+"|"+f;delete mem[k];try{localStorage.removeItem(k)}catch{}};
const peek=(p,f)=>{const k=PK+p+"|"+f;if(k in mem)return JSON.stringify(mem[k]);try{return localStorage.getItem(k)}catch{return null}};
const cache=()=>{try{localStorage.setItem(LS,JSON.stringify(REAL))}catch{}};
const over=()=>{const m=pend();for(const p in m){const[c,i]=p.split("/");if(REAL[c])REAL[c][i]={...REAL[c][i],...m[p]}}};
try{const j=JSON.parse(localStorage.getItem(LS)||"{}");for(const c of COLS)Object.assign(REAL[c],j[c]||{})}catch{}
over();
let db=null,assets=null,syncT="Łączę z zapisem...",busy=false,ftm;
let onData=()=>{},gotowe=false,bulk=false;
const say=t=>{syncT=t;const e=document.getElementById("sync");if(e)e.textContent=t};
const later=ms=>{clearTimeout(ftm);ftm=setTimeout(flush,ms)};
// Zapis pól jednego dokumentu. Każdy wpis dnia to osobne pole, więc dwa urządzenia się nie nadpisują.
function put(c,i,o){
  o=JSON.parse(JSON.stringify(o));const s=D();s[c]={...s[c],[i]:{...s[c][i],...o}};
  if(DEMO)return;
  for(const f in o)pset(c+"/"+i,f,o[f]);if(bulk)return;cache();say("Zapisuję...");later(400)}
// Zapis do prawdziwych danych także podczas oglądania przykładowych
const putR=(c,i,o)=>{const t=DEMO;DEMO=null;put(c,i,o);DEMO=t};
const OFF="Zapisane w telefonie. Wyślę, gdy wróci połączenie.";
async function flush(){
  if(busy)return;const m=pend();
  if(!Object.keys(m).length)return;
  if(!db){say(OFF);return}
  busy=true;let bad=false;
  for(const p in m){try{
    const r=db.doc(p),s=await r.get();
    if(s.metadata?.fromCache&&!s.exists)throw 0;
    if(s.exists)await r.update(m[p]);else await r.set(m[p]);
    for(const f in m[p])if(peek(p,f)===JSON.stringify(m[p][f]))pdel(p,f)}
  catch(e){bad=true;if(e?.code==="resource_exhausted")break}}
  busy=false;
  if(!Object.keys(pend()).length)say("Wszystko zapisane.");else{if(bad)say(OFF);later(bad?15000:300)}}
addEventListener("online",flush);
async function connect(){
  if(!window.claude?.use){say("Podgląd bez zapisu w chmurze.");return}
  claude.use("assets").then(a=>assets=a).catch(()=>{});
  try{db=await claude.use("db")}catch{}
  if(!db){say("Brak połączenia z bazą. Wpisy zostają w telefonie.");return}
  const ok=new Set,t=setTimeout(()=>say("Baza nie odpowiada. Pokazuję ostatnią kopię."),10000);
  for(const c of COLS){let tm,sn;
    const wez=()=>{tm=0;const s=sn,n={};for(const d of s.docs)n[d.id]={...d.data()};
      if(s.metadata?.fromCache){for(const k in REAL[c])n[k]??=REAL[c][k]}else ok.add(c);
      if(ok.size===COLS.length){clearTimeout(t);if(!Object.keys(pend()).length)say("Wszystko zapisane.")}
      REAL[c]=n;over();cache();const g=!gotowe&&ok.size===COLS.length;if(g)gotowe=true;if(!DEMO||c==="ustawienia"||g)onData(c,g)};
    db.collection(c).onSnapshot(s=>{sn=s;tm||=setTimeout(wez,40)},()=>say("Utracono połączenie z bazą. Otwórz aplikację ponownie."))}
  flush()}

// ---------- odczyt ----------
const cfg=()=>D().ustawienia.main||{};
const cele=()=>{const o={...CELE0},c=cfg().cele||{};for(const k in o)if(+c[k]>0)o[k]=+c[k];return o};
const start=()=>/^\d{4}-\d\d-\d\d$/.test(cfg().start)?cfg().start:null;
const KAT={ruch:RUCH,umysl:UMYSL,lad:LAD,kultura:KULT};
// Rodzaje w danej grupie razem z własnymi pozycjami. Własna pozycja bez pola g to rodzaj ruchu.
const rodz=g=>{const o={...KAT[g]},t=D().typy;for(const i in t)if(t[i]?.n&&(t[i].g||"ruch")===g)o[i]={n:String(t[i].n),k:t[i].k==="sila"?"sila":"aero",i:maIk(t[i].i)?t[i].i:"inne",m:g==="ruch"?30:20,wl:1,off:t[i].off};return o};
const maIk=i=>typeof i==="string"&&Object.hasOwn(ICONS,i);
const rodzaj=(g,t)=>{const o=rodz(g);return Object.hasOwn(o,t)?o[t]:{n:"Inne",i:"inne"}};
const typy=()=>rodz("ruch");
const rtyp=t=>typy()[t]||{n:"Inny ruch",k:"aero",i:"inne",m:30};
const day=k=>D().days[k]||{};
const ent=(k,g)=>{const d=day(k),r=[];for(const f in d)if(f.startsWith("e_")&&d[f]&&(!g||d[f].g===g))r.push({id:f,...d[f]});return r.sort((a,b)=>(a.at||0)-(b.at||0))};
const hasStan=k=>{const d=day(k);return["sen","ene","ple","ekr","zdanie"].some(f=>d["s_"+f]!=null&&d["s_"+f]!=="")};
const fil=(k,f)=>f==="stan"?hasStan(k):ent(k,f).length>0;
const score=k=>RDZ.filter(f=>fil(k,f)).length;
const book=i=>D().ksiazki[i]||{t:"Książka usunięta",f:"papier",r:"rozwoj"};
const bIk=b=>maIk(b.i)?b.i:b.f==="czytnik"?"czytnik":"ksiazka";
const books=s=>Object.entries(D().ksiazki).filter(([,b])=>b&&b.t&&(!s||b.s===s)).map(([id,b])=>({id,...b})).sort((a,b)=>(b.uz||0)-(a.uz||0)||a.t.localeCompare(b.t,"pl"));
const poms=()=>Object.keys(D().pomiary).sort().filter(k=>Object.keys(MIAR).some(m=>D().pomiary[k]?.[m]!=null)).map(k=>({k,...D().pomiary[k]}));
const ser=m=>poms().filter(p=>p[m]!=null).map(p=>({k:p.k,v:+p[m]}));
// Runda = 30 dni, rok = 12 rund (360 dni).
function pos(k){const s=start();if(!s)return null;const n=diff(k,s)+1;if(n<1)return{n,pre:true};
  const r=Math.ceil(n/30);return{n,r,d:(n-1)%30+1,y:Math.ceil(r/12),ry:(r-1)%12+1}}
const rName=p=>(p.y>1?"Rok "+ROM[p.y]+", runda ":"Runda ")+ROM[p.ry];
const rDays=r=>[...Array(30)].map((_,i)=>add(start(),(r-1)*30+i));
const week=(k,o=0)=>{const a=add(k,-dow(k)+7*o);return[...Array(7)].map((_,i)=>add(a,i))};
const last=(k,n)=>[...Array(n)].map((_,i)=>add(k,i-n+1));
function streak(k){let n=0;if(!score(k))k=add(k,-1);while(score(k)>=3){n++;k=add(k,-1)}return n}

function agg(ks){
  const a={sila:{n:0,m:0},core:{n:0,m:0},aero:{n:0,m:0},rest:0,t:{},u:{},czyt:{m:0,s:0,d:new Set},kr:{rozwoj:0,rekreacja:0},ks:{},j:{czyste:0,mieszane:0,smieci:0},lad:{n:0,m:0,sz:0,t:{}},kult:[],foto:[],st:{sen:[],ene:[],ple:[],ekr:[]},dni:0};
  for(const k of ks){if(score(k))a.dni++;
    for(const e of ent(k)){const m=+e.m||0;
      if(e.g==="ruch"){const t=rtyp(e.t);if(t.k==="rest"){a.rest++;continue}a[t.k].n++;a[t.k].m+=m;const x=a.t[e.t]??={n:0,m:0};x.n++;x.m+=m}
      if(e.g==="umysl"){const x=a.u[e.t]??={n:0,m:0};x.n++;x.m+=m;if(e.t==="ksiazka"){a.czyt.m+=m;a.czyt.s+=+e.str||0;a.czyt.d.add(k);a.kr[book(e.ks).r==="rekreacja"?"rekreacja":"rozwoj"]+=m;const y=a.ks[e.ks]??={m:0,s:0};y.m+=m;y.s+=+e.str||0}}
      if(e.g==="jedzenie"){a.j[JAK[e.t]?e.t:"mieszane"]++;if(e.foto||e.url)a.foto.push({k,...e})}
      if(e.g==="lad"){a.lad.n++;a.lad.m+=m;a.lad.sz+=+e.szt||0;const x=a.lad.t[e.t]??={n:0,m:0};x.n++;x.m+=m}
      if(e.g==="kultura")a.kult.push({k,...e})}
    const d=day(k);for(const f in a.st)if(d["s_"+f]!=null)a.st[f].push(+d["s_"+f])}
  a.j.n=a.j.czyste+a.j.mieszane+a.j.smieci;return a}

// Sześć osi, każda jako procent tygodniowego celu z ostatnich 7 dni
function osie(k){const a=agg(last(k,7)),c=cele(),p=(x,y)=>Math.min(100,Math.round(100*x/(y||1)));
  return[["Siła",p(a.sila.n,c.sila)],["Kondycja",p(a.aero.m,c.aero)],["Core",p(a.core.n,c.core)],["Umysł",p(a.czyt.m+(a.u.excel?.m||0)+(a.u.prog?.m||0),c.czyt)],["Porządek",p(a.lad.m,c.lad)],["Paliwo",a.j.n?Math.round(100*(a.j.czyste+a.j.mieszane*.5)/a.j.n):0]]}
const punkty=k=>{let s=0;for(const d in D().days)if(d<=k)s+=score(d)*10+(ent(d,"ruch").some(e=>rtyp(e.t).k==="sila")?15:0);return s};
const poziom=k=>{const p=punkty(k);let l=1,n=100,x=p;while(x>=n){x-=n;l++;n+=20}return{l,x,n}};

// ---------- ocena treningów ----------
const oceny=ks=>ks.flatMap(k=>ent(k,"ruch").filter(e=>OCENA[e.jak]&&rtyp(e.t).k!=="rest").map(e=>({k,...e,jak:+e.jak})));
const podz=l=>({n:l.length,3:l.filter(e=>e.jak===3).length,2:l.filter(e=>e.jak===2).length,1:l.filter(e=>e.jak===1).length});
const pUd=l=>l.length?Math.round(100*podz(l)[3]/l.length):null;
const powody=l=>{const c={};for(const e of l)if(e.jak===1){const p=CZEMU[e.czemu]?e.czemu:"brak";c[p]=(c[p]||0)+1}return Object.entries(c).sort((a,b)=>b[1]-a[1])};
// Te same treningi widziane z różnych stron. Grupa liczy się od 3 ocen, kąt od 2 takich grup.
function katy(l){
  const s=(k,f)=>day(k)["s_"+f],T=["pn","wt","śr","cz","pt","sb","nd"];
  const ile=(e)=>{for(let i=1;i<15;i++)if(ent(add(e.k,-i),"ruch").some(x=>rtyp(x.t).k==="sila"))return i;return null};
  return[["Sen przed treningiem",e=>s(e.k,"sen")==null?null:+s(e.k,"sen")>=7?"7 h i więcej":"Poniżej 7 h"],
    ["Energia w tym dniu",e=>s(e.k,"ene")==null?null:+s(e.k,"ene")>3?"Wysoka, 4-5":+s(e.k,"ene")>2?"Średnia, 3":"Niska, 1-2"],
    ["Ból pleców w tym dniu",e=>s(e.k,"ple")==null?null:+s(e.k,"ple")>1?"Średni lub gorszy":"Brak lub lekki"],
    ["Wysiłek",e=>["","Lekko","Średnio","Mocno"][e.int]||null],
    ["Długość",e=>!e.m?null:e.m<30?"Do 30 min":e.m<60?"30-59 min":"60 min i więcej"],
    ["Odstęp od poprzedniej siłowni",e=>{if(rtyp(e.t).k!=="sila")return null;const i=ile(e);return i==null?null:i<2?"Dzień po dniu":i<4?"2-3 dni":"4 dni i więcej"}],
    ["Dzień tygodnia",e=>dow(e.k)<5?"Dzień roboczy":"Weekend"]
  ].map(([n,f])=>{const g={};for(const e of l){const x=f(e);if(x)(g[x]??=[]).push(e)}return[n,Object.entries(g).filter(x=>x[1].length>2)]}).filter(x=>x[1].length>1)}

function ostatni(k,f){for(let i=0;i<60;i++){const d=add(k,-i);if(ent(d,"ruch").some(e=>rtyp(e.t).k===f))return i}return null}
function prognoza(m){const s=ser(m);if(s.length<3)return null;const l=s.slice(-6),x=l.map(p=>diff(p.k,l[0].k)),mx=avg(x),my=avg(l.map(p=>p.v));const b=sum(l.map((p,i)=>(x[i]-mx)*(p.v-my)))/(sum(x.map(v=>(v-mx)**2))||1);return b*7}

// Wnioski liczone na miejscu. Dłuższe analizy dopisuje Claude w kolekcji analizy.
function wnioski(k,typ){
  const w=[],c=cele(),W=(o,t)=>w.push({o,t});
  if(typ==="dzien"){
    const a=agg([k]),b=agg(last(add(k,-1),7)),br=RDZ.filter(f=>!fil(k,f));
    if(!score(k))return[{o:0,t:"Ten dzień jest jeszcze pusty."}];
    if(!br.length)W(1,"Pełny dzień: wszystkie pięć obszarów ma wpis.");else W(0,"Bez wpisu: "+br.map(f=>FIL[f].toLowerCase()).join(", ")+".");
    const m=a.sila.m+a.core.m+a.aero.m,mb=b.dni?(b.sila.m+b.core.m+b.aero.m)/b.dni:0;
    if(m&&mb&&(k<now()||m>=mb*.5))W(m>=mb*.5,"Ruch: "+hm(m)+". Średnia z poprzednich dni to "+hm(Math.round(mb))+".");
    if(a.sila.n)W(1,"Trening siłowy zrobiony. To on odbudowuje mięśnie.");
    for(const e of oceny([k]))if(e.jak===1)W(0,"Nieudany trening: "+rtyp(e.t).n.toLowerCase()+(CZEMU[e.czemu]?", powód: "+CZEMU[e.czemu].toLowerCase():"")+". Jeden słaby trening to informacja, a nie porażka. Liczy się, że byłeś.");
    if(!a.core.n){const o=ostatni(k,"core");if(o>2)W(0,"Core ostatnio "+o+" "+pl(o,"dzień","dni","dni")+" temu. Wystarczy 6 minut.")}
    if(a.czyt.m)W(1,"Czytanie: "+hm(a.czyt.m)+(a.czyt.s?", "+a.czyt.s+" "+pl(a.czyt.s,"strona","strony","stron"):"")+".");
    const e=day(k).s_ekr;if(e!=null&&e>30&&e>a.czyt.m)W(0,"Ekran zabrał "+hm(+e)+", książka dostała "+hm(a.czyt.m)+".");
    if(a.j.smieci)W(0,a.j.smieci+" z "+a.j.n+" posiłków "+pl(a.j.smieci,"był śmieciowy","były śmieciowe","było śmieciowych")+". Jeden nic nie psuje, liczy się następny.");
    else if(a.j.n&&a.j.czyste===a.j.n)W(1,"Wszystkie wpisane posiłki czyste.");
    return w}
  const ks=last(k,7),a=agg(ks),b=agg(last(add(k,-7),7));
  if(!a.dni)return[{o:0,t:"Za mało wpisów na analizę tygodnia."}];
  W(a.sila.n>=c.sila,"Siłownia: "+a.sila.n+" z "+c.sila+". "+(a.sila.n>=c.sila?"Cel zrobiony.":"Brakuje "+(c.sila-a.sila.n)+"."));
  W(a.core.n>=c.core,"Core: "+a.core.n+" z "+c.core+(a.core.n<c.core?". Dołóż go do rozgrzewki albo tuż po powrocie do domu.":". Dobrze dla pleców."));
  const oc=oceny(ks),pz=podz(oc),po=powody(oc)[0];if(oc.length)W(pz[1]*3<=pz.n,"Ocena treningów: udane "+pz[3]+", przeciętne "+pz[2]+", nieudane "+pz[1]+(po&&CZEMU[po[0]]?". Najczęstszy powód: "+CZEMU[po[0]].toLowerCase():"")+".");
  const pr=a.t.praca?.m||0;W(a.aero.m>=c.aero,"Aeroby: "+hm(a.aero.m)+(pr?", w tym droga do pracy "+hm(pr):"")+(b.dni?". Tydzień wcześniej "+hm(b.aero.m):"")+".");
  W(a.czyt.m>=c.czyt,"Czytanie: "+hm(a.czyt.m)+" w "+a.czyt.d.size+" "+pl(a.czyt.d.size,"dniu","dniach","dniach")+", cel "+c.czyt+" min.");
  if(a.j.n){const p=Math.round(100*a.j.czyste/a.j.n);W(p>=70,"Czyste jedzenie: "+p+"% wpisanych posiłków"+(a.j.smieci?", śmieciowych "+a.j.smieci:"")+".")}
  const s=avg(a.st.sen);if(s)W(s>=7,"Sen: średnio "+num(s)+" h"+(s<7?". Najtańszy sposób na więcej energii.":"."));
  const e=avg(a.st.ekr);if(e!=null){const q=avg(b.st.ekr);W(q==null?e<=45:e<=q,"Ekran: średnio "+Math.round(e)+" min dziennie"+(q!=null?", wcześniej "+Math.round(q):"")+".")}
  return w}
function krok(k){const o=osie(k),m=o.reduce((a,b)=>b[1]<a[1]?b:a);const R={Siła:"Wybierz teraz dzień najbliższej siłowni.",Kondycja:"Dołóż 20 minut chodu na wzniesieniu.",Core:"Zrób dziś 6 minut core.",Umysł:"Przeczytaj dziś 5 stron przed snem.",Porządek:"Ustaw minutnik na 15 minut i oczyść jedną półkę.",Paliwo:"Zaplanuj jutrzejszy pierwszy posiłek już dziś."};return m[1]>=100?"Wszystkie cele tygodnia zrobione. Nie dokładaj, tylko powtórz.":R[m[0]]}
// Porównania dni. Pokazuję dopiero przy co najmniej 4 dniach w obu grupach.
function relacje(k){
  const ks=last(k,60).filter(score),r=[],T=(n,f,v,l,j)=>{const A=[],B=[];for(const d of ks){const x=v(d);if(x==null)continue;const g=f(d);if(g!=null)(g?A:B).push(+x)}if(A.length>3&&B.length>3)r.push({n,a:avg(A),b:avg(B),na:A.length,nb:B.length,l,j})};
  const s=f=>d=>day(d)["s_"+f];
  T("Energia a sen",d=>s("sen")(d)==null?null:s("sen")(d)>=7,s("ene"),["Sen 7 h i więcej","Krótszy sen"],"/5");
  T("Energia a siłownia",d=>ent(d,"ruch").some(e=>rtyp(e.t).k==="sila"),s("ene"),["Dzień siłowni","Inne dni"],"/5");
  T("Ból pleców a core",d=>{let n=0;for(let i=0;i<3;i++)n+=ent(add(d,-i),"ruch").some(e=>e.t==="core")?1:0;return n>1},s("ple"),["Core 2 razy w ostatnich 3 dniach","Rzadziej"],"/4");
  T("Czytanie a ekran",d=>s("ekr")(d)==null?null:s("ekr")(d)<=30,d=>agg([d]).czyt.m,["Ekran do 30 min","Ekran dłużej"]," min");
  return r}

// ---------- przykładowe dane do oglądania wersji (nigdy nie trafiają do bazy) ----------
function mkDemo(){
  const s=blank(),t=now(),st=add(t,-52);let x=7;const R=()=>(x=(x*16807)%2147483647)/2147483647,n=new Date().getHours();
  s.ustawienia.main={start:st};
  s.ksiazki={a:{t:"Atomowe nawyki",f:"papier",r:"rozwoj",s:"czytam",uz:2},b:{t:"Rozmyślania",f:"czytnik",r:"rozwoj",s:"czytam",uz:3},c:{t:"Przeszkoda czy wyzwanie",f:"papier",r:"rozwoj",s:"koniec",kon:add(t,-20),uz:1},d:{t:"Sztuka wojny",f:"czytnik",r:"rozwoj",s:"polka"}};
  for(let i=0;i<=52;i++){const k=add(st,i),w=dow(k),d={},g=i/52;let q=0;const E=(g,t,o)=>d["e_"+i+"x"+q++]={g,t,at:q,...o};
    if(i&&i%17===0&&i<50){s.days[k]={};continue}
    if(w<5&&R()>.08)E("ruch","praca",{m:90});
    if([0,2,4].includes(w)&&R()>.18)E("ruch","sila",{m:50+Math.round(R()*4)*5});
    if(R()<.4+g*.4)E("ruch","core",{m:6+Math.round(R()*6)});
    if(w===3||w===1&&R()>.5)E("ruch","wznos",{m:20+Math.round(g*3)*5});
    if(w===5&&R()>.35)E("ruch","plywanie",{m:30+Math.round(R()*3)*5});
    if(w===5&&R()>.7)E("ruch","orbitrek",{m:20});
    if(w===6&&!q)E("ruch","rest",{});
    if(R()<.4+g*.3){const m=10+Math.round(R()*3)*5;E("umysl","ksiazka",{m,str:Math.round(m*.6),ks:i<32?"c":R()>.5?"b":"a"})}
    if(w===1||w===3)E("umysl","excel",{m:20});if(w===6&&R()>.5)E("umysl","medytacja",{m:10});
    for(const p of[0,1,2])if(R()>.12&&(i<52||n>12+p*3)){const r=R();E("jedzenie",r<.38+g*.25?"czyste":r<.84?"mieszane":"smieci",{p})}
    if(R()<.45)E("lad",["rzeczy","mieszkanie","telefon","komputer"][Math.floor(R()*4)],{m:15,szt:Math.floor(R()*6)});
    if(w===5&&i%14<7)E("kultura",i%28<14?"kino":"teatr",{o:i%28<14?"Seans w kinie":"Spektakl",oc:4});
    d.s_sen=6+Math.round(R()*4)/2;d.s_ene=Math.min(5,Math.max(1,Math.round(1.6+g*1.4+(d.s_sen-6)+R()*.8)));d.s_ple=Math.max(0,Math.round(2.6-g*2+R()));d.s_ekr=Math.max(0,Math.round((95-g*60+R()*30)/5)*5);
    for(const f in d){const e=d[f];if(f[0]!=="e"||e.g!=="ruch"||e.t==="praca"||e.t==="rest")continue;const q=R()+(d.s_sen-7)*.35+g*.35-(d.s_ple>2?.2:0);e.jak=q>.45?3:q>.08?2:1;if(e.jak===1){e.czemu=d.s_sen<7?"sen":d.s_ple>2?"bol":"czas";e.czemuo={sen:"Ciężkie nogi od pierwszej serii",bol:"Plecy ciągnęły, skróciłem trening",czas:"Późno wyszedłem z pracy"}[e.czemu]}}
    s.days[k]=d}
  for(let i=0;i<8;i++)s.pomiary[add(st,i*7)]={waga:+(94-i*.42+[0,.2,-.1,.3,0,-.2,.1,0][i]).toFixed(1),pas:103-[0,.5,1,1,1.5,2.5,3,3.5][i],klatka:115+[0,0,0,.5,.5,0,.5,1][i],biceps:35+[0,0,.5,.5,.5,.5,1,1][i],przedramie:29+[0,0,0,0,.5,.5,.5,.5][i]};
  s.analizy={x:{typ:"tydzien",data:add(t,-1),tytul:"Siła rośnie, środek tygodnia ucieka",tekst:"To przykład wpisu, jaki będzie tu dodawał Claude. Trzy treningi siłowe weszły zgodnie z celem, a pas spadł o kolejne pół centymetra. W środę i czwartek czytanie znika, bo wracasz późno.",plus:["Trzy siłownie w tygodniu"],minus:["Dwa dni bez książki"],krok:"W środę połóż czytnik na poduszce, zanim wyjdziesz do pracy."}};
  return s}
