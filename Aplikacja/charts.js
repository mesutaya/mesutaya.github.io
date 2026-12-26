// Wykresy jako tekst SVG. Kolory biorą się ze zmiennych CSS wybranej wersji.
let UID=0;
const cap=t=>`data-cap="${esc(t)}"`;

// ---------- słupki 3D: obracane palcem, stuknięcie pokazuje opis ----------
// it: [{x,z,s:[{h,c}],t,top}]  o: {nx,nz,h,w,max,un}
const B3={};
function bars3d(id,it,o){B3[id]={it,o,yaw:B3[id]?.yaw??o.yaw??-.6,sel:B3[id]?.sel};return`<div class="b3"><svg id="${id}" data-b3 viewBox="0 0 ${o.w||360} ${o.h||230}" role="img" tabindex="0" aria-label="${esc(o.a||"Wykres słupkowy 3D")}">${draw3(id)}</svg></div>`}
function draw3(id){
  const{it,o,yaw,sel}=B3[id],W=o.w||360,H=o.h||230,nx=o.nx,nz=o.nz,dz=o.dz||1,max=Math.max(o.max||0,1,...it.map(i=>sum(i.s.map(s=>s.h)))),cs=Math.cos(yaw),sn=Math.sin(yaw),sp=.56,cp=.83;
  const R=Math.hypot(nx/2,nz*dz/2),S=Math.min(W/(2*R+.3),H*.62/(2*R*sp)),dep=(nx*Math.abs(sn)+nz*dz*Math.abs(cs))*S*sp,cx=W/2,cy=H-dep/2-S*.16-(o.lx?20:6),hs=Math.max(H*.2,H-dep-(o.lx?46:32))/max/cp;
  const P=(x,z,y)=>{x-=nx/2;z=(z-nz/2)*dz;return[(cx+(x*cs-z*sn)*S).toFixed(1),(cy+(x*sn+z*cs)*S*sp-y*cp).toFixed(1)].join()};
  const Q=(a,c,b=0,e="")=>`<polygon points="${a.join(" ")}" style="fill:${b?`color-mix(in srgb,${c} ${100-b}%,var(--shade))`:c}"${e}/>`;
  const box=(x0,z0,x1,z1,y0,y1,c,top)=>{let r="";
    if(sn>0)r+=Q([P(x1,z0,y0),P(x1,z1,y0),P(x1,z1,y1),P(x1,z0,y1)],c,30);else r+=Q([P(x0,z0,y0),P(x0,z1,y0),P(x0,z1,y1),P(x0,z0,y1)],c,30);
    if(cs>0)r+=Q([P(x0,z1,y0),P(x1,z1,y0),P(x1,z1,y1),P(x0,z1,y1)],c,14);else r+=Q([P(x0,z0,y0),P(x1,z0,y0),P(x1,z0,y1),P(x0,z0,y1)],c,30);
    return r+(top?Q([P(x0,z0,y1),P(x1,z0,y1),P(x1,z1,y1),P(x0,z1,y1)],c):"")};
  const g=o.g??.1,th=S*.16;let r=box(-.1,-.1,nx+.1,nz+.1,-th,0,"var(--floor)",1);
  const ord=it.map((b,i)=>({b,i,d:(b.x+.5-nx/2)*sn+(b.z+.5-nz/2)*dz*cs})).sort((a,b)=>a.d-b.d);
  for(const{b,i}of ord){let y=0,u="";const x0=b.x+g,z0=b.z+g,x1=b.x+1-g,z1=b.z+1-g,ss=b.s.filter(s=>s.h>0);
    if(!ss.length)u=Q([P(x0,z0,0),P(x1,z0,0),P(x1,z1,0),P(x0,z1,0)],b.now?"var(--ac)":"var(--cell)");
    ss.forEach((s,j)=>{const h=Math.max(s.h*hs,2);u+=box(x0,z0,x1,z1,y,y+h,s.c,j===ss.length-1);y+=h});
    if(b.now){const[px,py]=P(b.x+.5,b.z+.5,y).split(",").map(Number),k=S*.5;u+=`<path d="M${px} ${py}v${-k*1.5}" stroke="var(--ink)" stroke-width="2"/><path d="M${px} ${py-k*1.5}l${k*.95} ${k*.32}l${-k*.95} ${k*.34}z" fill="var(--ac)"/>`}
    r+=`<g data-i="${i}"${sel===i?' class="on"':""}>${u}</g>`}
  const tx=(x,z,t,a)=>{const[px,py]=P(x,z,0).split(",");return`<text x="${px}" y="${+py+4}" text-anchor="${a}">${esc(t)}</text>`};
  (o.lx||[]).forEach((t,i)=>{if(t)r+=tx(i+.5,cs>0?nz+.5/dz:-.5/dz,t,"middle")});
  (o.lz||[]).forEach((t,i)=>{if(t)r+=tx(sn>0===cs>0?-.35:nx+.35,i+.5,t,(sn>0)===(cs>0)?(cs>0?"end":"start"):(cs>0?"start":"end"))});
  return r}
