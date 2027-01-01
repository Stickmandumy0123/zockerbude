'use strict';
// Raeuber & Gendarm: Stadt bei Nacht, 9 Haeuserblocks mit Strassen dazwischen
const TW=960,TR=12;
const roof=(x,y,w,h,f,kind,t)=>({x,y,w,h,f,kind,t});
const TOWN=[ // Kollision = Rechteck
  roof(96,88,168,118,'#d9b25f','flat','BANK'),
  roof(384,82,86,92,'#e2584a','gable'),roof(498,82,80,112,'#3f8ee8','gable'),roof(384,214,76,62,'#3aa98a','gable'),
  roof(84,384,192,86,'#f08a3c','flat','MARKT'),
  roof(684,384,80,76,'#9b5de5','gable'),roof(802,384,76,90,'#e2584a','gable'),roof(684,500,86,78,'#3aa98a','gable'),roof(812,516,66,62,'#f0b429','gable'),
  roof(384,688,194,70,'#c65b4a','gable'),roof(384,758,72,110,'#c65b4a','gable2'),
  roof(690,692,184,98,'#4a66c4','flat','POLIZEI'),
];
const PARKED=[[104,506,0],[168,506,1],[232,506,2],[716,838,3],[790,838,3]]; // x,y Mitte, Farbe
const PCOL=['#f0483e','#35b56a','#f4f6fa','#2f6fe0'];
const TREES=[[690,92],[752,128],[858,96],[700,232],[790,262],[872,214],[520,232],[560,254],[392,392],[568,392],[392,568],[568,568],[92,690],[262,700],[86,862],[250,868],[540,800],[500,856]];
const LAMPS=[[60,60],[300,60],[660,60],[900,60],[60,300],[300,360],[600,300],[900,360],[60,660],[360,600],[600,660],[900,600],[300,900],[660,900]];
const ROUND=[[480,480,42],[178,780,58],[132,778,42],[222,784,42]]; // Brunnen, Teich
const RECTS=[...TOWN.map(b=>[b.x,b.y,b.w,b.h]),...PARKED.map(p=>[p[0]-15,p[1]-26,30,52])];
const CIRC=[...ROUND,...TREES.map(t=>[t[0],t[1],9])];
const blocked=(x,y,r)=>RECTS.some(([a,b,w,h])=>x>a-r&&x<a+w+r&&y>b-r&&y<b+h+r)||CIRC.some(([a,b,q])=>Math.hypot(x-a,y-b)<q+r);
function townWalk(o,dx,dy){const cl=v=>Math.max(16,Math.min(TW-16,v)),x=cl(o.x+dx),y=cl(o.y+dy);
  if(!RECTS.some(([a,b,w,h])=>x>a-TR&&x<a+w+TR&&o.y>b-TR&&o.y<b+h+TR))o.x=x;if(!RECTS.some(([a,b,w,h])=>o.x>a-TR&&o.x<a+w+TR&&y>b-TR&&y<b+h+TR))o.y=y;
  for(const[a,b,q]of CIRC){const d=Math.hypot(o.x-a,o.y-b)||1;if(d<q+TR){o.x=a+(o.x-a)/d*(q+TR);o.y=b+(o.y-b)/d*(q+TR);}}}
// fahrende Autos: Runde um die Bloecke, Ort haengt nur von der Zeit ab
const LOOPS=[[30,30,900,900,0,'#ffc629'],[330,30,600,600,900,'#f4f6fa'],[30,330,600,600,300,'#ff7f32']];
function carAt(k,t){const[x,y,w,h,o]=LOOPS[k],at=q=>{const L=2*(w+h);q=((q%L)+L)%L;return q<w?[x+q,y]:q<w+h?[x+w,y+q-w]:q<2*w+h?[x+w-(q-w-h),y+h]:[x,y+h-(q-2*w-h)];},q=t*105+o,a=at(q-16),b=at(q+16);return{x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,a:Math.atan2(b[1]-a[1],b[0]-a[0])};}
function carDraw(c,x,y,a,f){c.save();c.translate(x+4,y+6);c.rotate(a);c.globalAlpha*=.3;box(c,-27,-14,54,28,8,'#000');c.restore();c.save();c.translate(x,y);c.rotate(a);
  for(const[q,w]of[[-16,-16],[-16,11],[11,-16],[11,11]])box(c,q,w,10,5,2,LINE);box(c,-27,-13,54,26,8,f,3.5);box(c,-13,-10,26,20,5,'#9fdcff',3);box(c,-8,-10,15,20,3,shade(f,-.08),3);box(c,22,-10,4,5,1,'#fff3b0');box(c,22,5,4,5,1,'#fff3b0');box(c,-26,-10,3,5,1,'#f0483e');box(c,-26,5,3,5,1,'#f0483e');c.restore();}
