/* ---------- niebo: gradient, słońce, chmury ---------- */
const SKYU={top:{value:new THREE.Color()},bot:{value:new THREE.Color()},sunD:{value:new THREE.Vector3(0,1,0)},sunC:{value:new THREE.Color()},uT:UT,cl:{value:1}};
window.SKYU=SKYU;
const skyMesh=new THREE.Mesh(new THREE.SphereGeometry(360,32,16),new THREE.ShaderMaterial({uniforms:SKYU,side:THREE.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.9999;}',
 fragmentShader:`uniform vec3 top,bot,sunC,sunD;uniform float uT,cl;varying vec3 vD;
float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*nn(p);p*=2.03;a*=.5;}return s;}
void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec3 c=mix(bot,top,pow(y,.6));
 float sd=max(dot(d,normalize(sunD)),0.);c+=sunC*(pow(sd,600.)*3.+pow(sd,14.)*.22);
 if(d.y>0.){vec2 uv=d.xz/(d.y+.15)*1.2+vec2(uT*.006,uT*.002);float f=fbm(uv);float k=smoothstep(.5,.75,f)*cl*smoothstep(.0,.2,d.y);
  vec3 cc=mix(vec3(1.,.99,.97),bot,.18)*(.78+.32*fbm(uv*2.3+3.));c=mix(c,cc+sunC*.08,k);}
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`}));
skyMesh.frustumCulled=false;skyMesh.renderOrder=-1;scene.add(skyMesh);

/* ---------- zadania ---------- */
let CTX=null;const HOME=[-20,20.6];
const dist2=(p)=>p?Math.hypot(p[0]-P.x,p[1]-P.z):1e9;
function walk(x,z){if(Math.abs(x)>52||Math.abs(z)>62)return false;if(!onBridge(x,z)&&H(x,z)<WL+.12)return false;
 if(COL.some(([a,b,c,d])=>x>a-.4&&x<c+.4&&z>b-.4&&z<d+.4))return false;return TREES.every(t=>(t[0]-x)**2+(t[2]-z)**2>.36*t[3]);}
function findFree(x,z){for(let r=0;r<10;r+=.5)for(let k=0;k<12;k++){const a=k/12*Math.PI*2,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;if(walk(px,pz)&&!inFields(px,pz))return [px,pz];}return [x,z];}
const npcAt=id=>{const n=NPC.find(q=>q.id===id);return n?[n.g.position.x,n.g.position.z]:null;};
// strzały Sadahiry pod lasem (5, stałe miejsca na partię)
const ARW=[];{SEED=1180;const pts=[];for(let k=0;k<600&&pts.length<5;k++){const x=-30+rnd()*26,z=36+rnd()*9;if(walk(x,z)&&!onPath(x,z)&&pts.every(p=>Math.hypot(p[0]-x,p[1]-z)>4.5)&&Math.hypot(x+12,z-38)>3)pts.push([x,z]);}
 const shaft=new THREE.CylinderGeometry(.022,.022,.95,5),fl=new THREE.BoxGeometry(.01,.16,.07);
 pts.forEach((p,i)=>{const g=new THREE.Group();const m1=new THREE.Mesh(shaft,new THREE.MeshStandardMaterial({color:0xc8a070,roughness:.7}));g.add(m1);
  const f=new THREE.Mesh(fl,new THREE.MeshStandardMaterial({color:0xf4f0e6}));f.position.y=-.38;g.add(f);const f2=f.clone();f2.rotation.y=Math.PI/2;g.add(f2);
  const tip=new THREE.Mesh(new THREE.ConeGeometry(.04,.12,4),new THREE.MeshStandardMaterial({color:0x5a5a60,metalness:.6,roughness:.4}));tip.position.y=.53;g.add(tip);
  const ring=new THREE.Mesh(new THREE.RingGeometry(.45,.6,24),new THREE.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:.55,side:THREE.DoubleSide,fog:false}));ring.rotation.x=-Math.PI/2;ring.position.y=-.75;g.add(ring);
  g.rotation.z=.5;g.position.set(p[0],H(p[0],p[1])+.95,p[1]);g.visible=false;scene.add(g);ARW.push({p,g,i});});}
