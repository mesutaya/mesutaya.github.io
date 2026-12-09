const fs=require('fs'),vm=require('vm');
const src=['data.js','logic.js','imm.js','tajemnica.js','lvl.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
const ctx={console,Math,Date,JSON,Buffer,process,localStorage:{getItem:()=>null,setItem:()=>{}}};vm.createContext(ctx);
vm.runInContext(src+';this.api={autoAssign,get G(){return G},set G(v){G=v},blank,newRun,startSeason,histDone,expChoose,expStep,execSeason,ownChoice,seedChoice,afterReport,evChoose,endSeason,forecast,present,workers,acts,base,eff,dutyReq,fieldNeed,solvePz,useRoz,EV,HIST,legacy,quietChoose,quietFor,farewell,farewells,curDeath,deathNext,retDone,goAfter,planOrQuiet,expChoose,myDue,giftChoose,giftNext,caseChoose,caseOpts,revChoose,caseNext,lvChoose,lvEveOpts,lvScene,lvOf,SK,TRAITS};',ctx);
const X=ctx.api;
function goodAssign(r){const sz=r.s%4;const ws=X.workers(r).slice().sort((a,b)=>b.e-a.e);let duty=X.dutyReq(r),fneed=X.fieldNeed(r),wood=sz===3?2:0;
 const out=m=>X.base(r,m)*X.eff(m.e);
 // hero to lord first if duty
 const hero=ws.find(m=>m.id===0);const rest=[];
 ws.forEach(m=>r.assign[m.id]='rest');
 if(hero&&r.unl.bow&&r.hero.bow<4&&hero.e>=40){r.assign[0]='bow';}else if(hero&&duty>0&&hero.e>=30){r.assign[0]='lord';duty-=out(hero);}
 ws.forEach(m=>{if(r.assign[m.id]!=='rest')return;if(m.e<35&&!(fneed>8&&sz!==1)){return;}
  if(fneed>0.5){r.assign[m.id]='field';fneed-=out(m);}
  else if(duty>0.5){r.assign[m.id]='lord';duty-=out(m);}
  else if(wood>0){r.assign[m.id]='forest';wood-=out(m);}
  else if(m.id===0&&r.unl.bow&&m.e>=50)r.assign[m.id]='bow';
  else if(r.rice<14&&m.e>=50)r.assign[m.id]='forest';
  else if(m.e<70)r.assign[m.id]='rest';
  else r.assign[m.id]=r.unl.craft?'craft':'forest';});
 r.priority=X.fieldNeed(r)?'field':(X.dutyReq(r)?'lord':null);
 if(r.roz>=2){if(sz!==1&&sz!==3&&X.fieldNeed(r)>0&&!r.help)X.useRoz('help');else if(r.laska<60&&r.roz>=2)X.useRoz('plea');}
}
function eveGood(r){const o=X.lvEveOpts(r);if(r.family[0].e<55)return'rest';const g=r.hero.sex==='f'?'m_slowo':'m_luk';if(X.lvOf(r,r.hero.sex==='f'?'slowo':'luk')<3&&o.includes(g))return g;if(o.includes('heiji')&&r.s<16)return'heiji';return o.includes('father')&&r.family[0].e>=70?'father':'rest';}
const SPEC={luk:['bow','m_luk'],cialo:['forest','heiji'],ziemia:['field','father'],oko:['forest','heiji'],slowo:['lord','m_slowo']};
function specAssign(r,k){goodAssign(r);const h=r.family[0];if(!r.hero.away&&!h.sick&&h.e>=30){const a=SPEC[k][0];if(X.acts(r,h).includes(a))r.assign[0]=a;}const o=X.lvEveOpts(r);r.lv.eve=o.includes(SPEC[k][1])&&h.e>=25?SPEC[k][1]:'rest';}
function badAssign(r){r.policy='bal';X.autoAssign(r);const q=Math.random();if(r.unl.bow&&q<.35&&r.family[0].e>40)r.assign[0]='bow';else if(r.unl.duty&&q<.75&&r.family[0].e>30)r.assign[0]='lord';r.priority=null;}
function badAssign2(r){const sz=r.s%4;if(r.unl.bow&&Math.random()<.35){r.assign[0]='bow';}let fneed=X.fieldNeed(r)*1.2,duty=X.dutyReq(r);X.workers(r).forEach(m=>{if(m.id===0&&r.assign[0]==='bow'&&Math.random()<.35)return;const o=X.base(r,m)*X.eff(m.e);let a;
 if(m.e<10)a='rest';else if(Math.random()<.3){const as=X.acts(r,m);a=as[Math.floor(Math.random()*as.length)];}
 else if(fneed>0){a='field';fneed-=o;}else if(duty>0){a='lord';duty-=o;}else a=Math.random()<.5?'forest':(r.unl.bow&&m.id===0?'bow':'rest');r.assign[m.id]=a;});r.priority=null;}
function badAssignOld(r){X.workers(r).forEach(m=>{const a=X.acts(r,m);r.assign[m.id]=a[Math.floor(Math.random()*a.length)];});r.priority=null;if(r.roz>=2&&Math.random()<.3)X.useRoz(['help','herbs','plea'][Math.floor(Math.random()*3)]);}
function pickCh(chs,good,r){if(!good){let i;do{i=Math.floor(Math.random()*chs.length);}while(chs[i].when&&!chs[i].when(r));return i;}let i=chs.findIndex(c=>c.when&&c.when(r));if(i<0)i=chs.findIndex(c=>c.g&&!(c.need&&r.roz<c.need));if(i<0)i=chs.findIndex(c=>!(c.need&&r.roz<c.need));return Math.max(0,i);}
function play(good,sex,B,spec){B=B||{a:good,e:good,x:good,p:good,s:good};X.G=X.blank();X.newRun({sex});let r=X.G.run;X.startSeason();let guard=0;
 while(r.phase!=='end'&&guard++<400){r=X.G.run;
  switch(r.phase){
   case'hist':{const H=X.HIST[r.s];X.histDone(H.ch?pickCh(H.ch,B.e,r):null);break;}
   case'histres':X.goAfter(r);break;
   case'brief':r.briefed=1;r.phase=X.planOrQuiet(r);break;
   case'quiet':{const q=X.quietFor(r);X.quietChoose(pickCh(q.ch,B.e,r));break;}
   case'quietres':r.phase=X.myDue(r)||'plan';break;
   case'gift':{const v=good?(Math.random()<.8?'phys':'ask'):['phys','ask','none','watch'][Math.floor(Math.random()*4)];X.giftChoose(v);break;}
   case'giftres':X.giftNext();break;
   case'case':{const m=r.my;let g='no';if(good){const ph=m.clues.filter(c=>c.id[0]==='p');const cnt={};m.clues.forEach(c=>cnt[c.who]=(cnt[c.who]||0)+(c.id[0]==='p'?2:1));const best=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];if(best&&(ph.length>=2||r.s>=17||cnt[best]>=3))g=best;else if(r.s>=17)g=X.caseOpts(r)[0];}else if(Math.random()<.6)g=X.caseOpts(r)[Math.floor(Math.random()*X.caseOpts(r).length)];X.caseChoose(g);break;}
   case'reveal':X.revChoose(Math.floor(Math.random()*3));break;
   case'caseres':X.caseNext();break;
   case'death':{const o=X.farewells(r,X.curDeath(r));X.farewell(good?o[1+Math.floor(Math.random()*2)][0]:o[Math.floor(Math.random()*o.length)][0]);break;}
   case'deathres':X.deathNext();break;
   case'ret':X.retDone();break;
   case'plan':if(r.pz&&!r.pz.done&&Math.random()<(B.p?.7:.25))X.solvePz();if(spec)specAssign(r,spec);else{(B.a?goodAssign:badAssign)(r);r.lv.eve=B.a?eveGood(r):(Math.random()<(+process.env.BE||.4)?(o=>o[Math.floor(Math.random()*o.length)])(X.lvEveOpts(r)):'rest');}X.execSeason();break;
   case'lvl':{const sc=X.lvScene(r);X.lvChoose(sc.tr?sc.tr[good?0:Math.floor(Math.random()*2)][0]:null);break;}
   case'exp':{const st=X.expStep();if(st.letter)X.expChoose(B.x?'bal':['eco','bal','hard'][Math.floor(Math.random()*3)]);else if(st.merit)X.expChoose(B.x?0:Math.floor(Math.random()*3));else if(st.timed&&!B.x&&Math.random()<.3)X.expChoose('t');else X.expChoose(pickCh(st.ch,B.x,r));break;}
   case'report':if(r.rep.own==='pending')X.ownChoice(B.e?true:Math.random()<.5);if(r.rep.seed==='pending')X.seedChoice(B.s?6:[6,4,2,0][Math.floor(Math.random()*4)]);X.afterReport();break;
   case'event':{const e=r.ev;if(e.kind==='mem'){const it=r.intel[e.k];X.evChoose(Math.random()<(B.e?.8:.4)?it.a:it.o.find(o=>o!==it.a));}else if(X.EV[e.k].timed&&!B.e&&Math.random()<.3)X.evChoose('t');else X.evChoose(pickCh(X.EV[e.k].ch,B.e,r));break;}
   case'evres':X.endSeason();break;
   default:throw new Error('phase '+r.phase);}}
 return r;}