let townPic=null;
function townPaint(){if(townPic)return townPic;const Q=1.7,cv=el('canvas',{width:TW*Q,height:TW*Q}),c=cv.getContext('2d'),R=RNG(7);c.scale(Q,Q);c.lineJoin=c.lineCap='round';
  c.fillStyle='#555b70';c.fillRect(0,0,TW,TW);
  // Mittelstreifen und Zebrastreifen
  c.strokeStyle='#f3f0e4';c.lineWidth=4;c.setLineDash([16,16]);for(const v of[30,330,630,930]){c.beginPath();c.moveTo(0,v);c.lineTo(TW,v);c.moveTo(v,0);c.lineTo(v,TW);c.stroke();}c.setLineDash([]);
  c.fillStyle='#555b70';for(const a of[30,330,630,930])for(const b of[30,330,630,930])c.fillRect(a-30,b-30,60,60);
  c.fillStyle='#f3f0e4';for(const a of[330,630])for(const b of[330,630])for(let i=0;i<5;i++){c.fillRect(a-25+i*11,b-46,6,13);c.fillRect(a-25+i*11,b+33,6,13);c.fillRect(a-46,b-25+i*11,13,6);c.fillRect(a+33,b-25+i*11,13,6);}
  const ground=['#cfc6b2','#7cc456','#7cc456','#8f95a8','#e2d3b0','#7cc456','#7cc456','#dccfb4','#aab2c4'];
  ground.forEach((g,i)=>{const x=60+i%3*300,y=60+(i/3|0)*300;box(c,x,y,240,240,16,'#e8e2d3',4);box(c,x+12,y+12,216,216,9,g);
    if(g==='#7cc456'){c.fillStyle='#69ad46';for(let k=0;k<26;k++){const a=x+22+R()*196,b=y+22+R()*196;c.fillRect(a,b,3,7);c.fillRect(a+5,b+2,3,5);}}
    else{c.strokeStyle='rgba(20,22,31,.10)';c.lineWidth=2;for(let k=36;k<228;k+=24){c.beginPath();c.moveTo(x+k,y+14);c.lineTo(x+k,y+226);c.moveTo(x+14,y+k);c.lineTo(x+226,y+k);c.stroke();}}});
  // Parkwege, Parkplatz
  c.strokeStyle='#e7d6a8';c.lineWidth=24;c.beginPath();c.moveTo(674,180);c.quadraticCurveTo(790,150,888,170);c.moveTo(790,74);c.quadraticCurveTo(800,180,770,288);c.stroke();
  c.strokeStyle='#fff';c.lineWidth=3.5;for(const x of[80,136,200,264]){c.beginPath();c.moveTo(x,484);c.lineTo(x,532);c.stroke();}
  // Basketballfeld an der Schule
  // Teich und Brunnen
  c.save();c.beginPath();c.moveTo(92,786);c.bezierCurveTo(84,722,170,708,206,728);c.bezierCurveTo(270,736,284,800,244,820);c.bezierCurveTo(206,848,112,842,92,786);c.fillStyle='#35a7e6';c.fill();c.lineWidth=4;c.strokeStyle=LINE;c.stroke();c.strokeStyle='#8bd6ff';c.lineWidth=4;for(const[a,b]of[[130,760],[190,790],[160,810],[220,762]]){c.beginPath();c.moveTo(a-11,b);c.quadraticCurveTo(a,b-6,a+11,b);c.stroke();}c.restore();
  ell(c,484,486,42,42,'rgba(0,0,0,.2)');ell(c,480,480,42,42,'#f4f0e6',4);ell(c,480,480,32,32,'#35a7e6',3.5);ell(c,480,480,13,13,'#f4f0e6',3.5);
  // Gebaeude
  for(const b of TOWN){const{x,y,w,h,f}=b;c.fillStyle='rgba(20,22,31,.28)';c.beginPath();c.roundRect(x+7,y+9,w,h,5);c.fill();box(c,x,y,w,h,5,f,4);
    if(b.kind==='flat'){box(c,x+9,y+9,w-18,h-18,3,shade(f,.18),3);box(c,x+18,y+18,26,18,3,'#c9d0dc',3);ell(c,x+31,y+27,5.500,5.500,'#8089a0',2);box(c,x+w-40,y+18,20,20,2,'#9fdcff',3);box(c,x+w/2-46,y+h-46,92,27,6,'#fff',3.5);label(c,b.t,x+w/2,y+h-32,19,LINE,0);}
    else{const v=b.kind==='gable2'||h>w*1.25;c.fillStyle=shade(f,-.16);if(v)c.fillRect(x+w/2,y+2,w/2-2,h-4);else c.fillRect(x+2,y+h/2,w-4,h/2-2);c.strokeStyle='rgba(20,22,31,.16)';c.lineWidth=2;
      for(let k=12;k<(v?w:h)-4;k+=12){c.beginPath();if(v){c.moveTo(x+k,y+4);c.lineTo(x+k,y+h-4);}else{c.moveTo(x+4,y+k);c.lineTo(x+w-4,y+k);}c.stroke();}
      c.strokeStyle=LINE;c.lineWidth=3.5;c.beginPath();if(v){c.moveTo(x+w/2,y);c.lineTo(x+w/2,y+h);}else{c.moveTo(x,y+h/2);c.lineTo(x+w,y+h/2);}c.stroke();box(c,x+w-27,y+10,15,15,2,'#b9695a',3);}
  }
  PARKED.forEach(([x,y,k])=>carDraw(c,x,y,-Math.PI/2,PCOL[k]));
  return townPic=cv;}
