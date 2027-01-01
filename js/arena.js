'use strict';
// Arena-Spiele: Sumo, Air Hockey, Fruechte-Duell, Geld klauen (Gastgeber rechnet, Helfer zx* stehen in action.js)

// ---------- Sumo: schnell tippen, jeder Schlag schiebt nach vorn
function smoRound(s){s.y=220;s.v=0;s.c=Array(s.n).fill(null);s.wait=2.5;s.tm=0;}
G({id:'sumo',n:'Sumo',c:ACT,i:'i_sumo',bg:'#e9a820',h:'Tippe so schnell du kannst! Jeder Schlag drückt den Gegner ein Stück zurück. Wer ihn aus dem Ring schiebt, gewinnt die Runde. 3 Runden gewinnen. Zu dritt und viert spielt ihr in Teams.',
  init(n){const s={n,sc:[0,0],hit:Array(n).fill(0)};smoRound(s);return s;},score:(s,i)=>s.sc[team(i)],act(){},bot:(s,p,R)=>(s.c[p]||0)+R.int(3),
  tick(s,dt,inp){if(s.wait>0){s.wait-=dt;s.note=s.last||'Gleich geht es los …';for(let p=0;p<s.n;p++)s.c[p]=+inp[p]||0;if(s.wait<=0)s.last='';return;}s.note='Tippen, tippen, tippen!';s.tm=+(s.tm+dt).toFixed(2);
    for(let p=0;p<s.n;p++){const now=+inp[p]||0,d=Math.max(0,Math.min(2,now-s.c[p]));s.c[p]=now;if(!d)continue;s.hit[p]+=d;const size=range(s.n).filter(q=>team(q)===team(p)).length;s.v+=(team(p)?1:-1)*d*34*(1+s.tm*.09)/size;}
    s.y+=s.v*dt;s.v*=Math.pow(.02,dt);s.y=+s.y.toFixed(1);s.v=+s.v.toFixed(2);
    const w=s.y<92?0:s.y>348?1:-1;if(w>=0){s.last=teamName(w)+(s.n>2?' gewinnen':' gewinnt')+' die Runde!';if(++s.sc[w]>=3)winTeam(s,w);else smoRound(s);}},
  draw(r,s,me,act,mem,input){mem.s=s;let n=mem.taps||0;const flip=team(me)===1;
    const tap=()=>{n=mem.taps=n+1;mem.mine=.16;input(n);};
    stage(r,mem,{w:400,h:440,down:tap},input,(c,dt,t)=>{const s=mem.s;c.clearRect(0,0,400,440);c.fillStyle='#e9a820';c.fillRect(0,0,400,440);
      mem.y=mem.y==null||Math.abs(mem.y-s.y)>110?s.y:mem.y+(s.y-mem.y)*Math.min(1,dt*12);mem.mine=Math.max(0,(mem.mine||0)-dt);
      c.globalAlpha=.25;ell(c,206,229,182,182,'#000');c.globalAlpha=1;ell(c,200,220,182,182,'#fff',5);ell(c,200,220,160,160,'#f3cf86',4);c.fillStyle='#fff';c.fillRect(160,170,80,8);c.fillRect(160,262,80,8);
      const y=flip?440-mem.y:mem.y;mem.h=mem.h||s.hit.slice();mem.k=mem.k||s.hit.map(()=>0);
      s.hit.forEach((h,p)=>{if(h!==mem.h[p]){mem.h[p]=h;mem.k[p]=.16;}mem.k[p]=Math.max(0,mem.k[p]-dt);});
      for(let p=0;p<s.n;p++){const tm=team(p),mates=range(s.n).filter(q=>team(q)===tm),ix=mates.indexOf(p),x=200+(ix-(mates.length-1)/2)*92,up=(tm===1)!==flip,k=p===me?Math.max(mem.mine,mem.k[p]):mem.k[p],q=k/.16,odd=(p===me?n:s.hit[p])%2;
        c.save();c.translate(x,y+(up?-46:46));if(up)c.rotate(Math.PI);c.translate(0,-q*7);c.globalAlpha=.22;ell(c,7,10,50,42,'#000');c.globalAlpha=1;
        for(const z of[-1,1]){const go=(odd?z===1:z===-1)?q*26:0;ell(c,z*25,30+z*(s.wait>0?0:Math.sin(t*9+p)*3),13,15,'#f2bd90',4);c.beginPath();c.moveTo(z*36,0);c.quadraticCurveTo(z*46,-22,z*19,-34-go);c.strokeStyle=LINE;c.lineWidth=24;c.stroke();c.strokeStyle='#ffd0a0';c.lineWidth=16;c.stroke();ell(c,z*19,-38-go,11,10,'#ffd0a0',4);}
        ell(c,0,4,43,34,'#ffd0a0',5);c.beginPath();c.ellipse(0,4,43,34,0,.25,Math.PI-.25);c.closePath();c.fillStyle=col(p);c.fill();c.lineWidth=4;c.strokeStyle=LINE;c.stroke();
        ell(c,0,-5,22,21,'#ffdcb5',4.5);c.beginPath();c.arc(0,-3,22,.15,Math.PI-.15);c.closePath();c.fillStyle='#252836';c.fill();ell(c,0,17,10,8,'#252836',4);box(c,-7,8,14,5,2,col(p),2.5);
        c.lineWidth=3;c.strokeStyle=LINE;for(const z of[-1,1]){c.beginPath();c.moveTo(z*5,-13);c.lineTo(z*13,-17);c.stroke();}c.restore();
        label(c,p===me?'Du':nm(p),x,y+(up?-102:110),17,'#fff');}
      if(s.hit.some((h,p)=>mem.k[p]>.08))for(let i=0;i<6;i++){const a=i*TAU/6+t;c.beginPath();c.moveTo(200+Math.cos(a)*14,y+Math.sin(a)*14);c.lineTo(200+Math.cos(a)*27,y+Math.sin(a)*27);c.lineWidth=5;c.strokeStyle='#fff';c.stroke();}
      const A=flip?1:0;label(c,s.sc[A]+'',368,398,38,teamCol(A));label(c,s.sc[1-A]+'',368,42,38,teamCol(1-A));
      if(s.wait>0&&!s.end)label(c,s.wait>.6?Math.ceil(s.wait-.5)+'':'LOS!',200,220,64,'#ffc629');});
    if(!mem.pb){mem.pb=el('button',{class:'big',style:'height:112px;font-size:34px;background:'+col(me)+';touch-action:none',onpointerdown:tap},'DRÜCKEN!');r.append(mem.pb);}}});