for(const good of [true,false]){const N=+process.argv[2]||600;const MY={},MYS={};let w=0,Z=[],D={heiji:0,mentor:0,sib:0,father:0},HW=0,reasons={},ranks=[0,0,0,0,0],deaths=0,fam=0,zs=0,ls=0,bw=0;
 for(let i=0;i<N;i++){const r=play(good,i%2?'f':'m');if(r.res.win)w++;reasons[r.res.reason.slice(0,40)]=(reasons[r.res.reason.slice(0,40)]||0)+1;ranks[r.hero.rank]++;fam+=r.lostFam?1:0;(r.lost||[]).forEach(d=>D[d.who]++);zs+=r.zas;Z.push(r.zas);{const t=r.my.t;MY[t]=MY[t]||{n:0,s:0,w:0,d:0};MY[t].n++;if(r.my.st==='solved')MY[t].s++;if(r.res.win)MY[t].w++;if(r.lost.some(d=>d.who==='mother'||d.who==='monk'))MY[t].d++;}ls+=r.laska;bw+=r.hero.bow;}
 console.log(good?'DOBRA':'ZŁA',`wygrane ${(100*w/N).toFixed(1)}%`,'rangi',ranks.join('/'),`śr. zasługa ${(zs/N).toFixed(0)} łaska ${(ls/N).toFixed(0)} łuk ${(bw/N).toFixed(1)} zgony rodziny ${fam}`);Z.sort((a,b)=>a-b);console.log('zgony %: Heiji',(100*D.heiji/N).toFixed(1),'mentor',(100*D.mentor/N).toFixed(1),'rodzeństwo',(100*D.sib/N).toFixed(1),'ojciec',(100*D.father/N).toFixed(1));console.log('zasługa p10/p30/p50/p70/p90',[.1,.3,.5,.7,.9].map(q=>Z[Math.floor(q*N)]).join('/'));if(process.argv[3]==='v')console.log(reasons);console.log('tajemnica',Object.entries(MY).map(([k,v])=>`${k}: n${v.n} solved ${(100*v.s/v.n).toFixed(0)}% win ${(100*v.w/v.n).toFixed(0)}% death ${(100*v.d/v.n).toFixed(0)}%`).join(' | '));}
