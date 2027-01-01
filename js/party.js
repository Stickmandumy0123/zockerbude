'use strict';
// Party-Spiele: Autorennen, Elfmeter, Messerwerfen, Maulwurf, Bogenschießen, Fliegen fangen, Heiße Kartoffel, Minigolf
// Echtzeit-Spiele rechnet der Gastgeber (tick), Eingaben kommen per input() oder act(). Helfer zx* stehen in action.js, Physik in more.js.
const zpC=(v,a,b)=>Math.max(a,Math.min(b,v)),zpN=v=>Number.isFinite(+v)?+v:0,zpR=(v,k)=>Math.round(v*k)/k;
const zpIn1=i=>zpC(zpN(Array.isArray(i)?i[0]:i),-1,1);
const zpSides=n=>n===2?['b','t']:n===3?['b','l','r']:['b','t','l','r'];
const zpAng=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
// Spielernamen kurz
const zpNm=(p,k)=>nm(p).slice(0,k||6);
function zpL(c,t,x,y,size,f,lw){c.font=`${size}px Lilita, sans-serif`;c.textAlign='left';c.textBaseline='middle';c.strokeStyle=LINE;c.lineWidth=lw||size*.28;c.lineJoin='round';c.strokeText(t,x,y);c.fillStyle=f||'#fff';c.fillText(t,x,y);}

// ---------- eigene Symbole
Object.assign(ART,{
i_race:()=>`<ellipse cx="50" cy="56" rx="44" ry="34" fill="#59627f"/><ellipse cx="50" cy="56" rx="23" ry="14" fill="#46c065"/><path d="M50 22v12M40 22v12" stroke="#fff" stroke-width="4"/><g transform="rotate(-28 27 72)"><rect x="8" y="62" width="38" height="20" rx="8" fill="#f0483e"/><rect x="24" y="66" width="12" height="12" rx="3" fill="#cfeaff"/><rect x="40" y="64" width="5" height="4" rx="2" fill="#ffe27a"/><rect x="40" y="76" width="5" height="4" rx="2" fill="#ffe27a"/></g><g transform="rotate(16 74 40)"><rect x="60" y="32" width="30" height="16" rx="7" fill="#2f9bf2"/><rect x="71" y="35" width="10" height="10" rx="3" fill="#cfeaff"/></g>`,
i_penalty:()=>`<rect x="8" y="22" width="84" height="56" fill="#3a4a7a"/><path d="M28 24v52M48 24v52M68 24v52M10 40h80M10 58h80" stroke="#c9d6f2" stroke-width="2.5"/><path d="M8 80V22h84v58" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>${sub('ball',50,46,46)}`,
i_knife:()=>`<g transform="rotate(38 50 50)"><rect x="44" y="0" width="12" height="30" rx="4" fill="#8a5a34"/><rect x="38" y="26" width="24" height="7" rx="3" fill="#ffc629"/></g><g transform="rotate(-50 50 50)"><rect x="44" y="0" width="12" height="30" rx="4" fill="#8a5a34"/><rect x="38" y="26" width="24" height="7" rx="3" fill="#ffc629"/></g><circle cx="50" cy="52" r="38" fill="#c98a4d"/><circle cx="50" cy="52" r="26" fill="none" stroke="#a9692f" stroke-width="5"/><circle cx="50" cy="52" r="11" fill="none" stroke="#a9692f" stroke-width="5"/><g transform="rotate(8 50 50)"><path d="M44 92V60L50 52 56 60V92z" fill="#e6edf5"/><rect x="43" y="88" width="14" height="10" rx="3" fill="#8a5a34"/></g>`,
i_mole:()=>`<ellipse cx="50" cy="82" rx="42" ry="14" fill="#3a2a20"/><path d="M22 80c-2-34 10-54 28-54s30 20 28 54z" fill="#8a5a3a"/><ellipse cx="50" cy="56" rx="9" ry="7" fill="#ff8fb8"/><circle cx="36" cy="44" r="5" fill="#fff"/><circle cx="64" cy="44" r="5" fill="#fff"/><circle cx="37" cy="45" r="2.5" fill="#20232f"/><circle cx="63" cy="45" r="2.5" fill="#20232f"/><rect x="45" y="63" width="10" height="9" rx="2" fill="#fff"/><path d="M4 86c12-8 50-8 92 0v8H4z" fill="#6b4a2c"/><g transform="rotate(35 80 30)"><rect x="77" y="4" width="7" height="44" rx="3" fill="#c98a4d"/><rect x="64" y="2" width="34" height="20" rx="6" fill="#f0483e"/></g>`,
i_archery:()=>`<circle cx="44" cy="54" r="40" fill="#fff"/><circle cx="44" cy="54" r="32" fill="#2b2f45"/><circle cx="44" cy="54" r="24" fill="#2f9bf2"/><circle cx="44" cy="54" r="16" fill="#f0483e"/><circle cx="44" cy="54" r="8" fill="#ffc629"/><path d="M34 90L82 22" stroke="#a9692f" stroke-width="5" stroke-linecap="round"/><path d="M40 83l-13 7 4-14z" fill="#e6edf5"/><path d="M76 30l10 1-1-12zM81 24l9-1-3 11z" fill="#f0483e"/>`,
i_frogs:()=>`<path d="M62 44C74 36 80 22 86 12" stroke="#ff7fa8" stroke-width="7" stroke-linecap="round" fill="none"/><ellipse cx="44" cy="64" rx="36" ry="28" fill="#35b56a"/><ellipse cx="44" cy="74" rx="24" ry="15" fill="#a6e6a0"/><circle cx="26" cy="38" r="13" fill="#35b56a"/><circle cx="62" cy="38" r="13" fill="#35b56a"/><circle cx="26" cy="37" r="8" fill="#fff"/><circle cx="62" cy="37" r="8" fill="#fff"/><circle cx="28" cy="38" r="4" fill="#20232f"/><circle cx="64" cy="38" r="4" fill="#20232f"/><path d="M24 62c12 9 36 9 42 0" fill="none" stroke="#1d7a41" stroke-width="4" stroke-linecap="round"/><g transform="rotate(20 86 12)"><ellipse cx="86" cy="12" rx="5" ry="7" fill="#2b2f45"/><ellipse cx="78" cy="8" rx="7" ry="4" fill="#eaf6ff"/><ellipse cx="94" cy="8" rx="7" ry="4" fill="#eaf6ff"/></g>`,
i_potato:()=>`<path d="M62 30c8-10 16-14 26-14" stroke="#b08a5a" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="46" cy="60" r="34" fill="#ff4d4d"/><path d="M70 36a34 34 0 0 1-48 48 34 34 0 0 0 48-48z" fill="#d13535"/><rect x="38" y="22" width="20" height="12" rx="4" fill="#3a4160"/><circle cx="36" cy="54" r="5" fill="#fff"/><circle cx="56" cy="54" r="5" fill="#fff"/><circle cx="37" cy="55" r="2.5" fill="#20232f"/><circle cx="57" cy="55" r="2.5" fill="#20232f"/><path d="M34 70c8 7 20 7 26 0" fill="none" stroke="#7a1d1d" stroke-width="4" stroke-linecap="round"/>${sub('star',68,0,34)}`,
i_minigolf:()=>`<ellipse cx="50" cy="80" rx="44" ry="16" fill="#35b56a"/><ellipse cx="62" cy="80" rx="11" ry="5" fill="#20232f"/><path d="M62 78V14" stroke="#e9eef5" stroke-width="5" stroke-linecap="round"/><path d="M64 14l26 10-26 10z" fill="#f0483e"/><rect x="8" y="42" width="44" height="10" rx="5" fill="#ffc629" transform="rotate(-24 30 47)"/><circle cx="26" cy="72" r="9" fill="#fff"/>`
});

// ---------- Autorennen: Rundkurs von oben, das Auto gibt selbst Gas, links oder rechts drücken lenkt
const RC_N=144,RC_W=30,RC_LAPS=3;
const RC=(()=>{const P=[[200,55],[320,70],[360,150],[300,210],[350,280],[320,360],[200,395],[90,360],[50,280],[100,210],[50,150],[90,75]].map(([x,y])=>[x,y-15]),m=P.length,k=RC_N/m,pts=[];
  for(let i=0;i<m;i++){const a=P[(i+m-1)%m],b=P[i],c=P[(i+1)%m],d=P[(i+2)%m];for(let j=0;j<k;j++){const t=j/k,t2=t*t,t3=t2*t;
    pts.push([0,1].map(z=>.5*(2*b[z]+(-a[z]+c[z])*t+(2*a[z]-5*b[z]+4*c[z]-d[z])*t2+(-a[z]+3*b[z]-3*c[z]+d[z])*t3)));}}
  return pts.map((q,i)=>{const n=pts[(i+1)%pts.length],p=pts[(i+pts.length-1)%pts.length];return{x:q[0],y:q[1],a:Math.atan2(n[1]-p[1],n[0]-p[0])};});})();
function rcNear(x,y,ix){let bi=ix,bd=1e9;for(let k=-5;k<=12;k++){const i=(ix+k+RC_N)%RC_N,q=RC[i],d=(q.x-x)*(q.x-x)+(q.y-y)*(q.y-y);if(d<bd){bd=d;bi=i;}}return[bi,Math.sqrt(bd)];}
function rcBake(){const d=2,cv=document.createElement('canvas');cv.width=400*d;cv.height=440*d;const c=cv.getContext('2d');c.scale(d,d);c.lineJoin=c.lineCap='round';
  c.fillStyle='#4fc25f';c.fillRect(0,0,400,440);c.fillStyle='#46b65a';for(let y=-20;y<440;y+=40)c.fillRect(0,y,400,20);
  const path=()=>{c.beginPath();RC.forEach((q,i)=>c[i?'lineTo':'moveTo'](q.x,q.y));c.closePath();};
  ell(c,205,200,44,27,'#1f2f45');ell(c,205,197,44,27,'#39b0d6',4);c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=3;c.beginPath();c.arc(192,193,20,3.6,4.6);c.stroke();
  c.save();c.translate(6,8);path();c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=74;c.stroke();c.restore();
  path();c.strokeStyle=LINE;c.lineWidth=74;c.stroke();path();c.strokeStyle='#ee4b43';c.lineWidth=66;c.stroke();
  path();c.setLineDash([13,13]);c.strokeStyle='#fff';c.lineWidth=66;c.stroke();c.setLineDash([]);
  path();c.strokeStyle='#5b6278';c.lineWidth=56;c.stroke();path();c.setLineDash([11,15]);c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=3;c.stroke();c.setLineDash([]);
  const q=RC[0];c.save();c.translate(q.x,q.y);c.rotate(q.a);for(let i=0;i<6;i++)for(let j=0;j<2;j++){c.fillStyle=(i+j)%2?'#fff':'#14161f';c.fillRect(-9+j*9,-27+i*9,9,9);}c.restore();
  const tree=(x,y,s)=>{ell(c,x+4,y+s*.9,s,s*.5,'rgba(0,0,0,.25)');box(c,x-4,y,8,s*.9,3,'#8a5a34',3);ell(c,x,y-s*.3,s,s,'#2f9b4a',4);ell(c,x-s*.35,y-s*.55,s*.45,s*.4,'#4fc25f');};
  for(const[x,y,s]of[[170,112,17],[240,108,15],[200,290,18],[150,310,14],[252,304,15],[30,195,18],[372,195,18],[18,426,17],[382,426,17],[22,22,16],[380,22,16],[200,428,14]])tree(x,y,s);
  return cv;}
function rcCar(c,x,y,a,color){c.save();c.translate(x+3,y+5);c.rotate(a);c.globalAlpha=.3;box(c,-16,-9,32,18,6,'#000');c.restore();
  c.save();c.translate(x,y);c.rotate(a);for(const sx of[-9,9])for(const sy of[-10.5,10.5])box(c,sx-4.5,sy-2.5,9,5,2,'#20232f');
  box(c,-16,-8.5,32,17,6,color,3.5);box(c,-13,-5,6,10,2,shade(color,-.25));box(c,-4,-6,9,12,3,'#cfeaff',2.5);box(c,8,-7.5,6,3.5,1.5,'#ffe27a');box(c,8,4,6,3.5,1.5,'#ffe27a');c.restore();}