// ---------- Air Hockey: Team 0 unten, Team 1 oben; jeder sieht sein Team unten
function hkyPuck(s,t){s.pk={x:200,y:t?170:230,vx:0,vy:0};s.wait=1.1;}
function hkyMallet(c,x,y,color,me,t){zxShadow(c,x+5,y+8,22,19,.3);ell(c,x,y,21,21,shade(color,-.3),3.5);ell(c,x,y-2.5,19,18.5,color,0);ell(c,x,y-2.5,19,18.5,null,0);
  c.strokeStyle=shade(color,.25);c.lineWidth=3;c.beginPath();c.arc(x,y-2.5,14,0,TAU);c.stroke();ell(c,x,y-4,9,8.5,shade(color,-.15),3);ell(c,x-1.5,y-6,6,5,shade(color,.3));
  c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=3;c.beginPath();c.arc(x,y-2.5,16,Math.PI*1.1,Math.PI*1.45);c.stroke();
  if(me){c.strokeStyle='#fff';c.lineWidth=3;c.setLineDash([5,5]);c.lineDashOffset=-t*12;c.beginPath();c.arc(x,y,27,0,TAU);c.stroke();c.setLineDash([]);}}
function hkyPaint(c,dt,t,mem,me){c.clearRect(0,0,400,460);const s=mem.s,flip=team(me)===1,T=(x,y)=>{const[a,b]=flip?[400-x,400-y]:[x,y];return[8+a*.96,38+b*.96];};
  mem.gf=mem.gf||[0,0];mem.shake=Math.max(0,(mem.shake||0)-dt);
  zxEach(mem,s,e=>{const x=e.a,y=e.b,tm=e.p;mem.gf[tm]=1;mem.shake=.3;zxBurst(mem,x,y,26,[teamCol(tm),'#fff','#ffc629'],260,{life:.9,r:6});const q=T(200,tm?380:20);zxText(mem,'TOR!',q[0],q[1]+(q[1]<230?44:-44),'#ffc629',44,'fs');});
  c.save();if(mem.shake>0)c.translate((Math.random()-.5)*14*mem.shake*3,(Math.random()-.5)*14*mem.shake*3);
  c.translate(8,38);c.scale(.96,.96);if(flip){c.translate(200,200);c.rotate(Math.PI);c.translate(-200,-200);}
  box(c,8,12,400,400,26,'rgba(0,0,0,.3)');box(c,-7,-7,414,414,26,'#d5e3ee',5);
  for(const gy of[-26,396]){box(c,128,gy,144,30,8,'#2b3050',4);c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=1.5;for(let i=134;i<270;i+=10){c.beginPath();c.moveTo(i,gy+2);c.lineTo(i,gy+28);c.stroke();}}
  box(c,0,0,400,400,18,'#f2fbff',0);
  c.save();c.beginPath();c.roundRect(0,0,400,400,18);c.clip();
  c.strokeStyle='rgba(120,170,200,.18)';c.lineWidth=2;const R=RNG(9);for(let i=0;i<14;i++){const x=R()*400,y=R()*400,a=R()*6;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*50,y+Math.sin(a)*50);c.stroke();}
  for(const gy of[0,400]){c.beginPath();c.arc(200,gy,72,0,TAU);c.fillStyle='#cfe8f8';c.fill();c.strokeStyle='#5fa4dc';c.lineWidth=3;c.stroke();}
  c.fillStyle='#e6504a';c.fillRect(0,197,400,6);c.strokeStyle='#3b82d9';c.lineWidth=4;c.beginPath();c.arc(200,200,46,0,TAU);c.stroke();ell(c,200,200,7,7,'#3b82d9');
  for(const[x,y]of[[90,100],[310,100],[90,300],[310,300]]){ell(c,x,y,6,6,'#e6504a');}
  c.restore();
  for(let tm=0;tm<2;tm++){if(mem.gf[tm]>0){c.globalAlpha=mem.gf[tm]*.7;c.fillStyle=teamCol(tm);const y=tm?-26:396;c.fillRect(128,y,144,30);c.globalAlpha=1;mem.gf[tm]=Math.max(0,mem.gf[tm]-dt*1.6);}}
  for(const gy of[0,400]){ell(c,130,gy,8,8,'#e6504a',3);ell(c,270,gy,8,8,'#e6504a',3);}
  // Puck mit Schweif
  const k=s.pk,sp=Math.hypot(k.vx,k.vy),g=glide(mem,'pk',Math.max(12,Math.min(388,k.x+k.vx/12)),Math.max(-10,Math.min(410,k.y+k.vy/12)),dt);
  mem.tr=mem.tr||[];mem.tr.push([g.x,g.y]);if(mem.tr.length>9)mem.tr.shift();mem.tr.forEach((q,i)=>{const f=i/mem.tr.length;c.globalAlpha=f*.4*Math.min(1,sp/250);ell(c,q[0],q[1],13*f,13*f,'#7ab8ee');});c.globalAlpha=1;
  // Schlaeger
  const mm=s.m.map((m,p)=>p===me&&mem.mine?{x:mem.mine[0],y:mem.mine[1]}:glide(mem,'m'+p,m.x,m.y,dt));
  const order=mm.map((m,p)=>p).sort((a,b)=>(flip?-1:1)*(mm[a].y-mm[b].y));
  zxShadow(c,g.x+4,g.y+7,15,12,.32);ell(c,g.x,g.y+3,14,14,'#10131c',3.5);ell(c,g.x,g.y-1,14,14,'#3a4060',3.5);ell(c,g.x,g.y-1,9.5,9.5,'#272b42',0);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2.5;c.beginPath();c.arc(g.x,g.y-1,10.5,Math.PI*1.1,Math.PI*1.5);c.stroke();
  for(const p of order)hkyMallet(c,mm[p].x,mm[p].y,col(p),p===me,t);
  zxDraw(c,mem,dt);c.restore();
  // Spielstand aufrecht
  for(const tm of[0,1]){const q=T(336,tm?100:300);c.globalAlpha=.6;label(c,String(s.goals[tm]),q[0],q[1],70,teamCol(tm),5);c.globalAlpha=1;}
  zxDraw(c,mem,dt,'fs');}
