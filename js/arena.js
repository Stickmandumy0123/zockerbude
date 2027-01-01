'use strict';
// Echtzeit-Spiele mit Joystick; der Gastgeber rechnet
const AW=400,AR=12;
function stick(r,mem,input,text){if(mem.cv)return;r.replaceChildren();mem.cv=el('canvas',{width:AW,height:AW});
  const knob=el('div',{style:'position:absolute;left:50px;top:50px;width:60px;height:60px;border-radius:50%;background:#99a;pointer-events:none'});
  const pad=el('div',{style:'position:relative;width:160px;height:160px;border-radius:50%;background:#282b45;margin:10px auto;touch-action:none'},knob);
  let on=false,last=0;const put=(x,y,force)=>{knob.style.left=50+x*50+'px';knob.style.top=50+y*50+'px';if(force||Date.now()-last>50){last=Date.now();input([+x.toFixed(2),+y.toFixed(2)]);}};
  const mv=e=>{if(!on)return;const b=pad.getBoundingClientRect();let x=(e.clientX-b.left-b.width/2)/60,y=(e.clientY-b.top-b.height/2)/60;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}put(x,y);};
  pad.onpointerdown=e=>{on=true;try{pad.setPointerCapture(e.pointerId);}catch(_){}mv(e);};pad.onpointermove=mv;pad.onpointerup=pad.onpointercancel=()=>{on=false;put(0,0,true);};
  r.append(mem.cv,pad,el('p',{class:'center muted'},text));}
