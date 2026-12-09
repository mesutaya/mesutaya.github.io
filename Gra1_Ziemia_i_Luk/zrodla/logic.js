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
const skillName=r=>T(r,'Łuk','Słowo');
const gateNeed=r=>r.hero.sex==='f'?4:3;
const seasonLabel=s=>`${yearOf(s)} · ${SEAS[s%4]}`;

function newRun(o){
 const seed=((Date.now()&0xffffffff)^Math.floor(Math.random()*4294967296))>>>0;
 G.run={seed,rs:seed};const r=G.run;
 const sex=o.sex||'m';
 const sibF=rr()<.5;
 Object.assign(r,{s:0,phase:'intro',
  hero:{n:o.name||(sex==='f'?pick(NAMES_F):pick(NAMES_M)),sex,bow:0,bxp:0,rank:0,away:0},
  rice:16,seedR:6,plots:3,field:{q:1,q1:0,q2:0,planted:0,st:'empty'},
  laska:45,zas:0,roz:1+Math.min(4,Math.floor(G.meta.disc/5)),
  assign:{},priority:null,queue:[],stats:{owned:0,blamed:0,puz:0,good:0,honest:0,lies:0,ev:0},
  unl:{duty:0,craft:0,bow:0,pz:0,roz:0},
  village:pick(VILLAGES),mentor:pick(MENTORS),steward:pick(STEWARDS),monk:pick(MONKS),
  nbs:shuffle(NAMES_M.slice()).slice(0,3),mapSeed:seed^0x9e3779b9,home:pick(HOME_POS),
  known:['kinugasa','kamakura','kokufu'],seen:[],jpKnown:['kamakura'],jpSeen:['kamakura'],forest:[],
  kamon:{ring:1,motif:'tomoe',n:3,col:'#1d1d1d'},items:[],met:{},chron:[],histDone:{},
  policy:'bal',motto:'',prep:0,ex:null,deserted:0,dead:0});
 r.lord=`${r.village} no Kotarō ${pick(LORD_GIVEN)}`;
 r.family=[
  {id:0,n:r.hero.n,role:T(r,'Ty','Ty'),base:4,e:100,sick:0,alive:1},
  {id:1,n:pick(NAMES_M.filter(x=>x!==r.hero.n)),role:'Ojciec',base:5,e:100,sick:0,alive:1},
  {id:2,n:pick(NAMES_F.filter(x=>x!==r.hero.n)),role:'Matka',base:4,e:100,sick:0,alive:1},
  {id:3,n:sibF?pick(NAMES_F.filter(x=>x!==r.hero.n)):pick(NAMES_M.filter(x=>x!==r.hero.n)),role:sibF?'Młodsza siostra':'Młodszy brat',base:2,e:100,sick:0,alive:1}];
 const gens=shuffle(INTEL.slice()).slice(0,3);
 r.intel=gens.map(g=>{const x=g();const op=shuffle(x.o.filter(v=>v!==x.a)).slice(0,3);op.push(x.a);return{f:x.f,q:x.q,a:x.a,o:shuffle(op),asked:false};});
 initImm(r);
 chron(r,`Początek: ${r.hero.n} z rodziny chłopskiej we wsi ${r.village}, ziemie rodu Miura.`);
 G.meta.runs++;
}
function chron(r,t){r.chron.push({s:r.s,t});}
function fxE(r,v){r.family.forEach(m=>{if(m.alive)m.e=clamp(m.e+v,0,100);});}
function fx(r,o){const out=[];
 if(o.r){r.rice=Math.round((r.rice+o.r)*10)/10;out.push(`ryż ${o.r>0?'+':''}${o.r}`);}
 if(o.l){r.laska=clamp(r.laska+o.l,0,100);out.push(`łaska ${o.l>0?'+':''}${o.l}`);}
 if(o.z){r.zas=Math.max(0,r.zas+o.z);out.push(`zasługa ${o.z>0?'+':''}${o.z}`);}
 if(o.w){r.roz=Math.max(0,r.roz+o.w);out.push(`rozwaga ${o.w>0?'+':''}${o.w}`);}
 if(o.e){fxE(r,o.e);out.push(`siły ${o.e>0?'+':''}${o.e}`);}
 if(o.q){r.field.q=clamp(r.field.q+o.q,.3,1.3);out.push(`pole ${o.q>0?'+':''}${Math.round(o.q*100)}%`);}
 if(o.s){r.seedR=Math.max(0,r.seedR+o.s);out.push(`ziarno ${o.s>0?'+':''}${o.s}`);}
 return out.length?'('+out.join(', ')+')':'';}
function later(r,n,o,msg){r.queue.push({s:r.s+n,o,msg});}
const present=r=>r.family.filter(m=>m.alive&&!(m.id===0&&r.hero.away));
const workers=r=>present(r).filter(m=>!m.sick);
function base(r,m){if(m.id===0)return r.s>=8?5:4;if(m.role.startsWith('Młodsz'))return r.s>=8?3:2;return m.base;}
function eff(e){return e>=60?1:e>=30?.8:.55;}
function acts(r,m){const a=[];const sz=r.s%4;if(sz<3)a.push('field');if(r.unl.duty)a.push('lord');a.push('forest');if(r.unl.craft)a.push('craft');if(m.id===0&&r.unl.bow)a.push('bow');a.push('rest');return a;}
function dutyReq(r){if(!r.unl.duty)return 0;let d=(DUTY[r.s]||3)+(r.dutyExtra||0)+(r.my&&r.my.dutyUp>0?1:0);if(r.hero.away)d=Math.ceil(d/2);return d;}
function fieldNeed(r){const sz=r.s%4;if(sz===3)return 0;const pl=sz===0?Math.min(r.plots,Math.floor(r.seedR/2)):r.field.planted;let n=FIELD_NEED[sz]*pl;if(sz===1&&HIST[r.s]&&HIST[r.s].drought)n=Math.ceil(n*lvDrought(r));return n;}