G({id:'hockey',n:'Air Hockey',c:ACT,i:'i_hockey',bg:'#1ea7c5',h:'Zieh deinen Schläger mit dem Finger und schieß den Puck ins gegnerische Tor. Du spielst unten. Bis 5 Tore. Zu dritt oder viert spielt ihr in Teams.',
  init(n){const s={n,goals:[0,0],m:range(n).map(p=>({x:n>2&&p<2?130:n>2?270:200,y:team(p)?70:330}))};hkyPuck(s,0);return s;},score:(s,i)=>s.goals[team(i)],act(){},
  bot:(s,p)=>[s.pk.x,team(p)?Math.min(180,s.pk.y):Math.max(220,s.pk.y)],
  tick(s,dt,inp){const k=s.pk;if(s.wait>0)s.wait-=dt;
    s.m.forEach((m,p)=>{const i=inp[p];let vx=0,vy=0;if(Array.isArray(i)&&Number.isFinite(+i[0])&&Number.isFinite(+i[1])){const tx=Math.max(20,Math.min(380,+i[0])),ty=team(p)?Math.max(20,Math.min(180,+i[1])):Math.max(220,Math.min(380,+i[1]));const dx=tx-m.x,dy=ty-m.y,d=Math.hypot(dx,dy),st=Math.min(d,800*dt);if(d>.5){vx=dx/d*st/dt;vy=dy/d*st/dt;m.x+=dx/d*st;m.y+=dy/d*st;}}
      const dx=k.x-m.x,dy=k.y-m.y,d=Math.hypot(dx,dy)||1;if(d<34){const nx=dx/d,ny=dy/d;k.x=m.x+nx*34;k.y=m.y+ny*34;const rel=(k.vx-vx)*nx+(k.vy-vy)*ny;if(rel<0){k.vx-=1.8*rel*nx;k.vy-=1.8*rel*ny;}}});
    const sp=Math.hypot(k.vx,k.vy);if(sp>540){k.vx*=540/sp;k.vy*=540/sp;}const f=Math.pow(.75,dt);k.vx*=f;k.vy*=f;k.x+=k.vx*dt;k.y+=k.vy*dt;
    if(k.x<14){k.x=14;k.vx=Math.abs(k.vx);}if(k.x>386){k.x=386;k.vx=-Math.abs(k.vx);}
    const goal=k.x>130&&k.x<270;
    if(k.y<14||k.y>386){if(goal){const t=k.y<14?0:1;zxPush(s,'goal',t,k.x,k.y<14?6:394);if(++s.goals[t]>=5)winTeam(s,t);else hkyPuck(s,1-t);}else{k.vy=k.y<14?Math.abs(k.vy):-Math.abs(k.vy);k.y=k.y<14?14:386;}}
    k.x=+k.x.toFixed(1);k.y=+k.y.toFixed(1);k.vx=Math.round(k.vx);k.vy=Math.round(k.vy);s.m.forEach(m=>{m.x=+m.x.toFixed(1);m.y=+m.y.toFixed(1);});},
  draw(r,s,me,act,mem,input){mem.s=s;const flip=team(me)===1;let last=0;
    const put=(x,y,force)=>{let px=(x-8)/.96,py=(y-38)/.96;if(flip){px=400-px;py=400-py;}px=Math.max(20,Math.min(380,px));py=flip?Math.max(20,Math.min(180,py)):Math.max(220,Math.min(380,py));mem.mine=[px,py];if(force||Date.now()-last>45){last=Date.now();input([Math.round(px),Math.round(py)]);}};
    stage(r,mem,{w:400,h:460,hint:'Zieh den Schläger mit dem Finger. Du spielst unten.',down:(x,y)=>put(x,y,true),move:(x,y)=>put(x,y),up:()=>{if(mem.mine)input(mem.mine.map(Math.round));}},input,(c,dt,t)=>hkyPaint(c,dt,t,mem,me));}});

