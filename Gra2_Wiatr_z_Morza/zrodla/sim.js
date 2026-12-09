const fs=require('fs'),vm=require('vm');
const src=['data.js','logic.js','imm.js','myst.js','lvl.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
let SRC=src;if(process.env.ABLS)JSON.parse(process.env.ABLS).forEach(([a,b])=>{if(!SRC.includes(a))throw new Error('ABLS miss '+a);SRC=SRC.split(a).join(b);});
const ctx={console,Math,Date,JSON,Buffer};vm.createContext(ctx);
vm.runInContext(SRC+';'+(process.env.ABL||'')+';this.api={get G(){return G},set G(v){G=v},blank,newRun,interChoose,pickSteward,startSeason,histDone,expStep,expChoose,execSeason,ownChoice,afterReport,evChoose,endSeason,petStep,petChoose,petFinish,buy,force,guardQ,guardMax,menCap,upkeep,income,HIST,EV,EXP,legacy,b64e,quietChoose,quietFor,farewell,farewells,curDeath,deathNext,goAfter,planOrQuiet,lvScene,lvChoose,lvEveOpts,lvLegacy,lvOf,hasT,parseLeg};',ctx);
const X=ctx.api,R=()=>Math.random();
const BIG=[6,18];const SK=['luk','cialo','ziemia','oko','slowo'];
function goodPlan(r){r.policy=r.estate.unrest>60?'eco':'bal';
 const und=r.deeds.find(d=>!d.doc);
 r.focus=und?'docs':r.estate.unrest>55?'estate':(r.unl.guard&&r.rep<50)?'guard':(r.s%2?'train':'estate');
 if(r.unl.guard)r.guard=Math.min(X.guardQ(r),X.guardMax(r));r.wallOn=1;
 if(!r.unl.log)return;const P=r.men+1,res=X.upkeep(r)+2+(r.s>=11&&r.s<=13?3:0);
 const pre=(r.s>=5&&r.s<=6)||(r.s>=16&&r.s<=18);const need=r.s>=16?2.5:1;
 const tries=[];if(r.unl.boats&&r.boats<1&&r.s>=14)tries.push('boats');if(pre)tries.push('prov');if(pre||r.s>=3)tries.push('arrows','horses');if(r.men<X.menCap(r)&&r.rice>res+8)tries.push('men');
 for(let g=0;g<20;g++){let did=false;for(const k of tries){const tgt={men:X.menCap(r),horses:P,arrows:P,prov:Math.ceil(P*need),boats:1}[k];if(r[k]<tgt&&r.rice-({men:3,horses:5,arrows:1,prov:1,boats:8}[k])>=res&&X.buy(k,1))did=true;}if(!did)break;}}
function eve(r,good){const o=X.lvEveOpts(r);if(!o.length)return;if(SPEC){if(SPEC_F[SPEC])r.focus=SPEC_F[SPEC];if(r.hero.e<25)r.focus='rest';r.lv.eve=r.hero.e>=40?(SPEC_E[SPEC].find(x=>o.includes(x))||'rest'):'rest';return;}
 if(good){if(r.hero.e<25)r.focus='rest';const pref=r.hero.sex==='f'?['szw','mentor']:['mentor','gonza'];r.lv.eve=r.hero.e>=45?(pref.find(x=>o.includes(x))||'rest'):'rest';}else r.lv.eve=o[Math.floor(R()*o.length)];}
let SPEC=null;const SPEC_E={luk:['mentor'],cialo:['gonza'],ziemia:['gonza'],oko:['gonza','szw'],slowo:['szw','mentor']},SPEC_F={luk:'train',cialo:'guard',ziemia:'estate',oko:'guard',slowo:'docs'};
function badPlan(r){const pol=['eco','bal','exp'];if(R()<.3)r.policy=pol[Math.floor(R()*3)];r.focus=['guard','train','estate','docs','rest'][Math.floor(R()*5)];
 if(r.unl.guard)r.guard=Math.floor(R()*(X.guardMax(r)+1));r.wallOn=R()<.6?1:0;
 if(r.unl.log)for(let i=0;i<3;i++){const k=['men','horses','arrows','prov','boats'][Math.floor(R()*5)];if(R()<.5)X.buy(k,1);}}
function pickCh(chs,good,r){if(!good){const ok=chs.map((c,i)=>i).filter(i=>!chs[i].need||(typeof chs[i].need==='function'?chs[i].need(r):r.roz>=chs[i].need));return ok[Math.floor(R()*ok.length)];}
 let i=chs.findIndex(c=>c.g&&!(c.need&&(typeof c.need==='function'?!c.need(r):r.roz<c.need)));if(i<0)i=chs.findIndex(c=>!c.need||(typeof c.need==='function'?c.need(r):r.roz>=c.need));return Math.max(0,i);}
function play(good,sex,code){X.G=X.blank();X.newRun({sex,code});let r=X.G.run;let g=0;
 while(r.phase!=='end'&&g++<500){r=X.G.run;switch(r.phase){
  case'inter':X.interChoose(good?1:Math.floor(R()*3));break;
  case'interres':r.phase='intro';break;
  case'intro':X.pickSteward(good?(R()<.5?0:2):Math.floor(R()*3));X.startSeason();break;
  case'hist':{const H=X.HIST[r.s];X.histDone(H.ch?pickCh(H.ch,good,r):null);break;}
  case'histres':X.goAfter(r);break;
  case'quiet':{const q=X.quietFor(r);X.quietChoose(pickCh(q.ch,good,r));break;}
  case'quietres':r.phase=X.planOrQuiet(r);break;
  case'death':{const o=X.farewells(r,X.curDeath(r));X.farewell(o[Math.floor(R()*o.length)][0]);break;}
  case'deathres':X.deathNext();break;
  case'plan':if(r.pz&&!r.pz.done&&R()<(good?.7:.25)){r.pz.done=1;r.roz++;r.stats.puz++;}(good?goodPlan:badPlan)(r);eve(r,good);X.execSeason();break;
  case'exp':{const st=X.expStep();if(st.merit)X.expChoose(good?(r.ex.deed.wit?0:2):Math.floor(R()*3));else if(st.timed&&!good&&R()<.3)X.expChoose('t');else X.expChoose(pickCh(st.ch,good,r));break;}
  case'pet':{const st=X.petStep();if(r.pet.res){X.petFinish();break;}if(st.gate)X.petChoose(good?0:Math.floor(R()*3));else if(st.qa)X.petChoose(R()<(good?.85:.4)?st.qa.a:st.qa.o.find(o=>o!==st.qa.a));break;}
  case'lvl':{const sc=X.lvScene(r);X.lvChoose(sc.tr?sc.tr[good?0:Math.floor(R()*2)][0]:null);break;}
  case'report':if(r.rep2.own==='pending')X.ownChoice(good?true:R()<.5);X.afterReport();break;
  case'event':X.evChoose(pickCh(X.EV[r.ev.k].ch,good,r));break;
  case'evres':X.endSeason();break;
  default:throw new Error('phase '+r.phase);}}
 if(r.phase!=='end')throw new Error('stuck '+r.phase+' s'+r.s);return r;}
const N=+process.argv[2]||600;const code1='ROD1.'+X.b64e({v:1,gra:1,rod:'Kurozawa',boh:'Tarō',ranga:3,status:'Rōtō',majatek:{ryz:20},pamiatki:['Strzała z Dan-no-ura'],motto:'Najpierw ziarno',lekcje:['plan'],kamon:{ring:2,motif:'ya',n:1,col:'#9e2f22'}});
for(const good of [true,false]){let w=0,ranks=[0,0,0,0],dead=0,pet=0,zs=0,rp=0,reasons={};
 for(let i=0;i<N;i++){const r=play(good,i%2?'f':'m',i%3===0?code1:'');if(r.res.win)w++;ranks[r.hero.rank]++;dead+=r.dead?1:0;pet+=r.met.adachi?1:0;zs+=r.zas;rp+=r.rep;const k=r.res.reason.slice(0,30);reasons[k]=(reasons[k]||0)+1;}
 console.log(good?'DOBRA':'ZŁA',`wygrane ${(100*w/N).toFixed(1)}%`,'rangi',ranks.join('/'),`zgony ${dead} petycje ${pet} śr.zas ${(zs/N).toFixed(0)} rep ${(rp/N).toFixed(0)}`);if(process.argv[3]==='v')console.log(reasons);}
if(process.argv[3]==='leg'){const r=play(true,'m',code1);console.log(X.legacy(r).slice(0,60),r.items,r.kamon);}
if(process.argv[3]==='dbg'){const H={};const ob=ctx.api;vm.runInContext('const _b=battle;battle=function(r){const fo=force(r,EXP[r.ex.id].need);const t=_b(r);(globalThis.__L=globalThis.__L||[]).push([r.ex.id,r.men,r.horses,r.arrows,+fo.F.toFixed(1),r.ex.mod,r.ex.earned]);return t;}',ctx);
 for(let i=0;i<200;i++)play(true,'m','');const L=ctx.__L;for(const id of ['B1','B2','B3']){const a=L.filter(x=>x[0]===id);const avg=j=>(a.reduce((s,x)=>s+x[j],0)/a.length).toFixed(1);console.log(id,a.length,'men',avg(1),'h',avg(2),'F',avg(4),'mod',avg(5),'earned',avg(6));}}

if(process.argv[3]==='imm'){for(const g of [true,false])for(const sx of ['m','f']){const N=1500,D={kotaro:0,gonza:0,szw:0},H={kotaro:0,gonza:0,szw:0};let sv=0,w=0;
 for(let i=0;i<N;i++){const r=play(g,sx,i%3===0?code1:'');if(r.res.win)w++;for(const k in D){if(r.comp[k].st==='dead')D[k]++;if(r.comp[k].st==='hurt')H[k]++;}if(r.fl.saved)sv++;}
 console.log(g?'dobra':'zła',sx,'wygr',(100*w/N).toFixed(0)+'%',Object.keys(D).map(k=>`${k} ginie ${(100*D[k]/N).toFixed(1)}% ranny ${(100*H[k]/N).toFixed(1)}%`).join(' | '),'uratował',sv);}}

if(process.argv[3]==='myst'){for(const g of [true,false]){const N=+process.argv[2]||600;let w=0,sol=0,forced=0,ch=0,wr=0;const K={},D={},RV={};
 for(let i=0;i<N;i++){const r=play(g,i%2?'f':'m',i%3===0?code1:'');if(r.res.win)w++;const m=r.my;K[m.k]=(K[m.k]||0)+1;if(m.solved&&!m.forced)sol++;if(m.forced)forced++;ch+=m.ch;wr+=m.wrong.length;const d=r.res.reason.match(/(Odosobnienie|Blizna|Człowiek):/);D[d?d[1]:'?']=(D[d?d[1]:'?']||0)+1;RV[m.reac]=(RV[m.reac]||0)+1;}
 console.log(g?'DOBRA':'ZŁA','wygr',(100*w/N).toFixed(1)+'%','rozwiązane',(100*sol/N).toFixed(0)+'%','za późno',(100*forced/N).toFixed(0)+'%','śr.chłód',(ch/N).toFixed(1),'fałszywe oskarż./partię',(wr/N).toFixed(2),JSON.stringify(K),JSON.stringify(D),JSON.stringify(RV));}}

if(process.argv[3]==='lv'){const U=X.b64e;const codeU='ROD1.'+X.b64e({v:1,gra:1,rod:'Kurozawa',boh:'Tarō',plec:'m',ranga:3,status:'Rōtō',majatek:{ryz:20},pamiatki:[],motto:'',lekcje:[],kamon:{ring:2,motif:'ya',n:1,col:'#9e2f22'},umiejetnosci:{luk:5,cialo:4,ziemia:2,oko:3,slowo:2,cechy:['oddech','nauczyciel']}});
 const N=+process.argv[2]||600;
 for(const [lab,good,code] of [['dobra',true,''],['dobra+ROD1 v4',true,codeU],['zła',false,''],['zła+ROD1 v4',false,codeU]])for(const sx of ['m','f']){let w=0;const S={luk:0,cialo:0,ziemia:0,oko:0,slowo:0},T={};let kd=0;
  for(let i=0;i<N;i++){const r=play(good,sx,code);if(r.res.win)w++;SK.forEach(k=>S[k]+=r.lv.l[k]);r.lv.cechy.forEach(c=>T[c]=(T[c]||0)+1);if(r.comp.kotaro.st==='dead')kd++;}
  console.log(lab,sx,'wygr',(100*w/N).toFixed(1)+'%','Kotarō ginie',(100*kd/N).toFixed(1)+'%',SK.map(k=>k+' '+(S[k]/N).toFixed(1)).join(' '),'cechy',Object.keys(T).length);}
 for(const k of ['luk','cialo','ziemia','oko','slowo']){SPEC=k;let w=0,mx=0;const N2=400;let lv=0;for(let i=0;i<N2;i++){const r=play(true,i%2?'f':'m','');if(r.res.win)w++;mx=Math.max(mx,r.hero.rank);lv+=r.lv.l[k];}console.log('specjalista',k,'wygr',(100*w/N2).toFixed(0)+'%','śr.poz.',(lv/N2).toFixed(1),'maks. ranga',mx);}SPEC=null;
 const r=play(true,'m',codeU);console.log('ROD2.umiejetnosci',JSON.stringify(JSON.parse(Buffer.from(X.legacy(r).slice(5),'base64').toString()).umiejetnosci));}
if(process.argv[3]==='anc'){const base={v:1,gra:1,rod:'Kurozawa',boh:'Tarō',plec:'m',ranga:3,status:'Rōtō',majatek:{ryz:20},pamiatki:[],motto:'',lekcje:[],kamon:{ring:2,motif:'ya',n:1,col:'#9e2f22'}};
 const V={brak:null,luk5:{luk:5,cialo:4,ziemia:2,oko:3,slowo:2,cechy:[]},luk5_nau:{luk:5,cialo:4,ziemia:2,oko:3,slowo:2,cechy:['nauczyciel']},luk5_odd:{luk:5,cialo:4,ziemia:2,oko:3,slowo:2,cechy:['oddech']},sredni:{luk:2,cialo:2,ziemia:3,oko:2,slowo:2,cechy:['pogoda']}};
 for(const k in V){const o=Object.assign({},base);if(V[k])o.umiejetnosci=V[k];const c='ROD1.'+X.b64e(o);for(const g of [true,false]){let w=0;const N=+process.argv[2]||500;for(let i=0;i<N;i++)if(play(g,'m',c).res.win)w++;console.log(k,g?'dobra':'zła','syn',(100*w/N).toFixed(1)+'%');}}}