G({id:'race',n:'Autorennen',c:ACT,i:'i_race',bg:'#8a4fe3',h:'Dein Auto gibt selbst Gas: Halte die linke oder rechte Bildschirmhälfte gedrückt, um zu lenken. Bleib auf der Strecke, im Gras bist du langsam. Wer zuerst 3 Runden fährt, gewinnt. Zu dritt und viert fahren alle gegeneinander.',
  init(n){const s={n,cd:3.4,tm:0,c:[]};for(let p=0;p<n;p++){const row=p>>1,i=(RC_N-3-row*3+RC_N)%RC_N,q=RC[i],side=(p&1)?1:-1;
    s.c.push({x:zpR(q.x-Math.sin(q.a)*13*side,10),y:zpR(q.y+Math.cos(q.a)*13*side,10),a:zpR(q.a,100),vx:0,vy:0,v:0,l:-1,ix:i,st:0,f:0});}return s;},
  score:(s,i)=>Math.max(0,s.c[i].l),act(){},
  bot:(s,p)=>{const q=s.c[p],t=RC[(q.ix+9)%RC_N],d=zpAng(Math.atan2(t.y-q.y,t.x-q.x),q.a);return[d>.12?1:d<-.12?-1:0];},
  tick(s,dt,inp){if(s.end)return;
    if(s.cd>0){s.cd=zpR(s.cd-dt,100);s.c.forEach((q,p)=>{q.st=zpIn1(inp[p]);});s.note=s.cd>.5?'Gleich geht es los …':'LOS!';return;}
    s.tm=zpR(s.tm+dt,100);
    s.c.forEach((q,p)=>{q.st=zpIn1(inp[p]);const[ni,dist]=rcNear(q.x,q.y,q.ix);
      if(q.ix>RC_N*.75&&ni<RC_N*.25)q.l++;else if(q.ix<RC_N*.25&&ni>RC_N*.75)q.l--;q.ix=ni;
      const off=dist>RC_W,vmax=off?62:150;q.v+=(vmax-q.v)*Math.min(1,dt*(off?4:2.2));
      q.a+=q.st*2.7*dt*zpC(q.v/70,.4,1);const k=Math.min(1,dt*5.5);
      q.vx+=(Math.cos(q.a)*q.v-q.vx)*k;q.vy+=(Math.sin(q.a)*q.v-q.vy)*k;
      q.f=off?2:Math.abs(zpAng(Math.atan2(q.vy,q.vx),q.a))>.2&&q.v>60?1:0;});
    for(let i=0;i<s.n;i++)for(let j=i+1;j<s.n;j++){const a=s.c[i],b=s.c[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
      if(d<22&&d>0){const ov=(22-d)/2,nx=dx/d,ny=dy/d;a.x-=nx*ov;a.y-=ny*ov;b.x+=nx*ov;b.y+=ny*ov;a.vx*=.92;a.vy*=.92;b.vx*=.92;b.vy*=.92;}}
    s.c.forEach((q,p)=>{q.x=zpR(zpC(q.x+q.vx*dt,8,392),10);q.y=zpR(zpC(q.y+q.vy*dt,8,432),10);q.a=zpR(q.a,100);q.vx=Math.round(q.vx);q.vy=Math.round(q.vy);q.v=Math.round(q.v);
      if(q.l>=RC_LAPS&&!s.end)s.end={w:[p],t:nm(p)+' gewinnt nach '+s.tm.toFixed(1)+' s'};});
    const lead=range(s.n).reduce((a,b)=>s.c[b].l*RC_N+s.c[b].ix>s.c[a].l*RC_N+s.c[a].ix?b:a,0);s.note='Vorn: '+nm(lead)+' · Runde '+Math.min(RC_LAPS,Math.max(0,s.c[lead].l)+1)+' von '+RC_LAPS;},
  draw(r,s,me,act,mem,input){mem.s=s;mem.me=me;let cur=0;
    const set=v=>{if(v!==cur){cur=mem.steer=v;input([v]);}};
    stage(r,mem,{w:400,h:440,hint:'Links oder rechts gedrückt halten zum Lenken. Gas gibt dein Auto selbst.',down:(x)=>{mem.dn=1;set(x<200?-1:1);},move:(x)=>{if(mem.dn)set(x<200?-1:1);},up:()=>{mem.dn=0;set(0);}},input,(c,dt,t)=>{
      const s=mem.s,me=mem.me;c.clearRect(0,0,400,440);
      if(!mem.bg){mem.bg=rcBake();const k=document.createElement('canvas');k.width=800;k.height=880;mem.skc=k;mem.sk=k.getContext('2d');mem.sk.scale(2,2);mem.sk.lineCap='round';}
      c.drawImage(mem.bg,0,0,400,440);
      const cars=s.c.map((q,p)=>{const g=glide(mem,'c'+p,q.x+Math.cos(q.a)*q.v*.07,q.y+Math.sin(q.a)*q.v*.07,dt);
        const a=mem['a'+p]=mem['a'+p]==null?q.a:zxTurn(mem['a'+p],q.a,1-Math.exp(-dt*14));
        const pv=mem['pp'+p];if(pv&&q.f&&s.cd<=0){const sk=mem.sk;sk.strokeStyle=q.f===2?'rgba(30,100,45,.35)':'rgba(20,22,31,.42)';sk.lineWidth=3.2;
          for(const z of[-9,9]){const ox=Math.cos(a)*-9-Math.sin(a)*z,oy=Math.sin(a)*-9+Math.cos(a)*z;sk.beginPath();sk.moveTo(pv[0]+ox,pv[1]+oy);sk.lineTo(g.x+ox,g.y+oy);sk.stroke();}}
        mem['pp'+p]=[g.x,g.y];if(q.f===2&&Math.random()<dt*22)zxBurst(mem,g.x-Math.cos(a)*12,g.y-Math.sin(a)*12,1,['#a7e08f','#fff'],40,{life:.45,r:5});return{p,x:g.x,y:g.y,a};});
      c.drawImage(mem.skc,0,0,400,440);
      cars.sort((u,v)=>u.y-v.y).forEach(o=>{rcCar(c,o.x,o.y,o.a,col(o.p));});
      cars.forEach(o=>{if(o.p===me){c.save();c.translate(o.x,o.y-30);c.beginPath();c.moveTo(-7,-8);c.lineTo(7,-8);c.lineTo(0,2);c.closePath();c.fillStyle='#fff';c.fill();c.strokeStyle=LINE;c.lineWidth=3;c.stroke();c.restore();}});
      zxDraw(c,mem,dt);
      if(mem.steer&&!s.end){c.globalAlpha=.16;c.fillStyle='#fff';c.fillRect(mem.steer<0?0:200,0,200,440);c.globalAlpha=1;}
      const ord=range(s.n).sort((a,b)=>s.c[b].l*RC_N+s.c[b].ix-(s.c[a].l*RC_N+s.c[a].ix)),w=Math.min(96,380/s.n);
      ord.forEach((p,i)=>{zxPill(c,200+(i-(s.n-1)/2)*(w+3),428,w,p,(i+1)+'. '+zpNm(p,4)+' '+Math.min(RC_LAPS,Math.max(0,s.c[p].l)+1)+'/'+RC_LAPS);});
      if(s.cd>0){const k=s.cd>.4?String(Math.ceil(s.cd-.4)):'LOS!';label(c,k,200,205,k==='LOS!'?84:110,'#ffc629',9);}
      else if(s.tm<.9&&!s.end)label(c,'LOS!',200,205,84,'#ffc629',9);});}});

// ---------- Elfmeter: Schütze und Torwart wählen verdeckt eine Ecke, dann fliegt der Ball
const PN_R=[[74,104,88,134],[164,104,72,134],[238,104,88,134]];   // Zonen im Tor: x,y,b,h
const PN_Z=PN_R.map(q=>[q[0]+q[2]/2,q[1]+q[3]/2]);
const PN_DIVE=[[-1.2,0],[0,1],[1.2,0]];   // Drehung des Torwarts je Zone
const pnMem=(s,t)=>range(s.n).filter(p=>team(p)===t);
function pnSeat(s){const t=s.t,sh=pnMem(s,t),gk=pnMem(s,1-t);s.sh=sh[s.k[t]%sh.length];s.gk=gk[s.k[t]%gk.length];s.ph=0;s.z=-1;s.turn=s.sh;
  s.note=nm(s.sh)+' schießt, '+nm(s.gk)+' hält'+(s.n>2?' ('+teamName(t)+')':'');}
function pnKeeper(c,x,y,rot,color,arms,sc){c.save();c.translate(x,y);c.rotate(rot);c.scale(sc||1,sc||1);
  for(const z of[-1,1])box(c,z*8-6,14,12,30,5,'#2b2f45',3.5);                                      // Beine
  for(const z of[-1,1])box(c,z*8-7,38,14,9,4,'#fff',3);
  const hx=arms?13:31,hy=arms?-64:-2;
  for(const z of[-1,1]){c.beginPath();c.moveTo(z*16,-18);c.lineTo(z*hx,hy);c.strokeStyle=LINE;c.lineWidth=15;c.stroke();c.strokeStyle=color;c.lineWidth=8;c.stroke();ell(c,z*hx,hy-(arms?6:-2),10,arms?10:9,'#ffc629',3.5);}
  box(c,-17,-26,34,46,12,color,3.5);box(c,-17,8,34,12,5,shade(color,-.25),3);ell(c,0,-38,14,14,'#ffd0a0',3.5);
  c.beginPath();c.arc(0,-41,14,Math.PI,TAU);c.fillStyle='#3a2a20';c.fill();c.strokeStyle=LINE;c.lineWidth=3;c.stroke();
  ell(c,-5,-36,2,2,LINE);ell(c,5,-36,2,2,LINE);c.restore();}
function pnShooter(c,x,y,color,kick){c.save();c.translate(x,y);ell(c,2,48,26,8,'rgba(0,0,0,.25)');
  c.save();c.translate(-6,22);c.rotate(-kick*.9);box(c,-6,0,12,26,5,'#ffd0a0',3);box(c,-7,20,16,9,4,'#20232f',3);c.restore();
  box(c,0,22,12,26,5,'#ffd0a0',3);box(c,-1,42,16,9,4,'#20232f',3);
  box(c,-16,-12,32,40,10,color,3.5);box(c,-16,14,32,14,5,'#fff',3);ell(c,0,-22,13,13,'#ffd0a0',3.5);c.beginPath();c.arc(0,-24,13,Math.PI*.95,TAU*1.02);c.fillStyle='#3a2a20';c.fill();c.strokeStyle=LINE;c.lineWidth=3;c.stroke();
  c.beginPath();c.moveTo(-15,-4);c.lineTo(-26,12);c.moveTo(15,-4);c.lineTo(26,12);c.strokeStyle=LINE;c.lineWidth=12;c.stroke();c.strokeStyle=color;c.lineWidth=6;c.stroke();c.restore();}
function pnEnd(s){const[a,b]=s.k,[x,y]=s.g;let w=-1;
  if(a<=5&&b<=5){if(x>y+(5-b))w=0;else if(y>x+(5-a))w=1;}
  if(w<0&&a===b&&a>=5&&x!==y)w=x>y?0:1;
  if(w>=0){winTeam(s,w);s.end.t='Endstand '+x+' : '+y;s.turn=null;s.note='';}return w>=0;}
function pnPaint(c,dt,t,mem){const s=mem.s,me=mem.me;c.clearRect(0,0,400,470);
  if(mem.id==null)mem.id=s.id;
  if(s.id!==mem.id){mem.id=s.id;const L=s.last;mem.an={t:0,z:L.z,g:L.g,r:L.r,sh:L.sh,gk:L.gk};mem.lock=1.9;}
  mem.lock=Math.max(0,(mem.lock||0)-dt);const an=mem.an;if(an){an.t+=dt;if(an.t>1.9)mem.an=null;}
  // Tribüne, Tor, Rasen
  c.fillStyle='#2a2f52';c.fillRect(0,0,400,110);const Rn=RNG(4);for(let i=0;i<70;i++){ell(c,8+Rn()*384,10+Rn()*76,7,7,['#f0483e','#ffc629','#2f9bf2','#fff','#35b56a'][Rn.int(5)],0);}
  c.fillStyle='#14161f';c.fillRect(0,86,400,24);box(c,0,90,400,16,0,'#3a82f0');c.fillStyle='#fff';for(let i=0;i<8;i++)c.fillRect(i*50+8,95,30,6);
  c.fillStyle='#3db35a';c.fillRect(0,238,400,232);c.fillStyle='#36a552';for(let y=238;y<470;y+=58)c.fillRect(0,y,400,29);
  c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=4;c.strokeRect(34,238,332,92);c.beginPath();c.arc(200,330,44,0,Math.PI);c.stroke();
  box(c,74,104,252,134,0,'#252c4d');c.strokeStyle='rgba(200,214,242,.55)';c.lineWidth=1.8;c.beginPath();for(let x=74;x<=326;x+=14){c.moveTo(x,104);c.lineTo(x,238);}for(let y=104;y<=238;y+=14){c.moveTo(74,y);c.lineTo(326,y);}c.stroke();
  // Zonen anzeigen, wenn ich wähle
  const mine=s.turn===me&&!s.end&&!an&&mem.sent!==s.ph+'_'+s.id;
  if(mine)PN_R.forEach((q,i)=>{const on=mem.pick===i,p=.5+.5*Math.sin(t*5);c.globalAlpha=on?.6:.2+.12*p;c.fillStyle=on?col(me):'#fff';c.fillRect(q[0]+2,q[1]+2,q[2]-4,q[3]-4);c.globalAlpha=1;
    c.setLineDash(on?[]:[8,6]);c.strokeStyle='#fff';c.lineWidth=on?5:3;c.strokeRect(q[0]+4,q[1]+4,q[2]-8,q[3]-8);c.setLineDash([]);
    if(on){ell(c,PN_Z[i][0],PN_Z[i][1],13,13,null,0);c.beginPath();c.arc(PN_Z[i][0],PN_Z[i][1],11,0,TAU);c.moveTo(PN_Z[i][0]-19,PN_Z[i][1]);c.lineTo(PN_Z[i][0]+19,PN_Z[i][1]);c.moveTo(PN_Z[i][0],PN_Z[i][1]-19);c.lineTo(PN_Z[i][0],PN_Z[i][1]+19);c.strokeStyle='#fff';c.lineWidth=4;c.stroke();}});
  // Torwart
  const gcol=col(an?an.gk:s.gk),stand=[200,190];let kx=stand[0],ky=stand[1]+(an?0:Math.sin(t*3)*2),kr=0,arms=false;
  if(an){const u=zxOut((an.t-.05)/.45),z=an.g;kx=stand[0]+(PN_Z[z][0]-stand[0])*u;ky=stand[1]+(PN_Z[z][1]+(z===1?30:22)-stand[1])*u-(z===2?Math.sin(u*Math.PI)*0:0);kr=PN_DIVE[z][0]*u;arms=u>.05;}
  pnKeeper(c,kx,ky,kr,gcol,arms);
  // Netz vorn, Pfosten
  c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=1.5;c.beginPath();for(let x=74;x<=326;x+=14){c.moveTo(x,104);c.lineTo(x,238);}for(let y=104;y<=238;y+=14){c.moveTo(74,y);c.lineTo(326,y);}c.stroke();
  if(an&&an.r&&an.t>.55){const u=zxOut((an.t-.55)/.5),q=PN_Z[an.z];c.globalAlpha=.5*(1-Math.min(1,(an.t-.55)/1.1));ell(c,q[0],q[1],24+u*46,20+u*36,'#fff');c.globalAlpha=1;}
  box(c,64,98,14,146,4,'#fff',4);box(c,322,98,14,146,4,'#fff',4);box(c,64,92,272,14,4,'#fff',4);
  // Ball
  let bx=200,by=376,bs=1,show=true;
  if(an){const u=zxOut((an.t-.08)/.5),q=PN_Z[an.z];bx=200+(q[0]-200)*u+(an.z===1?0:an.z<1?1:-1)*36*Math.sin(u*Math.PI);by=376+(q[1]-376)*u-Math.sin(u*Math.PI)*26;bs=1-.5*u;
    if(an.t>.58){const d=an.t-.58;if(an.r){bs=.5;}else{bx=q[0]+(an.z===1?0:(an.z<1?-1:1)*d*70);by=q[1]+d*d*520-d*60;bs=.5+d*.25;}}
    if(an.t<.08){bx=200;by=376;}}
  else if(mem.pop>0){bs=1-mem.pop;}
  mem.pop=Math.max(0,(mem.pop||0)-dt*3);if(an&&an.t>1.8)mem.pop=1;
  ell(c,bx+3,by+18*bs,15*bs,6*bs,'rgba(0,0,0,.3)');if(show)stamp(c,'ball',bx,by,34*bs);
  // Schütze
  const sh=an?an.sh:s.sh;pnShooter(c,128,368,col(sh),an&&an.t<.3?Math.min(1,an.t/.08)*(an.t>.14?1-(an.t-.14)/.16:1):0);
  // Spielstand
  for(const q of[0,1]){const y=268+q*26;ell(c,30,y,9,9,teamCol(q),3);zpL(c,teamName(q).slice(0,11),44,y+1,15,'#fff',3.5);
    const hs=(s.hs[q]||[]).slice(-7);for(let i=0;i<Math.max(5,hs.length);i++){const v=hs[i],x=190+i*22;ell(c,x,y,8,8,v===1?'#35b56a':v===0?'#f0483e':'rgba(255,255,255,.55)',3);}
    label(c,String(s.g[q]),372,y,28,'#ffc629',5);}
  // Zustand / Knopf
  if(!s.end&&!an){const w=s.turn===me;
    if(w&&mem.sent!==s.ph+'_'+s.id){box(c,50,422,300,42,16,col(me),4);label(c,s.ph?'Wische zum Hechten!':'Wische zum Schießen!',200,444,24,'#fff');}
    else label(c,w?'Warte …':nm(s.turn)+(s.ph?' wählt den Sprung …':' zielt …'),200,444,22,'#fff');}
  if(an&&an.t>.55){const k=Math.min(1,(an.t-.55)*6);label(c,an.r?'TOOOR!':'GEHALTEN!',200,60,58*(.7+.3*k),an.r?'#ffc629':'#fff',8);
    if(!an.fx){an.fx=1;const q=PN_Z[an.z];zxBurst(mem,q[0],q[1],an.r?28:14,an.r?[col(an.sh),'#fff','#ffc629']:['#fff','#ffc629'],200,{life:.8,r:6});mem.pop=0;}}
  zxDraw(c,mem,dt);}
function pnAct(s,p,a){if(s.end||!a||p!==s.turn)return;const z=a.z;if(!Number.isInteger(z)||z<0||z>2)return;
  if(s.ph===0){s.z=z;s.ph=1;s.turn=s.gk;s.note=nm(s.gk)+' muss jetzt hechten'+(s.n>2?' ('+teamName(1-s.t)+')':'');return;}
  const t=s.t,goal=s.z!==z?1:0;s.hs[t].push(goal);s.g[t]+=goal;s.k[t]++;s.last={z:s.z,g:z,r:goal,sh:s.sh,gk:s.gk};s.id++;
  if(pnEnd(s))return;s.t=1-t;pnSeat(s);}
G({id:'penalty',n:'Elfmeter',c:'Party',i:'i_penalty',bg:'#1c9a4e',h:'Abwechselnd schießt ein Spieler und ein anderer hält.\nDer Schütze wischt nach links, nach oben oder nach rechts. Der Ball fliegt mit Kurve ins Tor.\nDer Torwart wischt in dieselbe Richtung, um zu hechten, und sieht den Schuss nicht vorher.\nSpringt er in die richtige Ecke, ist der Schuss gehalten, sonst ist es ein Tor. Jedes Team schießt 5-mal, bei Gleichstand gibt es Verlängerung. Zu dritt und viert spielt ihr in zwei Teams und wechselt euch ab.',
  init(n){const s={n,t:0,k:[0,0],g:[0,0],hs:[[],[]],id:0,last:{z:0,g:0,r:0,sh:0,gk:0}};pnSeat(s);return s;},
  score:(s,i)=>s.g[team(i)],
  skip(s){if(!s.end)pnAct(s,s.turn,{z:Math.floor(Math.random()*3)});},
  abot:(s)=>({z:Math.floor(Math.random()*3)}),
  act:pnAct,
  draw(r,s,me,act,mem){mem.s=s;mem.me=me;mem.act=act;const key=s.turn+'_'+s.ph+'_'+s.id;if(mem.key!==key){mem.key=key;mem.pick=-1;}
    const zone=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);if(l<36)return -1;const h=dx/l;return Math.abs(h)<.38?1:h<0?0:2;};
    const can=()=>{const S=mem.s;return!(S.end||mem.an||S.turn!==mem.me||mem.sent===S.ph+'_'+S.id);};
    stage(r,mem,{w:400,h:470,hint:'Wische nach links, nach oben oder nach rechts.',down:(x,y)=>{if(can())mem.sw=[[x,y],[x,y]];},
      move:(x,y)=>{if(mem.sw){mem.sw[1]=[x,y];mem.pick=zone(mem.sw[0],mem.sw[1]);}},
      up:()=>{const w=mem.sw;mem.sw=null;if(!w||!can())return;const z=zone(w[0],w[1]);mem.pick=-1;if(z>=0){mem.sent=mem.s.ph+'_'+mem.s.id;mem.act({z});}}},()=>{},(c,dt,t)=>pnPaint(c,dt,t,mem));}});