/* ---------- przebieg pory ---------- */
function startSeason(){const r=G.run;ensureImm(r);myTick(r);lvTyphoonPre(r);r.dutyExtra=0;r.ev=null;if(r.s>=4)r.laska=Math.max(1,r.laska-1);r.priority=null;r.help=0;r.pzOpen=false;r.rep=null;
 if(r.s>=1&&!r.unl.duty){r.unl.duty=1;r.unl.pz=1;if(r.hero.rank<1){r.hero.rank=1;chron(r,`${r.hero.n} zaczyna służbę w dworze pana ${r.lord}.`);}}
 if(r.s>=2)r.unl.roz=1;
 if(r.s>=3)r.unl.craft=1;
 if(!r.unl.bow&&(r.hero.rank>=2||r.s>=6)){r.unl.bow=1;}
 // przydział domyślny: zachowaj poprzedni, popraw niedostępne
 present(r).forEach(m=>{const a=r.assign[m.id];if(!a||!acts(r,m).includes(a))r.assign[m.id]=r.s%4<3?'field':'forest';});
 r.pz=r.unl.pz?genPuzzle():null;
 const H=HIST[r.s];
 if(H&&!r.histDone[r.s]){r.phase='hist';(H.reveal||[]).forEach(k=>{if(!r.known.includes(k))r.known.push(k);});(H.jp||[]).forEach(k=>{if(!r.jpKnown.includes(k))r.jpKnown.push(k);});return flushDeath(r);}
 if(r.s===1&&!r.briefed){r.phase='brief';return flushDeath(r);}
 r.phase=planOrQuiet(r);flushDeath(r);}
function histDone(choiceIdx){const r=G.run,H=HIST[r.s];r.histDone[r.s]=1;let txt='';
 if(H.ch&&choiceIdx!=null){const c=H.ch[choiceIdx];txt=c.f(r);if(c.p!=null)txt+=`\n\nZasada: ${PR[c.p][0]}.`;}
 if(H.meet==='tokimasa'){r.met.tokimasa=1;chron(r,'Przy Dankazurze '+T(r,'widziałeś','widziałaś')+', jak Hōjō Tokimasa nosi kamienie razem z ludźmi.');}
 if(H.ceremony)txt=ceremony(r);
 chron(r,`${H.dt}: ${H.t}.`);
 if(H.exp){const ok=canGo(r,H.exp);if(ok){beginExp(r,H.exp);if(txt){r.histRes=txt;r.phase='histres';r.after='exp';}return;}
  if(H.exp==='E2')heijiFate(r);
  if(H.exp==='E4')mentorFate(r);
  else if(H.exp==='E3'){txt=(txt?txt+'\n\n':'')+T(r,'Wojsko Noriyoriego rusza na zachód bez ciebie. Zostajesz przy polu i w dworze.','Pan rusza z wojskiem na zachód. Dwór zostaje na twojej głowie, a wieści przychodzą późno.');}
  else if(H.exp==='E1'||H.exp==='E2'){txt=(txt?txt+'\n\n':'')+T(r,'Pan wybrał innych pachołków. Mentor mówi: „Pracuj u pana i pokaż, że można na tobie polegać. Następnym razem.”','Pan wybrał inne służące do prowadzenia dworu. Mentor mówi: „Pokaż, że można na tobie polegać.”')+` (potrzeba łaski ≥${H.exp==='E1'?48:40} i zasługi ≥${H.exp==='E1'?4:5})`;}}
 if(txt){r.histRes=txt;r.phase='histres';r.after=r.s===1&&!r.briefed?'brief':'plan';return flushDeath(r);}
 r.phase=r.s===1&&!r.briefed?'brief':planOrQuiet(r);flushDeath(r);}
function canGo(r,id){if(r.deserted)return false;
 if(id==='E1'){if(r.hero.rank>=1&&r.laska>=48&&r.zas>=4){promote(r,2);return true;}return false;}
 if(id==='E2'){if(r.hero.rank>=2)return true;if(r.laska>=40&&r.zas>=5){promote(r,2);return true;}return false;}
 return r.hero.rank>=2;}
function promote(r,k){if(r.hero.rank>=k)return;r.hero.rank=k;chron(r,`Awans: ${rankName(r)}.`);if(k>=2)r.unl.bow=1;}