// ---------- Fruechte-Duell: wer die Frucht in der Mitte zuerst schneidet, bekommt den Punkt
const FRT=[['apple','#fff0b8','#ff5a4f'],['orange','#ffb347','#ff9a2e'],['melon','#ff5d73','#ff4b63'],['pine','#ffe36b','#ffd23a'],['kiwi','#9be05a','#8fd44c'],['peach','#ffc58a','#ffa86b'],['lemon','#fff7a0','#ffe34a'],['pear','#f1f0b0','#d8e070']];
const FRSIDES={2:['b','t'],3:['b','l','r'],4:['b','l','t','r']};
const FRPIV={b:[200,368,-Math.PI/2],t:[200,32,Math.PI/2],l:[32,200,0],r:[368,200,Math.PI]};
function fruStone(c,x,y,S,rot){c.save();c.translate(x,y);c.rotate(rot);const r=S*.4;c.beginPath();for(let i=0;i<9;i++){const a=i*TAU/9,q=r*(.82+.18*Math.sin(i*2.3));c[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q*.9);}c.closePath();c.fillStyle='#8a92a6';c.fill();c.strokeStyle=LINE;c.lineWidth=4;c.stroke();
  c.beginPath();c.moveTo(-r*.5,-r*.1);c.lineTo(-r*.1,r*.15);c.lineTo(r*.15,-r*.3);c.moveTo(r*.1,r*.5);c.lineTo(r*.2,r*.15);c.strokeStyle='#5d6478';c.lineWidth=3;c.stroke();ell(c,-r*.25,-r*.4,r*.28,r*.18,'#b7becf');c.restore();}
function fruSaber(c,x,y,ang,color,dim){c.save();c.translate(x,y);c.rotate(ang);const L=178;
  box(c,-40,-6,40,12,5,dim?'#6b7282':shade(color,-.15),3.5);c.strokeStyle='rgba(20,22,31,.5)';c.lineWidth=2;for(let i=-32;i<-4;i+=8){c.beginPath();c.moveTo(i,-5);c.lineTo(i,5);c.stroke();}ell(c,-42,0,7,7,'#ffd45e',3);
  box(c,-3,-17,10,34,5,'#ffd45e',3.5);
  c.beginPath();c.moveTo(7,-6);c.quadraticCurveTo(L*.6,-17,L,-3);c.quadraticCurveTo(L*.55,8,7,6);c.closePath();c.fillStyle='#eef2f8';c.fill();c.strokeStyle=LINE;c.lineWidth=3.5;c.stroke();
  c.beginPath();c.moveTo(12,1);c.quadraticCurveTo(L*.55,-3,L-8,-2);c.strokeStyle=dim?'#8a92a6':color;c.lineWidth=4;c.stroke();c.beginPath();c.moveTo(14,-3.5);c.quadraticCurveTo(L*.5,-8,L*.8,-6);c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=2;c.stroke();c.restore();}