// ---------- Messerwerfen: alle werfen gleichzeitig auf dieselbe drehende Scheibe, wer ein steckendes Messer trifft, verliert die Runde
const KF_R=98,KF_CX=200,KF_CY=186,KF_AMMO=6,KF_FLY=.22;
function kfRound(s,R){s.rot=R()*TAU;s.w=1.6+R()*.8;s.wt=s.w;s.ch=1.2;s.st=[];for(let i=0;i<3;i++)s.st.push([zpR(i*TAU/3+R()*1.2,100),-1]);
  s.am=Array(s.n).fill(KF_AMMO);s.al=Array(s.n).fill(1);s.fl=[];s.cd=Array(s.n).fill(0);s.wait=1.6;s.over=0;}
function kfSpawn(n,p){return 200+(p-(n-1)/2)*Math.min(86,300/n);}
// Messer mit Spitze nach links (x=0), Griff rechts
function kfBlade(c,color,dim){box(c,34,-6,40,12,5,dim?'#6b7282':color,3.5);box(c,30,-11,8,22,3,'#ffd45e',3);
  c.beginPath();c.moveTo(0,0);c.lineTo(8,-8);c.lineTo(30,-7);c.lineTo(30,7);c.lineTo(8,8);c.closePath();c.fillStyle='#eef2f8';c.fill();c.strokeStyle=LINE;c.lineWidth=3.5;c.stroke();
  c.beginPath();c.moveTo(6,0);c.lineTo(28,0);c.strokeStyle='#b7c4d3';c.lineWidth=2.5;c.stroke();}