/* ---------- wyprawy ---------- */
function beginExp(r,id){r.ex={id,step:0,prep:r.prep||0,mod:0,earned:0,log:[],path:[]};r.prep=0;r.hero.away=1;r.phase='exp';}
function expStep(){const r=G.run;return EXP[r.ex.id].steps[r.ex.step];}
function expChoose(i){const r=G.run,st=expStep();let t='';const k=r.ex.id+'.'+r.ex.step;
 if(i==='t'&&st.hes){r.fl.hes++;t=st.hes.f(r);recPath(r,k,'h');}
 else if(st.letter){recPath(r,k,['eco','bal','hard'].indexOf(i));r.policy=i;const Nw=T(r,'Napisałeś','Napisałaś');t={eco:Nw+': „Oszczędzajcie siły, dbajcie o zapasy i drewno.”',bal:Nw+': „Pole najpierw, pan zaraz potem, odpoczywajcie na zmianę.”',hard:Nw+': „Pracujcie ile się da — pole i pan.”'}[i];if(hasT(r,'pismo')){t+=' List jest pisany twoją ręką. W domu czytają go na głos trzy razy. '+fx(r,{e:5});}r.stats.good+=0;}
 else if(st.merit){t=meritChoice(r,i);}
 else{if(st.ch[i]&&st.ch[i].when&&!st.ch[i].when(r))i=0;recPath(r,k,i);const c=st.ch[i];t=c.f(r)||'';if(c.p!=null)t+=(t?' ':'')+`Zasada: ${PR[c.p][0]}.`;}
 r.ex.log.push(t);r.ex.step++;r.ex.last=t;advanceExp(r);}
function advanceExp(r){const st=expStep();
 if(st&&st.battle){recPath(r,r.ex.id+'.'+r.ex.step,0);r.ex.log.push(battle(r));r.ex.path[r.ex.path.length-1]=r.ex.id+'.'+r.ex.step+':'+r.ex.tier;r.ex.last=r.ex.log[r.ex.log.length-1];r.ex.step++;if(r.dead){return end(false,T(r,'Zginąłeś w bitwie.','Zginęłaś podczas napaści na dwór.'));}
  if(r.ex.id==='E2')heijiFate(r);if(r.ex.id==='E4')mentorFate(r);}
 if(!expStep()){finishExp(r);}else flushDeath(r);}
function battle(r){const ex=r.ex,E=EXP[ex.id];const sk=r.hero.bow;
 let pw=ex.prep*.4+ex.mod*.4+r.hero.e/50+rr()*11-3.8+(r.hero.sex==='f'?r.laska/50+0.9:sk*.6+(hasT(r,'oddech')?.6:0));
 const risk=E.risk*(r.hero.sex==='f'?.35:1);let t;const save=()=>{if(r.hero.sex==='m'&&r.comp.heiji.st==='alive'&&r.comp.heiji.b>=3&&!r.fl.saved){r.fl.saved=1;r.hero.e=15;r.family[0].sick=1;r.family[0].e=15;ex.tier=2;return'Ktoś cię dosięga — i pada, zanim zdąży drugi raz. Strzała Heijiego. Stoi dziesięć kroków dalej, blady, z łukiem, który sam zrobił.';}if(hasT(r,'niezlomny')&&!r.lv.niez){r.lv.niez=1;r.hero.e=10;r.family[0].sick=1;r.family[0].e=10;ex.tier=2;return T(r,'Cios powinien cię położyć na zawsze. Wstajesz. Nie wiesz jak. Ktoś ciągnie cię za pas do tyłu.','Ogień, dym, belka na plecach. Wychodzisz z tego. Nikt nie wie jak, ty też nie.');}return null;};ex.tier=0;
 if(rr()<risk*.07){const sv=save();if(sv)return sv;r.dead=1;return T(r,'Zabłąkana strzała. Nawet najlepszych dosięga los.','Pożar dworu w nocy napaści. Nie zdążyłaś uciec.');}
 if(pw>=7){ex.earned=28;r.hero.bxp+=4;t=T(r,'Twoje strzały trafiają, a w zamęcie ratujesz pana przed ciosem. Wszyscy to widzieli.','Dwór przetrwał bez strat, ranni są opatrzeni, zapasy policzone co do worka. Pan jest pod wrażeniem.');}
 else if(pw>=4.8){ex.earned=14;r.hero.bxp+=3;t=T(r,'Trzymasz się blisko pana, podajesz strzały i powalasz wroga, który doskoczył do konia.','Dwór dał radę: kilka strat, ale porządek utrzymany.');}
 else if(pw>=2.6){ex.earned=4;ex.tier=1;r.hero.bxp+=2;if(rr()<.4){r.hero.e=20;r.family[0].sick=1;t=T(r,'Strzała rani cię w ramię. Przeżyłeś, ale niewiele zdziałałeś.','Napastnicy podpalili szopę; zostałaś poparzona.');}else t=T(r,'Przeżyłeś zamęt, ale niewiele zdziałałeś.','Nie wszystko się udało, ale dwór stoi.');}
 else{ex.earned=0;ex.tier=2;if(rr()<risk*.8){const sv=save();if(sv)return sv;r.dead=1;return T(r,'Wpadasz między wrogów. To koniec drogi.','Napastnicy wdarli się do dworu.');}r.hero.e=15;r.family[0].sick=1;t=T(r,'Ciężko ranny, ledwo uchodzisz z życiem.','Zostałaś ciężko ranna podczas napadu.');}
 r.family[0].e=r.hero.e;lvBattle(r);return t;}
