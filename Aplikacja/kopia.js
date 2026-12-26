// Zapis do pliku i odczyt. Opis formatu: ../format-danych.md
const WERSJA=1;
let pliki=null;window.claude?.use?.("downloads").then(d=>pliki=d).catch(()=>{});
const SLOWNIK=()=>({ruch:Object.fromEntries(Object.entries(typy()).map(([k,t])=>[k,{nazwa:t.n,grupa:t.k}])),umysl:Object.fromEntries(Object.entries(rodz("umysl")).map(([k,t])=>[k,t.n])),porzadek:Object.fromEntries(Object.entries(rodz("lad")).map(([k,t])=>[k,t.n])),kultura:Object.fromEntries(Object.entries(rodz("kultura")).map(([k,t])=>[k,t.n])),jedzenie:Object.fromEntries(Object.entries(JAK).map(([k,t])=>[k,t.n])),posilek:PORA,ocena_treningu:Object.fromEntries(Object.entries(OCENA).map(([k,t])=>[k,t.n])),powod_nieudanego:CZEMU,pomiary:Object.fromEntries(Object.entries(MIAR).map(([k,t])=>[k,t.n+" ("+t.j+")"]))});
const FID=/^[\w-]{1,64}$/;
function dane(){const o={};for(const c of COLS){o[c]={};for(const i in REAL[c]){const d={};for(const f in REAL[c][i])if(REAL[c][i][f]!=null)d[f]=REAL[c][i][f];if(Object.keys(d).length)o[c][i]=d}}return o}
const b64=b=>new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>ok(r.result.slice(r.result.indexOf(",")+1));r.onerror=no;r.readAsDataURL(b)});
async function eksport(zFoto,post){
  const d=dane(),ids=new Set;for(const k in d.days)for(const f in d.days[k]){const x=d.days[k][f]?.foto;if(x&&FID.test(x))ids.add(x)}
  const head={format:"dziennik-rozwoju",wersja:WERSJA,zapisano:new Date().toISOString(),slowniki:SLOWNIK(),dane:d},parts=[JSON.stringify(head).slice(0,-1)+',"zdjecia":{'];
  let n=0,brak=0;
  if(zFoto)for(const i of ids){post("Zdjęcia: "+(n+brak+1)+" z "+ids.size);try{const r=await fetch("/_blob/"+i);if(!r.ok)throw 0;const b=await r.blob();parts.push((n?",":"")+JSON.stringify(i)+":"+JSON.stringify({typ:b.type,base64:await b64(b)}));n++}catch{brak++}}
  parts.push("}}");post("Potwierdź zapis pliku.");
  await pliki.save({filename:"dziennik-rozwoju-"+now()+(zFoto?"-zdjecia":"")+".json",data:new Blob(parts,{type:"application/json"})});
  return"Plik zapisany."+(zFoto?" Zdjęć w pliku: "+n+"."+(brak?" Nie udało się dołączyć: "+brak+".":""):ids.size?" Zdjęcia ("+ids.size+") zostały tylko w aplikacji.":"")}

