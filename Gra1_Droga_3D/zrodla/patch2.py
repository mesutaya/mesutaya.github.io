# Przebudowa „Ziemia i Łuk: Droga" v2: światło, teren, las, życie, ruch w stylu action-adventure, zadania.
import base64, re, sys
SRC, DST = sys.argv[1], sys.argv[2]
s = open(SRC, encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    n = s.count(a)
    assert n == cnt, (a[:90], n)
    s = s.replace(a, b)
def b64(p, mime): return f'data:{mime};base64,' + base64.b64encode(open(p, 'rb').read()).decode()

# ---------- 0. zarządzanie kolorem: hex = sRGB → liniowo (jak w nowszym three.js)
rep('<script src="three.min.js"></script>',
    '<script src="three.min.js"></script>\n<script>{const f=THREE.Color.prototype.setHex;THREE.Color.prototype.setHex=function(h){f.call(this,h);return this.convertSRGBToLinear();};}</script>')

# ---------- 1. renderer, mgła, światła
rep("R.setPixelRatio(Math.min(devicePixelRatio,1.6));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;",
    "R.setPixelRatio(Math.min(devicePixelRatio,1.6));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.9;")
rep("scene.fog=new THREE.Fog(0x8ec5e8,40,150);", "scene.fog=new THREE.Fog(0x9fd0f0,50,190);")
rep("const hemi=new THREE.HemisphereLight(0xcfe6ff,0x4a5a2a,.6);", "const hemi=new THREE.HemisphereLight(0xd8ecff,0x6a6a3a,.9);")
rep("sun.shadow.mapSize.set(1024,1024);", "sun.shadow.mapSize.set(2048,2048);")

# ---------- 2. paleta (jaśniejsza, nasycona) + tekstury osadzone + pomocnicze
s = re.sub(r"const PAL=\[\n.*?\}\];", """const PAL=[
 {g:0x8fbf58,g2:0x74a848,ta:0x8ac4d2,rice:0xa8dc70,rs:.45,tr:[0x7ab04e,0xf6c6d6,0x6ca048],roof:0x8a6a32},
 {g:0x6fae40,g2:0x5a9838,ta:0x6aae48,rice:0x7cc450,rs:1,tr:[0x5e9e3e,0x4c8c3a,0x6eb04c],roof:0x86662f},
 {g:0xb8a85a,g2:0xa0904a,ta:0xcfa844,rice:0xe2bc44,rs:1,tr:[0xd86a2c,0xeaa63c,0xb04a2c],roof:0x7d5e2b},
 {g:0xeef0f2,g2:0xdcdee2,ta:0xd8e2e8,rice:0xa89a78,rs:.25,tr:[0x3a4a3c,0xf2f4f4,0x46564a],roof:0xeeece6}];""", s, count=1, flags=re.S)
TX = {k: b64(f'/home/claude/tex/{k}_col.jpg', 'image/jpeg') for k in ['grass', 'leaves', 'snow', 'stone', 'wood']}
helpers = """
/* ---------- tekstury i pomocnicze (v2) ---------- */
const TXD=%s;
const TLD=new THREE.TextureLoader(),TXC={};
function tex(k,rx,ry){const t=TLD.load(TXD[k]);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=4;t.repeat.set(rx||1,ry||rx||1);return t;}
const UT={value:0};
function sway(mat,amp,off){mat.onBeforeCompile=sh=>{sh.uniforms.uT=UT;sh.vertexShader='uniform float uT;\\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\\n#ifdef USE_INSTANCING\\n vec2 wp=instanceMatrix[3].xz;\\n#else\\n vec2 wp=vec2(0.);\\n#endif\\n float sw=sin(uT*1.6+wp.x*.31+wp.y*.23)+.45*sin(uT*2.9+wp.x*.8);\\n float wgt=max(position.y+'+off+',0.)*'+amp+';\\n transformed.x+=sw*wgt;transformed.z+=sw*wgt*.6;');};mat.customProgramCacheKey=()=>'sw'+amp+off;}
function mergeG(list){const gs=list.map(g=>g.index?g.toNonIndexed():g);let n=0;gs.forEach(g=>n+=g.attributes.position.count);
 const pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2);let o=0;
 gs.forEach(g=>{pos.set(g.attributes.position.array,o*3);nor.set(g.attributes.normal.array,o*3);if(g.attributes.uv)uv.set(g.attributes.uv.array,o*2);o+=g.attributes.position.count;});
 const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(pos,3));r.setAttribute('normal',new THREE.BufferAttribute(nor,3));r.setAttribute('uv',new THREE.BufferAttribute(uv,2));return r;}
function blob(r,x,y,z,sd){const g=new THREE.SphereGeometry(r,12,9),p=g.attributes.position;for(let i=0;i<p.count;i++){const vx=p.getX(i),vy=p.getY(i),vz=p.getZ(i),k=1+.14*Math.sin(vx*3.1+sd)*Math.cos(vz*2.7+sd*1.7)+.09*Math.sin(vy*4.3+sd*.5);p.setXYZ(i,vx*k+x,vy*k*.85+y,vz*k+z);}g.computeVertexNormals();return g;}
let SEED=7;const rnd=()=>(SEED=(SEED*16807)%%2147483647)/2147483647;
""" % ('{' + ','.join(f'{k}:"{v}"' for k, v in TX.items()) + '}')
rep("// teren\n", helpers + "// teren\n")

# ---------- 3. teren: wzgórza, wzgórze chramu, gładki grunt z fakturą trawy
rep(" if(inFields(x,z))h=.3;\n",
    " h+=1.7*Math.max(0,Math.sin(x*.045+.6)*Math.sin(z*.05+2.1))*sm(18,30,Math.hypot(x+12,z-24));\n h+=3.4*Math.exp(-((x-25)**2+(z-50)**2)/160);\n if(inFields(x,z))h=.3;\n")
rep("new THREE.MeshPhongMaterial({vertexColors:true,flatShading:true,shininess:2,specular:0x0a0a0a})",
    "new THREE.MeshStandardMaterial({vertexColors:true,map:tex('grass',TW/3.2,TD/3.2),roughness:1})")
rep("const gm=add(", "ground.computeVertexNormals();const gm=add(")
# woda
rep("new THREE.MeshPhongMaterial({color:0x3f7ea2,shininess:90,specular:0x9ccbe0,transparent:true,opacity:.88,flatShading:true})",
    "new THREE.MeshStandardMaterial({color:0x3aa0c8,roughness:.12,metalness:.15,transparent:true,opacity:.84})")

# ---------- 4. las: korony z kęp liści, cedry, wiatr
a = s.index("const trunk=new THREE.InstancedMesh(")
b = s.index("function paintTrees()")
b2 = s.index("\n", b)
s = s[:a] + """const isCon=TREES.map((T,i)=>{const d=T[0]<-34||T[2]<-50||(T[2]>44&&T[0]<-5);return ((i*7919)%10)<(d?6:1);});
const BI=[],CI=[];TREES.forEach((T,i)=>(isCon[i]?CI:BI).push(i));
const crGeo=mergeG([blob(1.15,0,0,0,1),blob(.85,.78,.3,.3,2),blob(.82,-.62,.42,-.42,3),blob(.72,.12,.95,-.1,4),blob(.6,-.2,.2,.8,5)]);
const coGeo=mergeG([new THREE.ConeGeometry(1.25,1.9,9).translate(0,0,0),new THREE.ConeGeometry(1.0,1.7,9).translate(0,.95,0),new THREE.ConeGeometry(.7,1.5,9).translate(0,1.85,0)]);
const crM=new THREE.MeshStandardMaterial({map:tex('leaves',2,2),roughness:.85});sway(crM,'.045','1.4');
const coM=new THREE.MeshStandardMaterial({map:tex('leaves',1.5,3),roughness:.9});sway(coM,'.025','1.0');
const trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.15,.3,2.4,7),new THREE.MeshStandardMaterial({color:0x7a5638,map:tex('wood',1,2),roughness:.9}),TREES.length);
const crown=new THREE.InstancedMesh(crGeo,crM,BI.length),coni=new THREE.InstancedMesh(coGeo,coM,CI.length);
trunk.castShadow=crown.castShadow=coni.castShadow=true;crown.receiveShadow=coni.receiveShadow=true;
TREES.forEach(([x,h,z,s],i)=>{dm.rotation.set(0,i,0);dm.scale.set(s,s,s);dm.position.set(x,h+1.1*s,z);dm.updateMatrix();trunk.setMatrixAt(i,dm.matrix);});
BI.forEach((i,k)=>{const [x,h,z,s]=TREES[i];dm.rotation.set(0,i*1.7,0);dm.position.set(x,h+2.7*s,z);dm.scale.set(s*1.08,s*1.12,s*1.08);dm.updateMatrix();crown.setMatrixAt(k,dm.matrix);});
CI.forEach((i,k)=>{const [x,h,z,s]=TREES[i];dm.rotation.set(0,i,0);dm.position.set(x,h+1.5*s,z);dm.scale.set(s*1.1,s*1.7,s*1.1);dm.updateMatrix();coni.setMatrixAt(k,dm.matrix);});
scene.add(trunk,crown,coni);
function paintTrees(){const t=PAL[S.season].tr,c=new THREE.Color();BI.forEach((i,k)=>{c.setHex(t[TREES[i][4]]);c.offsetHSL(0,.04,((i%5)-2)*.02);crown.setColorAt(k,c);});crown.instanceColor.needsUpdate=true;
 CI.forEach((i,k)=>{c.setHex(S.season===3?0x41584a:0x2f6a3c);c.offsetHSL(0,0,((i%4)-1.5)*.015);coni.setColorAt(k,c);});coni.instanceColor.needsUpdate=true;}""" + s[b2:]

# ---------- 5. zastawka jako obiekt
rep("add(new THREE.Mesh(new THREE.BoxGeometry(1.8,1,.3),wood),-33,.2,rz(-33)-5);}",
    "GATE.m=add(new THREE.Mesh(new THREE.BoxGeometry(1.8,1,.3),wood),-33,.2,rz(-33)-5);}")
rep("// kładka i zastawka", "const GATE={p:[-33,rz(-33)-5],y0:.2};\n// kładka i zastawka")

# ---------- 6. sezony: śnieg jako tekstura na dachach z fakturą
rep(" roofs.forEach(([m,h])=>m.material.color.setHex(S.season===3?0xeeece6:h==='hall'?0x3f2f26:h?0xa9862f:p.roof));",
    """ roofs.forEach(([m,h])=>{const mt=m.material;if(mt.userData.tex){const w=S.season===3;mt.map=w?SNOWR:mt.userData.map0;mt.color.copy(w?C_SNOW:mt.userData.col0);mt.needsUpdate=true;}else mt.color.setHex(S.season===3?0xeeece6:h==='hall'?0x3f2f26:h?0xa9862f:p.roof);});
 if(window.LIFE)LIFE.season();""")
rep("const SKY=[", "const SNOWR=tex('snow',1,1),C_SNOW=new THREE.Color(0xffffff);\nconst SKY=[")
rep("const SKY=[[0,0x0b1328],[4.5,0x1b2340],[6,0xe0956a],[8,0x9cc8e6],[16,0x8ec5e8],[18.3,0xe8915c],[19.6,0x2a2c4c],[24,0x0b1328]];",
    "const SKY=[[0,0x0b1328],[4.5,0x1b2340],[6,0xf0a070],[8,0xa8d8f4],[16,0x9fd0f0],[18.3,0xf09a60],[19.6,0x2a2c4c],[24,0x0b1328]];")
# światło dnia: mocniejsze słońce pod ACES, kopuła nieba
rep("sun.intensity=.15+day*1.05;sun.color.setHex(up<.25?0xffb27a:0xfff1d8);hemi.intensity=.22+day*.5;",
    "sun.intensity=.2+day*2.1;sun.color.setHex(up<.25?0xffb27a:0xfff0d6);hemi.intensity=.3+day*.7;")
rep(" const night=1-sm(-.05,.2,up);",
    " if(window.SKYU){SKYU.bot.value.copy(sky);SKYU.top.value.copy(sky).multiplyScalar(.62);SKYU.top.value.b=Math.min(1,SKYU.top.value.b*1.25);SKYU.sunD.value.set(Math.cos(a),Math.max(up,-.2),.4);SKYU.sunC.value.copy(sun.color).multiplyScalar(Math.max(0,up));SKYU.cl.value=.35+day*.65;}\n const night=1-sm(-.05,.2,up);")
# minimapa: z liniowych z powrotem do sRGB
rep("  im.data[k]=col.r*255;", "  col.convertLinearToSRGB();im.data[k]=col.r*255;")

# ---------- 7. HUD: serca, wytrzymałość, zadanie, przyciski, komunikaty
rep('<button class="hud" id="run" aria-pressed="false">Bieg</button>',
    '''<button class="hud" id="run" aria-pressed="false" style="display:none">Bieg</button>
<div class="hud" id="hp"></div><div class="hud" id="stw"><i id="st"></i></div>
<div class="hud" id="qst"><small>Zadanie</small><span id="qt"></span></div>
<button class="hud bt" id="jump">Skok</button><button class="hud bt" id="roll">Unik</button>
<div class="hud" id="toast"></div>''')
rep('<div class="hud" id="hint">Lewa strona: chodzenie · prawa strona: obrót kamery · klawiatura: WASD, Shift, E</div>',
    '<div class="hud" id="hint">Lewa strona: chodzenie (mocniej = bieg) · prawa: kamera · klawiatura: WASD, Shift, Spacja skok, Q unik, E akcja</div>')
rep("button:focus-visible{", """#tl{top:calc(52px + env(safe-area-inset-top))}
#hp{top:calc(10px + env(safe-area-inset-top));left:calc(12px + env(safe-area-inset-left));display:flex;gap:4px}
#hp svg{width:30px;height:28px;filter:drop-shadow(0 2px 2px rgba(0,0,0,.45))}
#stw{top:calc(42px + env(safe-area-inset-top));left:calc(14px + env(safe-area-inset-left));width:96px;height:6px;border-radius:3px;background:rgba(0,0,0,.35);overflow:hidden}
#st{display:block;height:100%;width:100%;background:linear-gradient(90deg,#7fd36a,#d7f08a);border-radius:3px}
#qst{top:calc(132px + env(safe-area-inset-top));right:calc(10px + env(safe-area-inset-right));max-width:190px;background:rgba(12,10,8,.55);border-left:3px solid var(--acc);border-radius:8px;padding:6px 9px;font-size:13px;line-height:1.3}
#qst small{display:block;color:var(--acc);font-weight:700;font-size:11px}
.bt{bottom:calc(100px + env(safe-area-inset-bottom));pointer-events:auto;width:62px;height:62px;border-radius:50%;border:2px solid rgba(244,236,220,.55);background:rgba(12,10,8,.5);color:var(--ink);font-weight:800;font-size:13px}
#jump{right:calc(16px + env(safe-area-inset-right))}#roll{right:calc(88px + env(safe-area-inset-right));bottom:calc(60px + env(safe-area-inset-bottom))}#hint{bottom:calc(8px + env(safe-area-inset-bottom));font-size:12px}
#act{bottom:calc(176px + env(safe-area-inset-bottom))}
#toast{top:30%;left:50%;transform:translate(-50%,-50%);background:rgba(16,13,10,.85);border:1px solid var(--acc);color:var(--ink);padding:10px 16px;border-radius:12px;font:700 17px Georgia,serif;opacity:0;transition:opacity .4s;text-align:center}
#toast.on{opacity:1}
button:focus-visible{""")

# ---------- 8. sterowanie: skok, unik, akcja kontekstowa
rep("const K={};addEventListener('keydown',e=>{K[e.code]=1;if(e.code==='KeyE')interact();",
    "const K={};addEventListener('keydown',e=>{K[e.code]=1;if(e.code==='KeyE')interact();if(e.code==='Space')jump();if(e.code==='KeyQ'||e.code==='ControlLeft')roll();")
rep("$('act').addEventListener('click',interact);", "$('act').addEventListener('click',interact);$('jump').addEventListener('click',jump);$('roll').addEventListener('click',roll);")
rep("$('look').addEventListener('pointerdown',e=>{LK.id=e.pointerId;", "$('look').addEventListener('pointerdown',e=>{LK.id=e.pointerId;LK.t=performance.now();")
rep("S.yaw-=(e.clientX-LK.x)*.008;", "S.yaw-=(e.clientX-LK.x)*.008;LK.t=performance.now();")
# rozmowy: linie zależne od etapu zadania, akcja kontekstowa
rep("function interact(){if(S.talk){nextLine();return;}if(!nearN)return;S.talk=nearN;S.line=0;showLine();}",
    "function interact(){if(S.talk){nextLine();return;}const c=CTX;if(c)c.f();}\nfunction talk(n){S.talk=n;S.line=0;S.lines=(n.Lq&&n.Lq[S.q])||n.L;showLine();}")
rep("$('dt').textContent=n.L[S.line];", "$('dt').textContent=S.lines[S.line];")
rep("$('dok').textContent=S.line<n.L.length-1?'Dalej':'Zakończ';}", "$('dok').textContent=S.line<S.lines.length-1?'Dalej':'Zakończ';}")
rep("function nextLine(){if(!S.talk)return;S.line++;if(S.line>=S.talk.L.length){S.talk=null;$('dlg').style.display='none';return;}showLine();}",
    "function nextLine(){if(!S.talk)return;S.line++;if(S.line>=S.lines.length){const n=S.talk;S.talk=null;$('dlg').style.display='none';QEV('talk:'+n.id);return;}showLine();}")

# ---------- 9. pętla: ruch z bezwładnością, skok, unik, kamera za plecami, życie świata
a = s.index(" // ruch\n")
b = s.index(" // NPC\n")
s = s[:a] + """ // ruch (bezwładność, bieg analogowy, skok, unik)
 let ix=J.x+(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0),iy=J.y+(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0);
 const l=Math.hypot(ix,iy);if(S.talk){ix=iy=0;}
 let tvx=0,tvz=0;const running=(S.run||l>.9)&&P.st>.05&&l>.12;
 if(l>.12&&!S.talk){ix/=Math.max(1,l);iy/=Math.max(1,l);const fx=-Math.sin(S.yaw),fz=-Math.cos(S.yaw),dx=fx*-iy+Math.cos(S.yaw)*ix,dz=fz*-iy-Math.sin(S.yaw)*ix,v=(running?6.8:3.6)*Math.min(1,l*1.2);
  tvx=dx*v;tvz=dz*v;if(!(P.roll>0)){const tr=Math.atan2(dx,dz);let d=tr-P.ry;d=Math.atan2(Math.sin(d),Math.cos(d));P.ry+=d*Math.min(1,dt*14);}}
 if(P.roll>0){P.roll-=dt;tvx=Math.sin(P.ry)*10;tvz=Math.cos(P.ry)*10;}
 const kk=1-Math.exp(-(P.roll>0?30:l>.12?11:9)*dt);P.vx+=(tvx-P.vx)*kk;P.vz+=(tvz-P.vz)*kk;
 {const nx=P.x+P.vx*dt,nz=P.z+P.vz*dt;if(free(nx,nz)){P.x=nx;P.z=nz;}else if(free(nx,P.z)){P.x=nx;P.vz*=.3;}else if(free(P.x,nz)){P.z=nz;P.vx*=.3;}else{P.vx=P.vz=0;}}
 P.st=Math.max(0,Math.min(1,P.st+(running&&Math.hypot(P.vx,P.vz)>4?-.16:.22)*dt));
 if(P.h>0||P.vy>0){P.vy-=20*dt;P.h+=P.vy*dt;if(P.h<=0){P.h=0;P.vy=0;P.land=.18;}}
 const sp=Math.hypot(P.vx,P.vz);
 hero.position.set(P.x,groundY(P.x,P.z)+P.h,P.z);hero.rotation.y=P.ry;animate(hero,sp>.3?sp:0,dt);if(sp<=.3){hero.userData.ph*=.8;animate(hero,0,0);}
 {const u=hero.userData;if(P.h>0){u.L1.rotation.x=-.9;u.L2.rotation.x=.5;u.A1.rotation.x=-2.2;u.A2.rotation.x=-2.4;}
  if(P.roll>0){const f=1-P.roll/.42;hero.rotation.x=f*Math.PI*2;hero.position.y+=Math.sin(f*Math.PI)*.55;u.L1.rotation.x=u.L2.rotation.x=-1.4;u.A1.rotation.x=u.A2.rotation.x=-1.2;}else hero.rotation.x=0;
  if(P.shoot>0){P.shoot-=dt;u.A1.rotation.x=-1.5;u.A2.rotation.x=-1.45;u.A2.rotation.z=.25;}else u.A2.rotation.z=0;
  if(P.land>0){P.land-=dt;hero.scale.set(.92*(1+P.land*.6),.92*(1-P.land*.9),.92*(1+P.land*.6));}else hero.scale.setScalar(.92);}
 // kamera sama wraca za plecy
 if(LK.id==null&&now-(LK.t||0)>1300&&sp>1&&!S.talk){let d=P.ry+Math.PI-S.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));S.yaw+=d*Math.min(1,dt*1.3);S.pitch+=(.36-S.pitch)*Math.min(1,dt*.8);}
""" + s[b:]
rep(" nearN=null;let best=3;NPC.forEach((n,i)=>{const g=n.g;if(n.walk&&S.talk!==n){",
    " nearN=null;let best=3;NPC.forEach((n,i)=>{const g=n.g;if(n.upd){n.upd(n,dt,now);}else if(n.walk&&S.talk!==n){")
rep(" $('act').style.display=nearN&&!S.talk?'block':'none';if(nearN)$('act').textContent='Rozmawiaj: '+nearN.n.split(' ').pop();",
    " CTX=ctx();$('act').style.display=CTX?'block':'none';if(CTX)$('act').textContent=CTX.t;UT.value=now/1000;if(window.LIFE)LIFE.tick(dt,now);")
rep(" const d=7.2,ch=1.5;", " const d=8,ch=1.6;")
rep("JSON.stringify({season:S.season,time:S.time,yaw:S.yaw,pos:[P.x,P.z]})",
    "JSON.stringify({season:S.season,time:S.time,yaw:S.yaw,pos:[P.x,P.z],q:S.q,ar:S.ar,hits:S.hits,gate:S.gate})")
rep("if(s){Object.assign(S,{season:s.season,time:s.time,yaw:s.yaw});S.pos=s.pos;}",
    "if(s){Object.assign(S,{season:s.season,time:s.time,yaw:s.yaw,q:s.q||0,ar:s.ar||0,hits:s.hits||0,gate:!!s.gate});S.pos=s.pos;}")
rep("const S={season:1,time:9,speed:1,run:false,", "const S={q:0,ar:0,hits:0,gate:false,season:1,time:9,speed:1,run:false,")
rep("const P={x:-19,z:24,ry:Math.PI};", "const P={x:-19,z:24,ry:Math.PI,vx:0,vz:0,h:0,vy:0,roll:0,st:1,hp:3,land:0,shoot:0};")
open(DST, 'w', encoding='utf-8').write(s)
print('patch2 OK', len(s))