function meritChoice(r,i){const e=r.ex.earned;r.met.wada=1;let t;
 if(i===0){r.stats.honest++;t=T(r,'Wada Yoshimori spisuje zasługi. Twój świadek potwierdza każde słowo. ','Pisarz spisuje twoje rozliczenie. Spis zgadza się co do worka. ')+(hasT(r,'opowiesc')&&!r.lv.opow?'Mówisz krótko i dokładnie, aż pisarz dopisuje linijkę. ':'')+fx(r,{z:e+(hasT(r,'opowiesc')&&!r.lv.opow?(r.lv.opow=3):0),l:3});}
 else if(i===1){r.stats.lies++;if(rr()<.45)later(r,1,{l:-15,z:-12},'Świadek zaprzeczył twojej opowieści o bitwie.');t='Spisano więcej, niż było. '+fx(r,{z:e+8});}
 else{t=T(r,r.comp.heiji.st==='dead'?'Mówisz Wadzie o Heijim. Jego imię trafia do spisu, choć on sam już go nie zobaczy. ':'Oddajesz część zasług Heijiemu, który cię osłaniał. Pan to słyszy. ','Mówisz, że bez starego Gonzy dwór by nie przetrwał. Pan to słyszy. ')+fx(r,{z:Math.round(e*.7),l:6,w:1});}
 const it=(r.hero.sex==='f'?{E2:'List pana z wyprawy 1184',E4:'Chorągiewka spod Dan-no-ura (dar pana)'}:{E2:'Grot strzały spod Ichi-no-Tani',E4:'Strzała z Dan-no-ura'})[r.ex.id];
 if(it&&e>=11&&!r.items.includes(it)){r.items.push(it);t+=` Pamiątka rodowa: ${it}.`;}
 return t;}
function finishExp(r){const id=r.ex.id;closeChapter(r);
 const vis={E1:['hakone','fuji'],E2:[],E3:[],E3b:[],E4:[]}[id];vis.forEach(k=>{if(!r.seen.includes(k))r.seen.push(k);if(!r.known.includes(k))r.known.push(k);});
 const jv={E2:['kyoto','uji','ichi'],E3:['kyoto'],E3b:['ashiya'],E4:['ashiya','yashima','dan']}[id]||[];
 if(r.hero.sex==='m')jv.forEach(k=>{if(!r.jpSeen.includes(k))r.jpSeen.push(k);if(!r.jpKnown.includes(k))r.jpKnown.push(k);});
 if(id==='E1'&&r.ex.log.join('').includes('Rodzina'))r.met.yoritomo=1;
 chron(r,`Wyprawa: ${EXP[id].n}. Zasługa teraz ${r.zas}.`);
 if(r.deserted)r.hero.away=0;
 autoAssign(r);execSeason();
 const stay=(id==='E3'||id==='E3b')&&!r.deserted;if(!stay)r.hero.away=0;}
function autoAssign(r){const p=r.policy||'bal',sz=r.s%4;const ws=workers(r).sort((a,b)=>b.e-a.e);let duty=dutyReq(r),fneed=fieldNeed(r);
 ws.forEach(m=>{const out=base(r,m)*eff(m.e);let a;
  if(m.e<(p==='hard'?25:p==='eco'?55:40))a='rest';
  else if(fneed>0&&(p!=='eco'||fneed>2)){a='field';fneed-=out;}
  else if(duty>0){a='lord';duty-=out;}
  else if(r.rice<8||sz===3)a='forest';
  else a=r.unl.craft?'craft':'forest';
  r.assign[m.id]=a;});
 if(p!=='hard'&&!ws.some(m=>r.assign[m.id]==='lord')&&duty>0){const m=ws.find(m=>r.assign[m.id]!=='rest');if(m)r.assign[m.id]='lord';}}

/* ---------- wykonanie pory ---------- */
function groupsOf(r){const g={};workers(r).forEach(m=>{const a=r.assign[m.id]||'rest';if(a==='rest')return;(g[a]=g[a]||[]).push(m);});return g;}
function forecast(){const r=G.run,g=groupsOf(r),k=Object.keys(g),chaos=k.length>3?.85:1,L={};
 k.forEach(a=>{let s=g[a].reduce((x,m)=>x+(base(r,m)+lvBase(r,m,a))*eff(m.e),0);if(g[a].length>=2)s*=1.25;if(a===r.priority)s*=1.3;L[a]=s*chaos;});
 if(r.help)L.field=(L.field||0)+5;
 const tired=workers(r).filter(m=>(r.assign[m.id]||'rest')!=='rest'&&m.e<30).map(m=>m.n);
 return{L,chaos:chaos<1,tired,fneed:fieldNeed(r),duty:dutyReq(r),eat:present(r).length*CONS};}