// Jeden wiersz na dzień, średnik i przecinek dziesiętny, czyli układ polskiego Excela
function csv(){
  const H=["Data","Dzień","Runda","Siłownia min","Core min","Aeroby min","Treningi udane","Treningi przeciętne","Treningi nieudane","Powody nieudanych","Czytanie min","Strony","Excel min","Programowanie min","Umysł razem min","Porządek min","Rzeczy","Posiłki czyste","Posiłki mieszane","Posiłki śmieciowe","Sen h","Energia","Ból pleców","Ekran min","Waga","Pas","Klatka","Lewy biceps","Lewe przedramię","Zdanie dnia"];
  const v=x=>{if(x==null)return"";if(typeof x==="number")return String(x).replace(".",",");x=String(x);if(/^[=+\-@\t\r]/.test(x))x="'"+x;return/[;"\n\r]/.test(x)?'"'+x.replace(/"/g,'""')+'"':x};
  const ks=[...new Set([...Object.keys(REAL.days).filter(k=>score(k)||ent(k).length),...poms().map(p=>p.k)])].sort();
  return"\ufeff"+[H,...ks.map(k=>{const a=agg([k]),d=day(k),p=REAL.pomiary[k]||{},q=pos(k);return[k,q&&!q.pre?q.d:null,q&&!q.pre?q.r:null,a.sila.m,a.core.m,a.aero.m,...(l=>{const z=podz(l);return[z[3],z[2],z[1],l.filter(e=>e.jak===1).map(e=>[CZEMU[e.czemu],e.czemuo].filter(Boolean).join(": ")).filter(Boolean).join(", ")]})(oceny([k])),a.czyt.m,a.czyt.s,a.u.excel?.m||0,a.u.prog?.m||0,Object.values(a.u).reduce((s,x)=>s+x.m,0),a.lad.m,a.lad.sz,a.j.czyste,a.j.mieszane,a.j.smieci,d.s_sen,d.s_ene,d.s_ple,d.s_ekr,...Object.keys(MIAR).map(m=>p[m]),d.s_zdanie]})].map(r=>r.map(v).join(";")).join("\r\n")}

// Rzuca zdanie do pokazania, gdy plik się nie nadaje. Nieznane pola zostają, żeby nowsze funkcje nie traciły danych.
function sprawdz(t){
  let j;try{j=JSON.parse(t)}catch{throw"To nie jest plik danych dziennika."}
  if(j?.format!=="dziennik-rozwoju"||!j.dane||typeof j.dane!=="object")throw"To nie jest plik danych dziennika.";
  if(!(j.wersja>=1))throw"W pliku brakuje numeru wersji.";
  if(j.wersja>WERSJA)throw"Plik pochodzi z nowszej wersji dziennika. Najpierw zaktualizuj aplikację.";
  const ob=x=>x&&typeof x==="object"&&!Array.isArray(x),o=blank();
  for(const c of COLS){if(!ob(j.dane[c]))continue;for(const i of Object.keys(j.dane[c])){const d=j.dane[c][i];
    if(!ob(d)||!FID.test(i)||i==="__proto__"||(c==="days"||c==="pomiary")&&!/^\d{4}-\d\d-\d\d$/.test(i)||JSON.stringify(d).length>2e5)continue;
    const x={};for(const f of Object.keys(d)){if(!FID.test(f)||f==="__proto__"||d[f]==null)continue;if(c==="days"&&f.startsWith("e_")&&!ob(d[f]))continue;if(c==="days"&&/^s_(sen|ene|ple|ekr)$/.test(f)&&!isFinite(d[f]))continue;if(c==="pomiary"&&f in MIAR&&!isFinite(d[f]))continue;x[f]=d[f]}
    if(Object.keys(x).length)o[c][i]=x}}
  return{dane:o,zdjecia:ob(j.zdjecia)?j.zdjecia:{}}}
const kan=x=>JSON.stringify(x,(k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).filter(q=>v[q]!=null).sort().map(q=>[q,v[q]])):v);
function porownaj(p){let nowe=0,inne=0,w=0,f=0;const d=p.dane;
  for(const c of COLS)for(const i in d[c])for(const k in d[c][i]){if(c==="days"&&k.startsWith("e_")){w++;if(d[c][i][k].foto)f++}const s=REAL[c][i]?.[k];if(s==null)nowe++;else if(kan(s)!==kan(d[c][i][k]))inne++}
  return{nowe,inne,licz:[["dni",Object.keys(d.days).length],["wpisy",w],["pomiary",Object.keys(d.pomiary).length],["książki",Object.keys(d.ksiazki).length],["analizy",Object.keys(d.analizy).length],["zdjęcia",Object.keys(p.zdjecia).length+" z "+f]]}}
async function importuj(p,nadpisz,post){
  const zm=[],map={};let n=0,zle=0,fi=0;
  for(const c of COLS)for(const i in p.dane[c]){const o={},st={};for(const f in p.dane[c][i]){const s=REAL[c][i]?.[f],v=p.dane[c][i][f];if(s==null||nadpisz&&kan(s)!==kan(v)){o[f]=v;st[f]=s??null}}if(Object.keys(o).length)zm.push([c,i,o,st])}
  // Zdjęcia, których tu nie ma, wysyłam ponownie i podmieniam ich identyfikatory
  for(const[c,,o]of zm)if(c==="days")for(const f in o){const x=o[f]?.foto,z=x&&Object.hasOwn(p.zdjecia,x)?p.zdjecia[x]:null;if(!x||x in map)continue;map[x]=x;
    if(!z)continue;post("Zdjęcia: "+ ++fi);
    try{const r=await fetch("/_blob/"+encodeURIComponent(x)).catch(()=>null);if(r?.ok)continue;
      if(!assets||!/^image\/(jpeg|png|webp)$/.test(z.typ))throw 0;const b=atob(z.base64),u=new Uint8Array(b.length);for(let q=0;q<b.length;q++)u[q]=b.charCodeAt(q);map[x]=(await assets.upload(new Blob([u],{type:z.typ}))).id}catch{map[x]=null;zle++}}
  bulk=true;
  try{for(const[c,i,o,st]of zm){for(const f in o){const x=o[f]?.foto;if(c==="days"&&x)o[f]={...o[f],foto:map[x]};
      if(st[f]&&typeof st[f]==="object"&&!Array.isArray(st[f]))for(const q in st[f])if(!(q in o[f]))o[f]={...o[f],[q]:null};n++}put(c,i,o)}}
  finally{bulk=false}
  cache();say("Zapisuję...");later(100);
  return{n,zle,cofnij:()=>{bulk=true;try{for(const[c,i,o,st]of zm){for(const f in st)if(st[f]&&typeof st[f]==="object"&&!Array.isArray(st[f]))for(const q in o[f])if(!(q in st[f]))st[f]={...st[f],[q]:null};put(c,i,st)}}finally{bulk=false}cache();later(100)}}}