function kfKnife(c,x,y,rot,color,sc,dim){c.save();c.translate(x,y);c.rotate(rot);c.scale(sc||1,sc||1);kfBlade(c,color,dim);c.restore();}
G({id:'knife',n:'Messerwerfen',c:ACT,i:'i_knife',bg:'#d4591f',h:'Alle werfen gleichzeitig auf dieselbe drehende Holzscheibe: Tippe, um dein nächstes Messer zu werfen. Trifft dein Messer ein steckendes Messer, fliegt es weg und du bist für diese Runde raus. Wer als Letzter übrig ist, bekommt den Punkt. 3 Punkte gewinnen.',
  init(n,R){const s={n,sc:Array(n).fill(0),rd:1};kfRound(s,R);return s;},
  score:(s,i)=>s.sc[i],
  abot:(s,p)=>({}),
  act(s,p,a){if(s.end||s.wait>0||s.over||!Number.isInteger(p)||p<0||p>=s.n||!s.al[p]||s.am[p]<=0||s.cd[p]>0)return;
    s.am[p]--;s.cd[p]=.4;s.fl.push({p,t:KF_FLY});zxPush(s,'throw',p,0,0);},
  tick(s,dt,inp,R){if(s.end)return;
    for(let p=0;p<s.n;p++)s.cd[p]=Math.max(0,zpR(s.cd[p]-dt,100));
    s.ch-=dt;if(s.ch<=0){s.ch=1.2+R()*1.8;const m=1.2+R()*2.2;s.wt=R()<.5?m:-m;}s.w+=(s.wt-s.w)*Math.min(1,dt*2.2);s.rot=(s.rot+s.w*dt+TAU)%TAU;s.w=zpR(s.w,100);s.rot=zpR(s.rot,100);
    if(s.wait>0){s.wait-=dt;s.note=s.lastMsg||'Runde '+s.rd+' – gleich geht es los';if(s.wait<=0){s.wait=0;s.lastMsg='';if(s.over){s.rd++;kfRound(s,R);s.wait=1.3;}}return;}
    if(s.over)return;s.note='Tippe zum Werfen – nicht in ein Messer!';
    for(const f of s.fl){f.t-=dt;if(f.t>0)continue;f.done=1;const th=zpR(((Math.PI/2-s.rot)%TAU+TAU)%TAU,100);
      if(!s.al[f.p])continue;
      if(s.st.some(q=>Math.abs(zpAng(q[0],th))<.165)){s.al[f.p]=0;zxPush(s,'hit',f.p,th*100,0);}
      else{s.st.push([th,f.p]);zxPush(s,'stick',f.p,th*100,0);}}
    s.fl=s.fl.filter(f=>!f.done).map(f=>({p:f.p,t:zpR(f.t,100)}));
    const alive=range(s.n).filter(p=>s.al[p]);
    const canThrow=alive.some(p=>s.am[p]>0)||s.fl.length>0;
    if(alive.length<=1||!canThrow){
      const win=alive.length===1?alive:alive.length?alive:[];win.forEach(p=>s.sc[p]++);
      s.lastMsg=alive.length===1?nm(alive[0])+' gewinnt die Runde!':alive.length?'Unentschieden – alle Übrigen punkten':'Alle raus – kein Punkt';
      s.over=1;s.wait=2.2;
      const mx=Math.max(...s.sc);if(mx>=3&&s.sc.filter(v=>v===mx).length===1){s.end={w:[s.sc.indexOf(mx)]};s.end.t=s.sc.map((v,i)=>nm(i)+': '+v).join(' · ');}}},
  draw(r,s,me,act,mem,input){mem.s=s;mem.me=me;mem.act=act;
    const throwIt=()=>{const S=mem.s,now=performance.now();if(S.end||S.wait>0||S.over||!S.al[mem.me]||S.am[mem.me]<=0||now<(mem.tcd||0))return;mem.tcd=now+400;
      (mem.my=mem.my||[]).push({t:0});mem.act({});};
    stage(r,mem,{w:400,h:470,hint:'Tippe irgendwo zum Werfen.',down:throwIt},input,(c,dt,t)=>{
      const s=mem.s,me=mem.me;c.clearRect(0,0,400,470);c.fillStyle='#e7a25c';c.fillRect(0,0,400,470);
      c.fillStyle='#dc9146';for(let i=0;i<10;i++)c.fillRect(0,i*50+10,400,24);
      if(mem.rot==null||mem.rd!==s.rd){mem.rot=s.rot;mem.rd=s.rd;mem.emb={};mem.kf=[];mem.ps=[];}
      mem.rot=(mem.rot+s.w*dt+TAU*2)%TAU;mem.rot+=zpAng(s.rot,mem.rot)*Math.min(1,dt*5);mem.kick=Math.max(0,(mem.kick||0)-dt);mem.shake=Math.max(0,(mem.shake||0)-dt);
      zxEach(mem,s,e=>{if(e.t==='throw'&&e.p!==me)mem.kf.push({p:e.p,t:0,x:kfSpawn(s.n,e.p)});
        else if(e.t==='stick'){mem.kick=.18;const th=e.a/100,a=th+mem.rot;zxBurst(mem,KF_CX+Math.cos(a)*KF_R,KF_CY+Math.sin(a)*KF_R,7,['#e7b47a','#a9692f','#fff'],120,{life:.4,r:4});}
        else if(e.t==='hit'){mem.shake=.3;const th=e.a/100,a=th+mem.rot;mem.ps.push({p:e.p,t:0,a,dir:Math.random()<.5?-1:1});zxBurst(mem,KF_CX+Math.cos(a)*KF_R,KF_CY+Math.sin(a)*KF_R,14,['#ffc629','#fff','#ff7f32'],220,{life:.6,r:5});zxText(mem,zpNm(e.p,7)+' raus!',KF_CX,KF_CY+KF_R+6,col(e.p),26);}});
      c.save();if(mem.shake>0)c.translate((Math.random()-.5)*12*mem.shake*3,(Math.random()-.5)*12*mem.shake*3);
      c.save();c.translate(0,mem.kick*9);
      s.st.forEach((q,i)=>{const a=q[0]+mem.rot;if(mem.emb[i]==null)mem.emb[i]=q[1]<0?1:0;mem.emb[i]=Math.min(1,mem.emb[i]+dt*9);
        c.save();c.translate(KF_CX,KF_CY);c.rotate(a);c.translate(KF_R-26*zxOut(mem.emb[i]),0);kfKnife(c,0,0,0,q[1]<0?'#8a92a6':col(q[1]),1,q[1]<0);c.restore();});
      c.save();c.translate(KF_CX,KF_CY);c.globalAlpha=.25;ell(c,6,9,KF_R,KF_R,'#000');c.globalAlpha=1;ell(c,0,0,KF_R,KF_R,'#c98a4d',5);c.rotate(mem.rot);
      for(const[rr,cc]of[[76,'#b37636'],[51,'#b37636'],[26,'#a9692f']]){c.beginPath();c.arc(0,0,rr,0,TAU);c.strokeStyle=cc;c.lineWidth=5;c.stroke();}
      c.strokeStyle='#b37636';c.lineWidth=3;for(let i=0;i<5;i++){c.beginPath();c.arc(0,0,88,i*1.3,i*1.3+.55);c.stroke();}
      ell(c,0,0,9,9,'#a9692f',3);ell(c,-14,-58,6,3,'#9a5d28');c.restore();c.restore();
      // fliegende Messer (Spitze oben, kommen hinter dem Knopf hervor)
      const fly=(x0,col_,u)=>{const e=u*u*(3-2*u);kfKnife(c,x0+(KF_CX-x0)*e,430+(KF_CY+KF_R-430)*e,Math.PI/2,col_,1);};
      mem.kf=mem.kf.filter(k=>(k.t+=dt)<KF_FLY);for(const k of mem.kf)fly(k.x,col(k.p),k.t/KF_FLY);
      mem.my=(mem.my||[]).filter(k=>(k.t+=dt)<KF_FLY);for(const k of mem.my)fly(kfSpawn(s.n,me),col(me),k.t/KF_FLY);
      mem.ps=mem.ps.filter(k=>(k.t+=dt)<.9);for(const k of mem.ps){const a=k.a,x=KF_CX+Math.cos(a)*(KF_R+20)+k.dir*k.t*150,y=KF_CY+Math.sin(a)*(KF_R+20)+k.t*k.t*700-k.t*160;c.globalAlpha=1-k.t;kfKnife(c,x,y,Math.PI/2+k.dir*k.t*9,col(k.p),1);c.globalAlpha=1;}
      c.restore();zxDraw(c,mem,dt);
      // Kopfzeile: Spieler mit Punkten und Messern
      range(s.n).forEach(p=>{const w=Math.min(96,380/s.n),x=200+(p-(s.n-1)/2)*(w+3);zxPill(c,x,18,w,p,zpNm(p,5)+' '+s.sc[p]);
        for(let i=0;i<KF_AMMO;i++){const on=s.al[p]&&i<s.am[p];box(c,x-w/2+10+i*((w-20)/(KF_AMMO-1))-3,34,6,13,2,on?col(p):'rgba(20,22,31,.35)',on?2.5:0);}
        if(!s.al[p]&&!s.over)label(c,'raus',x,62,14,'#fff',3);});
      // Wurfknopf
      const can=!s.end&&s.wait<=0&&!s.over&&s.al[me]&&s.am[me]>0,cdp=Math.max(0,Math.min(1,(mem.tcd-performance.now())/400));
      box(c,40,402,320,56,18,can?col(me):'rgba(20,22,31,.5)',4);if(can&&cdp>0){c.globalAlpha=.4;box(c,40,402,320*cdp,56,18,'#000');c.globalAlpha=1;}
      label(c,s.over?'Runde vorbei':s.wait>0?(s.wait>.5?'Mach dich bereit':'LOS!'):!s.al[me]?'Du bist raus':s.am[me]<=0?'Keine Messer mehr':'WERFEN!',200,430,30,'#fff');
      if(s.wait>0&&!s.over&&s.wait<1.3&&!s.end){label(c,'Runde '+s.rd,200,KF_CY,50,'#fff',7);}
      if(s.over&&s.lastMsg)label(c,s.lastMsg,200,KF_CY,24,'#fff',6);});}});

// ---------- Maulwurf: gleiches Lochfeld für alle, wer den Maulwurf zuerst trifft, bekommt den Punkt (Reaktionszeit zählt wie beim Früchte-Duell)
const MO_X=[80,200,320],MO_Y=[150,268,386],MO_WIN=7;
const moPos=h=>[MO_X[h%3],MO_Y[h/3|0]];
function moHole(c,x,y,back){if(back){ell(c,x,y+2,54,20,'#7a4e2a',4);ell(c,x,y+4,44,14,'#2b1d14');}else{c.beginPath();c.ellipse(x,y+4,54,20,0,0,Math.PI);c.lineTo(x-54,y+14);c.bezierCurveTo(x-40,y+34,x+40,y+34,x+54,y+14);c.closePath();c.fillStyle='#9a6334';c.fill();c.strokeStyle=LINE;c.lineWidth=4;c.stroke();}}
function moMole(c,x,y,u,o){// u: 0 unten, 1 oben
  c.save();c.translate(x,y+104*(1-u));const wig=o.dizzy?Math.sin(o.t*30)*3:0;c.translate(wig,0);
  for(const z of[-1,1]){ell(c,z*34,-14,13,10,'#ff8fb8',3.5);for(const q of[-1,0,1])c.fillStyle=LINE,ell(c,z*34+q*4,-22,2,3,LINE);}
  box(c,-40,-78,80,84,34,'#8a5a3a',4.5);ell(c,0,-14,26,24,'#a9754d');
  ell(c,0,-48,13,10,'#ff8fb8',3.5);ell(c,-4,-51,4,2.5,'rgba(255,255,255,.7)');
  for(const z of[-1,1]){if(o.dizzy){c.strokeStyle=LINE;c.lineWidth=3;c.beginPath();c.moveTo(z*17-6,-72);c.lineTo(z*17+6,-60);c.moveTo(z*17+6,-72);c.lineTo(z*17-6,-60);c.stroke();}
    else{ell(c,z*17,-66,8,9,'#fff',3);ell(c,z*17+(o.look||0)*2,-65,3.5,4.5,LINE);}}
  box(c,-8,-36,16,13,3,'#fff',3);c.beginPath();c.moveTo(0,-36);c.lineTo(0,-23);c.strokeStyle=LINE;c.lineWidth=2;c.stroke();
  box(c,-42,-82,84,14,7,o.band||'#f0483e',4);c.restore();}
function moMallet(c,x,y,color,u,al){c.save();c.globalAlpha=al;c.translate(x+(1-u)*26,y-20-(1-u)*96);c.rotate((1-u)*.7);
  box(c,-9,-170,18,150,6,'#c98a4d',4);box(c,-9,-170,6,150,3,'rgba(255,255,255,.25)');
  box(c,-52,-34,104,62,16,color,5);box(c,-52,-34,104,14,8,'rgba(255,255,255,.35)');box(c,-52,14,104,14,8,'rgba(0,0,0,.18)');box(c,-62,-26,14,46,6,shade(color,-.2),4);box(c,48,-26,14,46,6,shade(color,-.2),4);c.restore();}
function moSpawn(s,R){const free=range(s.n).filter(p=>!s.m.some(q=>q.c===p)),hs=range(9).filter(h=>!s.m.some(q=>q.h===h));if(!free.length||!hs.length)return;
  s.k++;s.m.push({i:s.k,h:hs[R.int(hs.length)],c:free[R.int(free.length)],l:+Math.max(1.3,2-s.k*.02).toFixed(1)});}
G({id:'mole',n:'Maulwurf',c:ACT,i:'i_mole',bg:'#8a4b2b',h:'Jeder Maulwurf trägt ein Stirnband in der Farbe eines Spielers.\nTippe nur auf die Löcher mit Maulwürfen in deiner eigenen Farbe: Das gibt einen Punkt.\nTippst du einen Maulwurf einer anderen Farbe, verlierst du einen Punkt.\nTippst du ins Leere, bist du kurz gesperrt.\nWer zuerst 7 Punkte hat, gewinnt.',
  init(n){return{n,sc:Array(n).fill(0),k:0,m:[],w:1.2};},
  score:(s,i)=>s.sc[i],
  abot:(s,p)=>{const m=s.m.find(q=>q.c===p);return m?{h:m.h}:null;},
  act(s,p,a,R){if(s.end||!a||!Number.isInteger(p)||p<0||p>=s.n||!Number.isInteger(a.h)||a.h<0||a.h>8)return;
    const i=s.m.findIndex(q=>q.h===a.h);if(i<0)return;const m=s.m[i];
    if(m.c===p){s.m.splice(i,1);s.sc[p]++;zxPush(s,'hit',p,m.h,m.c);if(s.sc[p]>=MO_WIN)s.end={w:[p]};}
    else{s.sc[p]=Math.max(0,s.sc[p]-1);zxPush(s,'wrong',p,m.h,m.c);}},
  tick(s,dt,inp,R){if(s.end)return;
    s.m.forEach(q=>q.l=+(q.l-dt).toFixed(2));s.m=s.m.filter(q=>q.l>0);
    s.w-=dt;if(s.w<=0){moSpawn(s,R);s.w=.5+R()*.9;}
    s.note='Nur deine Farbe schlagen!';},
  draw(r,s,me,act,mem,input){mem.s=s;mem.act=act;mem.me=me;
    stage(r,mem,{w:400,h:450,hint:'Tippe nur Maulwürfe mit deinem Stirnband. Andere Farben kosten einen Punkt.',down:(x,y)=>{const S=mem.s,now=performance.now();if(S.end||now<(mem.lock||0))return;
      let hit=-1;for(let h=0;h<9;h++){const q=moPos(h);if(Math.abs(x-q[0])<58&&y>q[1]-92&&y<q[1]+30)hit=h;}if(hit<0)return;
      (mem.mal=mem.mal||[]).push({h:hit,t:0,p:mem.me});
      const m=S.m.find(q=>q.h===hit);
      if(m){mem.act({h:hit});if(m.c!==mem.me){mem.lock=now+600;}return;}
      mem.lock=now+600;zxText(mem,'Daneben!',moPos(hit)[0],moPos(hit)[1]-70,'#fff',28,'fs');}},input,(c,dt,t)=>{
      const s=mem.s,me=mem.me,now=performance.now();c.clearRect(0,0,400,450);
      c.fillStyle='#a8622f';c.fillRect(0,0,400,450);c.fillStyle='#965829';const Rn=RNG(8);for(let i=0;i<30;i++){const x=Rn()*400,y=Rn()*450;c.fillRect(x,y,14,5);c.fillRect(x+5,y-5,4,10);}
      zxEach(mem,s,e=>{const q=moPos(e.a);
        if(e.t==='hit'){mem.dz={h:e.a,t:0,c:e.b};for(const k in mem.mu||{})if(mem.mu[k].h===e.a)delete mem.mu[k];if(e.p!==me)(mem.mal=mem.mal||[]).push({h:e.a,t:0,p:e.p});zxBurst(mem,q[0],q[1]-40,18,[col(e.p),'#fff','#ffc629'],220,{life:.7,r:5});zxText(mem,'+1',q[0],q[1]-100,col(e.p),26,'fs');zxText(mem,zpNm(e.p,7),q[0],q[1]-126,'#fff',18,'fs');mem.shake=.15;}
        else if(e.t==='wrong'){if(e.p!==me)(mem.mal=mem.mal||[]).push({h:e.a,t:0,p:e.p});zxText(mem,zpNm(e.p,7)+' −1',q[0],q[1]-100,'#fff',24,'fs');zxBurst(mem,q[0],q[1]-40,8,['#fff','#ffc629'],120,{life:.4,r:3});}});
      // Maulwuerfe: rauf und runter
      const mu=mem.mu||(mem.mu={});for(const m of s.m){const o=mu[m.i]||(mu[m.i]={u:0,h:m.h,c:m.c});o.u=Math.min(1,o.u+dt*8);o.on=1;}
      for(const k in mu){if(!s.m.some(m=>String(m.i)===k)){mu[k].u-=dt*8;if(mu[k].u<=0)delete mu[k];}}
      mem.shake=Math.max(0,(mem.shake||0)-dt);c.save();if(mem.shake>0)c.translate((Math.random()-.5)*12*mem.shake*3,(Math.random()-.5)*12*mem.shake*3);
      const dz=mem.dz;if(dz){dz.t+=dt;if(dz.t>.7)mem.dz=null;}
      for(let h=0;h<9;h++){const[x,y]=moPos(h);moHole(c,x,y,true);
        c.save();c.beginPath();c.rect(x-70,y-130,140,130+14);c.clip();
        for(const k in mu){const o=mu[k];if(o.h!==h)continue;moMole(c,x,y,zxOut(o.u),{look:Math.sin(t*3),band:col(o.c),t});}
        if(dz&&dz.h===h){const u=Math.max(0,1-dz.t*3.2);moMole(c,x,y+6,u,{dizzy:1,t,band:col(dz.c)});if(u>0.1)for(let i=0;i<3;i++)stamp(c,'star',x+Math.cos(t*8+i*2.1)*34,y-96+Math.sin(t*8+i*2.1)*8,18);}
        c.restore();moHole(c,x,y,false);
        if(s.m.some(m=>m.h===h&&m.c===me)){c.strokeStyle='#fff';c.lineWidth=4;c.setLineDash([8,7]);c.lineDashOffset=-t*20;c.beginPath();c.ellipse(x,y+6,64,26,0,0,TAU);c.stroke();c.setLineDash([]);}}
      mem.mal=(mem.mal||[]).filter(m=>(m.t+=dt)<.4);for(const m of mem.mal){const[x,y]=moPos(m.h),u=m.t<.12?zxOut(m.t/.12):1-(m.t-.12)/.28*.5;moMallet(c,x,y,col(m.p),u,m.t>.3?1-(m.t-.3)*10:1);
        if(m.t>.1&&m.t<.22){c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.arc(x,y-8,64,.2,Math.PI-.2);c.stroke();}}
      c.restore();
      if(now<(mem.lock||0)){c.globalAlpha=.3;c.fillStyle='#14161f';c.fillRect(0,0,400,450);c.globalAlpha=1;label(c,'Gesperrt',200,425,34,'#fff',6);}
      zxDraw(c,mem,dt);zxDraw(c,mem,dt,'fs');
      range(s.n).forEach(p=>{const w=Math.min(96,380/s.n);zxPill(c,200+(p-(s.n-1)/2)*(w+3),20,w,p,zpNm(p,5)+' '+s.sc[p]);});
      });}});