const dirOf=i=>Array.isArray(i)&&i.length===2&&i.every(Number.isFinite)?(l=>l>1?[i[0]/l,i[1]/l]:i)(Math.hypot(i[0],i[1])):[0,0];
const near=(a,b,d)=>Math.hypot(a.x-b.x,a.y-b.y)<d;
const clampA=v=>Math.max(AR,Math.min(AW-AR,v));
function guy(c,p,o,icon,me){c.fillStyle=col(p);c.beginPath();c.arc(o.x,o.y,AR+2,0,7);c.fill();if(p===me){c.strokeStyle='#fff';c.lineWidth=3;c.stroke();}c.font='17px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText(icon,o.x,o.y+1);}
const WALLS=[[90,60,20,110],[290,60,20,110],[90,230,20,110],[290,230,20,110],[160,100,80,20],[160,280,80,20],[170,190,60,20]];
const hitWall=(x,y)=>WALLS.some(([a,b,w,h])=>x>a-AR&&x<a+w+AR&&y>b-AR&&y<b+h+AR);
const walk=(o,[dx,dy],v)=>{const x=clampA(o.x+dx*v),y=clampA(o.y+dy*v);if(!hitWall(x,o.y))o.x=x;if(!hitWall(o.x,y))o.y=y;};
function loot(s,R){for(;;){const x=20+R.int(360),y=20+R.int(360);if(!hitWall(x,y))return s.coins.push({x,y});}}
function copRound(s,R){const cs=[[30,30],[370,30],[30,370]];let k=0;s.pos=range(s.n).map(p=>{const[x,y]=p===s.rob?[200,245]:cs[k++];return{x,y};});s.time=30;s.wait=3;s.coins=[];range(6).forEach(()=>loot(s,R));}
G({id:'cops',n:'Räuber & Gendarm',c:ACT,i:'🚓',h:'Jeder ist einmal der Räuber. Der Räuber sammelt Geldsäcke (je 1 Punkt), die Polizei jagt ihn. Wer ihn fängt, bekommt 5 Punkte. Entkommt er 30 Sekunden lang, bekommt er 5 Punkte extra.',
  init(n,R){const s={n,sc:Array(n).fill(0),rob:0};copRound(s,R);return s;},score:(s,i)=>s.sc[i],act(){},
  tick(s,dt,inp,R){if(s.wait>0){s.wait-=dt;s.note=nm(s.rob)+' ist der Räuber! Los in '+Math.max(1,Math.ceil(s.wait));return;}
    s.time-=dt;s.note='🦹 '+nm(s.rob)+' flieht · '+Math.max(0,Math.ceil(s.time))+' s';
    s.pos.forEach((o,p)=>walk(o,dirOf(inp[p]),(p===s.rob?118+s.n*7:112)*dt));const rb=s.pos[s.rob];
    const c=s.coins.findIndex(q=>near(q,rb,22));if(c>=0){s.coins.splice(c,1);s.sc[s.rob]++;loot(s,R);}
    const cop=s.pos.findIndex((o,p)=>p!==s.rob&&near(o,rb,AR*2+3));
    if(cop>=0||s.time<=0){s.sc[cop>=0?cop:s.rob]+=5;s.rob++;if(s.rob>=s.n){s.rob=s.n-1;winBest(s,s.sc);}else copRound(s,R);}},
  draw(r,s,me,act,mem,input){stick(r,mem,input,'Mit dem Joystick laufen');const c=mem.cv.getContext('2d');c.clearRect(0,0,AW,AW);c.fillStyle='#667';WALLS.forEach(w=>c.fillRect(...w));
    c.font='18px sans-serif';c.textAlign='center';c.textBaseline='middle';s.coins.forEach(q=>c.fillText('💰',q.x,q.y));s.pos.forEach((o,p)=>guy(c,p,o,p===s.rob?'🦹':'👮',me));}});
const BASE=[[45,45],[355,355],[355,45],[45,355]];
G({id:'money',n:'Geld holen',c:ACT,i:'💰',h:'Hol Geld aus der Mitte und bring es in deine Ecke. Du trägst immer nur einen Sack. Du kannst auch aus fremden Ecken klauen! Nach 60 Sekunden gewinnt das meiste Geld.',
  init:n=>({n,pile:6+n*3,bank:Array(n).fill(0),has:Array(n).fill(false),time:60,wait:3,pos:range(n).map(p=>({x:BASE[p][0],y:BASE[p][1]}))}),score:(s,i)=>'💰'+s.bank[i],act(){},
  tick(s,dt,inp){if(s.wait>0){s.wait-=dt;s.note='Los in '+Math.max(1,Math.ceil(s.wait));return;}s.time-=dt;s.note=Math.max(0,Math.ceil(s.time))+' Sekunden';
    s.pos.forEach((o,p)=>{const d=dirOf(inp[p]),v=(s.has[p]?115:140)*dt;o.x=clampA(o.x+d[0]*v);o.y=clampA(o.y+d[1]*v);const at=q=>near(o,{x:BASE[q][0],y:BASE[q][1]},36);
      if(s.has[p]){if(at(p)){s.has[p]=false;s.bank[p]++;}}
      else if(s.pile>0&&near(o,{x:200,y:200},36)){s.pile--;s.has[p]=true;}
      else for(let q=0;q<s.n;q++)if(q!==p&&s.bank[q]>0&&at(q)){s.bank[q]--;s.has[p]=true;break;}});
    if(s.time<=0)winBest(s,s.bank);},
  draw(r,s,me,act,mem,input){stick(r,mem,input,'Lauf zur Mitte und zurück in deine Ecke');const c=mem.cv.getContext('2d');c.clearRect(0,0,AW,AW);c.textAlign='center';c.textBaseline='middle';
    const spot=(x,y,f,t)=>{c.globalAlpha=.4;c.fillStyle=f;c.beginPath();c.arc(x,y,38,0,7);c.fill();c.globalAlpha=1;c.fillStyle='#fff';c.font='bold 20px sans-serif';c.fillText(t,x,y);};
    spot(200,200,'#fd0','💰'+s.pile);range(s.n).forEach(p=>spot(...BASE[p],col(p),s.bank[p]));s.pos.forEach((o,p)=>guy(c,p,o,s.has[p]?'💰':'🏃',me));}});
function sumoRound(s){s.pos=range(s.n).map(p=>{const a=p*2*Math.PI/s.n;return{x:200+90*Math.cos(a),y:200+90*Math.sin(a),vx:0,vy:0,in:true};});s.wait=2;s.rad=180;}
G({id:'sumo',n:'Sumo',c:ACT,i:'🤼',h:'Schubs die anderen aus dem Ring. Der Ring wird immer kleiner. Wer zuerst 3 Runden gewinnt, hat gewonnen.',
  init(n){const s={n,sc:Array(n).fill(0)};sumoRound(s);return s;},score:(s,i)=>s.sc[i],act(){},
  tick(s,dt,inp){if(s.wait>0){s.wait-=dt;s.note='Bereit …';return;}s.note='';s.rad=Math.max(60,s.rad-4*dt);
    s.pos.forEach((o,p)=>{if(!o.in)return;const d=dirOf(inp[p]);o.vx+=d[0]*330*dt;o.vy+=d[1]*330*dt;const f=Math.pow(.25,dt);o.vx*=f;o.vy*=f;o.x+=o.vx*dt;o.y+=o.vy*dt;});
    for(let a=0;a<s.n;a++)for(let b=a+1;b<s.n;b++){const A=s.pos[a],B=s.pos[b];if(!A.in||!B.in)continue;const dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||1;if(d>44)continue;const nx=dx/d,ny=dy/d,push=(44-d)/2;A.x-=nx*push;A.y-=ny*push;B.x+=nx*push;B.y+=ny*push;const rel=(A.vx-B.vx)*nx+(A.vy-B.vy)*ny;if(rel>0){const j=rel*.95+25;A.vx-=j*nx;A.vy-=j*ny;B.vx+=j*nx;B.vy+=j*ny;}}
    s.pos.forEach(o=>{if(Math.hypot(o.x-200,o.y-200)>s.rad)o.in=false;});
    const left=range(s.n).filter(p=>s.pos[p].in);if(left.length<=1){if(left.length&&++s.sc[left[0]]>=3)s.end={w:left};else sumoRound(s);}},
  draw(r,s,me,act,mem,input){stick(r,mem,input,'Lauf in die anderen rein');const c=mem.cv.getContext('2d');c.clearRect(0,0,AW,AW);c.fillStyle='#c9a46a';c.beginPath();c.arc(200,200,s.rad,0,7);c.fill();
    s.pos.forEach((o,p)=>{if(!o.in)return;c.fillStyle=col(p);c.beginPath();c.arc(o.x,o.y,22,0,7);c.fill();c.strokeStyle=p===me?'#fff':'#222';c.lineWidth=3;c.stroke();c.font='22px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText('😤',o.x,o.y+1);});}});
// Air Hockey: Team 0 unten, Team 1 oben
function puck(s,t){s.pk={x:200,y:t?170:230,vx:0,vy:0};s.wait=1;}
G({id:'hockey',n:'Air Hockey',c:ACT,i:'🏒',h:'Zieh deinen Schläger mit dem Finger und schieß den Puck ins gegnerische Tor. Bis 5 Tore. Zu dritt oder viert spielt ihr in Teams.',
  init(n){const s={n,goals:[0,0],m:range(n).map(p=>({x:n>2&&p<2?130:n>2?270:200,y:team(p)?70:330}))};puck(s,0);return s;},score:(s,i)=>s.goals[team(i)],act(){},
  tick(s,dt,inp){const k=s.pk;if(s.wait>0)s.wait-=dt;
    s.m.forEach((m,p)=>{const i=inp[p];let vx=0,vy=0;if(Array.isArray(i)&&i.every(Number.isFinite)){const tx=Math.max(20,Math.min(380,i[0])),ty=team(p)?Math.max(20,Math.min(180,i[1])):Math.max(220,Math.min(380,i[1]));const dx=tx-m.x,dy=ty-m.y,d=Math.hypot(dx,dy),st=Math.min(d,700*dt);if(d>.5){vx=dx/d*st/dt;vy=dy/d*st/dt;m.x+=dx/d*st;m.y+=dy/d*st;}}
      const dx=k.x-m.x,dy=k.y-m.y,d=Math.hypot(dx,dy)||1;if(d<34){const nx=dx/d,ny=dy/d;k.x=m.x+nx*34;k.y=m.y+ny*34;const rel=(k.vx-vx)*nx+(k.vy-vy)*ny;if(rel<0){k.vx-=1.8*rel*nx;k.vy-=1.8*rel*ny;}}});
    const sp=Math.hypot(k.vx,k.vy);if(sp>520){k.vx*=520/sp;k.vy*=520/sp;}const f=Math.pow(.75,dt);k.vx*=f;k.vy*=f;k.x+=k.vx*dt;k.y+=k.vy*dt;
    if(k.x<14){k.x=14;k.vx=Math.abs(k.vx);}if(k.x>386){k.x=386;k.vx=-Math.abs(k.vx);}
    const goal=k.x>130&&k.x<270;
    if(k.y<14||k.y>386){if(goal){const t=k.y<14?0:1;if(++s.goals[t]>=5)winTeam(s,t);else puck(s,1-t);}else{k.vy=k.y<14?Math.abs(k.vy):-Math.abs(k.vy);k.y=k.y<14?14:386;}}},
  draw(r,s,me,act,mem,input){const first=!mem.cv,c=canvas(r,mem,AW,AW),flip=team(me)===1,T=(x,y)=>flip?[400-x,400-y]:[x,y];
    if(first){let last=0;const mv=e=>{if(Date.now()-last<45)return;last=Date.now();input(T(...pointer(mem.cv,e)).map(Math.round));};mem.cv.onpointerdown=mv;mem.cv.onpointermove=mv;r.append(el('p',{class:'center muted'},'Du spielst unten und schießt nach oben.'));}
    c.clearRect(0,0,AW,AW);c.fillStyle='#445';c.fillRect(0,199,400,2);c.fillStyle='#fff';c.fillRect(130,0,140,6);c.fillRect(130,394,140,6);
    const ball=(o,rad,f,ring)=>{const[x,y]=T(o.x,o.y);c.fillStyle=f;c.beginPath();c.arc(x,y,rad,0,7);c.fill();if(ring){c.strokeStyle='#fff';c.lineWidth=3;c.stroke();}};s.m.forEach((m,p)=>ball(m,20,col(p),p===me));ball(s.pk,14,'#fff');}});
// ---------- Fruechte schneiden: jeder auf dem eigenen Geraet, gleiche Reihenfolge
const FRUIT=['🍎','🍉','🍊','🍋','🍍','🥝','🍑'];
RACE({id:'fruit',n:'Früchte schneiden',c:ACT,i:'🍉',h:'Tippe genau dann, wenn die Frucht unter dem Messer ist. Perfekt 3 Punkte, fast 1 Punkt. Eine Bombe zu treffen kostet 3 Punkte. 30 Stück, sie werden immer schneller.',
  make:R=>{let t=2.5;return range(30).map(i=>{const q={t,sp:170+i*9,e:i>2&&R()<.2?'💣':R.pick(FRUIT)};t+=1.25-i*.02+R()*.5;return q;});},
  start:q=>({q:q.map(f=>({...f})),sc:0,t0:performance.now(),txt:'',cut:-9}),
  draw(r,l,redraw,report,mem){const c=canvas(r,mem,400,300),now=()=>(performance.now()-l.t0)/1000,X=f=>200+(now()-f.t)*f.sp;
    const tap=()=>{if(l.over)return;l.cut=now();const f=l.q.filter(f=>!f.hit).sort((a,b)=>Math.abs(X(a)-200)-Math.abs(X(b)-200))[0],d=f?Math.abs(X(f)-200):999;
      if(d<34){f.hit=now();if(f.e==='💣'){l.sc=Math.max(0,l.sc-3);l.txt='💥 −3';}else{const g=d<13?3:1;l.sc+=g;l.txt=g===3?'Perfekt! +3':'Knapp +1';}}else{l.sc=Math.max(0,l.sc-1);l.txt='Daneben −1';}report(l.sc,false);};
    mem.cv.onpointerdown=tap;r.append(row(el('button',{class:'big',onpointerdown:tap},'🔪 SCHNEIDEN')));
    const loop=()=>{if(!mem.cv.isConnected||l.over)return;const t=now();c.clearRect(0,0,400,300);c.fillStyle='#553';c.fillRect(0,225,400,14);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';
      c.globalAlpha=.25;c.fillRect(198,90,4,135);c.globalAlpha=1;c.font='44px sans-serif';
      for(const f of l.q){const x=X(f);if(x<-50||x>450)continue;if(f.hit){const k=(t-f.hit)*90;if(k<70){c.save();c.beginPath();c.rect(0,0,200,300);c.clip();c.fillText(f.e,200-k*.3,200+k*.2);c.restore();c.save();c.beginPath();c.rect(200,0,200,300);c.clip();c.fillText(f.e,200+k*.3,200+k*.2);c.restore();}}else c.fillText(f.e,x,200);}
      c.fillText('🔪',200,t-l.cut<.15?150:70);c.font='bold 22px sans-serif';c.fillText(l.txt+'   '+l.sc+' Punkte',200,272);
      if(t>l.q.at(-1).t+2){l.over=true;report(l.sc,true);return;}requestAnimationFrame(loop);};loop();}});
