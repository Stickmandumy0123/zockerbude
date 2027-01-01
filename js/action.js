'use strict';
const ACT='Action';
// ---------- kleine Helfer fuer die Action-Spiele (action.js und arena.js)
document.head.append(el('style',{id:'zx-style'},`
.zpad{display:grid;grid-template-columns:repeat(3,86px);grid-template-rows:repeat(2,70px);gap:8px;justify-content:center;margin:12px auto 4px}
.zpad button{padding:0;display:grid;place-items:center;background:#ffc629;border-radius:18px;touch-action:none}
.zpad svg{width:46px;height:46px;display:block}
`));
const ZXROT={b:0,t:Math.PI,l:-Math.PI/2,r:Math.PI/2};
// Ansicht drehen: 'side' ist die Seite, die unten erscheinen soll; to() Feld->Bild, from() Bild->Feld
function zxMap(side,k){const a=ZXROT[side],cs=Math.cos(a),sn=Math.sin(a);
  return{to:(x,y)=>{const dx=x-200,dy=y-200;return[200+(dx*cs-dy*sn)*k,200+(dx*sn+dy*cs)*k];},from:(x,y)=>{const dx=(x-200)/k,dy=(y-200)/k;return[200+dx*cs+dy*sn,200-dx*sn+dy*cs];}};}
function zxView(c,side,k){c.translate(200,200);c.rotate(ZXROT[side]);c.scale(k,k);c.translate(-200,-200);}
const zxIn=i=>{if(!Array.isArray(i))return[0,0,0];let x=+i[0],y=+i[1];if(!Number.isFinite(x))x=0;if(!Number.isFinite(y))y=0;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}return[x,y,i[2]===1?1:0];};
const zxTurn=(a,to,k)=>{let d=to-a;d=Math.atan2(Math.sin(d),Math.cos(d));return a+d*k;};
const zxOut=t=>1-Math.pow(1-Math.min(1,Math.max(0,t)),3);
const zxShadow=(c,x,y,rx,ry,a)=>{c.globalAlpha=a||.25;ell(c,x,y,rx,ry,'#000');c.globalAlpha=1;};
// Ereignisse des Gastgebers (kleine Warteschlange im Zustand)
function zxPush(s,t,p,a,b){s.eid=(s.eid||0)+1;s.ev=[...(s.ev||[]).slice(-4),{i:s.eid,t,p,a:Math.round(a||0),b:Math.round(b||0)}];}
function zxEach(mem,s,fn){if(mem.ei==null){mem.ei=s.eid||0;return;}for(const e of s.ev||[])if(e.i>mem.ei){mem.ei=e.i;fn(e);}}
// Funken und schwebende Texte; Liste liegt unter mem[k]
function zxBurst(mem,x,y,n,cols,sp,o,k){o=o||{};const f=mem[k||'fx']||(mem[k||'fx']=[]);for(let i=0;i<n;i++){const a=Math.random()*TAU,v=sp*(.3+Math.random()*.7);f.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:0,m:(o.life||.6)*(.6+Math.random()*.6),r:(o.r||4)*(.6+Math.random()*.8),c:cols[i%cols.length],g:o.g||0});}}
function zxText(mem,t,x,y,col,size,k){(mem[k||'fx']||(mem[k||'fx']=[])).push({t,x,y,l:0,m:.95,c:col||'#ffc629',s:size||26,vx:0,vy:-36});}
function zxDraw(c,mem,dt,k){k=k||'fx';const f=mem[k];if(!f)return;for(const p of f){p.l+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.g||0)*dt;p.vx*=Math.pow(.2,dt);}
  mem[k]=f.filter(p=>p.l<p.m);for(const p of mem[k]){const q=1-p.l/p.m;c.globalAlpha=Math.min(1,q*1.8);if(p.t)label(c,p.t,p.x,p.y,p.s*(1+.3*(1-q)),p.c);else ell(c,p.x,p.y,p.r*q+1,p.r*q+1,p.c,0);}c.globalAlpha=1;}
function zxPill(c,x,y,w,p,text,extra){box(c,x-w/2,y-13,w,26,13,'#fff',3);ell(c,x-w/2+13,y,7,7,col(p),2.5);label(c,text,x+6,y+1,14,LINE,0);if(extra)extra(x+w/2,y);}

