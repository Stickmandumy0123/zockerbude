'use strict';
const ACT='Action';
// Leinwand, die ueber Updates hinweg bestehen bleibt
function canvas(r,mem,w,h){if(!mem.cv||!mem.cv.isConnected){mem.cv=el('canvas',{width:w,height:h});r.replaceChildren(mem.cv);}return mem.cv.getContext('2d');}
const pointer=(cv,e)=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)/b.width*cv.width,(e.clientY-b.top)/b.height*cv.height];};
// ---------- Schlangen
const SN=24,DV=[[0,-1],[1,0],[0,1],[-1,0]];
function food(s,R){for(let t=0;t<200;t++){const f=[R.int(SN),R.int(SN)];if(!s.sn.some(q=>q.body.some(c=>c[0]===f[0]&&c[1]===f[1]))&&!s.food.some(c=>c[0]===f[0]&&c[1]===f[1]))return s.food.push(f);}}
G({id:'snake',n:'Snake-Duell',c:ACT,i:'🐍',h:'Friss die Äpfel und weich Wänden und Schlangen aus. Steuern: wischen oder Pfeile. Die letzte lebende Schlange gewinnt.',
  init(n,R){const st=[[3,3,1],[20,20,3],[20,3,2],[3,20,0]];const s={wait:3,acc:0,food:[],sn:range(n).map(p=>{const[x,y,d]=st[p];return{d,want:d,alive:true,body:range(3).map(k=>[x-DV[d][0]*k,y-DV[d][1]*k])};})};range(3).forEach(()=>food(s,R));return s;},
  score:(s,i)=>(s.sn[i].alive?'':'💀')+s.sn[i].body.length,
  act(){},
  tick(s,dt,inp,R){s.sn.forEach((q,p)=>{const d=inp[p];if(d>=0&&d<4&&(d+2)%4!==q.d)q.want=d;});
    if(s.wait>0){s.wait-=dt;s.note='Los in '+Math.max(1,Math.ceil(s.wait))+' …';return;}s.note='';s.acc+=dt;if(s.acc<.17)return;s.acc-=.17;
    const heads=s.sn.map(q=>q.alive?(q.d=q.want,[q.body[0][0]+DV[q.d][0],q.body[0][1]+DV[q.d][1]]):null);
    const eats=heads.map(h=>h?s.food.findIndex(f=>f[0]===h[0]&&f[1]===h[1]):-1);
    s.sn.forEach((q,p)=>{if(q.alive&&eats[p]<0)q.body.pop();});
    const dead=heads.map((h,p)=>h&&(h[0]<0||h[1]<0||h[0]>=SN||h[1]>=SN||s.sn.some(q=>q.alive&&q.body.some(c=>c[0]===h[0]&&c[1]===h[1]))||heads.some((o,k)=>k!==p&&o&&o[0]===h[0]&&o[1]===h[1])));
    s.sn.forEach((q,p)=>{if(!q.alive)return;if(dead[p])q.alive=false;else q.body.unshift(heads[p]);});
    const eaten=new Set(eats.filter((e,p)=>e>=0&&!dead[p]));s.food=s.food.filter((f,i)=>!eaten.has(i));while(s.food.length<3)food(s,R);
    const left=range(s.n).filter(p=>s.sn[p].alive);if(left.length<=1){const max=Math.max(...s.sn.map(q=>q.body.length));s.end={w:left.length?left:range(s.n).filter(p=>s.sn[p].body.length===max)};}},
  draw(r,s,me,act,mem,input){
    if(!mem.cv){const turn=d=>input(d);r.replaceChildren();mem.cv=el('canvas',{width:480,height:480});
      let from=null;mem.cv.onpointerdown=e=>from=[e.clientX,e.clientY];mem.cv.onpointermove=e=>{if(!from)return;const dx=e.clientX-from[0],dy=e.clientY-from[1];if(Math.hypot(dx,dy)<22)return;turn(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0));from=[e.clientX,e.clientY];};mem.cv.onpointerup=()=>from=null;
      const b=(t,d)=>el('button',{onpointerdown:()=>turn(d)},t);
      r.append(mem.cv,el('div',{class:'pad'},el('span'),b('▲',0),el('span'),b('◀',3),b('▼',2),b('▶',1)));}
    const c=mem.cv.getContext('2d'),u=480/SN;c.clearRect(0,0,480,480);
    c.fillStyle='#f55';for(const f of s.food){c.beginPath();c.arc(f[0]*u+u/2,f[1]*u+u/2,u*.38,0,7);c.fill();}
    s.sn.forEach((q,p)=>{c.globalAlpha=q.alive?1:.25;c.fillStyle=col(p);q.body.forEach((b,i)=>c.fillRect(b[0]*u+1,b[1]*u+1,u-2,u-2));c.fillStyle='#fff';const h=q.body[0];c.fillRect(h[0]*u+u/2-3,h[1]*u+u/2-3,6,6);
      if(p===me){c.font='bold 16px sans-serif';c.textAlign='center';c.fillText('DU',h[0]*u+u/2,h[1]*u-3);}});c.globalAlpha=1;}});