const nearestArrow=()=>{let b=null,bd=1e9;ARW.forEach(a=>{if(S.ar&(1<<a.i))return;const d=dist2(a.p);if(d<bd){bd=d;b=a.p;}});return b;};
// strzelnica: słomiane tarcze (mato) na łące
const RANGE={c:findFree(-1,29),T:[]};{
 const cv=document.createElement('canvas');cv.width=cv.height=128;const x2=cv.getContext('2d');[['#f4efe2',62],['#1a1612',52],['#f4efe2',40],['#1a1612',30],['#f4efe2',18],['#1a1612',8]].forEach(([c,r])=>{x2.fillStyle=c;x2.beginPath();x2.arc(64,64,r,0,7);x2.fill();});
 const mt=new THREE.CanvasTexture(cv);mt.encoding=THREE.sRGBEncoding;
 [[-3,7],[.6,8.5],[3.8,6.6]].forEach(([dx,dz])=>{const p=findFree(RANGE.c[0]+dx,RANGE.c[1]+dz),g=new THREE.Group();
  const bale=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.5,16),[new THREE.MeshStandardMaterial({color:0xd8b870,map:tex('grass',1,1)}),new THREE.MeshStandardMaterial({map:mt}),new THREE.MeshStandardMaterial({map:mt})]);
  bale.rotation.x=Math.PI/2;bale.position.y=1.2;bale.castShadow=true;g.add(bale);
  [-.35,.35].forEach(o=>{const l=new THREE.Mesh(new THREE.CylinderGeometry(.05,.06,1.2,6),new THREE.MeshStandardMaterial({color:0x7a5638}));l.position.set(o,.55,0);g.add(l);});
  g.position.set(p[0],H(p[0],p[1]),p[1]);g.lookAt(RANGE.c[0],g.position.y,RANGE.c[1]);g.visible=false;scene.add(g);RANGE.T.push({g,p,w:0});});}
const QD=[
 {t:'Porozmawiaj z ojcem przy polach ryżowych',tg:()=>npcAt('ojciec')},
 {t:'Podnieś zastawkę na rowie przy rzece',tg:()=>GATE.p},
 {t:'Idź do Sadahiry przed bramą dworu',tg:()=>npcAt('mentor')},
 {t:'Znajdź strzały Sadahiry pod lasem',tg:nearestArrow,n:()=>`${pop(S.ar)}/5`},
 {t:'Oddaj strzały Sadahirze',tg:()=>npcAt('mentor')},
 {t:'Trafiaj w słomiane tarcze na łące',tg:()=>RANGE.c,n:()=>`${S.hits}/3`},
 {t:'Zmierzcha. Wróć do domu',tg:()=>HOME},
 {t:'Dzień skończony. Wieś jest twoja do zwiedzania',tg:()=>null}];
const pop=m=>{let c=0;for(;m;m&=m-1)c++;return c;};
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('on'),2200);}
function qUI(){const q=QD[Math.min(S.q,QD.length-1)];$('qt').textContent=q.t+(q.n?' ('+q.n()+')':'');
 ARW.forEach(a=>a.g.visible=S.q===3&&!(S.ar&(1<<a.i)));RANGE.T.forEach(t=>t.g.visible=S.q>=5);
 if(GATE.m)GATE.m.position.y=S.gate?GATE.y0+.75:GATE.y0;if(window.HERO_BOW)HERO_BOW.visible=S.q>=5;}
function adv(msg){S.q++;toast(msg||'Zadanie wykonane');qUI();}
function QEV(e){if(e==='talk:ojciec'&&S.q===0)adv('Ojciec liczy na ciebie');else if(e==='talk:mentor'&&S.q===2)adv('Nowe zadanie: strzały');
 else if(e==='talk:mentor'&&S.q===4){adv('Sadahira daje ci łuk');}}