// ---------- Snake: dicke runde Wuermer, freie weiche Bewegung, Stick, Raender fuehren auf die andere Seite
const SNW=400,SNSP=92,SNST=6,SNR=14,SNS=[[80,80,.785],[320,320,3.93],[320,80,2.36],[80,320,-.785]];
const snIn=v=>{const x=Array.isArray(v)?+v[0]:0,y=Array.isArray(v)?+v[1]:0;return Number.isFinite(x)&&Number.isFinite(y)?[x,y]:[0,0];};
const snD=(a,b)=>{let d=Math.abs(a-b)%SNW;return d>SNW/2?SNW-d:d;};
function snRound(s){s.sn=range(s.n).map(p=>{const[x,y,a]=SNS[p];return{x,y,a,alive:1,dd:0,len:14,g:0,pts:range(14).map(k=>[Math.round(x-Math.cos(a)*k*SNST),Math.round(y-Math.sin(a)*k*SNST)])};});s.wait=3;s.fin=0;}
function snPaint(c,dt,t,mem,me){const s=mem.s,ex=Math.min(.12,(performance.now()-(mem.ts||performance.now()))/1000);
  c.clearRect(0,0,400,400);c.fillStyle='#4a3366';c.fillRect(0,0,400,400);c.fillStyle='#55396f';for(let y=0;y<10;y++)for(let x=0;x<10;x++)if((x+y)%2)c.fillRect(x*40,y*40,40,40);
  c.strokeStyle=LINE;c.lineWidth=8;c.strokeRect(0,0,400,400);
  zxEach(mem,s,e=>{if(e.t==='puff'){zxBurst(mem,e.a,e.b,22,['#e9e4f2','#b9b0cc','#8d84a6',col(e.p)],150,{life:.9,r:9});zxText(mem,'Puff!',e.a,e.b-20,'#fff',24);}});
  mem.A=mem.A||[];
  s.sn.forEach((q,p)=>{if(!q.pts.length)return;const dead=!q.alive,al=dead?Math.max(0,q.dd/.7):1;if(al<=0)return;
    const base=dead?'#9c94b0':col(p),hx=q.alive?(q.x+Math.cos(q.a)*SNSP*ex+SNW)%SNW:q.x,hy=q.alive?(q.y+Math.sin(q.a)*SNSP*ex+SNW)%SNW:q.y;
    const P=[[hx,hy],...q.pts],n=P.length,near=P.some(o=>o[0]<24||o[0]>376||o[1]<24||o[1]>376),offs=near?[-400,0,400]:[0];
    c.globalAlpha=al;
    const seg=(ox,oy,wf,f,dx,dy)=>{for(let i=n-2;i>=0;i--){const a=P[i],b=P[i+1];if(Math.abs(a[0]-b[0])>100||Math.abs(a[1]-b[1])>100)continue;c.beginPath();c.moveTo(b[0]+ox+dx,b[1]+oy+dy);c.lineTo(a[0]+ox+dx,a[1]+oy+dy);c.lineWidth=(10+14*Math.min(1,(n-1-i)/14))*wf+f;c.stroke();}};
    for(const ox of offs)for(const oy of offs){
      c.save();c.globalAlpha=al*.22;c.strokeStyle='#000';seg(ox,oy,1,0,4,6);c.restore();
      c.strokeStyle=LINE;seg(ox,oy,1,7,0,0);c.strokeStyle=base;seg(ox,oy,1,0,0,0);c.strokeStyle=shade(base,.35);c.globalAlpha=al*.5;seg(ox,oy,.36,0,-1.5,-2.5);c.globalAlpha=al;
      for(let i=3;i<n-1;i+=3)ell(c,P[i][0]+ox,P[i][1]+oy,4.2,4.2,shade(base,-.22));
      const a=q.alive?(mem.A[p]=mem.A[p]==null?q.a:zxTurn(mem.A[p],q.a,1-Math.exp(-dt*20))):(mem.A[p]||q.a),ca=Math.cos(a),sa=Math.sin(a),X=hx+ox,Y=hy+oy;
      if(q.alive){const tl=10+6*Math.sin(t*10+p);c.strokeStyle='#e8334a';c.lineWidth=3;c.beginPath();c.moveTo(X+ca*14,Y+sa*14);c.lineTo(X+ca*(14+tl),Y+sa*(14+tl));c.stroke();}
      ell(c,X,Y,16,15,base,4);ell(c,X-ca*3-1,Y-sa*3-2.5,9,6,shade(base,.35));
      for(const k of[-1,1]){const ex_=X+ca*6-sa*k*8,ey=Y+sa*6+ca*k*8;if(q.alive){ell(c,ex_,ey,6.5,6.5,'#fff',2.5);ell(c,ex_+ca*2.4,ey+sa*2.4,3,3,LINE);}else{c.strokeStyle=LINE;c.lineWidth=2.5;c.beginPath();c.moveTo(ex_-3,ey-3);c.lineTo(ex_+3,ey+3);c.moveTo(ex_+3,ey-3);c.lineTo(ex_-3,ey+3);c.stroke();}}}
    c.globalAlpha=1;if(p===me&&q.alive)label(c,'DU',hx,hy-26+Math.sin(t*6)*1.5,15,'#fff');});
  zxDraw(c,mem,dt);
  if(s.wait>0&&!s.end){c.fillStyle='rgba(20,22,31,.38)';c.fillRect(0,0,400,400);if(s.fin)label(c,s.last||'',200,190,30,'#ffc629');else{label(c,Math.ceil(s.wait)+'',200,180,100,'#fff');label(c,'Du bist '+nm(me),200,270,24,col(me));}}}