if(process.argv[3]==='trace'){const orig=X.execSeason;X.G=X.blank();X.newRun({sex:'m'});let r=X.G.run;X.startSeason();let g=0;
 while(r.phase!=='end'&&g++<300){r=X.G.run;if(r.phase==='plan'){goodAssign(r);const fc=X.forecast();console.log(r.s,'rice',r.rice,'seed',r.seedR,'L',JSON.stringify(fc.L),'need',fc.fneed,'duty',fc.duty,'E',r.family.map(m=>m.e).join(','),'as',JSON.stringify(r.assign));X.execSeason();console.log('   ',r.rep.lines.join(' | '));continue;}
  switch(r.phase){case'hist':{const H=X.HIST[r.s];X.histDone(H.ch?pickCh(H.ch,true,r):null);break;}case'histres':r.phase=r.after;break;case'brief':r.briefed=1;r.phase='plan';break;
  case'exp':{const st=X.expStep();if(st.letter)X.expChoose('bal');else if(st.merit)X.expChoose(0);else X.expChoose(pickCh(st.ch,true,r));if(r.phase==='report')console.log('  EXP',r.rep.lines.join(' | '));break;}
  case'report':if(r.rep.own==='pending')X.ownChoice(true);if(r.rep.seed==='pending')X.seedChoice(6);X.afterReport();break;
  case'event':{const e=r.ev;if(e.kind==='mem'){X.evChoose(r.intel[e.k].a);}else X.evChoose(pickCh(X.EV[e.k].ch,true,r));break;}case'evres':X.endSeason();break;}}
 console.log(r.res);}