// ---------- Bogenschießen: Ziehen und Loslassen, Wind und Zittern beachten, je 5 Pfeile
const AR_CX=200,AR_CY=190,AR_R=140,AR_K=2.6,AR_N=5,AR_BX=200,AR_BY=452;
const arPts=(x,y)=>{const d=Math.hypot(x-AR_CX,y-AR_CY);return d>=AR_R?0:10-Math.floor(d/(AR_R/10));};
function arTarget(c,t){box(c,AR_CX-6,AR_CY+70,12,130,3,'#8a5a34',3.5);c.beginPath();c.moveTo(AR_CX-24,AR_CY+190);c.lineTo(AR_CX,AR_CY+100);c.lineTo(AR_CX+24,AR_CY+190);c.strokeStyle=LINE;c.lineWidth=12;c.stroke();c.strokeStyle='#8a5a34';c.lineWidth=6;c.stroke();
  ell(c,AR_CX+5,AR_CY+8,AR_R+2,AR_R+2,'rgba(0,0,0,.25)');ell(c,AR_CX,AR_CY,AR_R+5,AR_R+5,'#fff',5);
  const cols=['#fff','#fff','#2b2f45','#2b2f45','#2f9bf2','#2f9bf2','#f0483e','#f0483e','#ffc629','#ffc629'];
  for(let i=0;i<10;i++){ell(c,AR_CX,AR_CY,AR_R-i*14,AR_R-i*14,cols[i]);c.strokeStyle=i===2||i===3?'#8a92a6':LINE;c.lineWidth=i%2?2:3;c.beginPath();c.arc(AR_CX,AR_CY,AR_R-i*14,0,TAU);c.stroke();}}
function arArrow(c,x,y,ang,len,color,sc){c.save();c.translate(x,y);c.rotate(ang);c.scale(sc,sc);c.beginPath();c.moveTo(0,0);c.lineTo(-len,0);c.strokeStyle=LINE;c.lineWidth=6;c.stroke();c.strokeStyle='#d9b27a';c.lineWidth=3;c.stroke();
  c.beginPath();c.moveTo(0,0);c.lineTo(-10,-5);c.lineTo(-10,5);c.closePath();c.fillStyle='#cfd6e2';c.fill();c.lineWidth=2.5;c.strokeStyle=LINE;c.stroke();
  for(const z of[-1,1]){c.beginPath();c.moveTo(-len+2,0);c.lineTo(-len-9,z*8);c.lineTo(-len+14,z*2);c.closePath();c.fillStyle=color;c.fill();c.lineWidth=2.5;c.stroke();}c.restore();}
G({id:'archery',n:'Bogenschießen',c:ACT,i:'i_archery',bg:'#ff8a3d',h:'Jeder schießt abwechselnd 5 Pfeile. Tippe auf den Bildschirm und ziehe nach unten: So spannst du den Bogen, das Fadenkreuz zeigt, wohin der Pfeil fliegt. Loslassen schießt. Die Hand zittert und der Wind schiebt den Pfeil zur Seite, rechne beides ein. Je näher an der Mitte, desto mehr Punkte (bis 10). Die meisten Punkte gewinnen.',
  init(n,R){return{n,turn:0,sc:Array(n).fill(0),a:Array(n).fill(0),wd:Math.round((R()*2-1)*6),h:[],id:0};},
  score:(s,i)=>s.sc[i],
  skip(s){if(s.end)return;arShot(s,s.turn,AR_CX+(Math.random()-.5)*120,AR_CY+(Math.random()-.5)*120,Math.random);},
  abot:(s,p)=>({x:AR_CX+(Math.random()-.5)*80-s.wd*5,y:AR_CY+(Math.random()-.5)*80}),
  act(s,p,a,R){if(s.end||!a||p!==s.turn||s.a[p]>=AR_N||!Number.isFinite(+a.x)||!Number.isFinite(+a.y))return;arShot(s,p,zpC(+a.x,-40,440),zpC(+a.y,-40,300),R);},
  draw(r,s,me,act,mem){mem.s=s;mem.me=me;mem.act=act;
    stage(r,mem,{w:400,h:480,hint:'Ziehen und loslassen. Achte auf den Wind.',
      down:(x,y)=>{const S=mem.s;if(S.end||S.turn!==mem.me||mem.ai||mem.sent===S.id+'_'+S.turn)return;mem.ds={x,y,t:performance.now()};mem.pv=null;},
      move:(x,y)=>{if(!mem.ds)return;mem.pv=[x-mem.ds.x,y-mem.ds.y];},
      up:()=>{const d=mem.ds,S=mem.s;if(!d||!mem.pv||S.end||S.turn!==mem.me){mem.ds=mem.pv=null;return;}const a=arAim(mem,performance.now()/1000);mem.ds=mem.pv=null;
        if(a.len<30)return;mem.sent=S.id+'_'+S.turn;mem.act({x:Math.round(a.x),y:Math.round(a.y)});}},()=>{},(c,dt,t)=>arPaint(c,dt,t,mem));}});
function arShot(s,p,x,y,R){const wx=s.wd*5,dx=(R()-.5)*3,dy=(R()-.5)*3,fx=zpR(x+wx+dx,10),fy=zpR(y+dy,10),pt=arPts(fx,fy);
  s.sc[p]+=pt;s.a[p]++;s.h.push([zpR(fx,1),zpR(fy,1),p]);s.id++;zxPush(s,'shot',p,fx,fy);
  s.wd=Math.max(-6,Math.min(6,s.wd+Math.round((R()*2-1)*4)));s.lastPt=pt;
  if(s.a.every(v=>v>=AR_N)){winBest(s,s.sc);s.turn=null;s.note='';return;}
  let q=p;for(let i=0;i<s.n;i++){q=(q+1)%s.n;if(s.a[q]<AR_N)break;}s.turn=q;s.note=nm(q)+' schießt · Pfeil '+(s.a[q]+1)+' von '+AR_N;}
// Zielpunkt aus dem Zug: gezogener Weg, Zittern nimmt mit der Haltezeit zu
function arAim(mem,t){const v=mem.pv||[0,0],len=Math.hypot(v[0],v[1]),hold=Math.min(1.5,performance.now()/1000-(mem.ds?mem.ds.t/1000:0)),am=2+hold*2.2;
  const x=AR_BX-v[0]*AR_K+Math.sin(t*7.3)*am+Math.sin(t*3.1)*am*.6,y=AR_BY-v[1]*AR_K+Math.cos(t*6.1)*am+Math.cos(t*2.7)*am*.6;return{x,y,len,pw:Math.min(1,len/120)};}
function arPaint(c,dt,t,mem){const s=mem.s,me=mem.me;c.clearRect(0,0,400,480);
  c.fillStyle='#9fd8ff';c.fillRect(0,0,400,330);c.fillStyle='#bfe8ff';ell(c,70,60,50,16,'#fff');ell(c,110,50,34,14,'#fff');ell(c,320,90,46,14,'#fff');
  c.fillStyle='#6fc24f';c.beginPath();c.moveTo(0,300);c.quadraticCurveTo(100,250,200,290);c.quadraticCurveTo(300,320,400,270);c.lineTo(400,480);c.lineTo(0,480);c.closePath();c.fill();c.fillStyle='#5cb143';for(let i=0;i<7;i++)c.fillRect(0,340+i*22,400,9);
  mem.hv=mem.hv||{};
  zxEach(mem,s,e=>{if(e.t==='shot'){const ix=s.h.length-1;mem.ai={i:ix,t:0,p:e.p,x:e.a,y:e.b};mem.hv[ix]=0;}});
  // Wind
  if(mem.wi==null)mem.wi=s.wd;mem.wi+=(s.wd-mem.wi)*Math.min(1,dt*3);
  arTarget(c,t);
  // Pfeile im Ziel
  mem.hv=mem.hv||{};s.h.forEach((q,i)=>{if(mem.hv[i]==null)mem.hv[i]=mem.ai&&mem.ai.i===i?0:1;mem.hv[i]=Math.min(1,mem.hv[i]+dt*3);const w=mem.hv[i]<1?Math.sin(mem.hv[i]*30)*(1-mem.hv[i])*.12:0;
    if(mem.ai&&mem.ai.i===i&&mem.ai.t<.55)return;arArrow(c,q[0],q[1],-1.25+w,30,col(q[2]),1);});
  // Flug
  const ai=mem.ai;if(ai){ai.t+=dt;const T=.55,u=Math.min(1,ai.t/T),e=u*u*(3-2*u);
    if(ai.t<T){const x=AR_BX+(ai.x-AR_BX)*e,y=AR_BY+(ai.y-AR_BY)*e-Math.sin(u*Math.PI)*70,nx=AR_BX+(ai.x-AR_BX)*Math.min(1,e+.02),ny=AR_BY+(ai.y-AR_BY)*Math.min(1,e+.02)-Math.sin(Math.min(1,u+.02)*Math.PI)*70;
      arArrow(c,x,y,Math.atan2(ny-y,nx-x),48,col(ai.p),1-.62*e);}
    else if(!ai.fx){ai.fx=1;const pt=arPts(ai.x,ai.y);zxBurst(mem,ai.x,ai.y,pt>=9?22:10,pt>=9?['#ffc629','#fff',col(ai.p)]:['#fff','#d9b27a'],170,{life:.6,r:4});zxText(mem,pt?String(pt):'Daneben',ai.x,ai.y-26,pt>=9?'#ffc629':'#fff',pt?38:24);}
    else if(ai.t>1.2)mem.ai=null;}
  // Bogen und Fadenkreuz
  const mine=s.turn===me&&!s.end&&!mem.ai&&mem.sent!==s.id+'_'+s.turn,pulling=mine&&mem.ds&&mem.pv,A=pulling?arAim(mem,t):null;
  const pull=pulling?Math.min(120,A.len):0;
  c.save();c.translate(AR_BX,AR_BY);c.beginPath();c.moveTo(0,-70);c.quadraticCurveTo(38,0,0,70);c.strokeStyle=LINE;c.lineWidth=12;c.stroke();c.strokeStyle=mine?col(me):'#a9692f';c.lineWidth=7;c.stroke();
  c.beginPath();c.moveTo(0,-70);c.lineTo(0,pull*.34);c.lineTo(0,70);c.strokeStyle='#fff';c.lineWidth=2.5;c.stroke();c.restore();
  if(pulling&&!mem.ai)arArrow(c,AR_BX,AR_BY-8-pull*.34+0,-Math.PI/2,56,col(me),1);
  else if(mine)arArrow(c,AR_BX,AR_BY-8,-Math.PI/2,56,col(me),1);
  if(pulling&&A.len>8){const ok=A.len>=30,cx=zpC(A.x,10,390),cy=zpC(A.y,10,300);c.setLineDash([5,7]);c.lineDashOffset=-t*20;c.beginPath();c.moveTo(AR_BX,AR_BY-20);c.lineTo(cx,cy);c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=3;c.stroke();c.setLineDash([]);
    c.strokeStyle=ok?'#fff':'rgba(255,255,255,.5)';c.lineWidth=3.5;c.beginPath();c.arc(cx,cy,14,0,TAU);c.moveTo(cx-22,cy);c.lineTo(cx-7,cy);c.moveTo(cx+7,cy);c.lineTo(cx+22,cy);c.moveTo(cx,cy-22);c.lineTo(cx,cy-7);c.moveTo(cx,cy+7);c.lineTo(cx,cy+22);c.stroke();
    box(c,300,420,84,14,7,'#0006',2.5);box(c,302,422,Math.max(8,80*A.pw),10,5,A.pw<.3?'#f0483e':'#35b56a');}
  // Windanzeige
  box(c,14,426,98,44,14,'#fff',3.5);label(c,'Wind',44,440,13,LINE,0);const wv=Math.round(s.wd);
  c.save();c.translate(78,452);if(wv){c.scale(wv<0?-1:1,1);const L=8+Math.abs(mem.wi)*4;c.beginPath();c.moveTo(-L,0);c.lineTo(L,0);c.strokeStyle=LINE;c.lineWidth=5;c.stroke();c.beginPath();c.moveTo(L+6,0);c.lineTo(L-5,-8);c.lineTo(L-5,8);c.closePath();c.fillStyle=LINE;c.fill();}else label(c,'still',0,0,14,LINE,0);c.restore();
  if(wv)label(c,String(Math.abs(wv)),44,458,18,LINE,0);
  for(let i=0;i<5;i++){if(wv){c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=2.5;const x=((t*(60+Math.abs(s.wd)*28)*(wv<0?-1:1)+i*131)%440+440)%440-20;c.beginPath();c.moveTo(x,30+i*52);c.lineTo(x+22,30+i*52);c.stroke();}}
  range(s.n).forEach(p=>{const w=Math.min(96,380/s.n);zxPill(c,200+(p-(s.n-1)/2)*(w+3),16,w,p,zpNm(p,4)+' '+s.sc[p]);
    if(p===s.turn&&!s.end){c.fillStyle='#fff';c.beginPath();c.moveTo(200+(p-(s.n-1)/2)*(w+3)-6,34);c.lineTo(200+(p-(s.n-1)/2)*(w+3)+6,34);c.lineTo(200+(p-(s.n-1)/2)*(w+3),42);c.fill();}});
  if(!s.end&&!mem.ai){const txt=mine?(pulling?'':'Ziehen und loslassen!'):s.turn===me?'':nm(s.turn)+' schießt …';if(txt)label(c,txt,200,400,mine?24:20,'#fff',5);}
  zxDraw(c,mem,dt);}