G({id:'snake',n:'Snake-Duell',c:ACT,i:'i_snake',bg:'#4a3366',h:'Steuere deinen Wurm mit dem Stick. Er kriecht immer weiter und wächst von selbst.\nAn den Rändern kommst du auf der anderen Seite wieder heraus.\nFährst du mit dem Kopf in einen Körper, verpufft dein Wurm in Rauch.\nWer als Letzter übrig bleibt, gewinnt die Runde.\nWer zuerst 2 Runden gewinnt, gewinnt das Spiel.',
  init(n){const s={n,sc:Array(n).fill(0),rd:0,last:''};snRound(s);return s;},
  score:(s,i)=>s.sc[i],act(){},
  bot:(s,p,R)=>[R()*2-1,R()*2-1,0],
  tick(s,dt,inp,R){
    if(s.fin){s.wait-=dt;s.sn.forEach(q=>{if(!q.alive&&q.dd>0)q.dd=Math.max(0,q.dd-dt);});if(s.wait<=0){s.rd++;snRound(s);}return;}
    s.sn.forEach(q=>{if(!q.alive&&q.dd>0){q.dd-=dt;if(q.dd<=0){q.dd=0;q.pts=[];}}});
    if(s.wait>0){s.wait-=dt;s.note='Los in '+Math.max(1,Math.ceil(s.wait))+' …';return;}s.note='';
    s.sn.forEach((q,p)=>{if(!q.alive)return;const i=snIn(inp[p]),m=Math.hypot(i[0],i[1]);
      if(m>.2){const d=Math.atan2(Math.sin(Math.atan2(i[1],i[0])-q.a),Math.cos(Math.atan2(i[1],i[0])-q.a));q.a+=Math.sign(d)*Math.min(Math.abs(d),4*dt);}
      q.x=(q.x+Math.cos(q.a)*SNSP*dt+SNW)%SNW;q.y=(q.y+Math.sin(q.a)*SNSP*dt+SNW)%SNW;
      const l=q.pts[0];if(snD(q.x,l[0])>=SNST||snD(q.y,l[1])>=SNST||Math.hypot(snD(q.x,l[0]),snD(q.y,l[1]))>=SNST){q.pts.unshift([Math.round(q.x),Math.round(q.y)]);}
      q.g+=dt;if(q.g>.4&&q.len<70){q.g=0;q.len++;}while(q.pts.length>q.len)q.pts.pop();});
    const dead=s.sn.map((q,p)=>q.alive&&s.sn.some((o,k)=>{if(!o.alive&&!o.pts.length)return false;if(!o.alive)return false;
      if(k!==p&&Math.hypot(snD(q.x,o.x),snD(q.y,o.y))<SNR*1.3)return true;
      for(let i=k===p?9:0;i<o.pts.length;i++)if(Math.hypot(snD(q.x,o.pts[i][0]),snD(q.y,o.pts[i][1]))<SNR)return true;return false;}));
    s.sn.forEach((q,p)=>{if(dead[p]){q.alive=0;q.dd=.7;zxPush(s,'puff',p,q.x,q.y);}else if(q.alive){q.x=+q.x.toFixed(1);q.y=+q.y.toFixed(1);q.a=+q.a.toFixed(2);}});
    const left=range(s.n).filter(p=>s.sn[p].alive);
    if(left.length<=1){s.fin=1;s.wait=2.6;if(left.length){const w=left[0];s.sc[w]++;s.last=nm(w)+' gewinnt die Runde!';if(s.sc[w]>=2)s.end={w:[w]};}else s.last='Alle verpufft: unentschieden';}},
  draw(r,s,me,act,mem,input){mem.s=s;mem.ts=performance.now();
    stage(r,mem,{w:400,h:400,stick:true,hint:'Stick ziehen: Dein Wurm kriecht von allein'},input,(c,dt,t)=>snPaint(c,dt,t,mem,me));}});
// ---------- Tischtennis: Seiten 0 links, 1 rechts, 2 oben, 3 unten; jeder sieht seine Seite unten
const PNGS=400,PNGP=76,PNGZ=34;
function pngServe(s,R){const a=R()*6.283;s.b={x:PNGS/2,y:PNGS/2,vx:Math.cos(a),vy:Math.sin(a)};if(Math.abs(s.b.vx)<.4||Math.abs(s.b.vy)<.25){s.b.vx=R()<.5?-.8:.8;s.b.vy=R()<.5?-.6:.6;}s.speed=150;s.wait=1.2;}
function pngRacket(c,side,v,kick,color){const S=132;c.save();
  const at=[[12,v],[PNGS-12,v],[v,12],[v,PNGS-12]][side],rot=[Math.PI/2,-Math.PI/2,Math.PI,0][side],dir=[1,-1,1,-1][side];
  c.translate(at[0],at[1]);c.rotate(rot);c.translate(0,-kick);
  zxShadow(c,4,9,PNGP*.5,13,.22);c.scale(1,.74);
  stamp(c,'racket',-3.2*S/112,15.5*S/112,S,.52,color);c.restore();}