if(process.argv[3]==='abl'){for(const k of ['a','e','x','p','s']){let w=0,z=0;const N=400;for(let i=0;i<N;i++){const B={a:false,e:false,x:false,p:false,s:false};B[k]=true;const r=play(false,i%2?'f':'m',B);w+=r.res.win?1:0;z+=r.zas;}console.log('bad+good',k,(100*w/N).toFixed(1),(z/N).toFixed(0));}}
if(process.argv[3]==='sex'){for(const g of [true,false])for(const sx of ['m','f']){let w=0,d=0;const N=800;for(let i=0;i<N;i++){const r=play(g,sx);w+=r.res.win?1:0;d+=r.dead?1:0;}console.log(g?'dobra':'zła',sx,(100*w/N).toFixed(1)+'%','zgony w bitwie',d);}}
if(process.argv[3]==='heiji'){for(const g of [true,false])for(const sx of ['m','f']){let h=0,hu=0,sv=0;const N=1000;for(let i=0;i<N;i++){const r=play(g,sx);if(r.comp.heiji.st==='dead')h++;if(r.comp.heiji.st==='hurt')hu++;if(r.fl.saved)sv++;}console.log(g?'dobra':'zła',sx,'Heiji ginie',(100*h/N).toFixed(1)+'%','ranny',(100*hu/N).toFixed(1)+'%','uratował',sv);}}

function lvStats(rs,label){const L={};X.SK.forEach(k=>L[k]=[0,0,0,0,0,0]);const tr={};rs.forEach(r=>{X.SK.forEach(k=>L[k][r.lv.l[k]]++);r.lv.cechy.forEach(c=>tr[c]=(tr[c]||0)+1);});
 console.log(label+' poziomy na koniec (0/1/2/3/4/5):');X.SK.forEach(k=>console.log('  ',k.padEnd(7),L[k].join('/'),'śr.',(X.SK&&rs.reduce((a,r)=>a+r.lv.l[k],0)/rs.length).toFixed(2)));console.log('   cechy:',JSON.stringify(tr));}
if(process.argv[3]==='lv'){const N=+process.argv[2]||1500;for(const g of [true,false]){const rs=[];let w=0;for(let i=0;i<N;i++){const r=play(g,i%2?'f':'m');rs.push(r);w+=r.res.win?1:0;}console.log(g?'DOBRA':'ZŁA',(100*w/N).toFixed(1)+'%');lvStats(rs,g?'dobra':'zła');}
 for(const k of X.SK){const rs=[];let w=0,rk=[0,0,0,0,0];const n=Math.round(N/5);for(let i=0;i<n;i++){const r=play(true,i%2?'f':'m',null,k);rs.push(r);w+=r.res.win?1:0;rk[r.hero.rank]++;}const top=rs.reduce((a,r)=>a+r.lv.l[k],0)/n;console.log('SPECJALISTA',k.padEnd(7),'wygrane',(100*w/n).toFixed(1)+'%','rangi',rk.join('/'),'śr. poziom',top.toFixed(2),'poz.5:',rs.filter(r=>r.lv.l[k]===5).length,'max rangi:',Math.max(...rs.map(r=>r.hero.rank)));}}
if(process.argv[3]==='diag'){const N=800;let c={zas:0,las:0,sk:0,r2:0,win:0,die:0,lowr:0};for(let i=0;i<N;i++){const r=play(false,process.env.SX||(i%2?"f":"m"));if(r.res.win)c.win++;else if(r.dead)c.die++;else if(r.hero.rank<2)c.lowr++;else{c.r2++;if(r.zas<55)c.zas++;if(r.laska<60)c.las++;if(r.hero.bow<3)c.sk++;}}console.log(JSON.stringify(c));}