function fruPaint(c,dt,t,mem,me){c.clearRect(0,0,400,400);const s=mem.s,now=performance.now(),n=s.n;mem.sw=mem.sw||{};mem.hv=mem.hv||[];mem.shake=Math.max(0,(mem.shake||0)-dt);
  const sideOf=p=>FRSIDES[Math.min(4,Math.max(2,n))][(p-me+n)%n];
  if(s.on&&s.k!==mem.k){mem.k=s.k;mem.t0=now;mem.tapped=false;mem.fly=now;}
  // Hiebe der anderen anzeigen
  for(const[q]of s.pend){const key=s.k+'_'+q;if(q!==me&&mem.pk!==key&&!mem['p'+key]){mem['p'+key]=1;mem.sw[q]=now;}}
  zxEach(mem,s,e=>{const sd=sideOf(e.p),pv=FRPIV[sd]||[200,200,0];
    if(e.t==='cut'){const f=FRT[e.a]||FRT[0];if(!mem.sw[e.p]||now-mem.sw[e.p]>500)mem.sw[e.p]=now;
      const ang=Math.atan2(pv[1]-200,pv[0]-200);mem.hv.push({e:e.a,ang,t:0,rot:mem.spin||0});zxBurst(mem,200,200,26,[f[2],f[1],f[2]],230,{life:.9,r:6});mem.stain={c:f[2],t:0,k:e.b};zxText(mem,'+1',pv[0]+(200-pv[0])*.35,pv[1]+(200-pv[1])*.35,'#fff',34);}
    else if(e.t==='boom'){const bomb=e.a===1;mem.sw[e.p]=mem.sw[e.p]||now;zxBurst(mem,200,200,bomb?30:16,bomb?['#ff7f32','#ffc629','#f0483e','#333']:['#8a92a6','#b7becf','#5d6478'],bomb?260:170,{life:.9,r:bomb?7:5});zxText(mem,bomb?'BUMM −1':'AUA −1',200,160,'#fff',34);mem.shake=bomb?.35:.15;mem.bad={t:0,bomb};}});
  c.save();if(mem.shake>0)c.translate((Math.random()-.5)*14*mem.shake*3,(Math.random()-.5)*14*mem.shake*3);
  box(c,8,12,388,388,26,'rgba(0,0,0,.28)');box(c,6,6,388,388,26,'#c98a4d',4.5);box(c,14,14,372,372,20,'#dba461',0);
  c.strokeStyle='rgba(120,70,30,.28)';c.lineWidth=2.5;for(let i=50;i<390;i+=44){c.beginPath();c.moveTo(i,16);c.lineTo(i,384);c.stroke();}
  // Saebelplaetze in Spielerfarbe
  range(n).forEach(p=>{const sd=sideOf(p),pv=FRPIV[sd],vert=sd==='l'||sd==='r';c.fillStyle=col(p);const w=120;if(vert)box(c,sd==='l'?6:384,200-w/2,10,w,5,col(p),3);else box(c,200-w/2,sd==='t'?6:384,w,10,5,col(p),3);});
  ell(c,200,200,84,84,'#ecc689');ell(c,200,200,84,84,null,0);c.strokeStyle=LINE;c.lineWidth=4;c.beginPath();c.arc(200,200,84,0,TAU);c.stroke();c.strokeStyle='rgba(120,70,30,.3)';c.lineWidth=2;c.beginPath();c.arc(200,200,66,0,TAU);c.stroke();
  // Fleck vom letzten Schnitt
  if(mem.stain){mem.stain.t+=dt;const st=mem.stain,a=Math.max(0,1-st.t/2.5);c.globalAlpha=a*.6;const Rn=RNG(st.k*7+3);for(let i=0;i<8;i++)ell(c,200+(Rn()-.5)*110,200+(Rn()-.5)*110,6+Rn()*12,6+Rn()*10,st.c);c.globalAlpha=1;if(a<=0)mem.stain=null;}
  // Frucht fliegt ein
  if(s.on){const tt=(now-mem.fly)/1000,u=zxOut(tt/.38),a0=mem.k*2.4,sx=200+Math.cos(a0)*330,sy=200+Math.sin(a0)*330,px=sx+(200-sx)*u+Math.cos(a0+1.57)*Math.sin(u*Math.PI)*70,py=sy+(200-sy)*u+Math.sin(a0+1.57)*Math.sin(u*Math.PI)*70;
    mem.spin=tt*2.2+mem.k;const S=104*(1+.05*Math.sin(tt*9)*(tt<.6?1:0));
    if(!s.pend.length||true){zxShadow(c,px+5,py+10,40,34,.25);
      if(s.bad===2)fruStone(c,px,py,S,mem.spin);
      else{stamp(c,s.bad===1?'bomb':FRT[s.e][0],px,py,S,mem.spin);if(s.bad===1){const fa=mem.spin-.6;zxBurstSpark(c,px+Math.cos(fa)*0,py-S*.42,t);}}
      if(s.bad&&tt>.4){label(c,s.bad===1?'Finger weg!':'Nicht tippen!',200,108,22,'#f0483e');}
      else if(!s.bad&&tt>.2&&!s.pend.length){label(c,'JETZT!',200,300,30*(1+.06*Math.sin(t*12)),'#fff');}}}
  // Haelften
  mem.hv=mem.hv.filter(h=>(h.t+=dt)<1.3);for(const h of mem.hv){const f=FRT[h.e]||FRT[0],o=zxOut(h.t/.5)*42+h.t*14,al=Math.min(1,(1.3-h.t)*2.5),S=104;
    for(const side of[1,-1]){c.save();c.globalAlpha=al;c.translate(200,200);c.rotate(h.ang);c.translate(side*o,0);c.rotate(side*h.t*.5);
      c.save();c.beginPath();c.rect(side>0?0:-S,-S,S,2*S);c.clip();c.rotate(-h.ang-side*h.t*.5);c.rotate(h.rot);stamp(c,f[0],0,0,S);c.restore();
      // Fruchtfleisch an der Schnittkante
      c.save();c.beginPath();c.rect(side>0?0:-26,-S,26,2*S);c.clip();c.beginPath();c.ellipse(0,0,24,S*.37,0,0,TAU);c.fillStyle=f[1];c.fill();c.strokeStyle=LINE;c.lineWidth=3.5;c.stroke();
      c.beginPath();c.ellipse(side*4,0,15,S*.27,0,0,TAU);c.fillStyle=f[2];c.globalAlpha=al*.55;c.fill();c.globalAlpha=al;for(const q of[-.22,0,.22])ell(c,side*4,q*S,1.8,2.6,'#3a2a20');c.restore();c.restore();}}
  if(mem.bad){mem.bad.t+=dt;if(mem.bad.t>.5)mem.bad=null;else{const q=mem.bad.t;c.globalAlpha=1-q*2;ell(c,200,200,20+q*200,20+q*200,mem.bad.bomb?'#ffc629':'#c9cfdc');c.globalAlpha=1;}}
  zxDraw(c,mem,dt);
  // Saebel und Punkte
  range(n).forEach(p=>{const sd=sideOf(p),pv=FRPIV[sd],dtm=(now-(mem.sw[p]||-9e9))/1000;let u=-1;
    if(dtm<.14)u=-1+2*Math.pow(dtm/.14,2);else if(dtm<.3)u=1;else if(dtm<.75)u=1-2*zxOut((dtm-.3)/.45);
    const dim=p===me&&now<(mem.lock||0);
    if(dtm<.4){c.globalAlpha=Math.max(0,.45-dtm);c.fillStyle='#fff';c.beginPath();c.moveTo(pv[0],pv[1]);c.arc(pv[0],pv[1],170,pv[2]-.9,pv[2]+.9*Math.min(1,u+1));c.closePath();c.fill();c.globalAlpha=1;}
    fruSaber(c,pv[0],pv[1],pv[2]+u*.9,col(p),dim);
    if(dim)for(let i=0;i<3;i++)stamp(c,'star',pv[0]+Math.cos(t*5+i*2.1)*26,pv[1]+(sd==='b'?-46:sd==='t'?46:0)+Math.sin(t*5+i*2.1)*7+(sd==='l'||sd==='r'?-40:0),14);
    const sp={b:[78,350],t:[322,50],l:[50,92],r:[350,308]}[sd];label(c,String(s.sc[p]),sp[0],sp[1],40,col(p));label(c,nm(p).slice(0,8),sp[0],sp[1]+26,12,'#fff');});
  c.restore();}