function pngPaint(c,dt,t,mem,me){c.clearRect(0,0,400,400);const s=mem.s,K=.84,sideName=['l','r','t','b'][me],V=zxMap(sideName,K);
  mem.kick=mem.kick||[0,0,0,0];
  zxEach(mem,s,e=>{const[x,y]=[e.a,e.b];
    if(e.t==='hit'){zxBurst(mem,x,y,8,['#fff','#ffc629',col(e.p)],130,{life:.4,r:3.5});mem.kick[e.p]=1;}
    else if(e.t==='out'){zxBurst(mem,x,y,16,[col(e.p),'#fff','#ffc629'],190,{life:.7,r:5});const q=V.to(Math.max(30,Math.min(370,x)),Math.max(30,Math.min(370,y)));zxText(mem,s.n===2?'Punkt!':'−1',q[0],q[1],'#fff',26,'fs');}});
  c.save();zxView(c,sideName,K);
  box(c,7,11,400,400,20,'rgba(0,0,0,.3)');box(c,-5,-5,410,410,22,'#e9f0ff',4.5);box(c,0,0,400,400,17,'#1f63cf',0);
  c.strokeStyle='rgba(255,255,255,.14)';c.lineWidth=2;for(let i=50;i<400;i+=50){c.beginPath();c.moveTo(i,6);c.lineTo(i,394);c.moveTo(6,i);c.lineTo(394,i);c.stroke();}
  c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.roundRect(14,14,372,372,10);c.stroke();
  if(s.n===2){c.lineWidth=3;c.beginPath();c.moveTo(200,14);c.lineTo(200,386);c.stroke();
    // Netz
    box(c,191,-9,18,418,6,'rgba(235,240,250,.55)',3);c.strokeStyle='rgba(20,22,31,.35)';c.lineWidth=1.5;for(let y=-4;y<408;y+=8){c.beginPath();c.moveTo(192,y);c.lineTo(208,y+8);c.moveTo(208,y);c.lineTo(192,y+8);c.stroke();}
    box(c,190,-9,20,7,3,'#fff',3);box(c,190,402,20,7,3,'#fff',3);ell(c,200,-8,8,8,'#c8d0de',3);ell(c,200,408,8,8,'#c8d0de',3);}
  else{c.lineWidth=3;c.beginPath();c.arc(200,200,44,0,TAU);c.stroke();ell(c,200,200,5,5,'#fff',0);}
  for(let p=0;p<4;p++){const alive=p<s.n&&s.lives[p]>0,f=alive?col(p):'#6a7488';if(p>=s.n&&s.n>2&&p!==3&&false)continue;
    c.fillStyle=f;if(p<2)c.fillRect(p?394:0,20,6,360);else c.fillRect(20,p===3?394:0,360,6);}
  // Ball: Weg, Schatten, Schweif
  const b=s.b,lead=s.wait>0?0:s.speed/12,g=glide(mem,'b',Math.max(-6,Math.min(406,b.x+b.vx*lead)),Math.max(-6,Math.min(406,b.y+b.vy*lead)),dt);
  mem.tr=mem.tr||[];mem.tr.push([g.x,g.y]);if(mem.tr.length>10)mem.tr.shift();
  const sp=s.wait>0?0:s.speed;
  mem.tr.forEach((q,i)=>{const f=i/mem.tr.length;c.globalAlpha=f*.35*Math.min(1,sp/200);ell(c,q[0],q[1],7.5*f+1,7.5*f+1,'#fff');});c.globalAlpha=1;
  zxShadow(c,g.x+4,g.y+7,8,5,.32);ell(c,g.x,g.y,8,8,'#fff',3);ell(c,g.x+2,g.y+2.5,5,5,'#dfe6f2');ell(c,g.x-2,g.y-2.5,2.4,2.4,'#fff');
  if(s.wait>0){c.globalAlpha=.5;c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(g.x,g.y,14+Math.sin(t*10)*3,0,TAU);c.stroke();c.globalAlpha=1;}
  // Schlaeger
  for(let p=0;p<s.n;p++){if(s.lives[p]<=0)continue;mem.kick[p]=Math.max(0,mem.kick[p]-dt*5);
    const v=p===me&&mem.mine!=null?mem.mine:glide(mem,'p'+p,s.pad[p],0,dt).x;pngRacket(c,p,v,mem.kick[p]*7,col(p));}
  zxDraw(c,mem,dt);c.restore();
  // Anzeige aufrecht
  for(let p=0;p<s.n;p++){const mid=[[64,200],[336,200],[200,64],[200,336]][p],q=V.to(mid[0],mid[1]);c.globalAlpha=s.lives[p]>0?1:.35;
    if(s.n===2)label(c,String(7-s.lives[1-p]),q[0],q[1],50,col(p),4);
    else for(let i=0;i<s.lives[p];i++)stamp(c,'heart',q[0]+(i-(s.lives[p]-1)/2)*20,q[1],20);c.globalAlpha=1;}
  zxDraw(c,mem,dt,'fs');
  if(s.wait>.4&&!s.end)label(c,'Achtung!',200,200+60,26,'#fff');}