// ---------- Fliegen fangen: Frösche am Rand, tippen schießt die Zunge, wer zuerst 10 Fliegen hat, gewinnt
const FG_WIN=10,FG_MOUTH={b:[200,344],t:[200,56],l:[56,200],r:[344,200]},FG_POS={b:[200,356],t:[200,44],l:[44,200],r:[356,200]},FG_ROT={b:0,t:Math.PI,l:Math.PI/2,r:-Math.PI/2};
function fgFly(c,x,y,a,t,sz){c.save();c.translate(x,y);c.rotate(a+Math.PI/2);const k=sz||1,fl=Math.abs(Math.sin(t*45));
  for(const z of[-1,1]){c.save();c.rotate(z*(.5+fl*.5));ell(c,z*9*k,-3*k,9*k,4.5*k*(.4+fl*.6),'rgba(235,246,255,.9)',2);c.restore();}
  ell(c,0,0,5.5*k,9*k,'#2b2f45',3);ell(c,0,-8*k,4.5*k,4*k,'#3a4160',2.5);ell(c,-2*k,-9*k,1.6*k,1.6*k,'#f0483e');ell(c,2*k,-9*k,1.6*k,1.6*k,'#f0483e');c.restore();}
function fgFrog(c,side,color,t,open,name){c.save();const P=FG_POS[side];c.translate(P[0],P[1]);c.rotate(FG_ROT[side]);c.scale(.78,.78);
  c.globalAlpha=.25;ell(c,5,8,46,30,'#000');c.globalAlpha=1;ell(c,0,4,50,34,'#2f9b4a',4);ell(c,-22,6,12,14,'#2f9b4a',0);
  for(const z of[-1,1]){c.save();c.translate(z*36,14);c.rotate(z*.5);ell(c,0,0,12,22,color,4);for(const q of[-1,0,1])ell(c,q*7,-20,4,6,color,3);c.restore();}
  ell(c,0,-2,34,28,color,4.5);ell(c,0,8,22,14,shade(color,.4));
  for(const z of[-1,1]){ell(c,z*20,-24,13,13,color,4);ell(c,z*20,-25,8.5,9,'#fff',3);ell(c,z*20,-28,4,4.5,LINE);}
  c.beginPath();c.moveTo(-18,-12);c.quadraticCurveTo(0,-6+open*8,18,-12);c.strokeStyle=LINE;c.lineWidth=4;c.stroke();if(open>0)ell(c,0,-12,13,4+open*4,'#c23b5a',2.5);c.restore();}
G({id:'frogs',n:'Fliegen fangen',c:ACT,i:'i_frogs',bg:'#7ed321',h:'Jeder Frosch sitzt an seinem Rand des Teichs. Tippe auf eine Fliege, um deine Zunge dorthin zu schießen. Wer eine Fliege trifft, bekommt 1 Punkt. Nach jedem Schuss muss die Zunge kurz zurück. Wer zuerst 10 Fliegen hat, gewinnt.',
  init(n,R){const s={n,sc:Array(n).fill(0),f:[],nid:0,cd:Array(n).fill(0),sp:0};for(let i=0;i<3+n;i++)fgSpawn(s,R);return s;},
  score:(s,i)=>s.sc[i],
  abot:(s,p)=>s.f.length?(q=>({x:q.x,y:q.y}))(s.f[Math.floor(Math.random()*s.f.length)]):null,
  act(s,p,a){if(s.end||!a||!Number.isInteger(p)||p<0||p>=s.n||s.cd[p]>0||!Number.isFinite(+a.x)||!Number.isFinite(+a.y))return;
    const side=zpSides(s.n)[p],M=FG_MOUTH[side],tx=zpC(+a.x,0,400),ty=zpC(+a.y,0,400),dx=tx-M[0],dy=ty-M[1],L=Math.hypot(dx,dy);if(L<8)return;
    const len=Math.min(L,275),ux=dx/L,uy=dy/L;s.cd[p]=.55;let best=-1,bd=1e9;
    s.f.forEach((f,i)=>{const px=f.x-M[0],py=f.y-M[1],u=zpC(px*ux+py*uy,0,len),d=Math.hypot(px-ux*u,py-uy*u);if(d<22&&u<bd){bd=u;best=i;}});
    zxPush(s,'tongue',p,M[0]+ux*len,M[1]+uy*len);
    if(best>=0){const f=s.f[best];s.f.splice(best,1);s.sc[p]++;zxPush(s,'catch',p,f.x,f.y);s.sp=Math.min(s.sp,.3)||.3;if(s.sc[p]>=FG_WIN)s.end={w:[p],t:nm(p)+' hat '+FG_WIN+' Fliegen!'};}},
  tick(s,dt,inp,R){if(s.end)return;for(let p=0;p<s.n;p++)s.cd[p]=Math.max(0,zpR(s.cd[p]-dt,100));
    for(const f of s.f){f.a+=(R()-.5)*9*dt;f.sp=zpC(f.sp+(R()-.5)*40*dt,60,115);let nx=f.x+Math.cos(f.a)*f.sp*dt,ny=f.y+Math.sin(f.a)*f.sp*dt;
      const dx=nx-200,dy=ny-200,d=Math.hypot(dx,dy);if(d>120){f.a=Math.atan2(-dy,-dx)+(R()-.5);nx=200+dx/d*118;ny=200+dy/d*118;}f.x=zpR(nx,10);f.y=zpR(ny,10);f.a=zpR(f.a,100);f.sp=Math.round(f.sp);}
    if(s.f.length<3+s.n){s.sp-=dt;if(s.sp<=0){fgSpawn(s,R);s.sp=.6+R()*.6;}}else s.sp=.4;
    s.note='Wer zuerst '+FG_WIN+' Fliegen fängt, gewinnt';},
  draw(r,s,me,act,mem,input){mem.s=s;mem.me=me;mem.act=act;
    stage(r,mem,{w:400,h:400,hint:'Tippe auf eine Fliege, um deine Zunge zu schießen',down:(x,y)=>{const S=mem.s,now=performance.now();if(S.end||now<(mem.cd||0))return;
      const side=zpSides(S.n)[mem.me],V=zxMap(side,1),[gx,gy]=V.from(x,y),M=FG_MOUTH[side],L=Math.hypot(gx-M[0],gy-M[1]);if(L<8)return;mem.cd=now+550;
      const len=Math.min(L,275);(mem.tg=mem.tg||[]).push({p:mem.me,x:M[0]+(gx-M[0])/L*len,y:M[1]+(gy-M[1])/L*len,t:0,mine:1});mem.act({x:Math.round(gx),y:Math.round(gy)});}},input,(c,dt,t)=>{
      const s=mem.s,me=mem.me,sides=zpSides(s.n),side=sides[me],V=zxMap(side,1);c.clearRect(0,0,400,400);
      zxEach(mem,s,e=>{if(e.t==='tongue'&&e.p!==me){const M=FG_MOUTH[sides[e.p]];(mem.tg=mem.tg||[]).push({p:e.p,x:e.a,y:e.b,t:0});}
        else if(e.t==='catch'){const tg=(mem.tg||[]).filter(g=>g.p===e.p).pop();if(tg)tg.got=[e.a,e.b];zxBurst(mem,e.a,e.b,12,[col(e.p),'#fff','#ffc629'],140,{life:.5,r:4});const q=V.to(e.a,e.b);zxText(mem,'+1',q[0],q[1]-18,'#fff',30,'fs');}});
      c.save();zxView(c,side,1);
      c.fillStyle='#3fb8d8';c.fillRect(0,0,400,400);c.fillStyle='#35a8c8';for(let i=0;i<9;i++)c.fillRect(0,i*50+8,400,18);
      c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=3;for(let i=0;i<6;i++){const x=(i*71+t*8)%400,y=40+((i*97)%330);c.beginPath();c.arc(x,y,9,3.6,5.8);c.stroke();}
      for(const[x,y,r]of[[120,110,30],[290,130,34],[110,290,32],[280,285,28],[200,200,42]]){ell(c,x+4,y+6,r,r*.9,'rgba(0,0,0,.2)');c.beginPath();c.moveTo(x,y);c.arc(x,y,r,.5,TAU-.5+.0);c.closePath();c.fillStyle='#4fc25f';c.fill();c.strokeStyle=LINE;c.lineWidth=4;c.stroke();}
      ell(c,200,200,128,128,null,0);c.setLineDash([6,8]);c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=3;c.beginPath();c.arc(200,200,126,0,TAU);c.stroke();c.setLineDash([]);
      // Fliegen
      for(const f of s.f){const g=glide(mem,'f'+f.i,f.x,f.y,dt);const a=f.a+Math.sin(t*20+f.i)*.3;zxShadow(c,g.x+5,g.y+12,10,5,.25);fgFly(c,g.x+Math.sin(t*17+f.i)*1.5,g.y+Math.cos(t*19+f.i)*1.5-4,a,t+f.i,1);}
      // Zungen und Frösche
      mem.tg=(mem.tg||[]).filter(g=>(g.t+=dt)<.34);const open={};
      for(const g of mem.tg){const M=FG_MOUTH[sides[g.p]],u=g.t<.11?zxOut(g.t/.11):1-zxOut((g.t-.11)/.23),ex=M[0]+(g.x-M[0])*u,ey=M[1]+(g.y-M[1])*u;open[g.p]=1;
        c.beginPath();c.moveTo(M[0],M[1]);c.lineTo(ex,ey);c.strokeStyle=LINE;c.lineWidth=13;c.stroke();c.strokeStyle='#ff7fa8';c.lineWidth=7;c.stroke();ell(c,ex,ey,9,9,'#ff7fa8',3.5);
        if(g.got&&g.t>.08){fgFly(c,ex,ey,Math.atan2(ey-M[1],ex-M[0]),t,.9);}}
      sides.forEach((sd,p)=>fgFrog(c,sd,col(p),t,open[p]?1:0));
      zxDraw(c,mem,dt);c.restore();zxDraw(c,mem,dt,'fs');
      sides.forEach((sd,p)=>{const q=FG_POS[sd],rot=FG_ROT[sd],at=(x,y)=>V.to(q[0]+x*Math.cos(rot)-y*Math.sin(rot),q[1]+x*Math.sin(rot)+y*Math.cos(rot));
        const a=at(-84,-4),b=at(-84,22);label(c,String(s.sc[p]),a[0],a[1],40,col(p),6);label(c,p===me?'Du':zpNm(p,6),b[0],b[1],15,'#fff',3.5);});
      if(performance.now()<(mem.cd||0)){const u=(mem.cd-performance.now())/550;box(c,150,382,100,8,4,'rgba(20,22,31,.5)');box(c,150,382,100*(1-u),8,4,col(me));}});}});
function fgSpawn(s,R){const a=R()*TAU,d=30+R()*90;s.f.push({i:s.nid++,x:zpR(200+Math.cos(a)*d,10),y:zpR(200+Math.sin(a)*d,10),a:zpR(R()*TAU,100),sp:Math.round(70+R()*40)});}