addEventListener("pointerdown",e=>{const s=e.target.closest?.("svg[data-b3]");if(!s)return;const b=B3[s.id],x=e.clientX,y0=b.yaw,g=e.target.closest("g[data-i]");let mv=false,q=0;
  const m=v=>{if(Math.abs(v.clientX-x)>5)mv=true;if(mv){b.yaw=y0-(v.clientX-x)/130;q||=requestAnimationFrame(()=>{q=0;s.innerHTML=draw3(s.id)})}},
  u=v=>{removeEventListener("pointermove",m);removeEventListener("pointerup",u);removeEventListener("pointercancel",u);
    if(v.type==="pointerup"&&!mv&&g)pick3(s,+g.dataset.i)};
  addEventListener("pointermove",m);addEventListener("pointerup",u);addEventListener("pointercancel",u)});
function pick3(s,i){const b=B3[s.id];b.sel=i;s.innerHTML=draw3(s.id);const c=s.closest(".fig")?.querySelector(".cap");if(c)c.textContent=b.it[i].t}
addEventListener("keydown",e=>{const s=e.target.closest?.("svg[data-b3]");if(!s||!/^Arrow/.test(e.key))return;e.preventDefault();const b=B3[s.id];
  if(/Up|Down/.test(e.key))pick3(s,((b.sel??-1)+(e.key==="ArrowUp"?1:-1)+b.it.length)%b.it.length);else{b.yaw+=e.key==="ArrowLeft"?-.2:.2;s.innerHTML=draw3(s.id)}});