function execSeason(){const r=G.run;ensureImm(r);const sz=r.s%4,lines=[],errs=[];fatherStrain(r,lines);const g=groupsOf(r),k=Object.keys(g),chaos=k.length>3?.85:1,L={};
 if(chaos<1)lines.push('⚠️ Za dużo różnych prac naraz (−15%). Prostota!');
 k.forEach(a=>{let s=0;g[a].forEach(m=>{let v=(base(r,m)+lvBase(r,m,a))*eff(m.e);if(m.e<25&&rr()<.35){errs.push(`${m.n} — ze zmęczenia popełnia błąd (${ACT[a].n}).`);v=0;if(a==='field')r.field.q=clamp(r.field.q-.05,.3,1.3);}s+=v;});
  if(g[a].length>=2)s*=1.25;if(a===r.priority)s*=1.3;L[a]=s*chaos;});
 if(r.help)L.field=(L.field||0)+5;
 const lf=L.field||0;
 // pole
 if(sz===0){if(hasT(r,'gospodarz'))r.field.q=clamp(r.field.q+.1,.3,1.3);const pl=Math.min(r.plots,Math.floor(r.seedR/2));r.seedR-=pl*2;r.field.planted=pl;r.field.q1=pl?clamp(lf/(FIELD_NEED[0]*pl),0,1.15):0;r.field.st=pl?'planted':'empty';
  lines.push(pl<r.plots?`🌱 Ziarna starczyło tylko na ${pl} z ${r.plots} poletek!`:`🌱 Obsadzono ${pl} poletka ryżem.`);lines.push(`🌾 Sadzenie: ${Math.round(r.field.q1*100)}% potrzebnej pracy.`);}
 if(sz===1){const need=fieldNeed(r);r.field.q2=need?clamp(lf/need,0,1.15):0;if(r.field.planted)r.field.st='grown';lines.push(`🌾 Pielenie i woda: ${need?Math.round(r.field.q2*100):0}% potrzebnej pracy.`);}
 if(sz===2){const need=fieldNeed(r),pl=r.field.planted;if(pl){const h=clamp(.25+.75*lf/need,0,1);let w=.85+rr()*.25;const ty=r.lv&&r.lv.typh!=null?r.lv.typh:(rr()<.2?1:0);if(r.lv)r.lv.typh=null;if(ty){const tl=lvTyphoonLoss(r);w*=tl;lines.push(`🌀 Tajfun położył część ryżu (−${Math.round((1-tl)*100)}%).`);}const y=Math.round(pl*11*((r.field.q1+r.field.q2)/2)*r.field.q*h*w);const tax=Math.round(y*.3);r.rice+=y-tax;
  lines.push(`🍂 Żniwa: zebrano ${Math.round(h*100)}% ryżu — plon ${y}.`);lines.push(`🏯 Danina dla pana (nengu): −${tax}.`);r.lastYield=y;if(hasT(r,'ziarno')){r.seedR++;lines.push('🌾 Odkładasz garść najlepszego ziarna (+1).');}}
  else lines.push('🍂 Nie było czego zbierać.');r.field={q:1,q1:0,q2:0,planted:0,st:'stubble'};r.seedPick=1;}
 if(sz===3)r.field.st='winter';
 // las, słoma, łuk
 if(L.forest){const v=Math.round((L.forest*(sz===3?.5:1)+(hasT(r,'lowca')&&r.assign[0]==='forest'&&!r.hero.away?2:0))*10)/10;r.rice+=v;lines.push(`🌲 Las i morze: +${v} jedzenia${sz===3?' i drewno na opał':''}.`);const nf=Math.min(3,Math.ceil(L.forest/3));for(let i=0;i<nf;i++)r.forest.push(r.forest.length);}
 if(sz===3&&(L.forest||0)+(r.my&&r.my.wood===r.s?2:0)<2){if(r.s===7)r.fl.cold=1;fxE(r,-15);lines.push('🥶 Za mało drewna — zimno w chacie (siły −15).');if(present(r).length&&rr()<.3){const m=pick(present(r));m.sick=1;lines.push(`🤒 ${m.n} choruje.`);}}
 if(L.craft){const v=Math.round(L.craft*(sz===3?.6:.4)*(hasT(r,'targ')?1.3:1)*10)/10;r.rice+=v;lines.push(`🧺 Sandały i maty wymienione na ${v} ryżu.`);}
 if(L.bow){r.hero.bxp+=L.bow;lines.push(T(r,'🏹 Ćwiczysz łuk do zmroku.','🧮 Ćwiczysz rachunki przy spichrzu.'));}
 // służba
 const req=dutyReq(r);if(req){let got=(L.lord||0)+(r.hero.away?3:0);
  if(got>=req){const b=2+Math.min(2,Math.floor((got-req)/2))+(lvOf(r,'slowo')>=2&&!r.hero.away&&r.assign[0]==='lord'?1:0);r.laska=clamp(r.laska+b,0,100);r.zas+=1;lines.push(`🏯 Służba: ${got.toFixed(1)}/${req} — pan zadowolony (łaska +${b}, zasługa +1).`);}
  else{const p=got>=req/2?3:7;r.laska=clamp(r.laska-p,0,100);lines.push(`🏯 Służba: ${got.toFixed(1)}/${req} — za mało (łaska −${p}).`);}
  if(!r.hero.away&&r.assign[0]==='lord'&&!r.family[0].sick){r.zas+=1;lines.push('⭐ Pan widział twoją pracę (zasługa +1).');}}
 // siły
 r.family.forEach(m=>{if(!m.alive||(m.id===0&&r.hero.away))return;if(m.sick){m.sick--;m.e=clamp(m.e+30+(m.id===0&&hasT(r,'skora')?15:0),0,100);lines.push(`🤒 ${m.n} dochodzi do siebie.`);return;}
  const a=r.assign[m.id]||'rest';m.e=clamp(m.e-ACT[a].cost+15+lvWorkCost(r,m,a)+lvRestBonus(r,m),0,100);});
 r.hero.e=r.family[0].e;lvSeason(r,lines);
 // jedzenie
 const eat=present(r).length*CONS;r.rice=Math.round((r.rice-eat)*10)/10;lines.push(`🍚 Rodzina zjadła ${eat} ryżu. Zostało ${r.rice}.`);
 const due=r.queue.filter(q=>q.s<=r.s);r.queue=r.queue.filter(q=>q.s>r.s);due.forEach(q=>lines.push(`⏳ ${q.msg} ${fx(r,q.o)}`));
 r.rep={echo:dueEchoes(r),lines,errs,own:errs.length&&!r.hero.away?'pending':null,seed:r.seedPick?'pending':null,away:r.hero.away||r.ex?1:0};
 r.seedPick=0;r.phase='report';flushDeath(r);}