// ---------- Tischtennis: 2 Spieler links/rechts, Spieler 3 und 4 oben/unten
const PS=400,PAD=80;
function serve(s,R){const a=R()*6.283;s.b={x:PS/2,y:PS/2,vx:Math.cos(a),vy:Math.sin(a)};if(Math.abs(s.b.vx)<.4||Math.abs(s.b.vy)<.25){s.b.vx=R()<.5?-.8:.8;s.b.vy=R()<.5?-.6:.6;}s.speed=150;s.wait=1.2;s.last=null;}
G({id:'pong',n:'Tischtennis',c:ACT,i:'🏓',h:'Zieh mit dem Finger deinen Schläger. Triffst du den Ball am Rand, fliegt er schräger. Zu zweit: Wer zuerst 7 Punkte hat, gewinnt. Zu dritt und viert spielt jeder eine Seite mit 5 Leben, und der Letzte gewinnt.',
  init(n,R){const s={n,lives:Array(n).fill(n===2?7:5),pad:Array(n).fill(PS/2)};serve(s,R);return s;},
  score:(s,i)=>s.n===2?7-s.lives[1-i]:'❤'+s.lives[i],
  act(){},
  tick(s,dt,inp,R){s.pad=s.pad.map((v,p)=>typeof inp[p]==='number'?Math.max(PAD/2,Math.min(PS-PAD/2,inp[p])):v);
    if(s.wait>0){s.wait-=dt;return;}const b=s.b;b.x+=b.vx*s.speed*dt;b.y+=b.vy*s.speed*dt;
    // Seiten: 0 links, 1 rechts, 2 oben, 3 unten
    for(const side of[0,1,2,3]){const vert=side<2,pos=vert?b.x:b.y,far=side%2,v=vert?b.vx:b.vy;
      if(far?!(pos>PS-18&&v>0):!(pos<18&&v<0))continue;const owner=side<s.n&&s.lives[side]>0?side:null,along=vert?b.y:b.x;
      const bounce=()=>{if(vert)b.vx=-b.vx;else b.vy=-b.vy;};
      if(owner==null){if(far?pos>PS-8:pos<8)bounce();continue;}
      if(Math.abs(along-s.pad[owner])<PAD/2+8){bounce();const off=(along-s.pad[owner])/(PAD/2);if(vert)b.vy=off*.9;else b.vx=off*.9;const len=Math.hypot(b.vx,b.vy);b.vx/=len;b.vy/=len;s.speed=Math.min(420,s.speed+14);}
      else if(far?pos>PS:pos<0){s.lives[owner]--;const left=range(s.n).filter(p=>s.lives[p]>0);if(left.length===1)s.end={w:left};else serve(s,R);return;}}},
  draw(r,s,me,act,mem,input){const first=!mem.cv,c=canvas(r,mem,PS,PS);mem.s=s;
    if(first){let last=0;const move=e=>{const[x,y]=pointer(mem.cv,e);const v=Math.round(me<2?y:x);mem.mine=Math.max(PAD/2,Math.min(PS-PAD/2,v));if(Date.now()-last>50){last=Date.now();input(mem.mine);}paint();};
      mem.cv.onpointerdown=move;mem.cv.onpointermove=move;mem.cv.onpointerup=()=>input(mem.mine);
      r.append(el('p',{class:'center muted'},'Zieh mit dem Finger: dein Schläger ist '+['links','rechts','oben','unten'][me]+'.'));}
    const paint=()=>{const s=mem.s;c.clearRect(0,0,PS,PS);
      for(let p=0;p<s.n;p++){if(s.lives[p]<=0)continue;const v=p===me&&mem.mine!=null?mem.mine:s.pad[p];c.fillStyle=col(p);if(p<2)c.fillRect(p?PS-12:2,v-PAD/2,10,PAD);else c.fillRect(v-PAD/2,p===3?PS-12:2,PAD,10);}
      c.fillStyle='#fff';c.beginPath();c.arc(s.b.x,s.b.y,8,0,7);c.fill();};
    paint();}});