function zxBurstSpark(c,x,y,t){for(let i=0;i<4;i++){const a=t*14+i*1.6;ell(c,x+Math.cos(a)*(3+i),y+Math.sin(a)*(3+i)-2,2.2,2.2,i%2?'#ffc629':'#fff');}}
G({id:'fruit',n:'Früchte-Duell',c:ACT,i:'i_fruit',bg:'#f2a31b',h:'Eine Frucht fliegt in die Mitte: Wer zuerst tippt, schneidet sie und bekommt 1 Punkt. Bei Bombe oder Stein nicht tippen, sonst minus 1 Punkt. Tippen ohne Frucht sperrt deinen Säbel kurz. Wer zuerst 7 Punkte hat, gewinnt.',
  init(n){return{n,sc:Array(n).fill(0),k:0,e:0,bad:0,on:0,life:0,w:1.8,pend:[],pt:0};},
  score:(s,i)=>s.sc[i],
  act(s,p,a,R){if(s.end||!s.on||!a||a.k!==s.k||!Number.isInteger(p)||p<0||p>=s.n)return;
    if(s.bad){s.sc[p]=Math.max(0,s.sc[p]-1);zxPush(s,'boom',p,s.bad,s.k);s.on=0;s.w=1.2+R()*2;s.pend=[];return;}
    const ms=+a.ms;if(!(ms>=80&&ms<=5000)||s.pend.some(q=>q[0]===p))return;s.pend.push([p,Math.round(ms)]);if(s.pend.length===1)s.pt=.45;},
  tick(s,dt,inp,R){if(s.end)return;
    if(s.on){s.life-=dt;
      if(s.pend.length){s.pt-=dt;if(s.pt<=0){const w=s.pend.reduce((a,b)=>b[1]<a[1]?b:a);s.sc[w[0]]++;zxPush(s,'cut',w[0],s.e,s.k);s.on=0;s.pend=[];s.w=1.2+R()*2;if(s.sc[w[0]]>=7)s.end={w:[w[0]]};}}
      else if(s.life<=0){s.on=0;s.w=1+R()*2;zxPush(s,'gone',-1,s.bad,s.k);}}
    else{s.w-=dt;if(s.w<=0){s.k++;s.bad=s.k>2&&R()<.28?1+(R()<.5?1:0):0;s.e=Math.floor(R()*FRT.length);s.on=1;s.life=s.bad?1.9:2.6;s.pend=[];}}
    s.note=s.on?(s.bad?'Vorsicht!':'Jetzt schneiden!'):'Warte …';},
  draw(r,s,me,act,mem,input){mem.s=s;mem.act=act;mem.me=me;
    stage(r,mem,{w:400,h:400,hint:'Tippe, sobald eine Frucht in der Mitte ist',down:()=>{const s=mem.s,now=performance.now();if(s.end||now<(mem.lock||0))return;mem.sw=mem.sw||{};mem.sw[mem.me]=now;
      if(s.on&&s.k===mem.k&&!mem.tapped&&!s.pend.some(q=>q[0]===mem.me)){const ms=now-mem.t0;if(ms>=80){mem.tapped=true;mem.act({k:s.k,ms:Math.round(ms)});return;}}
      mem.lock=now+700;mem.fx=mem.fx||[];zxText(mem,'Daneben!',200,300,'#fff',30);}},input,(c,dt,t)=>fruPaint(c,dt,t,mem,me));}});