function useGate(){S.gate=true;adv('Woda płynie do pól');}
function shoot(){if(P.shoot>0)return;let best=null,bd=1e9;RANGE.T.forEach(t=>{const d=Math.hypot(t.p[0]-P.x,t.p[1]-P.z);if(d<bd){bd=d;best=t;}});if(!best)return;
 P.ry=Math.atan2(best.p[0]-P.x,best.p[1]-P.z);P.shoot=.55;
 const hit=Math.random()<(Math.hypot(P.vx,P.vz)>1?.35:.8)*(bd>16?.6:1);
 const a=new THREE.Group(),m=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.9,4),new THREE.MeshStandardMaterial({color:0xc8a070}));m.rotation.x=Math.PI/2;a.add(m);scene.add(a);
 const from=new THREE.Vector3(P.x,hero.position.y+1.5,P.z),to=new THREE.Vector3(best.p[0]+(hit?0:(Math.random()-.5)*2.4),H(best.p[0],best.p[1])+(hit?1.2:.1),best.p[1]+(hit?0:(Math.random()-.5)*1.5));
 FLY.push({a,from,to,t:0,T:Math.max(.25,from.distanceTo(to)/26),hit,tg:best});}
const FLY=[];
function goHome(){adv('Rozdział zakończony');S.time=21;}
function ctx(){if(S.talk)return null;if(nearN)return{t:'Rozmawiaj: '+nearN.n.split(' ').pop(),f:()=>talk(nearN)};
 if(S.q===1&&!S.gate&&dist2(GATE.p)<3.8)return{t:'Podnieś zastawkę',f:useGate};
 if(S.q===5&&dist2(RANGE.c)<13)return{t:'Strzał z łuku',f:shoot};
 if(S.q===6&&dist2(HOME)<3.2)return{t:'Odpocznij w domu',f:goHome};return null;}
function jump(){if(S.talk||P.h>0||P.roll>0)return;P.vy=6.4;P.h=.001;}
function roll(){if(S.talk||P.roll>0||P.h>0||P.st<.25)return;P.roll=.42;P.st-=.25;}
// znacznik celu nad miejscem zadania
const QM=new THREE.Mesh(new THREE.OctahedronGeometry(.32),new THREE.MeshBasicMaterial({color:0xffd34a,fog:false,transparent:true,opacity:.9}));QM.scale.y=1.5;scene.add(QM);
const HEART='<svg viewBox="0 0 32 30"><path d="M16 28 3 15C-1 10 2 3 8.5 3c3.4 0 5.6 2 7.5 4.6C17.9 5 20.1 3 23.5 3 30 3 33 10 29 15Z" fill="#e8484a" stroke="#fff3" stroke-width="1.5"/></svg>';
$('hp').innerHTML=HEART.repeat(3);