function ownChoice(me){const r=G.run;if(me){r.stats.owned++;r.rep.ownTxt='Rodzina słyszy, że bierzesz to na siebie i poprawiasz plan. '+fx(r,{e:6,w:1});}else{r.stats.blamed++;r.rep.ownTxt='Rodzina słyszy, że to ich wina. Następnym razem ukryją błąd. '+fx(r,{e:-8});}r.rep.own='done';}
function seedChoice(n){const r=G.run;const need=Math.max(0,n-r.seedR);const take=Math.min(need,Math.max(0,Math.floor(r.rice)));r.rice-=take;r.seedR+=take;r.rep.seed='done';r.rep.seedTxt=`Ziarno siewne na wiosnę: ${r.seedR} (wystarczy na ${Math.min(r.plots,Math.floor(r.seedR/2))} poletka).`;}
function afterReport(){const r=G.run;r.ex=null;r.chapNew=null;if(checkEnd())return;
 if(lvDue(r)){r.lvRet='after';r.phase='lvl';return;}
 if(r.hero.away){return endSeason();}
 const un=r.intel.map((x,i)=>i).filter(i=>!r.intel[i].asked);
 if(r.s>=3&&r.briefed&&un.length&&rr()<.3){r.ev={kind:'mem',k:pick(un)};r.phase='event';return;}
 if(r.s>=1&&rr()<.6){const pool=EV.map((e,i)=>i).filter(i=>!EV[i].when||EV[i].when(r));const ws=present(r).filter(m=>m.id);const fam=pick(ws.length?ws:present(r));
  r.ev={kind:'ev',k:pick(pool),fi:fam.id};r.phase='event';r.stats.ev++;return;}
 endSeason();}
function evVars(){const r=G.run,e=r.ev;const sib=r.family[3].alive?r.family[3].n:r.family[1].n;return{nb:r.nbs[e.k%3],sib,monk:r.monk,st:r.steward,mentor:r.mentor,fam:r.family[e.fi].n,fi:e.fi,f:r.hero.sex==='f'};}
function evChoose(v){const r=G.run,e=r.ev;let t='';
 if(e.kind==='ev'&&v==='t'&&EV[e.k].hes){r.fl.hes++;r.evRes=EV[e.k].hes(r);r.phase='evres';return true;}
 if(e.kind==='mem'){const it=r.intel[e.k];it.asked=true;if(v!==it.a&&lvOf(r,'slowo')>=3){r.evRes=`Zaczynasz źle, ale poprawiasz się w pół zdania: „${it.a}”. Zarządca kiwa głową, bez uśmiechu.`;r.phase='evres';return true;}t=v===it.a?'Dokładnie tak. Zarządca kiwa głową. '+fx(r,{l:3,w:1}):`Niestety — poprawnie: „${it.a}”. Zarządca marszczy brwi. `+fx(r,{l:-2});}
 else{const c=EV[e.k].ch[+v];if(c.need&&r.roz<c.need)return false;t=c.f(r,evVars());if(c.p!=null)t+=`\n\nZasada: ${PR[c.p][0]}.`;}
 r.evRes=t;r.phase='evres';return true;}
function endSeason(){const r=G.run;
 if(r.rice<0){r.rice=0;fxE(r,-20);chron(r,'Głód na przednówku.');const d=r.family.filter(m=>m.alive&&m.e<=0&&!(m.id===0&&r.hero.away));
  const others=r.family.filter(m=>m.alive&&m.id);
  if(d.find(m=>m.id===0)&&!others.length)return end(false,T(r,'Głód. Nie przeżyłeś przednówka.','Głód. Nie przeżyłaś przednówka.'));
  if(d.find(m=>m.id===0))r.family[0].e=r.hero.e=5;
  const dd=d.filter(m=>m.id);if(dd.length){const m=dd.sort((a,b)=>a.base-b.base)[0];if(m.id===3)addDeath(r,'sib',`${seasonLabel(r.s)} — głód na przednówku`);else if(m.id===1)addDeath(r,'father',`${seasonLabel(r.s)} — głód na przednówku`);else{m.alive=0;chron(r,`${m.role} ${m.n} umiera z głodu.`);r.lostFam=(r.lostFam||0)+1;}}
  if(false){const m=d.sort((a,b)=>a.base-b.base)[0];m.alive=0;chron(r,`${m.role} ${m.n} umiera z głodu.`);r.lostFam=(r.lostFam||0)+1;}}
 if(r.s===7)sibWinter(r);
 myEnd(r);
 if(checkEnd())return;
 if(r.s>=LAST_S)return finale(r);
 r.s++;
 if(r.s===8){r.family[3].role=r.family[3].role;}
 startSeason();}