// ---------- Geld klauen: Muenzen und Scheine in den eigenen Tresor ziehen
const MNYSAFE=[[110,290,334,420],[110,290,-20,66],[-20,66,110,290],[334,420,110,290]];  // x1,x2,y1,y2 je Platz
const MNYSIDE=['b','t','l','r'];
function mnyIn(p,x,y){const q=MNYSAFE[p];return x>=q[0]&&x<=q[1]&&y>=q[2]&&y<=q[3];}
function mnySafe(c,color,kick,t){c.save();c.translate(0,kick*5);zxShadow(c,204,388,92,30,.28);box(c,108,346,184,70,12,shade(color,-.22),4);box(c,116,352,168,50,8,color,0);box(c,116,352,168,14,7,shade(color,.3),0);
  box(c,146,340,108,14,7,LINE);box(c,150,343,100,7,3,'#3a3f58');ell(c,250,384,15,15,'#e9eef5',3.5);c.save();c.translate(250,384);c.rotate(kick*3+.4);c.strokeStyle=LINE;c.lineWidth=3;c.beginPath();c.moveTo(-9,0);c.lineTo(9,0);c.moveTo(0,-9);c.lineTo(0,9);c.stroke();c.restore();
  ell(c,150,384,5,5,shade(color,-.3),2);ell(c,170,384,5,5,shade(color,-.3),2);c.restore();}
function mnyPaint(c,dt,t,mem,me){c.clearRect(0,0,400,400);const s=mem.s,K=.9,sideName=MNYSIDE[me],V=zxMap(sideName,K);mem.kick=mem.kick||[0,0,0,0];mem.fl=mem.fl||[];mem.shake=Math.max(0,(mem.shake||0)-dt);
  zxEach(mem,s,e=>{if(e.t==='rip'){zxBurst(mem,e.a,e.b,22,['#eafbe9','#7ed08a','#4fae5e'],200,{life:.8,r:4.5,g:120});const q=V.to(e.a,e.b);zxText(mem,'RATSCH!',q[0],q[1]-20,'#fff',30,'fs');mem.shake=.25;}
    else{const f=zxMap(MNYSIDE[e.p],1).from(200,350);mem.fl.push({x:e.a,y:e.b,tx:f[0],ty:f[1],t:0,n:e.t==='bill'?'cash':'coin',p:e.p});}});
  c.save();if(mem.shake>0)c.translate((Math.random()-.5)*12*mem.shake*3,(Math.random()-.5)*12*mem.shake*3);
  c.save();zxView(c,sideName,K);
  box(c,8,12,400,400,26,'rgba(0,0,0,.3)');box(c,-8,-8,416,416,28,'#9a6a3a',4.5);box(c,0,0,400,400,20,'#1f8a5c',0);
  c.strokeStyle='rgba(255,255,255,.1)';c.lineWidth=3;c.beginPath();c.arc(200,200,90,0,TAU);c.stroke();c.beginPath();c.arc(200,200,140,0,TAU);c.stroke();
  for(let p=0;p<s.n;p++){c.save();c.translate(200,200);c.rotate(-ZXROT[MNYSIDE[p]]);c.translate(-200,-200);mem.kick[p]=Math.max(0,mem.kick[p]-dt*4);mnySafe(c,col(p),mem.kick[p],t);c.restore();}
  c.restore();
  for(let p=0;p<s.n;p++){const q=V.to(...[[200,310],[200,90],[90,200],[310,200]][p]);label(c,String(s.sc[p]),q[0],q[1],34,col(p));}
  c.save();zxView(c,sideName,K);
  const mine=s.it.find(q=>q.h.includes(me));
  for(const q of s.it){const lead=mine===q&&mem.ptr,g=lead?{x:Math.max(16,Math.min(384,mem.ptr[0])),y:Math.max(16,Math.min(384,mem.ptr[1]))}:glide(mem,'i'+q.i,q.x,q.y,dt),held=q.h.length>0,tn=q.tn||0,lift=held?1:0;
    const ang=((q.i*1.7)%6.28)-3.14,tilt=ang*.1;zxShadow(c,g.x+3+lift*4,g.y+6+lift*7,q.v>1?30:16,q.v>1?16:9,.3-lift*.08);
    if(q.v===1)stamp(c,'coin',g.x,g.y-lift*3,34+lift*4,tilt);
    else{c.save();c.translate(g.x+(Math.random()-.5)*tn*4,g.y-lift*3+(Math.random()-.5)*tn*4);
      if(q.h.length===2){const a=s.pt[q.h[0]],b=s.pt[q.h[1]];if(a&&b)c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));c.scale(1+tn*.75,1-tn*.25);}else c.rotate(tilt);
      stamp(c,'cash',0,0,66+lift*6);if(tn>.3){c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(-2,-14);c.lineTo(3,-6);c.lineTo(-3,2);c.lineTo(2,12);c.stroke();}c.restore();}}
  // Finger
  for(let p=0;p<s.n;p++){let pt=p===me&&mem.ptr?mem.ptr:s.pt[p];if(!pt){mem['f'+p]=0;continue;}const g=p===me&&mem.ptr?{x:pt[0],y:pt[1]}:glide(mem,'f'+p,pt[0],pt[1],dt);ell(c,g.x,g.y,13,13,'rgba(255,255,255,.35)');ell(c,g.x,g.y,8,8,col(p),3);}
  mem.fl=mem.fl.filter(f=>(f.t+=dt)<.28);for(const f of mem.fl){const u=zxOut(f.t/.28);stamp(c,f.n,f.x+(f.tx-f.x)*u,f.y+(f.ty-f.y)*u,(f.n==='cash'?66:34)*(1-u*.7));if(f.t+dt>=.28){mem.kick[f.p]=1;zxBurst(mem,f.tx,f.ty,8,[col(f.p),'#ffc629','#fff'],110,{life:.5,r:4});}}
  zxDraw(c,mem,dt);c.restore();zxDraw(c,mem,dt,'fs');
  c.restore();}