// ---------- Heiße Kartoffel: die Bombe mit verdeckter Zündzeit wandert durch Tippen weiter, wer sie bei der Explosion hält, verliert ein Leben
const PT_LIVES=3;
function ptFuse(s,R){s.f=+(5+R()*8).toFixed(2);s.cd=.4;}
function ptNext(s,from){for(let i=1;i<=s.n;i++){const q=(from+i)%s.n;if(s.l[q]>0)return q;}return from;}
G({id:'potato',n:'Heiße Kartoffel',c:'Party',i:'i_potato',bg:'#ff4d4d',h:'Eine Bombe mit geheimer Zündzeit wandert im Kreis. Wer sie hält, tippt auf den Bildschirm und gibt sie an den nächsten weiter. Wer sie bei der Explosion hält, verliert ein Leben. Jeder hat 3 Leben, wer zuletzt noch übrig ist, gewinnt.',
  init(n,R){const s={n,l:Array(n).fill(PT_LIVES),h:R.int(n),turn:0,wait:1.5,id:0};s.turn=s.h;ptFuse(s,R);s.note='Gleich geht es los …';return s;},
  score:(s,i)=>s.l[i],
  skip(s){if(s.end||s.wait>0)return;const o=s.h;s.h=ptNext(s,o);s.turn=s.h;s.cd=.4;s.id++;zxPush(s,'pass',o,s.h,0);},
  abot:(s,p)=>s.h===p?{}:null,
  act(s,p){if(s.end||s.wait>0||p!==s.h||s.cd>0||!Number.isInteger(p))return;const o=s.h;s.h=ptNext(s,o);s.turn=s.h;s.cd=.4;s.id++;zxPush(s,'pass',o,s.h,0);},
  tick(s,dt,inp,R){if(s.end)return;s.cd=Math.max(0,zpR(s.cd-dt,100));
    if(s.wait>0){s.wait=zpR(s.wait-dt,100);if(s.wait<=0){s.wait=0;s.note='Tippen zum Weitergeben!';}return;}
    s.f=zpR(s.f-dt,100);s.hot=s.f<1.6?1:0;
    if(s.f<=0){const h=s.h;s.l[h]--;zxPush(s,'boom',h,s.l[h],0);s.hot=0;
      const alive=range(s.n).filter(q=>s.l[q]>0);
      if(alive.length<=1){s.end={w:alive.length?alive:[h]};s.end.t=(alive.length?nm(alive[0]):nm(h))+' überlebt!';s.turn=null;return;}
      s.h=ptNext(s,h);s.turn=s.h;s.wait=2.2;ptFuse(s,R);s.note=nm(h)+' verliert ein Leben';s.id++;}},
  draw(r,s,me,act,mem,input){mem.s=s;mem.me=me;mem.act=act;
    stage(r,mem,{w:400,h:440,hint:'Hältst du die Bombe? Tippe, um sie weiterzugeben!',down:()=>{const S=mem.s;if(S.end||S.wait>0||S.h!==mem.me||performance.now()<(mem.pcd||0))return;mem.pcd=performance.now()+300;mem.act({});}},input,(c,dt,t)=>{
      const s=mem.s,me=mem.me,n=s.n;c.clearRect(0,0,400,440);
      const seat=p=>{const a=Math.PI/2+((p-me+n)%n)*TAU/n;return[200+Math.cos(a)*120,226+Math.sin(a)*(n===2?118:112)];};
      if(mem.h==null){mem.h=s.h;mem.bp=seat(s.h).slice();mem.fl=null;}
      zxEach(mem,s,e=>{if(e.t==='pass'){mem.fl={a:seat(e.p),b:seat(e.a),t:0};mem.pk=.25;}
        else if(e.t==='boom'){const q=seat(e.p);mem.boom={x:q[0],y:q[1],t:0};mem.shake=.5;zxBurst(mem,q[0],q[1]-24,40,['#ff7f32','#ffc629','#f0483e','#333','#fff'],330,{life:1,r:8});zxText(mem,e.a>0?'BUMM −1':'Raus!',q[0],q[1]-80,'#fff',34);}});
      mem.shake=Math.max(0,(mem.shake||0)-dt);c.save();if(mem.shake>0)c.translate((Math.random()-.5)*16*mem.shake*3,(Math.random()-.5)*16*mem.shake*3);
      // Boden: Kreis
      c.fillStyle='#ff6b5e';c.fillRect(0,0,400,440);c.fillStyle='#ff8275';for(let i=0;i<6;i++)c.fillRect(0,i*80,400,40);
      ell(c,206,238,150,140,'rgba(0,0,0,.2)');ell(c,200,226,150,140,'#ffd9a8',5);c.strokeStyle='#e9b978';c.lineWidth=4;c.setLineDash([10,10]);c.beginPath();c.ellipse(200,226,118,108,0,0,TAU);c.stroke();c.setLineDash([]);
      // Spieler
      const hp=range(n).map(p=>seat(p));
      range(n).forEach(p=>{const[x,y]=hp[p],dead=s.l[p]<=0,h=s.h===p&&!s.end,bob=h?Math.sin(t*9)*3:0;
        c.save();c.translate(x,y+bob);c.globalAlpha=dead?.4:1;ell(c,4,30,34,12,'rgba(0,0,0,.25)');
        for(const z of[-1,1]){c.beginPath();c.moveTo(z*30,6);c.lineTo(z*(h?24:38),h?-30:14);c.strokeStyle=LINE;c.lineWidth=17;c.stroke();c.strokeStyle=dead?'#8a92a6':col(p);c.lineWidth=10;c.stroke();ell(c,z*(h?24:38),h?-32:16,9,9,'#ffd0a0',3.5);}
        ell(c,0,4,36,32,dead?'#8a92a6':col(p),4.5);ell(c,0,-16,24,23,'#ffd0a0',4.5);
        if(dead){for(const z of[-1,1]){c.strokeStyle=LINE;c.lineWidth=3;c.beginPath();c.moveTo(z*9-5,-23);c.lineTo(z*9+5,-13);c.moveTo(z*9+5,-23);c.lineTo(z*9-5,-13);c.stroke();}}
        else{for(const z of[-1,1]){ell(c,z*9,-19,5,h&&s.hot?7:5.5,'#fff',2.5);ell(c,z*9,-18,2.4,2.4,LINE);}
          if(h&&s.hot){ell(c,0,-5,7,8,'#7a1d1d',3);}else{c.beginPath();c.moveTo(-7,-7);c.quadraticCurveTo(0,h?-2:-1,7,-7);c.strokeStyle=LINE;c.lineWidth=3;c.stroke();}}
        c.restore();
        // Leben
        const ly=y<226?y-64:y+54;for(let i=0;i<PT_LIVES;i++){const on=i<s.l[p];c.globalAlpha=on?1:.25;stamp(c,'heart',x+(i-(PT_LIVES-1)/2)*22,ly,22);}c.globalAlpha=1;
        label(c,p===me?'Du':zpNm(p,6),x,ly+(y<226?-19:21),15,'#fff',3.5);});
      // Bombe
      const hold=hp[s.h],hy=hold[1]+(hold[1]<226?22:-26);let bx=hold[0],by=hy;
      if(mem.fl){mem.fl.t+=dt;const u=Math.min(1,mem.fl.t/.25),e=zxOut(u);bx=mem.fl.a[0]+(hold[0]-mem.fl.a[0])*e;by=(mem.fl.a[1]+(hy-mem.fl.a[1])*e)-Math.sin(u*Math.PI)*46;if(u>=1)mem.fl=null;}
      if(!s.end&&s.wait<=1.6){const hot=s.hot,sh=hot?Math.sin(t*50)*2.5:Math.sin(t*6)*.8,sc=1+(hot?.08*Math.sin(t*22):0)+(mem.pk>0?mem.pk*.6:0);mem.pk=Math.max(0,(mem.pk||0)-dt);
        ell(c,bx+4,by+30,26,9,'rgba(0,0,0,.25)');if(hot){c.globalAlpha=.4+.3*Math.sin(t*20);ell(c,bx,by,50,50,'#ff3b30');c.globalAlpha=1;}
        stamp(c,'bomb',bx+sh,by-8,66*sc);zxBurstSpark(c,bx+sh+22*sc,by-46*sc,t);}
      if(mem.boom){mem.boom.t+=dt;const b=mem.boom;if(b.t<.5){c.globalAlpha=1-b.t*2;ell(c,b.x,b.y-20,20+b.t*300,20+b.t*260,'#ffc629');c.globalAlpha=1;}else mem.boom=null;}
      c.restore();zxDraw(c,mem,dt);
      if(!s.end){const txt=s.wait>0?(s.wait>.6?'Neue Bombe …':'LOS!'):s.h===me?'TIPPEN!':nm(s.h)+' hat die Bombe';
        label(c,txt,200,226,s.h===me&&!s.wait?46*(1+.06*Math.sin(t*10)):26,s.h===me&&!s.wait?'#ffc629':'#fff',6);}});}});

// ---------- Minigolf: 5 Bahnen, ziehen und schlagen, wenigste Schläge gewinnen (Physik aus more.js)
const MG_BR=7,MG_WH=7,MG_MAX=6;
const mgRect=(x1,y1,x2,y2)=>[[x1,y1],[x2,y1],[x2,y2],[x1,y2]];
const MG_T=[
 {n:'Gerade',par:2,s:[200,340],h:[200,72],o:[mgRect(110,30,290,380)],b:[[160,205,17],[240,205,17]]},
 {n:'Winkel',par:3,s:[80,340],h:[320,80],o:[[[40,300],[280,300],[280,40],[360,40],[360,380],[40,380]]],b:[[322,340,13]]},
 {n:'Hindernis',par:3,s:[200,345],h:[200,85],o:[mgRect(40,40,360,380),mgRect(140,190,260,250)],b:[[80,130,17],[320,130,17]]},
 {n:'Zickzack',par:4,s:[320,345],h:[80,80],o:[mgRect(40,40,360,380),mgRect(40,130,280,146),mgRect(120,250,360,266)],b:[]},
 {n:'Bumper-Park',par:3,s:[200,345],h:[200,80],o:[[[120,40],[280,40],[360,120],[360,300],[280,380],[120,380],[40,300],[40,120]]],b:[[200,210,24],[130,150,13],[270,150,13],[130,270,13],[270,270,13]]}
];
const mgSeg=T=>T.seg||(T.seg=T.o.flatMap(pl=>pl.map((q,i)=>[q[0],q[1],pl[(i+1)%pl.length][0],pl[(i+1)%pl.length][1]])));
function mgWall(q,T){const E=1/240;
  for(const[x1,y1,x2,y2]of mgSeg(T)){const dx=x2-x1,dy=y2-y1,l2=dx*dx+dy*dy,u=zpC(((q.x-x1)*dx+(q.y-y1)*dy)/l2,0,1),px=x1+dx*u,py=y1+dy*u,ox=q.x-px,oy=q.y-py,d=Math.hypot(ox,oy),R=MG_BR+MG_WH;
    if(d<R){const l=Math.sqrt(l2),nx=d?ox/d:-dy/l,ny=d?oy/d:dx/l;q.x=px+nx*R;q.y=py+ny*R;const vn=q.vx*nx+q.vy*ny;if(vn<0){q.vx-=1.8*vn*nx;q.vy-=1.8*vn*ny;}}}
  for(const[cx,cy,cr]of T.b){const ox=q.x-cx,oy=q.y-cy,d=Math.hypot(ox,oy),R=MG_BR+cr;if(d<R&&d>0){const nx=ox/d,ny=oy/d;q.x=cx+nx*R;q.y=cy+ny*R;const vn=q.vx*nx+q.vy*ny;if(vn<0){q.vx-=2.1*vn*nx;q.vy-=2.1*vn*ny;}}}
  const hx=T.h[0]-q.x,hy=T.h[1]-q.y,hd=Math.hypot(hx,hy),sp=Math.hypot(q.vx,q.vy);if(hd<17&&sp<280){q.vx+=hx*9*E*30;q.vy+=hy*9*E*30;}}
// Bahn der Kugel berechnen: feste Schritte, alle 12 Schritte ein Bild (20 Bilder/s), wie die Physik in more.js
function mgSim(b,T){const dt=1/240,fr=[[Math.round(b.x),Math.round(b.y)]];let st=0,sunk=false;
  while(st<240*14){st++;b.x+=b.vx*dt;b.y+=b.vy*dt;const v=Math.hypot(b.vx,b.vy);if(v>0){const nv=v-(45+.85*v)*dt,f=nv<=5?0:nv/v;b.vx*=f;b.vy*=f;}
    if(Math.hypot(b.x-T.h[0],b.y-T.h[1])<9&&Math.hypot(b.vx,b.vy)<400){sunk=true;b.x=T.h[0];b.y=T.h[1];break;}
    mgWall(b,T);if(st%12===0){fr.push([Math.round(b.x),Math.round(b.y)]);if(!b.vx&&!b.vy)break;}}
  const l=fr[fr.length-1];if(l[0]!==Math.round(b.x)||l[1]!==Math.round(b.y))fr.push([Math.round(b.x),Math.round(b.y)]);return{fr,sunk};}