function checkEnd(){const r=G.run;if(r.phase==='end')return true;
 if(r.dead)return end(false,T(r,'Zginąłeś w bitwie.','Zginęłaś podczas napaści na dwór.'));
 if(r.laska<=0)return end(false,'Pan stracił cierpliwość i wypędził rodzinę z ziemi.');
 if(!r.family.some(m=>m.alive))return end(false,'Nikt z rodziny nie przeżył.');
 return false;}
function ceremony(r){
 const sk=r.hero.bow;
 if(r.hero.rank===2&&r.zas>=55&&r.laska>=60&&sk>=gateNeed(r)){promote(r,3);r.items.push(T(r,'Stara zbroja dōmaru od pana','Klucz do spichrza dworu'));
  return T(r,`Pan ${r.lord} wzywa cię przed wszystkich. „Od dziś jesteś moim rōtō.” Dostajesz starą zbroję dōmaru i łuk. Mentor ${r.mentor} uśmiecha się pierwszy raz od lat.`,`Pan ${r.lord} oddaje ci klucze do spichrza: „Od dziś prowadzisz mój dwór.”`);}
 const miss=[];if(r.hero.rank<2)miss.push(T(r,'nie byłeś na wyprawie','nie przeszłaś próby w dworze'));if(r.zas<55)miss.push(`zasługa ${r.zas}/55`);if(r.laska<60)miss.push(`łaska ${r.laska}/60`);if(sk<gateNeed(r))miss.push(`${skillName(r)}: ${LV_N[gateK(r)][gateNeed(r)].toLowerCase()}`);
 r.rice+=4;return `Pan rozdaje nagrody. Dostajesz worek ryżu (+4). Do awansu brakuje: ${miss.join(', ')}. Ostatnia szansa po wyprawie na zachód.`;}
function finale(r){
 myFinale(r);
 if(r.hero.rank===2&&!r.deserted&&r.zas>=55&&r.laska>=60&&r.hero.bow>=gateNeed(r)){promote(r,3);r.items.push(T(r,'Stara zbroja dōmaru od pana','Klucz do spichrza dworu'));}
 if(r.hero.rank===3&&r.zas>=85&&r.laska>=75){promote(r,4);r.plots++;r.items.push('Pole od pana');}
 const win=r.hero.rank>=3;
 r.retL=returnScene(r).concat(myRet(r));r.retR=[win,win?T(r,`Wojna skończona. Taira pokonani. Wracasz do ${r.village} jako ${rankName(r)}.`,`Wojna skończona. Jesteś: ${rankName(r)}.`):T(r,'Wojna skończona, ale nie zdobyłeś pozycji, która otworzy rodowi drogę dalej.','Wojna skończona, ale nie zdobyłaś pozycji, która otworzy rodowi drogę dalej.')];r.phase='ret';flushDeath(r);return true;}
function retDone(){const r=G.run;end(r.retR[0],r.retR[1]);}
function end(win,reason){const r=G.run;if(r.phase==='end')return true;const s=r.stats;
 const score=Math.max(10,Math.round(r.zas+r.laska+r.rice/2+r.hero.rank*25+s.owned*5-s.blamed*5+s.puz*3));
 const L=[];
 if(s.blamed>s.owned)L.push(T(r,'Częściej szukałeś winnych niż brałeś odpowiedzialność.','Częściej szukałaś winnych niż brałaś odpowiedzialność.')+' Kto obwinia, uczy innych ukrywać błędy.');
 if(s.owned>0&&!s.blamed)L.push(T(r,'Ani razu nie zrzuciłeś winy na innych.','Ani razu nie zrzuciłaś winy na innych.')+' Tak buduje się zaufanie.');
 if(r.lostFam)L.push('Ktoś z rodziny umarł z głodu. Plan na zimę i ziarno siewne to obowiązek głowy domu.');
 if(s.lies)L.push('Zawyżanie zasług to ryzyko: świadkowie mówią prawdę.');
 if(!win&&r.hero.rank<2)L.push('Pan nie wybrał cię na wyprawę. Łaskę i zasługę buduje codzienna służba.');
 if(!win&&r.hero.rank===2)L.push(`Zabrakło do rangi ${T(r,'rōtō','zarządczyni')}: zasługa ≥55, łaska ≥60, ${skillName(r)} na poziomie „${LV_N[gateK(r)][gateNeed(r)]}”.`);
 if(r.my){const m=r.my;L.push(m.st==='solved'?T(r,'Rozwiązałeś sprawę węzła na worku. Czasem odpowiedź jest bliżej, niż myślimy.','Rozwiązałaś sprawę węzła na worku. Czasem odpowiedź jest bliżej, niż myślimy.'):`Węzeł na worku: ${mySummary(r).why} Sprawa została nierozwiązana. Szczegóły w „Pamięci rodu”.`);}
 if(r.lost&&r.lost.length)L.push(`Odeszli: ${r.lost.map(d=>d.n).join(', ')}. Zajrzyj do „Pamięci rodu”: tam jest, co można było zrobić.`);
 if(!L.length)L.push(win?'Czysta robota.':'Porażka to dane. Wróć silniejszy.');
 r.res={win,reason,score,lessons:L};r.phase='end';r.dq=[];G.meta.mem={hero:r.hero.n,village:r.village,sex:r.hero.sex,lost:r.lost||[],comp:r.comp,fl:r.fl,mentor:r.mentor,fam:r.family.map(m=>({n:m.n,role:m.role,alive:m.alive})),what:(r.lost||[]).map(d=>({n:d.n,w:whatIf(r,d.who)})),my:mySummary(r)};G.meta.wins+=win?1:0;return true;}

