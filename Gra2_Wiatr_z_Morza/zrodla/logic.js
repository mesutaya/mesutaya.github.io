/* ================= LOGIKA (bez DOM) ================= */
let G=null;
function blank(){return{v:1,meta:{runs:0,wins:0,disc:0,streak:0,lastFull:'',journal:[],missions:null,plans:{},legacy:[]},run:null};}
function rr(){const r=G.run;let t=(r.rs=(r.rs+0x6D2B79F5)|0);t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;}
function ri(n){return Math.floor(rr()*n);}
function pick(a){return a[ri(a.length)];}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
function hashStr(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function seeded(seed){let s=seed>>>0;return()=>{let t=(s=(s+0x6D2B79F5)|0);t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function dkey(off=0){const d=new Date();d.setDate(d.getDate()+off);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
const T=(r,m,f)=>r.hero.sex==='f'?f:m;
const lbl=(x,r)=>typeof x==='function'?x(r):x;
const rankName=r=>(r.hero.sex==='f'?RANKS_F:RANKS_M)[r.hero.rank];
const skillName=r=>T(r,'Łuk','Rachunki');
const seasonLabel=s=>`${yearOf(s)} · ${SEAS[szOf(s)]}`;

function parseLeg(code){try{code=(code||'').trim();if(!code.startsWith('ROD1.'))return null;const L=b64d(code.slice(5));return L&&L.gra===1?L:null;}catch(e){return null;}}
function newRun(o){
 const seed=((Date.now()&0xffffffff)^Math.floor(Math.random()*4294967296))>>>0;
 G.run={seed,rs:seed};const r=G.run;const sex=o.sex||'m';const L=parseLeg(o.code);
 const vil=L?String(L.rod||'').replace(/^ród z /,''):'';
 Object.assign(r,{s:0,phase:'inter',
  hero:{n:o.name||(sex==='f'?pick(NAMES_F):pick(NAMES_M)),sex,bow:L?Math.min(2,Math.floor((L.ranga||0)/2)):0,bxp:0,rank:0,away:0},
  rice:10,men:2,horses:1,arrows:2,boats:0,prov:0,rep:40,zas:0,roz:1+Math.min(4,Math.floor(G.meta.disc/5)),
  estate:{lvl:2,unrest:20},steward:null,policy:'bal',focus:'estate',guard:0,wallOn:1,wall:0,docs:0,deeds:[],prep:0,stolen:0,
  unl:{log:0,guard:0,wall:0,boats:0},stats:{owned:0,blamed:0,puz:0,honest:0,lies:0,ev:0,gOk:0,gMiss:0},
  village:vil||pick(VILLAGES),mentor:pick(MENTORS),monk:pick(MONKS),nbs:shuffle(NAMES_M.slice()).slice(0,3),home:pick(HOME_POS),
  kamon:L&&L.kamon?L.kamon:{ring:1,motif:'nami',n:1,col:'#27406a'},kamonLock:!!(L&&L.kamon),items:L?(L.pamiatki||[]).slice(0,4):[],motto:L?L.motto||'':'',
  leg:L?{boh:L.boh,status:L.status,ranga:L.ranga||0,lekcje:(L.lekcje||[]).slice(0,3),wynik:L.wynik}:null,
  met:{},chron:[],histDone:{},queue:[],hs:['hakata'],ks:['dazaifu','hakata'],js:['kamakura','kyoto','uji','hakata'],jsSeen:['hakata'],ex:null,pet:null,newSys:null});
 if(L){r.rice+=Math.min(6,Math.round(((L.majatek&&L.majatek.ryz)||0)/4));if((L.ranga||0)>=3)r.rep+=5;}
 initImm(r);ancInit(r,L);
 chron(r,L?`Ród ${r.village} — potomkowie ${L.boh} (${L.status}).`:`Ród startowy z ${r.village}.`);
 G.meta.runs++;}
function interChoose(i){const r=G.run;r.interTxt=INTER[i].f(r,r.leg);if(INTER[i].g)r.stats.honest+=0;chron(r,`1221, wojna Jōkyū: ${INTER[i].l.toLowerCase()}.`);r.phase='interres';}
function pickSteward(i){const r=G.run;r.steward=Object.assign({},STEWARDS[i]);chron(r,`Zarządcą posiadłości zostaje ${r.steward.n}.`);}
function chron(r,t){r.chron.push({s:r.s,t});}
function fx(r,o){const out=[],a=(k,v,n)=>{if(!v)return;r[k]=Math.max(0,Math.round((r[k]+v)*10)/10);out.push(`${n} ${v>0?'+':''}${v}`);};
 a('rice',o.r,'ryż');if(o.l){r.rep=clamp(r.rep+o.l,0,100);out.push(`reputacja ${o.l>0?'+':''}${o.l}`);}a('zas',o.z,'zasługa');a('roz',o.w,'rozwaga');a('men',o.m,'ludzie');a('horses',o.h,'konie');a('arrows',o.a,'strzały');a('prov',o.p,'prowiant');
 if(o.u){r.estate.unrest=clamp(r.estate.unrest+o.u,0,100);out.push(`niepokój wsi ${o.u>0?'+':''}${o.u}`);}
 return out.length?'('+out.join(', ')+')':'';}
function later(r,n,o,msg){r.queue.push({s:r.s+n,o,msg});}
const P=r=>r.men+1;
const menCap=r=>2+Math.floor(r.estate.lvl*1.5);
const guardQ=r=>r.unl.guard?1+(r.estate.lvl>=3?1:0)+(r.s>=11?1:0):0;
const wallTurn=r=>r.s>=11&&r.s<=13;
const guardMax=r=>Math.max(0,r.men-(wallTurn(r)&&r.wallOn?1:0));
function income(r,avg){const sz=szOf(r.s),st=r.steward||STEWARDS[0];let v=r.estate.lvl*3*POLICY[r.policy].m*st.m*[1,1,1.6,.6][sz];if(r.estate.unrest>=70)v*=.5;if(r.focus==='estate'&&!r.hero.away)v*=1.2;v*=lvInc(r,sz);return avg?v:v*(.85+rr()*.3);}
function upkeep(r){return r.men*UPK.men+r.horses*UPK.horses;}
function force(r,need){const p=P(r),riders=Math.min(r.horses,p),ar=Math.min(1,r.arrows/p),pv=Math.min(1,r.prov/(p*(need||1)));return{p,riders,ar,pv,F:(riders*1.4+(p-riders)*.6)*(.45+.55*ar)*(.55+.45*pv)};}
function canBuy(r,k){if(k==='men')return r.men<menCap(r);if(k==='horses')return r.horses<P(r);if(k==='arrows')return r.arrows<3*P(r);if(k==='boats')return r.unl.boats&&r.boats<2;return r.prov<4*P(r);}
function buy(k,d){const r=G.run;if(d>0){if(!r.unl.log||r.rice<COST[k]||!canBuy(r,k))return false;r.rice=Math.round((r.rice-COST[k])*10)/10;r[k]++;return true;}
 if(r[k]<1)return false;r[k]--;const back={men:0,horses:4,arrows:.5,prov:.5,boats:4}[k];r.rice=Math.round((r.rice+back)*10)/10;if(k==='men'&&r.guard>guardMax(r))r.guard=guardMax(r);return true;}

/* ---------- przebieg tury ---------- */
function startSeason(){const r=G.run;ensureImm(r);r.ev=null;r.gapT=gapText(r);r.rep0=null;r.newSys=null;if(r.s>=4&&r.s%2&&!r.hero.away)r.rep=Math.max(1,r.rep-1);
 r.guard=Math.min(r.guard||0,guardMax(r));if(r.unl.guard&&!r.guard)r.guard=Math.min(guardQ(r),guardMax(r));
 r.pz=r.s>=1?genPuzzle():null;if(r.hero.away)r.focus='estate';
 const H=HIST[r.s];if(H&&!r.histDone[r.s]){r.phase='hist';(H.hs||[]).forEach(k=>{if(!r.hs.includes(k))r.hs.push(k);});(H.ks||[]).forEach(k=>{if(!r.ks.includes(k))r.ks.push(k);});return;}
 r.phase=planOrQuiet(r);flushDeath(r);}
function histDone(ci){const r=G.run,H=HIST[r.s];r.histDone[r.s]=1;let txt='';
 if(H.ch&&ci!=null){const c=H.ch[ci];if(c.need&&!c.need(r))return;txt=c.f(r)||'';if(c.p!=null)txt+=`\n\nZasada: ${PR[c.p][0]}.`;}
 if(H.unlock){r.unl[H.unlock]=1;if(H.unlock==='wall')r.unl.boats=1;if(H.unlock==='guard')r.guard=Math.min(guardQ(r),guardMax(r));r.newSys=H.unlock;}
 if(H.list)txt=shoniList(r);
 chron(r,`${H.dt}: ${H.t}.`);
 if(H.final)return finale(r);
 if(H.exp){beginExp(r,H.exp);if(txt){r.histRes=txt;r.phase='histres';r.after='exp';}return;}
 if(r.s===10&&r.pet){r.met.adachi=1;r.phase='pet';r.pet.step=0;if(!r.js.includes('kamakura'))r.js.push('kamakura');if(!r.jsSeen.includes('kamakura'))r.jsSeen.push('kamakura');return;}
 if(txt){r.histRes=txt;r.phase='histres';r.after='plan';return;}
 r.phase=planOrQuiet(r);flushDeath(r);}
function shoniList(r){const d=r.deeds.filter(x=>x.rec);
 if(d.length&&r.rep>=40){promote(r,1);return`Shōni Kakue wpisał twoje imię na listę. Zasługi uznane: ${d.map(x=>x.place).join(', ')}. Ale nagroda zależy od Kamakury — a Kamakura daleko.`;}
 if(d.length)return'Twoje zasługi spisano, ale dowódca ma ważniejszych ludzi. Na liście cię nie ma (reputacja za niska).';
 return'Na liście nagród nie ma twojego imienia. Nie masz spisanego czynu.';}
function promote(r,k){if(r.hero.rank>=k)return;r.hero.rank=k;chron(r,`Awans: ${rankName(r)}.`);}

/* ---------- petycja 1275 ---------- */
HIST[9].ch=[
 {l:'Sprzedaj konie i siodła, jedź do Kamakury',s:'Konie → ryż na drogę (jak Suenaga)',g:1,p:9,f:r=>{r.rice+=r.horses*4;const h=r.horses;r.horses=0;return petGo(r,`Sprzedajesz ${h} koni. `);}},
 {l:'Jedź do Kamakury za ryż ze spichrza',s:'Podróż kosztuje 6 ryżu',need:r=>r.rice>=6,f:r=>petGo(r,'')},
 {l:'Napisz list do Shōniego i czekaj',s:'Bez kosztów, mała szansa',f:r=>{if(r.zas>=30&&r.docs>=2&&rr()<.35){promote(r,2);r.rice+=4;return'Shōni przesłał twój list dalej. Kamakura przysyła pochwałę i nagrodę. '+fx(r,{r:0});}return'Odpowiedzi nie ma.';}}];
function petGo(r,pre){const pc=hasT(r,'droga')?3:6;if(r.rice<pc)return pre+'Brakuje ryżu na drogę. Zostajesz.';r.rice-=pc;r.pet={step:0,score:0,log:[]};r.hero.away=1;r.focus='estate';
 if(!r.jsSeen.includes('kyoto'))r.jsSeen.push('kyoto');return pre+'Ruszasz na wschód: dwa miesiące drogi przez Kioto do Kamakury. Posiadłość zostaje w rękach zarządcy. (−'+pc+' ryżu)';}
function bestDeed(r){return r.deeds.slice().sort((a,b)=>b.val-a.val)[0]||null;}
function petQs(r){const d=bestDeed(r);if(!d)return[];const mk=(q,a,pool)=>{const o=shuffle(pool.filter(x=>x!==a)).slice(0,lvPetOpts(r));o.push(a);return{q,a,o:shuffle(o)};};
 if(!r.pet.qs)r.pet.qs=[mk('Gdzie walczyłeś?',d.place,['Torikai-gata','Akasaka','Hakozaki','Imazu','Sawara']),mk('Kto jest twoim świadkiem?',d.wit||'—',[...new Set(WITNESSES.concat(['—',d.wit||'—']))]),mk('Który dowódca widział twój czyn?',d.cmd,['Shōni Kagesuke','Ōtomo Yoriyasu','Shimazu Hisatsune','Kikuchi Takefusa','Adachi Morimune'])];
 return r.pet.qs;}
function petStep(){const r=G.run,p=r.pet;if(p.step===0)return{gate:1};const q=petQs(r);if(!q.length)return{none:1};if(p.step<=q.length)return{qa:q[p.step-1],n:p.step,of:q.length};return{done:1};}
function petChoose(v){const r=G.run,p=r.pet,st=petStep();let t='';
 if(st.gate){if(v===0){const tg=lvTough(r),w=tg||r.roz>=1;if(w&&!tg)r.roz--;p.score+=w?2:1;t=(tg?'Ulewa, zimno, sen na macie pod murem — wytrzymujesz. ':w?'':'Brak ci cierpliwości, ale próbujesz. ')+'Dzień po dniu czekasz u bramy Adachiego Yasumoriego. Sekretarze zaczynają cię rozpoznawać.';}
  else if(v===1){r.rice=Math.max(0,r.rice-4);if(rr()<.5){p.score+=1;t='Sekretarz bierze podarunek i wpisuje cię na listę.';}else{p.score-=1;t='Sekretarz odsyła podarunek z pogardą. '+fx(r,{l:-6});}}
  else{if(r.leg&&r.leg.ranga>=3){p.score+=2;t=`Stary ród z Sagami pamięta ${r.leg.boh}. Dostajesz list polecający.`;}else if(ancHas(r,'glos')){p.score+=2;t=`W Kamakurze żyje jeszcze ród, przed którym ${r.leg.boh} kiedyś ${ancF(r)?'mówiła':'mówił'}. Dostajesz list polecający.`;}else if(lvOf(r,'slowo')>=4){p.score+=2;t='Piszesz sam do krewnych z Sagami: krótko, z datami i imionami. Odpowiadają listem polecającym.';}else t='Nikt w Kamakurze nie zna twojego rodu.';}
  p.step++;if(!petQs(r).length){p.step=99;}}
 else if(st.qa){if(v===st.qa.a){p.score+=2;t='Adachi kiwa głową.';}else t=`Adachi marszczy brwi. (poprawnie: ${st.qa.a})`;p.step++;}
 p.log.push(t);p.last=t;if(petStep().done||p.step>=99)petEnd(r);return t;}
function petEnd(r){const p=r.pet,d=bestDeed(r);let t;
 if(!d){t='Adachi Yasumori pyta: „Jaki czyn zgłaszasz?” Nie masz żadnego. Wracasz z pustymi rękami. '+fx(r,{l:-3});}
 else{p.luck=ri(5)-3;p.score+=Math.min(2,r.docs)+(r.rep>=50?1:0)+(d.rec&&!d.lie?1:0)+(alive(r,'szw')&&r.comp.szw.b>=2?1:0)-(d.lie?2:0)+lvPet(r)+p.luck;
  if(p.score>=12){promote(r,3);r.estate.lvl+=1;r.horses+=1;r.items.push('Koń od Adachiego Yasumoriego');t=`Adachi Yasumori słucha do końca. „Twoje zasługi są prawdziwe.” Zostajesz jitō małej posiadłości i dostajesz konia z jego stajni. Jak Suenaga.`;}
  else if(p.score>=8){promote(r,1);r.rice+=6;r.zas+=8;r.rep=clamp(r.rep+3,0,100);r.items.includes('List pochwalny z Kamakury')||r.items.push('List pochwalny z Kamakury');t='Adachi potwierdza twoje zasługi pismem (zasługa +8, ryż +6). Na nadanie ziemi za mało dowodów — może po następnej wojnie.';}
  else t='Adachi przyjmuje petycję, ale dowody są słabe. „Wróć, gdy będziesz miał świadków i pisma.”';}
 p.res=t;chron(r,'Petycja w Kamakurze: '+t.split('.')[0]+'.');}
function petFinish(){const r=G.run;r.hero.away=0;r.pet=null;r.phase=planOrQuiet(r);flushDeath(r);}

/* ---------- bitwy ---------- */
function beginExp(r,id){r.ex={id,step:0,prep:r.prep||0,mod:0,risk:EXP[id].risk,earned:0,log:[]};r.prep=0;r.hero.away=1;r.phase='exp';}
function expStep(){const r=G.run;return EXP[r.ex.id].steps[r.ex.step];}
function expChoose(i){const r=G.run,st=expStep();let t='';const k=r.ex.id+'.'+r.ex.step;
 if(st.merit)t=meritChoice(r,i);
 else if(i==='t'&&st.hes){r.fl.hes++;t=st.hes.f(r);recPath(r,k,'h');}
 else{const c=st.ch[i];if(c.need&&!c.need(r))return;recPath(r,k,i);if(st.place)r.ex.place=c.v;t=c.f(r)||'';if(c.p!=null)t+=(t?' ':'')+`Zasada: ${PR[c.p][0]}.`;}
 r.ex.log.push(t);r.ex.step++;r.ex.last=t;advanceExp(r);}
function advanceExp(r){
 for(let g=0;g<20;g++){const st=expStep();if(!st)break;
  if(st.if&&!st.if(r)){r.ex.step++;continue;}
  if(st.battle){const k=r.ex.id+'.'+r.ex.step;r.ex.log.push(battle(r));recPath(r,k,r.ex.tier);r.ex.last=r.ex.log[r.ex.log.length-1];r.ex.step++;
   if(r.ex.id==='B1')kotaroSaves(r);if(r.dead)return end(false,T(r,'Zginąłeś w bitwie.','Zginęłaś w bitwie.'));
   if(r.ex.id==='B1'){kotaroFate(r);szwFate(r);}if(r.ex.id==='B2')gonzaFate(r);continue;}
  if(st.merit&&!r.ex.earned){r.ex.step++;continue;}break;}
 if(!expStep())finishExp(r);else flushDeath(r);}
function battle(r){const ex=r.ex,E=EXP[ex.id],fo=force(r,E.need),f=r.hero.sex==='f';ex.tier=2;if(ex.id==='B1')r.fl.foot=r.horses<P(r)?1:0;
 if(ex.skip){ex.earned=0;return'Nie walczyłeś tej nocy. Bez czynu nie ma zasługi.';}
 const sk=(f?r.hero.bow*.1+r.rep/50:r.hero.bow*.2)+lvBat(r);
 let pw=fo.F*.7+ex.mod*.8+sk+ex.prep*.5+(ex.id!=="B1"&&r.wall>=3?1:0)+rr()*6-3.5;
 r.arrows=Math.max(0,r.arrows-Math.ceil(fo.p*.7));r.prov=Math.max(0,Math.round((r.prov-fo.p*E.need)*10)/10);
 if(rr()<ex.risk*.07*lvDeathMul(r)){ex.tier=3;if(!f){if(lvSave(r)){ex.earned=0;return'Strzała z trucizną przebija zbroję. Leżysz w gorączce trzy dni. Mnich mówi, że nie powinieneś żyć. Żyjesz.';}r.dead=1;return'Strzała z trucizną. Los dosięga i najlepszych.';}r.men=Math.max(0,r.men-1);ex.earned=0;return'Twój zastępca zginął w walce. Ród stracił wiernego człowieka.';}
 let t;
 if(pw>=7){ex.tier=0;ex.earned=26;r.hero.bxp+=4;t=T(r,'Twoje strzały trafiają, a twoi ludzie trzymają szyk. Wróg cofa się do łodzi. Wszyscy to widzieli.','Twój zastępca i ludzie walczą jak jeden. Dzięki twoim zapasom nikt nie odpadł z sił.');}
 else if(pw>=4.6){ex.tier=1;ex.earned=13;r.hero.bxp+=3;t=T(r,'Trzymasz się z ludźmi, trafiasz kilku wrogów. Porządna walka.','Oddział walczył porządnie i wrócił w komplecie.');}
 else if(pw>=2.4){ex.tier=2;ex.earned=4;r.hero.bxp+=2;if(r.horses>0&&rr()<.5){r.horses--;t='Twój koń pada od strzały. Niewiele zdziałałeś.';}else t='Przeżyłeś zamęt, ale niewiele zdziałałeś.';}
 else{ex.tier=3;ex.earned=0;if(!f&&rr()<ex.risk*.3*lvDeathMul(r)){if(lvSave(r)){r.men=Math.max(0,r.men-1);return'Wpadasz między wrogów. Ktoś ciągnie cię za pas z dala od tarcz. Wstajesz. Nie wiesz jak.';}r.dead=1;return'Wpadasz między wrogów. To koniec drogi.';}r.men=Math.max(0,r.men-1);if(r.horses>0)r.horses--;t='Klęska oddziału: tracisz człowieka i konia.';}
 if(ex.earned&&hasT(r,'siodlo')&&r.horses>0)ex.earned+=3;
 if(ex.earned)ex.deed={b:E.n,d:E.d,place:ex.place||{B2:'Shikanoshima',B3:'Takashima'}[ex.id],wit:typeof ex.wit==='string'?ex.wit:(rr()<.4?pick(WITNESSES):null),cmd:ex.id==='B1'?'Shōni Kagesuke':'Adachi Morimune',val:ex.earned,rec:0,doc:0};
 return t;}
function meritChoice(r,i){const e=r.ex.earned,d=r.ex.deed;let t;
 if(i===0){r.stats.honest++;if(d.wit){t=`Spisują twój raport (gunchūjō). Świadek ${d.wit} potwierdza każde słowo. `+fx(r,{z:e,l:3});}else{{const hm=lvMeritHalf(r);t=(hm>.5?'Nikt nie widział twojego czynu, ale opisujesz go tak dokładnie — miejsce, godzinę, chorągwie — że pisarz spisuje większą część. ':'Nikt nie widział twojego czynu. Spisano połowę. ')+fx(r,{z:Math.round(e*hm)});}}}
 else if(i===1){r.stats.lies++;d.lie=1;if(rr()<.45)later(r,1,{l:-15,z:-12},'Świadek zaprzeczył twojemu raportowi.');t='Spisano więcej, niż było. '+fx(r,{z:e+8});}
 else{d.wit=d.wit||pick(WITNESSES);t=`Wpisujesz do raportu także towarzysza, ${d.wit}. On poświadczy twój czyn. `+fx(r,{z:Math.round(e*.7),l:6,w:1});}
 d.rec=1;r.deeds.push(d);
 if(hasT(r,'pismo')&&!d.doc){d.doc=1;r.docs++;t+=' Od razu spisujesz potwierdzenie.';}
 if(hasT(r,'opowiesc')&&!r.lv.opow){r.lv.opow=1;r.zas+=3;t+=' Opowiadasz tak, że pisarz dopisuje linijkę (zasługa +3).';}
 const it={B1:'Strzała mongolska spod Hakaty',B2:'Wiosło z nocnego wypadu',B3:'Żelazna kula tetsuhau z Takashimy'}[r.ex.id];
 if(e>=11&&!r.items.includes(it)){r.items.push(it);t+=` Pamiątka rodowa: ${it}.`;}
 t+=`\n\nZapis czynu: ${d.place}, ${d.d}, świadek: ${d.wit||'brak'}, dowódca: ${d.cmd}. Zapamiętaj — albo zbierz pisma.`;
 return t;}
function finishExp(r){closeChapter(r);chron(r,`Bitwa: ${EXP[r.ex.id].n}. Zasługa: ${r.zas}.`);execSeason();r.hero.away=0;}

/* ---------- wykonanie tury ---------- */
function forecast(){const r=G.run;return{inc:income(r,1),up:upkeep(r),q:guardQ(r),sent:Math.min(r.guard,guardMax(r))+(r.focus==='guard'&&!r.hero.away?2:0)+lvGuard(r),fo:force(r,1)};}
function execSeason(){const r=G.run,sz=szOf(r.s),lines=[],errs=[],st=r.steward||STEWARDS[0],away=r.hero.away;
 let inc=income(r);
 if(st.th&&rr()<st.th*(r.policy==='exp'?1.5:1)*lvTheft(r)){const x=Math.round(inc*.25*10)/10;inc-=x;r.stolen+=x;}
 inc=Math.round(inc*10)/10;r.rice+=inc;lines.push(`🌾 Posiadłość (zarządca ${st.n}, ${POLICY[r.policy].n.toLowerCase()}): +${inc} ryżu${sz===2?' — żniwa':''}.`);
 if(r.focus==='estate'&&!away&&r.stolen>0){lines.push(`🔎 Objazd: zarządca zatrzymał ${r.stolen.toFixed(1)} ryżu. Oddaje i obiecuje poprawę.`);r.rice+=r.stolen;r.stolen=0;st.th*=.3;}
 const u0=r.estate.unrest;r.estate.unrest=clamp(u0+POLICY[r.policy].u+(r.focus==='estate'&&!away?-15:0)+lvUnrest(r)+ri(5)-2,0,100);
 if(r.estate.unrest>=70)lines.push('🔥 Wieś się burzy: chłopi uciekają z pól (dochód −50%, dopóki niepokój ≥70).');
 if(hasT(r,'gospodarz')&&r.estate.unrest<50)r.estate.lvl=Math.min(5,Math.round((r.estate.lvl+.05)*100)/100);
 if(POLICY[r.policy].g&&r.estate.unrest<50)r.estate.lvl=Math.min(5,Math.round((r.estate.lvl+POLICY[r.policy].g)*100)/100);
 if(st.lr)st.m=Math.min(1.15,st.m+st.lr);
 if(r.unl.guard){const q=guardQ(r),sent=Math.min(r.guard,guardMax(r))+(r.focus==='guard'&&!away?2:0)+lvGuard(r);
  if(sent>=q){r.rep=clamp(r.rep+2,0,100);r.stats.gOk++;lines.push(`⛩ Straż na wybrzeżu: ${sent}/${q} — dowódca zadowolony (reputacja +2).`);}
  else{const p=1+2*(q-sent);r.rep=clamp(r.rep-p,0,100);r.stats.gMiss++;lines.push(`⛩ Straż: ${sent}/${q} — za mało (reputacja −${p}).`);errs.push('Za mało ludzi na straży.');}}
 if(wallTurn(r)){if(r.wallOn&&r.rice>=3&&r.men>=1){r.rice-=3;r.wall++;r.rep=clamp(r.rep+2,0,100);lines.push(`🧱 Mur: twój odcinek rośnie (${r.wall}/3, −3 ryżu, reputacja +2).`);}
  else{r.rep=clamp(r.rep-3,0,100);lines.push('🧱 Mur: twój odcinek stoi w miejscu (reputacja −3).');errs.push('Odcinek muru nie postąpił.');}}
 if(!away){if(r.focus==='train'){r.hero.bxp+=3;lines.push(T(r,'🏹 Ćwiczysz z ludźmi łuk i jazdę. Postęp widać w zakładce Ród.','🧮 Liczysz z zastępcą zapasy i rozkazy. Postęp widać w zakładce Ród.'));}
  if(r.focus==='guard'&&r.unl.guard){r.zas+=1;r.rep=clamp(r.rep+1,0,100);lines.push('⭐ Dowódca widział cię na straży (zasługa +1).');}
  if(r.focus==='docs'){const d=r.deeds.find(x=>!x.doc);if(d){d.doc=1;r.docs++;lines.push(`📜 Masz pisemne potwierdzenie czynu (${d.place}). Zapis w zakładce Ród.`);}else if(r.docs<2){r.docs++;lines.push('📜 Zbierasz listy od krewnych i sąsiadów o służbie rodu.');}else lines.push('📜 Nie ma czego więcej spisywać.');}}
 const up=Math.round(upkeep(r)*10)/10;r.rice=Math.round((r.rice-up)*10)/10;r.prov=Math.floor(r.prov*lvSpoil(r)*10)/10;
 lines.push(`🍚 Utrzymanie ludzi i koni: −${up}. Zostało ${r.rice}.`);
 if(r.rice<0){const lost=Math.min(r.men,Math.ceil(-r.rice/2));r.men-=lost;r.rice=0;if(lost){lines.push(`🚶 Brak ryżu: ${lost} ludzi odchodzi.`);errs.push('Zabrakło ryżu dla ludzi.');}r.guard=Math.min(r.guard,guardMax(r));}
 const due=r.queue.filter(q=>q.s<=r.s);r.queue=r.queue.filter(q=>q.s>r.s);due.forEach(q=>lines.push(`⏳ ${q.msg} ${fx(r,q.o)}`));
 r.gapT=null;r.rep2={echo:dueEchoes(r),lines,errs,own:errs.length&&!away?'pending':null,away:away||r.ex?1:0};r.phase='report';flushDeath(r);}
function ownChoice(me){const r=G.run;if(me){r.stats.owned++;r.rep2.ownTxt='Ludzie słyszą, że bierzesz to na siebie i poprawiasz plan. '+fx(r,{w:1,u:-3});}else{r.stats.blamed++;let t='Ludzie słyszą, że to ich wina. Następnym razem ukryją problem.';if(r.men>0&&rr()<.35){r.men--;t+=' Jeden odchodzi.';}r.rep2.ownTxt=t;}r.rep2.own='done';}
function afterReport(){const r=G.run;r.ex=null;r.chapNew=null;if(checkEnd())return;
 if(r.hero.away||r.s===0)return endSeason();
 if(rr()<.55){const pool=EV.map((e,i)=>i).filter(i=>!EV[i].when||EV[i].when(r));r.ev={k:pick(pool)};r.phase='event';r.stats.ev++;return;}
 endSeason();}
function evVars(){const r=G.run;return{nb:r.nbs[0],nb2:r.nbs[1],monk:r.monk,mentor:r.mentor};}
function evChoose(v){const r=G.run,c=EV[r.ev.k].ch[+v];if(c.need&&r.roz<c.need)return false;let t=c.f(r,evVars());if(c.p!=null)t+=`\n\nZasada: ${PR[c.p][0]}.`;r.evRes=t;r.phase='evres';return true;}
function endSeason(){const r=G.run;if(checkEnd())return;if(r.s>=LAST_S)return finale(r);r.s++;startSeason();}
function checkEnd(){const r=G.run;if(r.phase==='end')return true;if(r.dead)return end(false,T(r,'Zginąłeś w bitwie.','Zginęłaś w bitwie.'));if(r.rep<=0)return end(false,'Shōni zgłosił cię do Kamakury jako nierzetelnego. Ród traci status gokenina.');return false;}
const ZAS2=30; // v4.1: 27→30, bo umiejętności dodają siły (balans jak przed v4)
function finale(r){const rec=r.deeds.filter(d=>d.rec);let ep='';
 if(r.hero.rank<3&&r.zas>=70&&r.rep>=55&&rec.some(d=>d.b!==EXP.B1.n)){promote(r,3);r.estate.lvl+=1;ep='Epilog 1286: Kamakura rozdziela ziemie w Kiusiu. Dostajesz nadanie i tytuł jitō.';}
 else if(r.hero.rank<2&&r.zas>=ZAS2&&r.rep>=28){promote(r,2);ep='Kamakura potwierdza zasługi listem i małą nagrodą.';}
 else if(r.hero.rank<1&&rec.length){promote(r,1);ep='Dowódca potwierdza twój raport. Na nagrodę z Kamakury czekasz latami.';}
 const win=r.hero.rank>=2;
 return end(win,(win?`Najazd odparty. Ród ${r.village}: ${rankName(r)}.`:'Najazd odparty, ale ród nie zdobył nagrody. Wielu gokeninów zbiedniało tak jak ty.')+(ep?' '+ep:'')+' Epilog 1297: dekret tokusei — znak, jak bardzo gokenini zbiednieli.');}
function end(win,reason){const r=G.run;if(r.phase==='end')return true;const s=r.stats;
 const score=Math.max(10,Math.round(r.zas+r.rep+r.rice/2+r.hero.rank*25+s.owned*5-s.blamed*5+s.puz*3+r.estate.lvl*5));
 const L=[];
 if(s.blamed>s.owned)L.push('Częściej szukałeś winnych niż brałeś odpowiedzialność.');
 if(s.owned>0&&!s.blamed)L.push('Ani razu nie zrzuciłeś winy na ludzi. Tak buduje się zaufanie.');
 if(s.gMiss>2)L.push('Straż na wybrzeżu to obowiązek gokenina. Za mało ludzi = utrata reputacji.');
 if(s.lies)L.push('Zawyżony raport to ryzyko: świadkowie mówią prawdę, a Adachi pyta o szczegóły.');
 if(!r.deeds.length)L.push('Bez spisanego czynu nie ma nagrody. Logistyka (konie, strzały, prowiant) decyduje o wyniku bitwy.');
 if(!win&&r.deeds.length&&r.hero.rank<2)L.push('Masz czyny, ale nikt w Kamakurze o nich nie wie. Prowadź w górę: petycja, świadkowie, pisma.');
 if(!L.length)L.push(win?'Czysta robota.':'Porażka to dane. Wróć silniejszy.');
 r.res={win,reason,score,lessons:L};r.phase='end';r.dq=[];if(r.comp)G.meta.mem={hero:r.hero.n,village:r.village,sex:r.hero.sex,lost:r.lost||[],comp:r.comp,fl:r.fl,sp:r.sp,anc:r.anc||[],what:(r.lost||[]).map(d=>({n:d.n,w:whatIf(r,d.who)}))};G.meta.wins+=win?1:0;return true;}
function useRoz(k){const r=G.run;if(r.roz<2)return null;r.roz-=2;if(k==='calm')return'Stary mnich uspokaja wieś. '+fx(r,{u:-20});if(k==='drill')return'Ćwiczenia z mentorem. '+(r.hero.bxp+=4,'('+T(r,'łuk','rachunki')+' — postęp w zakładce Ród)');return'Mentor wstawia się za tobą u dowódcy. '+fx(r,{l:6});}

/* ---------- dziedzictwo ROD2. ---------- */
function legacy(r){const rel=v=>v>=70?'zaufanie':v>=45?'życzliwość':v>=20?'chłód':'niełaska';
 const o={v:1,gra:2,rok:1281,rod:r.village,boh:r.hero.n,plec:r.hero.sex,status:rankName(r),ranga:r.hero.rank,
  majatek:{ryz:Math.round(r.rice),posiadlosc:r.estate.lvl,ludzie:r.men,konie:r.horses,lodzie:r.boats},prestiz:r.zas,reputacja:r.rep,pamiatki:r.items,motto:r.motto||'',
  lekcje:[r.lesson,...G.meta.journal.slice(0,2).map(j=>j.l)].filter(Boolean),relacje:{Shoni:rel(r.rep),Adachi:r.met.adachi?'audiencja 1275':'brak',Hojo:r.hero.rank>=2?'nagroda z Kamakury':'brak'},
  kamon:r.kamon,mapy:{hakata:r.hs,kiusiu:r.ks},przodek:r.leg?r.leg.boh:null,...(r.comp?memLegacy(r):{}),wynik:r.res?r.res.score:0};
 return 'ROD2.'+b64e(o);}

/* ---------- zapis ---------- */
const KEY='rod2_wiatr_v1',SKEY='rod2_wiatr_slots';
function save(){try{localStorage.setItem(KEY,JSON.stringify(G));}catch(e){}}
function loadAuto(){try{const s=localStorage.getItem(KEY);if(s){const g=JSON.parse(s);if(g&&g.meta){if(g.run){ensureImm(g.run);ensureLv(g.run);}return g;}}}catch(e){}return blank();}
function getSlots(){try{return JSON.parse(localStorage.getItem(SKEY)||'{}');}catch(e){return{};}}
function setSlots(s){try{localStorage.setItem(SKEY,JSON.stringify(s));return true;}catch(e){return false;}}
function enc(o){return'WM1.'+b64e(o);}
function dec(s){s=s.trim();if(!s.startsWith('WM1.'))throw 0;const g=b64d(s.slice(4));if(!g.meta)throw 0;if(g.run){ensureImm(g.run);ensureLv(g.run);}return g;}
function desc(g){if(!g.run)return`Sztab — ${g.meta.runs} partii, ${g.meta.wins} wygranych`;return`${g.run.hero.n} — ${seasonLabel(g.run.s)}`;}
/* ---------- łamigłówki ---------- */
const PZ={
 mm:{n:'Szyfr posłańca',k:'myślenie analityczne',d:'Odgadnij 4 znaki posłańca (cyfry 1–6) w maks. 8 próbach. ● = dobry znak na dobrym miejscu, ○ = dobry znak na złym miejscu.',r:'+1 Rozwaga, ryż +1'},
 pack:{n:'Załadunek łodzi',k:'myślenie przestrzenne',d:'Zapakuj wszystkie tobołki do łodzi bez wolnych miejsc. Wybierz tobołek, obróć go, dotknij pola — kropka trafi w to pole. Dotknij położonego, by zdjąć.',r:'+1 Rozwaga, prowiant +2'},
 sim:{n:'Sygnały ognia',k:'pamięć',d:'Zapamiętaj kolejność sygnałów i odtwórz ją.',r:'+1 Rozwaga, reputacja +2'},
 lo:{n:'Latarnie strażnic',k:'logika',d:'Dotknięcie pola przełącza je i sąsiadów (góra, dół, lewo, prawo). Zgaś wszystkie latarnie.',r:'+1 Rozwaga, zasługa +1'}
};
function genPuzzle(){const r=G.run;const k=pick(['mm','pack','sim','lo']);const z={k,done:false};
 if(k==='mm'){z.code=[1,2,3,4].map(()=>1+ri(6));z.g=[];z.cur=[];}
 if(k==='pack')Object.assign(z,genPack());
 if(k==='sim'){z.len=Math.min(8,4+Math.floor(r.s/5));z.seq=Array.from({length:z.len},()=>ri(16));z.st='ready';z.pos=0;}
 if(k==='lo'){z.b=Array(16).fill(0);const ps=shuffle([...Array(16).keys()]).slice(0,3+ri(3));ps.forEach(i=>loPress(z.b,i));z.moves=0;z.par=ps.length;}
 return z;}
function loPress(b,i){const x=i%4,y=i>>2;[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const a=x+dx,c=y+dy;if(a>=0&&a<4&&c>=0&&c<4)b[c*4+a]^=1;});}
function genPack(){const W=5,H=4,own=Array(W*H).fill(-1);let pid=0;
 const nb=i=>{const x=i%W,y=Math.floor(i/W);return[[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&b>=0&&a<W&&b<H).map(([a,b])=>b*W+a);};
 for(let guard=0;guard<100;guard++){const free=[];own.forEach((v,i)=>{if(v<0)free.push(i);});if(!free.length)break;
  const s=pick(free),target=3+ri(3),cells=[s];own[s]=pid;
  while(cells.length<target){const fr=[];cells.forEach(c=>nb(c).forEach(n=>{if(own[n]<0&&!fr.includes(n))fr.push(n);}));if(!fr.length)break;const c=pick(fr);own[c]=pid;cells.push(c);}
  if(cells.length<3){let tgt=-1;cells.forEach(c=>nb(c).forEach(n=>{if(own[n]>=0&&own[n]!==pid)tgt=own[n];}));if(tgt>=0){cells.forEach(c=>own[c]=tgt);continue;}}
  pid++;}
 const cols=['#c9a227','#6b8fb3','#7aa36a','#b5523b','#9b7bb0','#5aa6a0','#c98a9b','#a9a65b'];
 const pieces=[];for(let p=0;p<pid;p++){let cs=[];own.forEach((v,i)=>{if(v===p)cs.push([i%W,Math.floor(i/W)]);});if(!cs.length)continue;const rot=ri(4);for(let k=0;k<rot;k++)cs=rotShape(cs);pieces.push({c:norm(cs),col:cols[pieces.length%cols.length]});}
 return{W,H,pieces:shuffle(pieces),placed:{},sel:0};}
function norm(cs){const mx=Math.min(...cs.map(c=>c[0])),my=Math.min(...cs.map(c=>c[1]));return cs.map(([x,y])=>[x-mx,y-my]).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);}
function rotShape(cs){return norm(cs.map(([x,y])=>[-y,x]));}
function packBoard(z){const b=Array(z.W*z.H).fill(-1);for(const p in z.placed){const o=z.placed[p];z.pieces[p].c.forEach(([x,y])=>{b[(y+o.y)*z.W+(x+o.x)]=+p;});}return b;}
function solvePz(){const r=G.run,z=r.pz;z.done=true;z.win=true;r.stats.puz++;r.roz++;
 const o={mm:{r:1},pack:{p:2},sim:{l:2},lo:{z:1}}[z.k];return fx(r,o);}

function b64e(o){const s=JSON.stringify(o);return typeof btoa!=='undefined'?btoa(unescape(encodeURIComponent(s))):Buffer.from(s,'utf8').toString('base64');}
function b64d(s){const t=typeof atob!=='undefined'?decodeURIComponent(escape(atob(s))):Buffer.from(s,'base64').toString('utf8');return JSON.parse(t);}