// ---------- linia z polem ----------
function line(s,o={}){ // s:[{k,v}]
  if(!s.length)return"";const W=360,H=o.h||180,L=36,R=46,T=16,B=24,vs=s.map(p=>p.v).concat(o.cel??[]);let a=Math.min(...vs),b=Math.max(...vs);const pd=(b-a||2)*.12;a-=pd;b+=pd;
  const n=Math.max(1,diff(s.at(-1).k,s[0].k)),x=p=>s.length<2?(L+W-R)/2:L+(W-L-R)*diff(p.k,s[0].k)/n,y=v=>T+(H-T-B)*(b-v)/(b-a),id="g"+ ++UID,c=o.c||"var(--ac)";
  const d=s.map((p,i)=>(i?"L":"M")+x(p).toFixed(1)+" "+y(p.v).toFixed(1)).join(""),st=(b-a)/3,e=s.at(-1),oc=o.cel!=null&&Math.abs(y(o.cel)-y(e.v))<16;
  let r=`<svg class="ln" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc((o.a||"Wykres")+": od "+num(s[0].v)+" do "+num(e.v)+" "+(o.j||""))}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop style="stop-color:${c}" stop-opacity=".28"/><stop offset="1" style="stop-color:${c}" stop-opacity="0"/></linearGradient></defs>`;
  for(let i=0;i<3;i++){const v=a+st*(i+.5);r+=`<path d="M${L} ${y(v)}H${W-R}" class="gr"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end">${num(v,o.d??(b-a<6?1:0))}</text>`}
  if(o.cel!=null)r+=`<path d="M${L} ${y(o.cel)}H${W-R}" class="ref"/><text x="${L+4}" y="${y(o.cel)-5}">cel ${num(o.cel)}</text>`;
  if(s.length>1)r+=`<path d="${d}V${H-B}H${x(s[0])}Z" fill="url(#${id})"/><path d="${d}" fill="none" style="stroke:${c}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
  r+=`<text x="${x(s[0])}" y="${H-6}"${s.length<2?' text-anchor="middle"':""}>${ds(s[0].k)}</text>`+(s.length>1?`<text x="${W-R}" y="${H-6}" text-anchor="end">${ds(e.k)}</text>`:"");
  s.forEach((p,i)=>{const l=i===s.length-1;if(l||s.length<20)r+=`<circle cx="${x(p)}" cy="${y(p.v)}" r="${l?5.5:3.5}" class="dot" style="fill:${c}"/>`;r+=`<circle cx="${x(p)}" cy="${y(p.v)}" r="16" fill="transparent" ${cap(dl(p.k)+": "+num(p.v,o.d)+" "+(o.j||""))}/>`});
  return r+`<text x="${x(e)+10}" y="${y(e.v)+5}" class="big">${num(e.v,o.d)}</text></svg>`}
const spark=(s,c="var(--ac)")=>{if(s.length<2)return"";const v=s.map(p=>p.v??p),a=Math.min(...v),b=Math.max(...v),x=i=>3+74*i/(v.length-1),y=q=>21-18*(q-a)/(b-a||1);return`<svg class="sp" viewBox="0 0 80 24" aria-hidden="true"><path d="${v.map((q,i)=>(i?"L":"M")+x(i).toFixed(1)+" "+y(q).toFixed(1)).join("")}" fill="none" style="stroke:${c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x(v.length-1)}" cy="${y(v.at(-1))}" r="3" style="fill:${c}"/></svg>`};
const bar=(n,v,mx,t,c="var(--ac)",i="")=>`<div class="hb" ${cap(n+": "+t)}><span>${i}${esc(n)}</span><b>${esc(t)}</b><i><u style="width:${v?Math.max(3,100*v/(mx||1)):0}%;background:${c}"></u></i></div>`;

// ---------- radar ----------
function radar(o,sz=300){const c=sz/2,R=sz*.285,n=o.length,p=(i,r)=>{const a=-Math.PI/2+i*2*Math.PI/n;return[c+Math.cos(a)*r,c+Math.sin(a)*r]},pg=f=>o.map((_,i)=>p(i,f(i)).map(v=>v.toFixed(1)).join()).join(" ");
  let r=`<svg class="rd" viewBox="0 0 ${sz} ${sz}" role="img" aria-label="${esc(o.map(a=>a[0]+" "+a[1]+"%").join(", "))}">`;
  for(const q of[1,.66,.33])r+=`<polygon points="${pg(()=>R*q)}" class="web${q===1?" out":""}"/>`;
  o.forEach((_,i)=>{const[x,y]=p(i,R);r+=`<path d="M${c} ${c}L${x} ${y}" class="web"/>`});
  r+=`<polygon points="${pg(i=>R*Math.max(.04,o[i][1]/100))}" class="val"/>`;
  o.forEach((a,i)=>{const[x,y]=p(i,R*Math.max(.04,a[1]/100)),[lx,ly]=p(i,R+20),an=Math.abs(lx-c)<8?"middle":lx>c?"start":"end";r+=`<circle cx="${x}" cy="${y}" r="4" class="pt"/><text x="${lx}" y="${ly+(an==="middle"?(ly<c?-6:8):0)}" text-anchor="${an}">${a[0]}</text><text x="${lx}" y="${ly+(an==="middle"?(ly<c?10:25):17)}" text-anchor="${an}" class="big">${a[1]}</text>`});
  return r+"</svg>"}

// ---------- pierścienie ----------
function rings(a){let r='<svg class="ri" viewBox="0 0 200 200" role="img" aria-label="'+esc(a.map(x=>x.n+" "+Math.round(x.v*100)+"%").join(", "))+'">';
  a.forEach((x,i)=>{const R=84-i*25,C=2*Math.PI*R,v=Math.min(1,x.v),id="r"+ ++UID,an=2*Math.PI*v-Math.PI/2,ex=100+R*Math.cos(an),ey=100+R*Math.sin(an);
    r+=`<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop style="stop-color:color-mix(in srgb,${x.c} 70%,#fff)"/><stop offset="1" style="stop-color:${x.c}"/></linearGradient></defs><circle cx="100" cy="100" r="${R}" fill="none" style="stroke:${x.c}" stroke-opacity=".17" stroke-width="21"/>`;
    if(v>0)r+=`<circle cx="100" cy="100" r="${R}" fill="none" stroke="url(#${id})" stroke-width="21" stroke-linecap="round" stroke-dasharray="${C*v} ${C}" transform="rotate(-90 100 100)"/><circle cx="${ex+1.5}" cy="${ey+2}" r="10.5" fill="#000" opacity=".16"/><circle cx="${ex}" cy="${ey}" r="10.5" style="fill:${x.c}"/><circle cx="${ex-2}" cy="${ey-2.5}" r="5" fill="#fff" opacity=".28"/>`});
  return r+"</svg>"}

// ---------- krąg pędzla ----------
function enso(v,t,sub){let r=`<svg class="en" viewBox="0 0 300 300" role="img" aria-label="${esc(sub)}"><circle cx="150" cy="150" r="116" class="eb"/>`;
  if(v>0)for(let i=0;i<15;i++){const R=103+i*1.9+Math.sin(i*5)*1.4,C=2*Math.PI*R,l=Math.min(.985,v*(.93+.07*Math.sin(i*2.7))+(v>.9?0:.02*Math.cos(i*3)));r+=`<ellipse cx="${150+Math.sin(i)*1.6}" cy="${150+Math.cos(i*2)*1.6}" rx="${R}" ry="${R-2.5}" fill="none" class="es" stroke-width="${1.1+2.6*Math.abs(Math.sin(i*1.9+1))}" stroke-dasharray="${C*l} ${C}" transform="rotate(${118+Math.sin(i*4)*4} 150 150)"/>`}
  return r+`<text x="150" y="168" text-anchor="middle" class="ed">${t}</text><text x="150" y="203" text-anchor="middle" class="el">${esc(sub)}</text></svg>`}