G({id:'pong',n:'Tischtennis',c:ACT,i:'i_pong',bg:'#2a6fdb',h:'Zieh mit dem Finger deinen Schläger hin und her. Triffst du den Ball am Rand, fliegt er schräger. Zu zweit: Wer zuerst 7 Punkte hat, gewinnt. Zu dritt und viert hat jeder eine Seite mit 5 Leben, und der Letzte gewinnt.',
  init(n,R){const s={n,lives:Array(n).fill(n===2?7:5),pad:Array(n).fill(PNGS/2)};pngServe(s,R);return s;},
  score:(s,i)=>s.n===2?7-s.lives[1-i]:s.lives[i],
  act(){},
  bot:(s,p)=>p<2?s.b.y:s.b.x,
  tick(s,dt,inp,R){const lim=PNGP/2;s.pad=s.pad.map((v,p)=>typeof inp[p]==='number'&&Number.isFinite(inp[p])?Math.max(lim,Math.min(PNGS-lim,inp[p])):v);
    if(s.wait>0){s.wait-=dt;return;}const b=s.b;b.x+=b.vx*s.speed*dt;b.y+=b.vy*s.speed*dt;
    for(const side of[0,1,2,3]){const vert=side<2,pos=vert?b.x:b.y,far=side%2,v=vert?b.vx:b.vy,toward=far?v>0:v<0;if(!toward)continue;
      const near=far?PNGS-pos:pos,owner=side<s.n&&s.lives[side]>0?side:null,along=vert?b.y:b.x;
      if(owner==null){if(near<8){if(vert)b.vx=-b.vx;else b.vy=-b.vy;}continue;}
      if(near<PNGZ&&near>2){const off=(along-s.pad[owner])/(lim+8);
        if(Math.abs(off)<1){const an=off*1.0,away=far?-1:1,cs=Math.cos(an),sn=Math.sin(an);if(vert){b.vx=away*cs;b.vy=sn;b.x=far?PNGS-PNGZ:PNGZ;}else{b.vy=away*cs;b.vx=sn;b.y=far?PNGS-PNGZ:PNGZ;}
          s.speed=Math.min(400,s.speed+14);zxPush(s,'hit',owner,b.x,b.y);}}
      else if(near<=-4){s.lives[owner]--;zxPush(s,'out',owner,Math.max(0,Math.min(PNGS,b.x)),Math.max(0,Math.min(PNGS,b.y)));const left=range(s.n).filter(p=>s.lives[p]>0);if(left.length===1)s.end={w:left};else pngServe(s,R);return;}}},
  draw(r,s,me,act,mem,input){mem.s=s;let last=0;
    const put=(x,y,force)=>{const M=zxMap(['l','r','t','b'][me],.84),[lx,ly]=M.from(x,y),v=me<2?ly:lx;mem.mine=Math.round(Math.max(PNGP/2,Math.min(PNGS-PNGP/2,v)));if(force||Date.now()-last>45){last=Date.now();input(mem.mine);}};
    stage(r,mem,{w:400,h:400,hint:'Zieh den Finger hin und her: Dein Schläger ist unten',down:(x,y)=>put(x,y,true),move:(x,y)=>put(x,y),up:()=>{if(mem.mine!=null)input(mem.mine);}},input,(c,dt,t)=>pngPaint(c,dt,t,mem,me));}});

// ---------- Panzer: Kistenlabyrinth von oben, Stick fahren, Knopf schiessen
const TKN=400,TKC=[],TKS=[[60,60],[340,340],[340,60],[60,340]];
['..........','..........','..........','..........','....##....','....##....','..........','..........','..........','..........'].forEach((row,y)=>[...row].forEach((ch,x)=>{if(ch==='#')TKC.push([x*40,y*40]);}));
const tkHit=(x,y,r)=>x<r||y<r||x>TKN-r||y>TKN-r||TKC.some(([a,b])=>x>a-r&&x<a+40+r&&y>b-r&&y<b+40+r);
const tkIn=v=>{const f=x=>Number.isFinite(+x)?+x:0,a=Array.isArray(v)?v:[],o=[f(a[0]),f(a[1]),f(a[2]),f(a[3])];for(const k of[0,2]){const l=Math.hypot(o[k],o[k+1]);if(l>1){o[k]/=l;o[k+1]/=l;}}return o;};
function tkPads(input){const v=[0,0,0,0];let last=0,ids=[null,null];const send=f=>{if(!f&&Date.now()-last<50)return;last=Date.now();input(v.map(x=>+x.toFixed(2)));};
  const mk=o=>{const knob=el('i'),pad=el('div',{class:'stick'},knob);
    const put=e=>{const b=pad.getBoundingClientRect();let x=(e.clientX-b.left-b.width/2)/44,y=(e.clientY-b.top-b.height/2)/44;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}v[o]=x;v[o+1]=y;knob.style.transform=`translate(${x*38}px,${y*38}px)`;};
    pad.onpointerdown=e=>{ids[o/2]=e.pointerId;try{pad.setPointerCapture(e.pointerId);}catch(_){}put(e);send(true);};
    pad.onpointermove=e=>{if(e.pointerId!==ids[o/2])return;put(e);send();};
    pad.onpointerup=pad.onpointercancel=e=>{if(e.pointerId!==ids[o/2])return;ids[o/2]=null;v[o]=v[o+1]=0;knob.style.transform='';send(true);};return pad;};
  const w=el('div',{class:'ctrl'},mk(0),mk(2)),keep=setInterval(()=>{if(!w.isConnected)return clearInterval(keep);if(ids[0]!=null||ids[1]!=null)send(true);},200);return w;}