/* ---------- żywy świat: trawa, kwiaty, trzciny, kamienie, ptaki, dym, motyle, kury ---------- */
window.LIFE=(()=>{SEED=42;
 const tuft=(()=>{const Pp=[],Nn=[];for(let b=0;b<6;b++){const a=b*1.05+.3,r=.1,bx=Math.cos(a)*r,bz=Math.sin(a)*r,tx=bx*2.6,tz=bz*2.6,h=.32+(b%3)*.12,w=.045,px=-Math.sin(a)*w,pz=Math.cos(a)*w;
  Pp.push(bx-px,0,bz-pz,bx+px,0,bz+pz,tx,h,tz);for(let k=0;k<3;k++)Nn.push(0,1,0);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Pp,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));return g;})();
 const gM=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});sway(gM,'.35','0.');
 const GN=3600,grass=new THREE.InstancedMesh(tuft,gM,GN),gp=[];
 for(let k=0;k<20000&&gp.length<GN;k++){const x=-50+rnd()*76,z=-60+rnd()*120,h=H(x,z);if(h<.2||inFields(x,z)||onPath(x,z)||!walk(x,z)||Math.hypot(x-15,z-30)<11.5)continue;gp.push([x,h,z,.42+rnd()*.5,rnd()<.09?((rnd()*3)|0)+1:0]);}
 gp.forEach(([x,h,z,s,f],i)=>{dm.position.set(x,h-.02,z);dm.rotation.set(0,rnd()*6,0);dm.scale.set(s,f?s*.8:s,s);dm.updateMatrix();grass.setMatrixAt(i,dm.matrix);});grass.count=gp.length;scene.add(grass);
 const reedP=[];for(let k=0;k<5000&&reedP.length<420;k++){const x=-52+rnd()*86,z=rz(x)+(rnd()<.5?-1:1)*(2.4+rnd()*1.4),h=H(x,z);if(h<WL-.1||h>.6||Math.abs(x-BX)<2)continue;reedP.push([x,h,z,.8+rnd()*.7]);}
 const rM=new THREE.MeshLambertMaterial({color:0x8aa050,side:THREE.DoubleSide});sway(rM,'.12','0.');
 const reeds=new THREE.InstancedMesh(tuft,rM,reedP.length);reedP.forEach(([x,h,z,s],i)=>{dm.position.set(x,h,z);dm.rotation.set(0,rnd()*6,0);dm.scale.set(s*.8,s*3.4,s*.8);dm.updateMatrix();reeds.setMatrixAt(i,dm.matrix);});scene.add(reeds);
 const rockG=new THREE.IcosahedronGeometry(.5,1);{const p=rockG.attributes.position;for(let i=0;i<p.count;i++){const k=.8+.35*Math.abs(Math.sin(p.getX(i)*5.1+p.getZ(i)*3.3));p.setXYZ(i,p.getX(i)*k,p.getY(i)*k*.7,p.getZ(i)*k);}rockG.computeVertexNormals();}
 const rkP=[];for(let k=0;k<4000&&rkP.length<160;k++){const x=-52+rnd()*86;let z,h;if(rnd()<.6){z=rz(x)+(rnd()<.5?-1:1)*(1.8+rnd()*2.5);}else{z=-60+rnd()*120;if(!(x<-36||z>46))continue;}h=H(x,z);if(inFields(x,z)||onPath(x,z)||Math.abs(x-BX)<2.5)continue;rkP.push([x,h,z,.4+rnd()*1.1]);}
 const rocks=new THREE.InstancedMesh(rockG,new THREE.MeshStandardMaterial({color:0x9a968c,map:tex('stone',1,1),roughness:.95}),rkP.length);
 rkP.forEach(([x,h,z,s],i)=>{dm.position.set(x,h+.05*s,z);dm.rotation.set(rnd(),rnd()*6,rnd()*.4);dm.scale.set(s,s,s);dm.updateMatrix();rocks.setMatrixAt(i,dm.matrix);});rocks.castShadow=rocks.receiveShadow=true;scene.add(rocks);
 const FLOW=[0,0xf4f0f0,0xf2d04a,0xb898e0];
 function season(){const p=PAL[S.season],c=new THREE.Color(),a=new THREE.Color(p.g),b=new THREE.Color(p.g2);
  gp.forEach(([x,h,z,s,f],i)=>{if(f&&S.season<2)c.setHex(FLOW[f]);else{c.copy(a).lerp(b,(i%7)/7);c.offsetHSL(0,.04,.04);}grass.setColorAt(i,c);});grass.instanceColor.needsUpdate=true;
  grass.visible=S.season!==3;rM.color.setHex(S.season===2?0xb8a050:S.season===3?0xa8a490:0x8aa050);}
 // ptaki
 const birds=[];const wG=new THREE.BufferGeometry();wG.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.18,0,0,-.12,.7,0,-.05],3));wG.computeVertexNormals();
 const bM=new THREE.MeshBasicMaterial({color:0x2a2a30,side:THREE.DoubleSide});
 for(let i=0;i<9;i++){const g=new THREE.Group(),w1=new THREE.Mesh(wG,bM),w2=new THREE.Mesh(wG,bM);w2.scale.x=-1;g.add(w1,w2);scene.add(g);birds.push({g,w1,w2,c:[-20+rnd()*50,-20+rnd()*70],r:8+rnd()*14,h:14+rnd()*10,v:.25+rnd()*.25,ph:rnd()*6});}
 // dym z otworów dymnych chat
 const smT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
 const SM=[];HUTS.forEach(({g,s},hi)=>{const n=14,geo=new THREE.BufferGeometry(),ps=new Float32Array(n*3);geo.setAttribute('position',new THREE.BufferAttribute(ps,3));
  const pts=new THREE.Points(geo,new THREE.PointsMaterial({map:smT,size:1.8,transparent:true,opacity:.32,depthWrite:false,color:0xe8e4dc}));pts.frustumCulled=false;scene.add(pts);
  SM.push({pts,ps,n,o:[g.position.x+1.15*s,g.position.y+3.3*s,g.position.z],ph:hi*1.7});});
 // motyle i ważki
 const FL=[];const fG=new THREE.PlaneGeometry(.22,.16);for(let i=0;i<16;i++){const dragon=i>=10,m=new THREE.MeshBasicMaterial({color:dragon?0x6ad0e0:[0xfff6d0,0xffd84a,0xffffff,0xf0a8d0][i%4],side:THREE.DoubleSide,fog:true});
  const g=new THREE.Group(),a1=new THREE.Mesh(fG,m),a2=new THREE.Mesh(fG,m);a1.position.x=.11;a2.position.x=-.11;g.add(a1,a2);scene.add(g);
  const base=dragon?TILES[(i*5)%TILES.length]:[-25+rnd()*30,14+rnd()*24];FL.push({g,a1,a2,b:base,ph:rnd()*9,dragon});}
 // kury przy domu
 const HENS=[];for(let i=0;i<5;i++){const g=new THREE.Group(),wm=new THREE.MeshStandardMaterial({color:i===2?0x9a5a30:0xf2ece0,roughness:.9});
  const body=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),wm);body.scale.set(.8,.85,1.2);body.position.y=.28;g.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),wm);head.position.set(0,.5,.17);g.add(head);
  const comb=new THREE.Mesh(new THREE.BoxGeometry(.03,.07,.1),new THREE.MeshStandardMaterial({color:0xd8282a}));comb.position.set(0,.6,.17);g.add(comb);
  const beak=new THREE.Mesh(new THREE.ConeGeometry(.03,.08,4),new THREE.MeshStandardMaterial({color:0xe8b030}));beak.rotation.x=Math.PI/2;beak.position.set(0,.49,.27);g.add(beak);
  const tail=new THREE.Mesh(new THREE.ConeGeometry(.1,.2,5),wm);tail.rotation.x=-.8;tail.position.set(0,.42,-.22);g.add(tail);
  g.traverse(m=>{if(m.isMesh)m.castShadow=true;});const p=findFree(-19+rnd()*4,22.5+rnd()*2);g.position.set(p[0],H(p[0],p[1]),p[1]);scene.add(g);HENS.push({g,head,t:[p[0],p[1]],w:rnd()*2});}
 function tick(dt,now){const t=now/1000;
  birds.forEach(b=>{const a=t*b.v+b.ph;b.g.position.set(b.c[0]+Math.cos(a)*b.r,b.h+Math.sin(a*1.7)*1.2,b.c[1]+Math.sin(a)*b.r);b.g.rotation.y=-a;const f=Math.sin(t*9+b.ph)*.6;b.w1.rotation.z=f;b.w2.rotation.z=-f;});
  const dayish=S.time>5&&S.time<20;
  SM.forEach(m=>{for(let i=0;i<m.n;i++){const k=((t*.18+i/m.n+m.ph)%1);m.ps[i*3]=m.o[0]+Math.sin(k*5+i)*.4+k*1.6;m.ps[i*3+1]=m.o[1]+k*4.5;m.ps[i*3+2]=m.o[2]+Math.cos(k*4+i)*.3;}m.pts.geometry.attributes.position.needsUpdate=true;});
  FL.forEach(f=>{const a=t*(f.dragon?.9:.45)+f.ph;f.g.visible=dayish&&S.season<3;f.g.position.set(f.b[0]+Math.sin(a)*2.6+Math.sin(a*2.3)*.6,H(f.b[0],f.b[1])+(f.dragon?.9:.6)+Math.sin(a*3.1)*.3,f.b[1]+Math.cos(a*.8)*2.2);
   f.g.rotation.y=a;const w=Math.sin(t*(f.dragon?40:14)+f.ph)*.9;f.a1.rotation.y=w;f.a2.rotation.y=-w;});
  HENS.forEach(h=>{const g=h.g,dx=h.t[0]-g.position.x,dz=h.t[1]-g.position.z,d=Math.hypot(dx,dz);
   if(Math.hypot(P.x-g.position.x,P.z-g.position.z)<1.6){h.t=findFree(g.position.x+(g.position.x-P.x)*2,g.position.z+(g.position.z-P.z)*2);h.w=0;}
   if(h.w>0){h.w-=dt;h.head.position.y=.5-Math.max(0,Math.sin(t*9+g.id))*.18;}
   else if(d>.15){const v=Math.hypot(P.x-g.position.x,P.z-g.position.z)<3?2.6:.9,nx=g.position.x+dx/d*v*dt,nz=g.position.z+dz/d*v*dt;if(walk(nx,nz)){g.position.x=nx;g.position.z=nz;}else h.t=[g.position.x,g.position.z];g.rotation.y=Math.atan2(dx,dz);g.position.y=H(g.position.x,g.position.z)+Math.abs(Math.sin(t*12))*.04;}
   else{h.w=1+Math.random()*3;const p=findFree(-19+Math.random()*5,22+Math.random()*3.5);h.t=p;}});
  FLY.forEach((f,i)=>{if(f.done)return;f.t+=dt/f.T;const k=Math.min(1,f.t);const p=f.from.clone().lerp(f.to,k);p.y+=Math.sin(k*Math.PI)*.8;f.a.position.copy(p);
   const nx=f.from.clone().lerp(f.to,Math.min(1,k+.02));nx.y+=Math.sin(Math.min(1,k+.02)*Math.PI)*.8;f.a.lookAt(nx);
   if(k>=1){f.done=true;if(f.hit){f.tg.w=.5;S.hits++;toast(S.hits>=3?'Trzecie trafienie!':'Trafienie! '+S.hits+'/3');if(S.hits>=3&&S.q===5){S.time=Math.max(S.time,17.7);setTimeout(()=>adv('Sadahira kiwa głową'),900);}qUI();}else toast('Pudło');}});
  RANGE.T.forEach(r=>{if(r.w>0){r.w-=dt;r.g.rotation.z=Math.sin(r.w*40)*r.w*.3;}else r.g.rotation.z=0;});
  // strzały do zebrania
  if(S.q===3)ARW.forEach(a=>{if(S.ar&(1<<a.i))return;a.g.rotation.y=t*1.8;a.g.position.y=H(a.p[0],a.p[1])+.95+Math.sin(t*2.5+a.i)*.12;
   if(Math.hypot(a.p[0]-P.x,a.p[1]-P.z)<1.2){S.ar|=1<<a.i;a.g.visible=false;const n=pop(S.ar);toast('Strzała '+n+'/5');if(n>=5)adv('Wszystkie strzały znalezione');qUI();}});
  // znacznik zadania
  const q=QD[Math.min(S.q,QD.length-1)],tg=q.tg();QM.visible=!!tg&&!S.talk;if(tg){const yy=H(tg[0],tg[1]);QM.position.set(tg[0],yy+(NPC.some(n=>Math.hypot(n.g.position.x-tg[0],n.g.position.z-tg[1])<.1)?2.9:2.2)+Math.sin(t*2.4)*.15,tg[1]);QM.rotation.y=t*1.5;}
  $('st').style.width=(P.st*100).toFixed(0)+'%';skyMesh.position.copy(cam.position);}
 return {season,tick,grass,birds};})();
LIFE.season();qUI();
