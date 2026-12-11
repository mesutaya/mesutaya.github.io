/* ---------- modele z Blendera (glTF osadzony; źródło: zrodla/modele.py, tekstury: zrodla/tekstury.py) ---------- */
const GLB={swiat:"%%SWIAT%%"};
window.__MODELE='ładowanie';
if(THREE.GLTFLoader){const gl=new THREE.GLTFLoader();
 const buf=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer;};
 const prep=(root,cb)=>root.traverse(o=>{if(!o.isMesh)return;const n=o.material.name||'';
  if(n==='glow'){o.material=new THREE.MeshLambertMaterial({color:0x2a2016,emissive:0xffb347,emissiveIntensity:0});}
  else if(n.startsWith('roof')){o.material=o.material.clone();if(o.material.map){o.material.userData.tex=1;o.material.userData.map0=o.material.map;o.material.userData.col0=o.material.color.clone();}}
  o.material.name=n;o.material.side=THREE.DoubleSide;o.castShadow=o.receiveShadow=true;if(cb)cb(o,n);});
 const drop=list=>{const dead=new Set();list.forEach(o=>o.traverse(m=>dead.add(m)));
  for(let i=roofs.length-1;i>=0;i--)if(dead.has(roofs[i][0]))roofs.splice(i,1);
  for(let i=wins.length-1;i>=0;i--)if(dead.has(wins[i]))wins.splice(i,1);};
 gl.parse(buf(GLB.swiat),'',G=>{try{const W=G.scene,ch=W.getObjectByName('chata'),dw=W.getObjectByName('dwor'),bo=W.getObjectByName('bohater');
  HUTS.forEach(({g,s,home})=>{drop(g.children.slice());g.clear();const m=ch.clone(true);m.position.set(0,0,0);m.scale.setScalar(s);
   prep(m,(o,n)=>{if(n==='roof_thatch'){if(home)o.material.userData.col0.multiplyScalar(1.12);roofs.push([o,home]);}if(n==='glow')wins.push(o);});g.add(m);});
  drop(MANOR.old);MANOR.old.forEach(o=>scene.remove(o));
  dw.position.set(MANOR.cx,H(MANOR.cx,MANOR.cz),MANOR.cz);prep(dw,(o,n)=>{if(n==='roof_board')roofs.push([o,'hall']);if(n==='roof_thatch')roofs.push([o,false]);});scene.add(dw);
  const yumi=()=>{const c=new THREE.QuadraticBezierCurve3(new THREE.Vector3(0,-.75,0),new THREE.Vector3(0,.4,-.32),new THREE.Vector3(0,1.5,0));
   return new THREE.Mesh(new THREE.TubeGeometry(c,18,.017,5),new THREE.MeshStandardMaterial({color:0x4a2a18,roughness:.6}));};
  const black=new THREE.MeshStandardMaterial({color:0x1a1614,roughness:.7});
  function makeHero(o){o=o||{};const b=bo.clone(true),g=new THREE.Group(),piv=n=>{const x=b.getObjectByName(n),p=new THREE.Group();p.position.copy(x.position);x.position.set(0,0,0);p.add(x);g.add(p);return p;};
   const L1=piv('h_legR'),L2=piv('h_legL'),A1=piv('h_armR'),A2=piv('h_armL');const body=b.getObjectByName('h_body');body.position.set(0,0,0);g.add(body);
   g.traverse(m=>{if(!m.isMesh)return;m.castShadow=m.receiveShadow=true;const n=m.material.name;if((n==='hemp'&&o.top)||(n==='indigo'&&o.low)){m.material=m.material.clone();m.material.color.setHex(n==='hemp'?o.top:o.low);}});
   if(o.eb){const e=new THREE.Mesh(new THREE.CylinderGeometry(.1,.19,.44,12),black);e.position.set(0,2.24,-.04);e.rotation.x=-.25;e.castShadow=true;g.add(e);}
   if(o.long){const k=new THREE.Mesh(new THREE.BoxGeometry(.26,.75,.08),black);k.position.set(0,1.55,-.22);g.add(k);}
   if(o.bow){const y=yumi();y.position.set(.2,1.15,-.27);y.rotation.z=.3;g.add(y);g.userData.bow=y;}
   if(o.staff){const st=new THREE.Mesh(new THREE.CylinderGeometry(.025,.03,1.9,6),new THREE.MeshStandardMaterial({color:0x8a6a44}));st.position.set(.5,.95,.12);g.add(st);}
   g.rotation.order='YXZ';g.scale.setScalar(o.s||1);g.userData=Object.assign(g.userData,{L1,L2,A1,A2,ph:Math.random()*6});scene.add(g);return g;}
  // bohater
  const g=makeHero({bow:1});window.HERO_BOW=g.userData.bow;g.scale.setScalar(.92);g.position.copy(hero.position);g.rotation.y=hero.rotation.y;scene.remove(hero);hero=g;
  // rodzina i mentor w tym samym stylu
  const LOOK={ojciec:{top:0x8a7652,low:0x5c4c38,eb:1},matka:{top:0xa85868,low:0x7a4252,long:1},mentor:{top:0x76766a,low:0x3e3e38,eb:1,bow:1},brat:{top:0x6e9a58,low:0x4a6a40,s:.72}};
  NPC.forEach(n=>{const lk=LOOK[n.id];if(!lk)return;const ng=makeHero(lk);ng.position.copy(n.g.position);ng.rotation.y=n.g.rotation.y;scene.remove(n.g);n.g=ng;});
  NPC.find(n=>n.id==='ojciec').Lq={0:['Woda w rowie stoi. Jak nikt nie podniesie zastawki przy rzece, pola II i III wyschną do lata.','Idź i podnieś ją. Zaplanuj drogę, zanim ruszysz. To twoja odpowiedzialność, nie moja.']};
  NPC.find(n=>n.id==='mentor').Lq={2:['Zgubiłem strzały pod lasem, kiedy goniłem zająca. Pięć. Każda warta więcej niż twoje sandały.','Znajdź je, zanim zrobi się ciemno. Patrz pod nogi, nie w chmury.'],
   4:['Pięć. Wszystkie całe. Dobrze.','Weź ten stary łuk. Na łące stoją słomiane tarcze. Łuk to oddech, nie siła ramienia. Stań spokojnie, zanim puścisz cięciwę.']};
  // mieszkańcy wsi
  const VILL=[
   {id:'tobei',n:'Sąsiad Tōbei',top:0x8a7a5a,low:0x4a5a6a,eb:1,route:[[-8,20],[-2,17.5],[4,21],[-4,27],[-12,23.5]],L:['Ziemia przy rzece jest w tym roku dobra. Gdyby tylko było więcej rąk.','Mówią, że wojownicy z Izu zbierają ludzi. Nie wiem, co z tego będzie.']},
   {id:'ume',n:'Sąsiadka Ume',top:0xb06a58,low:0x7a5a4a,long:1,route:[[-27,31],[-20,34.5],[-13,33],[-18,29]],L:['Widziałeś mojego koguta? Znowu uciekł pod dwór.']},
   {id:'gonsuke',n:'Chłop Gonsuke',top:0x9a8a6a,low:0x5a6a7a,eb:1,work:[-21,-33],L:['Nie stawaj na grobli, bo się osunie.']},
   {id:'tama',n:'Chłopka Tama',top:0x8a6a8a,low:0x5a5a6a,long:1,work:[-3,-24],L:['Śpiewaj ze mną. Przy pieśni sadzenie idzie szybciej.']},
   {id:'yohei',n:'Chłop Yohei',top:0x8a9a7a,low:0x4a5a4a,eb:1,work:[6,-33],L:['Zarządca liczy każdy snop. Każdy.']},
   {id:'sato',n:'Dziewczynka Sato',top:0xd0806a,low:0xa86a5a,long:1,s:.64,run:1,route:[[-15,21],[-22,16],[-26,21.5],[-20,27]],L:['Ganiam kurę! Pomożesz mi?']},
   {id:'mnich',n:'Wędrowny mnich',top:0x707070,low:0x5c5c5c,staff:1,route:[[-20,8],[0,10],[14,14],[22,42],[8,34],[-8,12]],L:['Namu Amida Butsu. Droga do chramu prowadzi przez wzgórze.','Wojna idzie ze wschodu. Pilnuj rodziny, chłopcze.']},
   {id:'straz',n:'Strażnik przy bramie',top:0x5a4a3a,low:0x3a3a3a,eb:1,bow:1,at:[17.4,18.6],L:['Bez wezwania pana nie wchodzisz.']}];
  const angL=(a,b,k)=>{let d=b-a;d=Math.atan2(Math.sin(d),Math.cos(d));return a+d*k;};
  function updV(n,dt,now){const g=n.g,u=g.userData;
   if(S.talk===n){animate(g,0,0);g.rotation.x=0;return;}
   if(n.work){const t=now/1000+n.ph;g.rotation.x=.42+.1*Math.sin(t*1.8);u.A1.rotation.x=-1.1+.5*Math.sin(t*1.8);u.A2.rotation.x=-1.1+.5*Math.sin(t*1.8+1.3);
    if(Math.sin(t*.25)>.995){n.wk=(n.wk||0)+.4;}g.position.set(n.work[0]+Math.sin((n.wk||0))*2,.3,n.work[1]+Math.cos((n.wk||0)*.7)*2);return;}
   if(n.at){g.position.y=H(g.position.x,g.position.z);g.rotation.y=angL(g.rotation.y,Math.atan2(P.x-g.position.x,P.z-g.position.z),Math.hypot(P.x-g.position.x,P.z-g.position.z)<6?dt*3:0);return;}
   const [tx,tz]=n.route[n.wi],dx=tx-g.position.x,dz=tz-g.position.z,d=Math.hypot(dx,dz);
   if(n.wait>0){n.wait-=dt;animate(g,0,0);u.ph*=.9;return;}
   if(d<.4){n.wi=(n.wi+1)%n.route.length;n.wait=n.run?.3:1+Math.random()*3;return;}
   const v=n.run?2.8:1.25,nx=g.position.x+dx/d*v*dt,nz=g.position.z+dz/d*v*dt;
   if(walk(nx,nz)&&Math.hypot(nx-P.x,nz-P.z)>.9){g.position.x=nx;g.position.z=nz;n.stuck=0;}else if((n.stuck=(n.stuck||0)+dt)>1.2){n.wi=(n.wi+1)%n.route.length;n.stuck=0;}
   g.position.y=H(g.position.x,g.position.z);g.rotation.y=angL(g.rotation.y,Math.atan2(dx,dz),Math.min(1,dt*6));animate(g,v,dt);}
  VILL.forEach(v=>{const p=v.at||(v.work?[v.work[0],v.work[1]]:findFree(v.route[0][0],v.route[0][1]));const vg=makeHero(v);vg.position.set(p[0],v.work?.3:H(p[0],p[1]),p[1]);
   NPC.push({id:v.id,n:v.n,g:vg,L:v.L,upd:updV,route:v.route,work:v.work,at:v.at,run:v.run,wi:0,wait:0,ph:Math.random()*9});});
  scene.add(G.scene);G.scene.visible=false;applySeason();qUI();window.__MODELE='ok';
 }catch(e){window.__MODELE='błąd';console.warn('Modele glTF: błąd',e);}},e=>{window.__MODELE='błąd';console.warn('Modele glTF: zostają klocki',e);});}