function mgEnc(fr){const o=[fr[0][0],fr[0][1]];for(let i=1;i<fr.length;i++)o.push(fr[i][0]-fr[i-1][0],fr[i][1]-fr[i-1][1]);return o;}
function mgDec(tr){const X=[tr[0]],Y=[tr[1]];for(let k=2;k+1<tr.length;k+=2){X.push(X[X.length-1]+tr[k]);Y.push(Y[Y.length-1]+tr[k+1]);}return{X,Y,T:(X.length-1)/20};}
function mgAt(d,t){const n=d.X.length-1,f=Math.max(0,Math.min(n,t*20)),k=Math.floor(f),u=f-k,k2=Math.min(k+1,n);return[d.X[k]+(d.X[k2]-d.X[k])*u,d.Y[k]+(d.Y[k2]-d.Y[k])*u];}
function mgWatch(mem,s,t){if(mem.pid===undefined){mem.pid=s.id;return;}if(s.id!==mem.pid){mem.pid=s.id;const d=mgDec(s.tr);mem.play={d,t0:t,T:d.T+.35};}}
function mgStart(s){const T=MG_T[s.t];s.b=range(s.n).map(p=>[T.s[0]+(p-(s.n-1)/2)*16,T.s[1]]);s.k=Array(s.n).fill(0);s.dn=Array(s.n).fill(0);}
function mgNext(s,p){for(let i=1;i<=s.n;i++){const q=(p+i)%s.n;if(!s.dn[q])return q;}return -1;}
function mgAct(s,p,a,R){if(s.end||p!==s.turn||!a||!Number.isFinite(+a.a)||!Number.isFinite(+a.w))return;
  const ang=zpC(+a.a,0,3600)/10*Math.PI/180,pw=zpC(+a.w,5,100)/100*720,T=MG_T[s.t],b=s.b[p];
  const ball={x:b[0],y:b[1],vx:Math.cos(ang)*pw,vy:Math.sin(ang)*pw},{fr,sunk}=mgSim(ball,T),last=fr[fr.length-1];
  s.b[p]=[last[0],last[1]];s.k[p]++;s.tr=mgEnc(fr);s.id++;
  if(sunk)s.dn[p]=1;else if(s.k[p]>=MG_MAX){s.dn[p]=1;s.k[p]=MG_MAX+1;}
  s.sh={t:s.t,m:p,k:sunk?1:s.dn[p]?2:0};
  const nx=mgNext(s,p);
  if(nx>=0){s.turn=nx;s.note=nm(nx)+' ist dran · Bahn '+(s.t+1)+' von '+MG_T.length+' · Par '+T.par;return;}
  // Bahn fertig
  range(s.n).forEach(q=>s.tot[q]+=s.k[q]);const best=Math.min(...s.k),first=s.k.indexOf(best);
  if(s.t>=MG_T.length-1){winBest(s,s.tot,true);s.turn=null;s.note='';return;}
  s.t++;mgStart(s);s.turn=first;s.note=nm(first)+' beginnt · Bahn '+(s.t+1)+' von '+MG_T.length+' · Par '+MG_T[s.t].par;}
function mgBack(c,T,t){
  const poly=pl=>{c.beginPath();pl.forEach((q,i)=>c[i?'lineTo':'moveTo'](q[0],q[1]));c.closePath();};
  c.save();c.translate(7,10);poly(T.o[0]);c.fillStyle='rgba(0,0,0,.28)';c.fill();c.restore();
  poly(T.o[0]);c.fillStyle='#4fc75e';c.fill();c.save();poly(T.o[0]);c.clip();c.fillStyle='#45b954';for(let x=-40;x<440;x+=60)c.fillRect(x,0,30,420);c.restore();
  // Abschlagmatte und Loch
  box(c,T.s[0]-50,T.s[1]-14,100,28,8,'#36a046',3);
  ell(c,T.h[0],T.h[1]+2,13,10,'#fff',0);ell(c,T.h[0],T.h[1]+2,11,8,'#14161f',3);
  // Hindernisse
  for(const pl of T.o.slice(1)){poly(pl);c.strokeStyle=LINE;c.lineWidth=22;c.stroke();poly(pl);c.fillStyle='#b8824f';c.fill();c.strokeStyle='#b8824f';c.lineWidth=14;c.stroke();poly(pl);c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=3;c.stroke();}
  for(const[x,y,r]of T.b){ell(c,x+4,y+6,r,r,'rgba(0,0,0,.28)');ell(c,x,y,r,r,'#f0483e',4);ell(c,x,y,r*.62,r*.62,'#fff',3);ell(c,x,y,r*.28,r*.28,'#f0483e',0);}
  // Banden
  poly(T.o[0]);c.strokeStyle=LINE;c.lineWidth=22;c.stroke();poly(T.o[0]);c.strokeStyle='#b8824f';c.lineWidth=14;c.stroke();poly(T.o[0]);c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=3;c.stroke();}
function mgBall(c,x,y,color,big){ell(c,x+2,y+4,7,5,'rgba(0,0,0,.3)');ell(c,x,y,7.5,7.5,color,2.8);ell(c,x-2.4,y-2.6,2.6,2.2,'rgba(255,255,255,.8)');}
function mgFlag(c,T,t){const x=T.h[0],y=T.h[1];c.beginPath();c.moveTo(x,y);c.lineTo(x,y-54);c.strokeStyle=LINE;c.lineWidth=6;c.stroke();c.strokeStyle='#fff';c.lineWidth=2.5;c.stroke();
  const w=Math.sin(t*6)*3;c.beginPath();c.moveTo(x+1,y-54);c.quadraticCurveTo(x+14,y-55+w,x+26,y-48+w*.5);c.quadraticCurveTo(x+14,y-45-w,x+1,y-40);c.closePath();c.fillStyle='#f0483e';c.fill();c.strokeStyle=LINE;c.lineWidth=3;c.stroke();}
G({id:'minigolf',n:'Minigolf',c:'Party',i:'i_minigolf',bg:'#2bb673',h:'Ihr spielt 5 Bahnen mit Banden und Hindernissen, jeder mit seiner eigenen Kugel. Tippe auf den Bildschirm, ziehe nach hinten und lass los: Die Kugel rollt in die Gegenrichtung, je weiter du ziehst, desto kräftiger. Es zählen nur die Schläge. Nach 6 Schlägen wird die Kugel aufgehoben und zählt 7. Die wenigsten Schläge insgesamt gewinnen.',
  init(n){const s={n,t:0,id:0,tr:[],tot:Array(n).fill(0),turn:0,sh:{t:0,m:0,k:0}};mgStart(s);s.note=nm(0)+' beginnt · Bahn 1 von '+MG_T.length+' · Par '+MG_T[0].par;return s;},
  score:(s,i)=>s.tot[i]+s.k[i],
  skip(s){if(s.end)return;mgAct(s,s.turn,{a:Math.floor(Math.random()*3600),w:50},Math.random);},
  abot:(s,p)=>{const T=MG_T[s.t],b=s.b[p],a=Math.atan2(T.h[1]-b[1],T.h[0]-b[0])+(Math.random()-.5)*.5;return{a:Math.round(((a*180/Math.PI)%360+360)%360*10),w:Math.round(30+Math.random()*50)};},
  act:mgAct,
  draw(r,s,me,act,mem){mem.s=s;mem.me=me;mem.act=act;
    stage(r,mem,{w:400,h:470,hint:'Tippen, nach hinten ziehen, loslassen.',
      down:(x,y)=>{const S=mem.s;if(S.end||S.turn!==mem.me||mem.locked||mem.sent===S.id)return;mem.ds={x,y};mem.pv=null;},
      move:(x,y)=>{if(!mem.ds)return;const vx=x-mem.ds.x,vy=y-mem.ds.y,l=Math.hypot(vx,vy);mem.pv=l>8?{a:Math.atan2(-vy,-vx),w:zpC(l/120,.05,1),l}:null;},
      up:()=>{const p=mem.pv,S=mem.s;mem.ds=null;mem.pv=null;if(!p||p.l<14||S.end||S.turn!==mem.me||mem.locked)return;mem.sent=S.id;mem.act({a:Math.round(((p.a*180/Math.PI)%360+360)%360*10)%3600,w:Math.round(p.w*100)});}},()=>{},(c,dt,t)=>mgPaint(c,dt,t,mem));}});
function mgPaint(c,dt,t,mem){const s=mem.s,me=mem.me;c.clearRect(0,0,400,470);
  c.fillStyle='#22a565';c.fillRect(0,0,400,470);c.fillStyle='#27b36c';for(let i=0;i<8;i++)c.fillRect(0,i*64+14,400,30);
  mgWatch(mem,s,t);const pl=mem.play,tt=pl?t-pl.t0:0,playing=!!pl&&tt<pl.T;if(pl&&!playing)mem.play=null;
  const oldTrack=playing&&s.sh.t!==s.t,ti=playing?s.sh.t:s.t,T=MG_T[ti];
  if(!playing&&mem.lt!==s.t){if(mem.lt!=null)mem.ban=1.6;mem.lt=s.t;}mem.ban=Math.max(0,(mem.ban||0)-dt);
  mem.locked=playing;
  if(pl&&!pl.fx&&tt>=pl.d.T){pl.fx=1;if(s.sh.k===1){const H=MG_T[s.sh.t].h;zxBurst(mem,H[0],H[1]+30,22,[col(s.sh.m),'#fff','#ffc629'],190,{life:.8,r:5});zxText(mem,'Eingelocht!',200,110,'#fff',40);}else if(s.sh.k===2)zxText(mem,'Aufgehoben',200,110,'#fff',34);}
  c.save();c.translate(0,30);mgBack(c,T,t);mgFlag(c,T,t);
  // Kugeln
  const order=range(s.n).sort((a,b)=>(a===s.turn?1:0)-(b===s.turn?1:0));
  for(const p of order){let pos=s.b[p];const mv=playing&&s.sh.m===p;
    if(oldTrack&&!mv)continue;
    if(!oldTrack&&s.dn[p]&&!mv&&Math.hypot(pos[0]-T.h[0],pos[1]-T.h[1])<2)continue;
    if(mv){pos=mgAt(pl.d,tt);if(s.sh.k===1&&tt>=pl.d.T-.02)continue;}
    const mine=s.turn===p&&!playing&&!s.end;if(mine){const k=.5+.5*Math.sin(t*5);c.strokeStyle='#fff';c.lineWidth=3;c.globalAlpha=.6+.4*k;c.beginPath();c.arc(pos[0],pos[1],13+k*4,0,TAU);c.stroke();c.globalAlpha=1;}
    mgBall(c,pos[0],pos[1],col(p));}
  // Zielhilfe
  const sb=s.b[me];if(!playing&&s.turn===me&&!s.end&&mem.pv&&sb){const a=mem.pv.a,w=mem.pv.w,ex=sb[0]+Math.cos(a)*(30+w*150),ey=sb[1]+Math.sin(a)*(30+w*150);
    c.setLineDash([2,9]);c.lineDashOffset=-t*30;c.beginPath();c.moveTo(sb[0],sb[1]);c.lineTo(ex,ey);c.strokeStyle='#fff';c.lineWidth=5;c.lineCap='round';c.stroke();c.setLineDash([]);
    c.beginPath();c.moveTo(ex+Math.cos(a)*12,ey+Math.sin(a)*12);c.lineTo(ex+Math.cos(a+2.5)*12,ey+Math.sin(a+2.5)*12);c.lineTo(ex+Math.cos(a-2.5)*12,ey+Math.sin(a-2.5)*12);c.closePath();c.fillStyle='#fff';c.fill();c.strokeStyle=LINE;c.lineWidth=3;c.stroke();
    const bx=sb[0]-Math.cos(a)*(10+w*60),by=sb[1]-Math.sin(a)*(10+w*60);c.beginPath();c.moveTo(sb[0],sb[1]);c.lineTo(bx,by);c.strokeStyle=LINE;c.lineWidth=8;c.stroke();c.strokeStyle=col(me);c.lineWidth=4;c.stroke();ell(c,bx,by,6,6,col(me),3);}
  c.restore();zxDraw(c,mem,dt);
  // Kopfzeile
  range(s.n).forEach(p=>{const w=Math.min(96,380/s.n),x=200+(p-(s.n-1)/2)*(w+3);zxPill(c,x,18,w,p,zpNm(p,4)+' '+s.k[p]+(s.dn[p]?' ok':''));
    if(s.turn===p&&!s.end){c.fillStyle='#fff';c.beginPath();c.moveTo(x-6,36);c.lineTo(x+6,36);c.lineTo(x,44);c.fill();}});
  label(c,'Bahn '+(T===MG_T[s.t]?s.t+1:s.sh.t+1)+' von '+MG_T.length+' · '+T.n+' · Par '+T.par,200,452,18,'#fff',4.5);
  if(mem.pv&&s.turn===me){const w=mem.pv.w;box(c,250,432,130,12,6,'#0006',2.5);box(c,252,434,Math.max(6,126*w),8,4,w<.4?'#35b56a':w<.75?'#ffc629':'#f0483e');}
  if(mem.ban>0&&!s.end){const k=Math.min(1,(1.6-mem.ban)*6);c.globalAlpha=Math.min(1,mem.ban*2);label(c,'Bahn '+(s.t+1)+': '+MG_T[s.t].n,200,230,44*(.6+.4*k),'#fff',8);c.globalAlpha=1;}
  if(!playing&&!s.end&&s.turn!==me&&s.turn!=null)label(c,nm(s.turn)+' spielt …',200,430,20,'#fff',5);
  else if(!playing&&!s.end&&s.turn===me&&!mem.pv)label(c,'Ziehen und loslassen!',200,430,22,'#fff',5);}