// Lichtkegel, der an Haeusern endet
function cone(x,y,a,spread,len){const p=[];for(let i=0;i<=20;i++){const q=a-spread+2*spread*i/20,dx=Math.cos(q),dy=Math.sin(q);let d=14;for(;d<len;d+=9)if(RECTS.some(([u,v,w,h])=>x+dx*d>u&&x+dx*d<u+w&&y+dy*d>v&&y+dy*d<v+h)){d+=16;break;}p.push([x+dx*d,y+dy*d]);}return p;}
const SPOTS=(()=>{const R=RNG(3),l=[];while(l.length<46){const x=40+R.int(880),y=40+R.int(880);if(!blocked(x,y,20)&&l.every(q=>Math.hypot(q[0]-x,q[1]-y)>70))l.push([x,y]);}return l;})();
const EXITS=[[30,480],[930,480],[480,30],[480,930]];
function sack(s,R){for(let i=0;i<60;i++){const q=R.pick(SPOTS);if(!s.bags.some(b=>b[0]===q[0]&&b[1]===q[1])&&Math.hypot(q[0]-s.pos[s.rob].x,q[1]-s.pos[s.rob].y)>120){s.bags.push(q);return;}}}
const COPSPOT=[[660,660],[330,930],[930,630]];
function nightRound(s,R){s.rob=s.round%s.n;let k=0;s.pos=range(s.n).map(p=>{const[x,y]=p===s.rob?[300,315]:COPSPOT[k++];return{x,y,st:0,sp:0,cd:0};});s.bags=[];s.got=0;s.van=null;s.time=60;s.wait=3.5;range(7).forEach(()=>sack(s,R));}
const evt=(s,t,p,x,y)=>s.ev={id:(s.ev?s.ev.id:0)+1,t,p,x:Math.round(x),y:Math.round(y)};
G({id:'cops',n:'Räuber & Gendarm',c:'Action',i:'i_cops',bg:'#2d3550',h:'Jeder ist mal der Räuber. Er klaut nachts Geldsäcke in der Stadt (je 1 Punkt). Ab 5 Säcken wartet der Fluchtwagen: einsteigen bringt 5 Punkte extra. Die Polizei sieht ihn nur im Licht. Wer ihn fängt, bekommt 5 Punkte. Achtung, Autos!',
  init(n,R){const s={n,sc:Array(n).fill(0),round:0,rounds:n===2?4:n,T:0};nightRound(s,R);return s;},score:(s,i)=>s.sc[i],act(){},
  tick(s,dt,inp,R){s.T+=dt;
    if(s.wait>0){s.wait-=dt;s.note=`Runde ${s.round+1} von ${s.rounds}: ${nm(s.rob)} ist der Räuber`;return;}
    s.time-=dt;s.note=s.van?'Der Fluchtwagen ist da!':`${s.got} von 5 Säcken bis zum Fluchtwagen`;
    s.pos.forEach((o,p)=>{o.cd=Math.max(0,o.cd-dt);o.sp=Math.max(0,o.sp-dt);if(o.st>0){o.st-=dt;return;}const i=inp[p]||[0,0],x=+i[0]||0,y=+i[1]||0,l=Math.max(1,Math.hypot(x,y));
      if(i[2]===1&&o.cd<=0){o.sp=.7;o.cd=5;}const v=(p===s.rob?118+s.n*5:130)*(o.sp>0?1.75:1)*dt;townWalk(o,x/l*v,y/l*v);
      for(let k=0;k<LOOPS.length;k++){const a=carAt(k,s.T);if(Math.hypot(a.x-o.x,a.y-o.y)<27){o.st=1.2;const q=Math.atan2(o.y-a.y,o.x-a.x);townWalk(o,Math.cos(q)*32,Math.sin(q)*32);evt(s,'hit',p,o.x,o.y);}}});
    const rb=s.pos[s.rob],k=s.bags.findIndex(b=>Math.hypot(b[0]-rb.x,b[1]-rb.y)<25);
    if(k>=0){evt(s,'bag',s.rob,...s.bags[k]);s.bags.splice(k,1);s.sc[s.rob]++;s.got++;sack(s,R);if(s.got===5)s.van=EXITS.slice().sort((a,b)=>Math.hypot(b[0]-rb.x,b[1]-rb.y)-Math.hypot(a[0]-rb.x,a[1]-rb.y))[R.int(2)];}
    const cop=s.pos.findIndex((o,p)=>p!==s.rob&&o.st<=0&&Math.hypot(o.x-rb.x,o.y-rb.y)<29),out=s.van&&Math.hypot(s.van[0]-rb.x,s.van[1]-rb.y)<36;
    if(cop>=0||out||s.time<=0){s.last=cop>=0?nm(cop)+' hat den Räuber!':out?nm(s.rob)+' ist entkommen!':'Die Zeit ist um!';if(cop>=0)s.sc[cop]+=5;else if(out)s.sc[s.rob]+=5;evt(s,cop>=0?'catch':'win',cop>=0?cop:s.rob,rb.x,rb.y);
      if(++s.round>=s.rounds)winBest(s,s.sc);else nightRound(s,R);}},
  draw(r,s,me,act,mem,input){mem.s=s;const VW=400,VH=400;
    stage(r,mem,{w:VW,h:VH,stick:true,sprint:'Sprint',hint:'Auf der Karte oder mit dem Stick laufen'},input,(c,dt,t)=>{const s=mem.s;
      mem.T=mem.T==null||Math.abs(s.T-mem.T)>.6?s.T:mem.T+dt+(s.T-mem.T)*Math.min(1,dt*3);
      if(mem.round!==s.round){mem.round=s.round;mem.gl={};mem.cam=null;}
      const g=s.pos.map((o,p)=>glide(mem,p,o.x,o.y,dt)),m=g[me]||g[0],robMe=me===s.rob,cl=v=>v;
      const cam=mem.cam||(mem.cam={x:m.x,y:m.y});cam.x+=(m.x-cam.x)*Math.min(1,dt*9);cam.y+=(m.y-cam.y)*Math.min(1,dt*9);
      const ox=Math.max(0,Math.min(TW-VW,cam.x-VW/2)),oy=Math.max(0,Math.min(TW-VH,cam.y-VH/2)),Q=1.7;
      c.drawImage(townPaint(),ox*Q,oy*Q,VW*Q,VH*Q,0,0,VW,VH);c.save();c.translate(-ox,-oy);
      // Brunnenwasser, Seegang
      for(let i=0;i<6;i++){const q=(t*.8+i/6)%1,a=i*TAU/6;c.globalAlpha=1-q;ell(c,480+Math.cos(a)*(8+q*22),480+Math.sin(a)*(8+q*22),3.5,3.5,'#d9f3ff');}c.globalAlpha=1;
      s.bags.forEach((b,i)=>{const q=Math.sin(t*3+i)*.08;c.globalAlpha=.25;ell(c,b[0]+3,b[1]+12,12,5,'#000');c.globalAlpha=1;stamp(c,'bag',b[0],b[1]+q*20,32*(1+q),q);});
      if(s.van){const a=s.van[1]<100||s.van[1]>860?0:Math.PI/2;ell(c,s.van[0],s.van[1],34+Math.sin(t*6)*4,34+Math.sin(t*6)*4,'#35b56a55');carDraw(c,s.van[0],s.van[1],a,'#39415f');}
      LOOPS.forEach((l,k)=>{const q=carAt(k,mem.T);carDraw(c,q.x,q.y,q.a,l[5]);});
      // Wer ist beleuchtet?
      const cones=g.map((q,p)=>p===s.rob?null:cone(q.x,q.y,q.a,.46,215)),inP=(x,y,P,a,b)=>{let n=false;const V=[[a,b],...P];for(let i=0,j=V.length-1;i<V.length;j=i++)if(V[i][1]>y!==V[j][1]>y&&x<(V[j][0]-V[i][0])*(y-V[i][1])/(V[j][1]-V[i][1])+V[i][0])n=!n;return n;};
      const rb=g[s.rob],lit=robMe||!!s.end||s.wait>0||g.some((q,p)=>p!==s.rob&&(Math.hypot(q.x-rb.x,q.y-rb.y)<70||inP(rb.x,rb.y,cones[p],q.x,q.y)))||LAMPS.some(l=>Math.hypot(l[0]-rb.x,l[1]-rb.y)<62);
      mem.lit=(mem.lit||0)+((lit?1:0)-(mem.lit||0))*Math.min(1,dt*10);
      g.forEach((q,p)=>{c.globalAlpha=p===s.rob?mem.lit:1;walker(c,q,{color:col(p),hat:p===s.rob?'rob':'cop',lamp:p!==s.rob,bag:p===s.rob&&s.got>0,stun:s.pos[p].st>0},t);});c.globalAlpha=1;
      for(const[x,y]of TREES){if(x<ox-40||x>ox+VW+40||y<oy-40||y>oy+VH+40)continue;const w=Math.sin(t*1.3+x)*1.5;c.globalAlpha=.25;ell(c,x+6,y+8,27,26,'#000');c.globalAlpha=.94;for(const[a,b,q]of[[-10,-6,17],[11,-8,16],[0,9,18]])ell(c,x+a+w,y+b,q+2.5,q+2.5,LINE);for(const[a,b,q]of[[-10,-6,17],[11,-8,16],[0,9,18]])ell(c,x+a+w,y+b,q,q,'#3f9e46');ell(c,x-7+w,y-8,8,6,'#62c25c');c.globalAlpha=1;}
      c.restore();
      // Nacht mit ausgeschnittenem Licht
      const N=mem.night||(mem.night=el('canvas',{width:VW,height:VH})),k=N.getContext('2d');k.globalCompositeOperation='source-over';k.clearRect(0,0,VW,VH);k.fillStyle=robMe?'rgba(14,17,40,.55)':'rgba(14,17,40,.72)';k.fillRect(0,0,VW,VH);k.globalCompositeOperation='destination-out';
      const glow=(x,y,q,a)=>{x-=ox;y-=oy;if(x<-q||y<-q||x>VW+q||y>VH+q)return;const f=k.createRadialGradient(x,y,0,x,y,q);f.addColorStop(0,`rgba(0,0,0,${a})`);f.addColorStop(.55,`rgba(0,0,0,${a*.75})`);f.addColorStop(1,'rgba(0,0,0,0)');k.fillStyle=f;k.beginPath();k.arc(x,y,q,0,TAU);k.fill();};
      LAMPS.forEach(l=>glow(l[0],l[1],82,.9));g.forEach((q,p)=>{if(p!==s.rob||robMe)glow(q.x,q.y,p===me?92:60,.95);});if(s.van)glow(s.van[0],s.van[1],80,1);LOOPS.forEach((l,i)=>{const q=carAt(i,mem.T);glow(q.x+Math.cos(q.a)*48,q.y+Math.sin(q.a)*48,52,.75);});
      cones.forEach((P,p)=>{if(!P)return;const q=g[p],f=k.createRadialGradient(q.x-ox,q.y-oy,10,q.x-ox,q.y-oy,225);f.addColorStop(0,'rgba(0,0,0,1)');f.addColorStop(.7,'rgba(0,0,0,.85)');f.addColorStop(1,'rgba(0,0,0,.2)');k.fillStyle=f;k.beginPath();k.moveTo(q.x-ox,q.y-oy);P.forEach(v=>k.lineTo(v[0]-ox,v[1]-oy));k.closePath();k.fill();
        c.fillStyle='rgba(255,236,150,.17)';c.beginPath();c.moveTo(q.x-ox,q.y-oy);P.forEach(v=>c.lineTo(v[0]-ox,v[1]-oy));c.closePath();c.fill();});
      c.drawImage(N,0,0,VW,VH);
      // Polizei-Blaulicht
      c.globalCompositeOperation='lighter';const bl=Math.sin(t*9)>0;const[bx,by]=[782-ox,700-oy];const f=c.createRadialGradient(bx,by,0,bx,by,70);f.addColorStop(0,bl?'rgba(60,110,255,.55)':'rgba(255,60,60,.45)');f.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=f;c.fillRect(bx-70,by-70,140,140);c.globalCompositeOperation='source-over';
      LAMPS.forEach(([x,y])=>{x-=ox;y-=oy;if(x>-9&&y>-9&&x<VW+9&&y<VH+9)ell(c,x,y,5.5,5.5,'#fff0a8',3);});
      g.forEach((q,p)=>{if(p===s.rob&&mem.lit<.5)return;label(c,nm(p),q.x-ox,q.y-oy-30,13,p===me?'#ffc629':'#fff');});
      // Effekte
      mem.fx=mem.fx||[];if(s.ev&&s.ev.id!==mem.ev){if(mem.ev!==undefined||s.ev.id===1)mem.fx.push({...s.ev,a:0});mem.ev=s.ev.id;}if(!s.ev)mem.ev=0;
      mem.fx=mem.fx.filter(e=>(e.a+=dt)<1);mem.fx.forEach(e=>{const x=e.x-ox,y=e.y-oy;if(e.t==='bag'&&!robMe)return;c.globalAlpha=1-e.a;for(let i=0;i<7;i++){const a=i*TAU/7;c.beginPath();c.moveTo(x+Math.cos(a)*(14+e.a*30),y+Math.sin(a)*(14+e.a*30));c.lineTo(x+Math.cos(a)*(22+e.a*44),y+Math.sin(a)*(22+e.a*44));c.strokeStyle=e.t==='bag'?'#ffc629':'#fff';c.lineWidth=5;c.stroke();}label(c,e.t==='bag'?'+1':e.t==='hit'?'AUTSCH!':e.t==='catch'?'ERWISCHT!':'WEG HIER!',x,y-24-e.a*26,24,'#ffc629');c.globalAlpha=1;});
      // Minikarte
      const M=88,mx=VW-M-9,z=M/TW;c.save();c.beginPath();c.roundRect(mx,9,M,M,11);c.clip();c.drawImage(townPaint(),mx,9,M,M);c.fillStyle='rgba(14,17,40,.35)';c.fillRect(mx,9,M,M);if(robMe)s.bags.forEach(b=>ell(c,mx+b[0]*z,9+b[1]*z,2.6,2.6,'#ffc629'));if(s.van)ell(c,mx+s.van[0]*z,9+s.van[1]*z,5+Math.sin(t*6),5+Math.sin(t*6),'#35e07a',1.5);g.forEach((q,p)=>{if(p===s.rob&&mem.lit<.5)return;ell(c,mx+q.x*z,9+q.y*z,4,4,col(p),2);});c.restore();c.beginPath();c.roundRect(mx,9,M,M,11);c.lineWidth=3.5;c.strokeStyle=LINE;c.stroke();
      label(c,Math.max(0,Math.ceil(s.time))+'',34,26,29,s.time<10?'#ff6a5e':'#fff');const cd=s.pos[me]&&s.pos[me].cd;if(cd>0){box(c,12,48,46,9,4,'#fff',3);box(c,12,48,46*(1-cd/5),9,4,'#ffc629');}
      if(s.wait>0&&!s.end){c.fillStyle='rgba(14,17,40,.55)';c.fillRect(0,0,VW,VH);if(s.last)label(c,s.last,VW/2,96,25,'#ffc629');stamp(c,robMe?'robber':'cop',VW/2,190+Math.sin(t*4)*4,120);label(c,robMe?'Du bist der Räuber!':'Fang '+nm(s.rob)+'!',VW/2,286,30);label(c,Math.ceil(s.wait)+'',VW/2,338,44,'#ffc629');}
    });}});
document.fonts&&document.fonts.load('20px Lilita').then(()=>townPic=null).catch(()=>{});