/* ---------- łamigłówki ---------- */
const PZ={
 mm:{n:'Szyfr posłańca',k:'myślenie analityczne',d:'Odgadnij 4 znaki posłańca (cyfry 1–6) w maks. 8 próbach. ● = dobry znak na dobrym miejscu, ○ = dobry znak na złym miejscu.',r:'+1 Rozwaga, ryż +1'},
 pack:{n:'Załadunek wozu',k:'myślenie przestrzenne',d:'Zapakuj wszystkie tobołki na wóz bez wolnych miejsc. Wybierz tobołek, obróć go, dotknij pola — kropka trafi w to pole. Dotknij położonego, by zdjąć.',r:'+1 Rozwaga, siły +10'},
 sim:{n:'Sygnały bębna',k:'pamięć',d:'Zapamiętaj kolejność sygnałów i odtwórz ją.',r:'+1 Rozwaga, łaska +2'},
 lo:{n:'Ogniska na wzgórzach',k:'logika',d:'Dotknięcie pola przełącza je i sąsiadów (góra, dół, lewo, prawo). Zgaś wszystkie ogniska.',r:'+1 Rozwaga, zasługa +1'}
};
function genPuzzle(){const r=G.run;const k=pick(['mm','pack','sim','lo']);const z={k,done:false};
 if(k==='mm'){z.code=[1,2,3,4].map(()=>1+ri(6));z.g=[];z.cur=[];}
 if(k==='pack')Object.assign(z,genPack());
 if(k==='sim'){z.len=Math.min(8,4+Math.floor(r.s/4));z.seq=Array.from({length:z.len},()=>ri(16));z.st='ready';z.pos=0;}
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
function solvePz(){const r=G.run,z=r.pz;z.done=true;z.win=true;r.stats.puz++;r.roz++;lvXp(r,{oko:1});
 const o={mm:{r:1},pack:{e:10},sim:{l:2},lo:{z:1}}[z.k];return fx(r,o);}
function useRoz(k){const r=G.run;if(r.roz<2)return null;r.roz-=2;if(k==='help'){r.help=1;return'Sąsiedzi pomogą w polu (+5 pracy w tej porze).';}if(k==='herbs')return'Wywar z ziół. '+fx(r,{e:20});return'Mentor wstawia się za tobą u pana. '+fx(r,{l:6});}

/* ---------- dziedzictwo ROD1. ---------- */
function b64e(o){const s=JSON.stringify(o);return typeof btoa!=='undefined'?btoa(unescape(encodeURIComponent(s))):Buffer.from(s,'utf8').toString('base64');}
function b64d(s){const t=typeof atob!=='undefined'?decodeURIComponent(escape(atob(s))):Buffer.from(s,'base64').toString('utf8');return JSON.parse(t);}
function legacy(r){const rel=v=>v>=70?'zaufanie':v>=45?'życzliwość':v>=20?'chłód':'niełaska';
 const o={v:1,gra:1,rok:1185,rod:r.hero.rank>=3?r.village:`ród z ${r.village}`,boh:r.hero.n,plec:r.hero.sex,status:rankName(r),ranga:r.hero.rank,
  majatek:{ryz:Math.round(r.rice),pola:r.plots,wlasnePole:r.hero.rank>=4},prestiz:r.zas,laska:r.laska,pamiatki:r.items,motto:r.motto||'',
  lekcje:[r.lesson,...G.meta.journal.slice(0,2).map(j=>j.l)].filter(Boolean),relacje:{Miura:rel(r.laska),Hojo:r.met.tokimasa?'znajomość z widzenia':'brak',Minamoto:r.hero.rank>=2?'służba w wojsku Kamakury':'brak'},
  kamon:r.kamon,mapy:{region:r.known,japonia:r.jpSeen},...(r.comp?memLegacy(r):{}),rodzina:r.family.filter(m=>m.alive).map(m=>m.role),tajemnica:r.my?{kto:r.my.t,rozwiazana:r.my.st==='solved'}:null,umiejetnosci:lvLegacy(r),wynik:r.res?r.res.score:0};
 return 'ROD1.'+b64e(o);}

/* ---------- zapis ---------- */
const KEY='rod1_ziemia_v1',SKEY='rod1_ziemia_slots';
function save(){try{localStorage.setItem(KEY,JSON.stringify(G));}catch(e){}}
function loadAuto(){try{const s=localStorage.getItem(KEY);if(s){const g=JSON.parse(s);if(g&&g.meta){if(g.run)ensureImm(g.run);return g;}}}catch(e){}return blank();}
function getSlots(){try{return JSON.parse(localStorage.getItem(SKEY)||'{}');}catch(e){return{};}}
function setSlots(s){try{localStorage.setItem(SKEY,JSON.stringify(s));return true;}catch(e){return false;}}
function enc(o){return'ZL1.'+b64e(o);}
function dec(s){s=s.trim();if(!s.startsWith('ZL1.'))throw 0;const g=b64d(s.slice(4));if(!g.meta)throw 0;if(g.run)ensureImm(g.run);return g;}
function desc(g){if(!g.run)return`Sztab — ${g.meta.runs} partii, ${g.meta.wins} wygranych`;return`${g.run.hero.n} — ${seasonLabel(g.run.s)}`;}