function tkRound(s){s.t=range(s.n).map(p=>{const[x,y]=TKS[p];return{x,y,a:+Math.atan2(200-y,200-x).toFixed(2),u:+Math.atan2(200-y,200-x).toFixed(2),hp:3,cd:0,inv:0};});s.b=[];s.wait=2.4;s.fin=0;}
function tkBullet(s,b,dt){let nx=b.x+b.vx*dt,ny=b.y+b.vy*dt;const hx=tkHit(nx,b.y,3),hy=tkHit(b.x,ny,3);
  if(hx||hy||tkHit(nx,ny,3)){if(b.n>=1)return false;b.n++;if(hx||!hy){b.vx=-b.vx;nx=b.x;}if(hy||!hx){b.vy=-b.vy;ny=b.y;}zxPush(s,'bounce',b.o,b.x,b.y);}
  b.x=nx;b.y=ny;
  for(let q=0;q<s.n;q++){const o=s.t[q];if(o.hp<=0||o.inv>0||(q===b.o&&b.n===0))continue;if(Math.hypot(o.x-b.x,o.y-b.y)<23){o.hp--;o.inv=1.3;zxPush(s,o.hp<=0?'boom':'hit',q,o.x,o.y);return false;}}
  return true;}
function tkPaint(c,dt,t,mem,me){const s=mem.s,now=performance.now();
  if(!mem.bg){const cv=mem.bg=el('canvas',{width:800,height:800}),k=cv.getContext('2d'),R=RNG(11);k.scale(2,2);k.lineJoin=k.lineCap='round';
    k.fillStyle='#ffc93c';k.fillRect(0,0,400,400);k.strokeStyle='#f0aa2a';k.lineWidth=72;k.beginPath();k.roundRect(70,70,260,260,80);k.stroke();
    k.strokeStyle='#d9921f';k.lineWidth=12;k.setLineDash([9,19]);for(const o of[-30,30]){k.beginPath();k.roundRect(70-o,70-o,260+o*2,260+o*2,80+o);k.stroke();}k.setLineDash([]);
    k.fillStyle='rgba(150,90,10,.25)';for(let i=0;i<70;i++){const x=R()*400,y=R()*400;k.fillRect(x,y,3,2);}
    for(const[x,y]of TKC){k.fillStyle='rgba(20,22,31,.3)';k.beginPath();k.roundRect(x+5,y+8,38,38,5);k.fill();}
    for(const[x,y]of TKC){box(k,x+2,y+2,36,36,5,'#c98e4f',3.5);box(k,x+7,y+7,26,26,3,'#dba55f',0);k.strokeStyle=LINE;k.lineWidth=2.5;k.beginPath();k.moveTo(x+7,y+7);k.lineTo(x+33,y+33);k.moveTo(x+33,y+7);k.lineTo(x+7,y+33);k.stroke();box(k,x+7,y+7,26,26,3,null,2.5);}
    k.strokeStyle=LINE;k.lineWidth=8;k.strokeRect(0,0,400,400);k.strokeStyle='#8a5a34';k.lineWidth=4;k.strokeRect(0,0,400,400);}
  mem.rec=mem.rec||[0,0,0,0];mem.ring=mem.ring||[];mem.ang=mem.ang||[];mem.tu=mem.tu||[];
  zxEach(mem,s,e=>{const x=e.a,y=e.b;
    if(e.t==='shot'){zxBurst(mem,x,y,6,['#fff4a8','#ffc629'],110,{life:.25,r:4});mem.rec[e.p]=1;}
    else if(e.t==='bounce')zxBurst(mem,x,y,5,['#fff','#ffc629'],90,{life:.3,r:2.5});
    else if(e.t==='hit'){zxBurst(mem,x,y,12,[col(e.p),'#ffc629','#fff'],160,{life:.5,r:4});zxText(mem,'−1',x,y-22,'#fff',22);mem.shake=.15;}
    else if(e.t==='boom'){zxBurst(mem,x,y,26,['#ff7f32','#ffc629','#f0483e','#555'],230,{life:.9,r:7});zxText(mem,'BUMM!',x,y-24,'#ffc629',26);mem.shake=.35;mem.ring.push([x,y,0]);}});
  mem.shake=Math.max(0,(mem.shake||0)-dt);
  c.save();c.fillStyle='#1d2030';c.fillRect(0,0,400,440);
  // Kopfleiste
  const w=400/s.n;range(s.n).forEach(p=>{const x=w*p+w/2;zxPill(c,x,20,w-10,p,nm(p).slice(0,s.n>3?4:5),(rx,y)=>{for(let i=0;i<2;i++){c.globalAlpha=i<s.sc[p]?1:.25;stamp(c,'star',rx-36+i*19,y,19);}c.globalAlpha=1;});});
  c.translate(0,40);if(mem.shake>0)c.translate((Math.random()-.5)*8*mem.shake*3,(Math.random()-.5)*8*mem.shake*3);
  c.drawImage(mem.bg,0,0,400,400);
  const g=s.t.map((o,p)=>glide(mem,'t'+p,o.x,o.y,dt));
  s.t.forEach((o,p)=>{mem.ang[p]=mem.ang[p]==null?o.a:zxTurn(mem.ang[p],o.a,1-Math.exp(-dt*16));mem.tu[p]=mem.tu[p]==null?o.u:zxTurn(mem.tu[p],o.u,1-Math.exp(-dt*20));mem.rec[p]=Math.max(0,mem.rec[p]-dt*6);});
  // Wracks zuerst, dann lebende Panzer
  const order=s.t.map((o,p)=>p).sort((a,b)=>(s.t[b].hp>0)-(s.t[a].hp>0));
  for(const p of order){const o=s.t[p],q=g[p],a=mem.ang[p],dead=o.hp<=0;
    const al=o.inv>0&&!dead&&Math.floor(t*14)%2?.45:1,TS=1.45;zxShadow(c,q.x+6,q.y+10,32,25,.28);c.save();c.translate(q.x,q.y);c.scale(TS,TS);c.rotate(a);c.globalAlpha=al;
    const body=dead?'#4a4d58':col(p);
    for(const k of[-1,1]){box(c,-18,k*12-5,36,10,4,'#2b2f45',3);c.strokeStyle='#5d6478';c.lineWidth=2;for(let i=0;i<5;i++){const x=-15+((i*7+q.ph*5)%35);c.beginPath();c.moveTo(x,k*12-4);c.lineTo(x,k*12+4);c.stroke();}}
    box(c,-15,-10,30,20,6,body,3.5);box(c,-15,2,30,8,4,shade(body,-.18),0);box(c,-11,-8,6,16,2,shade(body,.2),0);
    c.restore();c.save();c.translate(q.x,q.y);c.scale(TS,TS);c.rotate(mem.tu[p]);c.globalAlpha=al;
    box(c,5-mem.rec[p]*4,-3.5,22,7,2,dead?'#33363f':'#3a4052',3);ell(c,-1,0,9.5,9.5,dead?'#5b5f6c':shade(body,.2),3.5);ell(c,-3,-2,3.5,3.5,'rgba(255,255,255,.5)');
    c.restore();
    if(dead){for(let i=0;i<3;i++){const k=(t*.5+i/3)%1;c.globalAlpha=.35*(1-k);ell(c,q.x-3+i*3,q.y-k*30,7+k*7,7+k*7,'#222');}c.globalAlpha=1;continue;}
    for(let i=0;i<o.hp;i++)stamp(c,'heart',q.x+(i-(o.hp-1)/2)*15,q.y-42,14);
    if(p===me){c.strokeStyle='#fff';c.lineWidth=2.5;c.setLineDash([5,5]);c.lineDashOffset=-t*12;c.beginPath();c.arc(q.x,q.y,34,0,TAU);c.stroke();c.setLineDash([]);}}
  // Kugeln (weiter gerechnet bis zum naechsten Zustand)
  const ex=Math.min(.09,(now-(mem.ts||now))/1000);
  for(const b of s.b){const x=b.x+b.vx*ex,y=b.y+b.vy*ex;zxShadow(c,x+2,y+4,5,3,.3);ell(c,x,y,5.5,5.5,shade(col(b.o),.15),2.5);ell(c,x-1.3,y-1.3,2,2,'#fff');}
  mem.ring=mem.ring.filter(q=>(q[2]+=dt)<.5);mem.ring.forEach(q=>{c.globalAlpha=1-q[2]*2;c.strokeStyle='#ffc629';c.lineWidth=5;c.beginPath();c.arc(q[0],q[1],8+q[2]*110,0,TAU);c.stroke();c.globalAlpha=1;});
  zxDraw(c,mem,dt);
  if((s.wait>0||s.fin)&&!s.end){c.fillStyle='rgba(20,22,31,.42)';c.fillRect(0,0,400,400);label(c,s.fin?(s.last||''):'Runde '+(s.rd+1),200,170,s.fin?28:34,'#ffc629');if(!s.fin)label(c,'Bereit!',200,225,40);}
  c.restore();}