G({id:'money',n:'Geld klauen',c:ACT,i:'i_money',bg:'#d8362f',h:'Am Tisch liegen Münzen (1 Punkt) und Geldscheine (3 Punkte). Zieh sie mit dem Finger in deinen Tresor unten. Ziehen zwei am selben Schein, reißt er und keiner bekommt ihn. Münzen gehören dem, der sie zuerst hält. Wer die meisten Punkte hat, wenn der Tisch leer ist, gewinnt.',
  init(n,R){const s={n,sc:Array(n).fill(0),it:[],pt:Array(n).fill(0),time:75,nid:0};const want=[...Array(6+2*n).fill(1),...Array(3+n).fill(3)];
    for(const v of want){for(let t=0;t<80;t++){const x=80+R()*240,y=80+R()*240;if(s.it.every(q=>Math.hypot(q.x-x,q.y-y)>(v>1||q.v>1?46:32))){s.it.push({i:s.nid++,x:Math.round(x),y:Math.round(y),v,h:[],tn:0});break;}}}return s;},
  score:(s,i)=>s.sc[i],act(){},
  bot:(s,p,R)=>{const q=s.it.length?s.it[R.int(s.it.length)]:null;return q&&R()<.7?[q.x,q.y]:0;},
  tick(s,dt,inp){if(s.end)return;s.time-=dt;s.note=Math.max(0,Math.ceil(s.time))+' s · noch '+s.it.length+' Stück(e) auf dem Tisch';
    for(let p=0;p<s.n;p++){const i=inp[p],act=Array.isArray(i)&&Number.isFinite(+i[0])&&Number.isFinite(+i[1]);const held=s.it.find(q=>q.h.includes(p));
      if(!act){s.pt[p]=0;if(held)held.h=held.h.filter(x=>x!==p);continue;}
      const x=Math.max(0,Math.min(400,+i[0])),y=Math.max(0,Math.min(400,+i[1]));s.pt[p]=[Math.round(x),Math.round(y)];
      if(!held){let best=null,bd=1e9;for(const q of s.it){const r=q.v>1?32:24,d=Math.hypot(q.x-x,q.y-y);if(d<r&&d<bd&&!(q.v===1&&q.h.length)&&q.h.length<2){best=q;bd=d;}}if(best)best.h.push(p);}}
    const k=1-Math.exp(-dt*30);
    s.it=s.it.filter(q=>{
      if(q.h.length===1){const a=s.pt[q.h[0]];if(a){q.x+=(a[0]-q.x)*k;q.y+=(a[1]-q.y)*k;}q.tn=Math.max(0,q.tn-dt*2);
        if(a&&mnyIn(q.h[0],a[0],a[1])){s.sc[q.h[0]]+=q.v;zxPush(s,q.v>1?'bill':'coin',q.h[0],q.x,q.y);return false;}}
      else if(q.h.length===2){const a=s.pt[q.h[0]],b=s.pt[q.h[1]];if(a&&b){q.x+=((a[0]+b[0])/2-q.x)*k;q.y+=((a[1]+b[1])/2-q.y)*k;q.tn+=dt*(.7+Math.hypot(a[0]-b[0],a[1]-b[1])/180);}
        if(q.tn>=1){zxPush(s,'rip',0,q.x,q.y);return false;}}
      else q.tn=Math.max(0,q.tn-dt*2);
      q.x=+q.x.toFixed(1);q.y=+q.y.toFixed(1);q.tn=+q.tn.toFixed(2);return true;});
    if(!s.it.length||s.time<=0)winBest(s,s.sc);},
  draw(r,s,me,act,mem,input){mem.s=s;let last=0;
    const put=(x,y,force)=>{if(!mem.dn)return;const M=zxMap(MNYSIDE[me],.9),[fx,fy]=M.from(x,y);mem.ptr=[fx,fy];if(force||Date.now()-last>40){last=Date.now();input([Math.round(fx),Math.round(fy)]);}};
    stage(r,mem,{w:400,h:400,hint:'Zieh Münzen und Scheine in deinen Tresor unten',down:(x,y)=>{mem.dn=1;put(x,y,true);},move:(x,y)=>put(x,y),up:()=>{mem.dn=0;mem.ptr=null;input(0);}},input,(c,dt,t)=>mnyPaint(c,dt,t,mem,me));}});