G({id:'tank',n:'Panzer',c:ACT,i:'i_tank',bg:'#f2b01e',h:'Linker Stick: Panzer fahren.\nRechter Stick: Turm drehen, solange du ihn hältst, schießt du.\nKugeln prallen einmal an Wänden und Kisten ab.\nJeder hat 3 Leben. Wer eine Runde als Letzter übersteht, bekommt einen Sieg. Wer zuerst 2 Runden gewinnt, hat gewonnen.',
  init(n){const s={n,sc:Array(n).fill(0),rd:0,last:''};tkRound(s);return s;},
  score:(s,i)=>s.sc[i],act(){},
  bot:(s,p,R)=>[R()*2-1,R()*2-1,R()*2-1,R()*2-1],
  tick(s,dt,inp){
    if(s.fin){s.wait-=dt;if(s.wait<=0){s.rd++;tkRound(s);}return;}
    if(s.wait>0){s.wait-=dt;s.note=s.last||'Bereit …';return;}s.note='';s.last='';
    s.t.forEach((o,p)=>{if(o.hp<=0)return;const I=tkIn(inp[p]),i=I;o.cd=Math.max(0,o.cd-dt);o.inv=Math.max(0,o.inv-dt);const m=Math.hypot(i[0],i[1]);
      if(m>.15){const d=Math.atan2(Math.sin(Math.atan2(i[1],i[0])-o.a),Math.cos(Math.atan2(i[1],i[0])-o.a)),st=Math.min(Math.abs(d),9*dt);o.a+=Math.sign(d)*st;const d2=Math.abs(d)-st,v=105*m*(.2+.8*Math.max(0,Math.cos(d2)))*dt,dx=Math.cos(o.a)*v,dy=Math.sin(o.a)*v;
        if(!tkHit(o.x+dx,o.y,19))o.x+=dx;if(!tkHit(o.x,o.y+dy,19))o.y+=dy;}
      const am=Math.hypot(I[2],I[3]);
      if(am>.3){const w=Math.atan2(I[3],I[2]),d=Math.atan2(Math.sin(w-o.u),Math.cos(w-o.u)),st=Math.min(Math.abs(d),12*dt);o.u+=Math.sign(d)*st;
        if(Math.abs(d)-st<.3&&o.cd<=0){o.cd=.55;const ca=Math.cos(o.u),sa=Math.sin(o.u);s.b.push({x:o.x+ca*30,y:o.y+sa*30,vx:ca*250,vy:sa*250,o:p,n:0});zxPush(s,'shot',p,o.x+ca*36,o.y+sa*36);}}
      else if(m>.15){const d=Math.atan2(Math.sin(o.a-o.u),Math.cos(o.a-o.u));o.u+=d*Math.min(1,dt*4);}});
    for(let a=0;a<s.n;a++)for(let b=a+1;b<s.n;b++){const A=s.t[a],B=s.t[b];if(A.hp<=0||B.hp<=0)continue;const dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||1;if(d<40){const k=(40-d)/2,ux=dx/d*k,uy=dy/d*k;if(!tkHit(A.x-ux,A.y-uy,19)){A.x-=ux;A.y-=uy;}if(!tkHit(B.x+ux,B.y+uy,19)){B.x+=ux;B.y+=uy;}}}
    for(let k=0;k<2;k++)s.b=s.b.filter(b=>tkBullet(s,b,dt/2));
    s.t.forEach(o=>{o.x=+o.x.toFixed(1);o.y=+o.y.toFixed(1);o.a=+o.a.toFixed(2);o.u=+o.u.toFixed(2);});s.b.forEach(b=>{b.x=+b.x.toFixed(1);b.y=+b.y.toFixed(1);b.vx=+b.vx.toFixed(1);b.vy=+b.vy.toFixed(1);});
    const alive=range(s.n).filter(p=>s.t[p].hp>0);
    if(alive.length<=1){s.fin=1;s.wait=2.6;s.b=[];if(alive.length){const w=alive[0];s.sc[w]++;s.last=nm(w)+' gewinnt die Runde!';if(s.sc[w]>=2)s.end={w:[w]};}else s.last='Alle kaputt: unentschieden';}},
  draw(r,s,me,act,mem,input){mem.s=s;mem.ts=performance.now();
    const first=!(mem.cv&&mem.cv.isConnected);
    stage(r,mem,{w:400,h:440,hint:'Links fahren, rechts zielen und schießen'},input,(c,dt,t)=>tkPaint(c,dt,t,mem,me));if(first)r.append(tkPads(input));}});
ART.i_tank=()=>`<rect x="6" y="64" width="88" height="26" rx="13" fill="#3a4160"/><rect x="6" y="60" width="88" height="26" rx="13" fill="#59627f"/><g fill="#3a4160"><circle cx="20" cy="73" r="5"/><circle cx="40" cy="73" r="5"/><circle cx="60" cy="73" r="5"/><circle cx="80" cy="73" r="5"/></g><path d="M16 60c0-8 4-12 10-12h48c6 0 10 4 10 12z" fill="#35b56a"/><path d="M50 48h34c6 0 10 4 10 12H50z" fill="#2c9a58"/><rect x="34" y="28" width="34" height="22" rx="9" fill="#35b56a"/><rect x="48" y="28" width="20" height="22" rx="9" fill="#2c9a58"/><rect x="62" y="34" width="34" height="9" rx="4" fill="#8a97a8"/><rect x="88" y="31" width="8" height="15" rx="3" fill="#59627f"/>${HL('M38 36c3-3 7-4 11-4',5)}`;
