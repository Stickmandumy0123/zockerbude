'use strict';
// Arcade-Spiele nach Vorlage: Raumschiffe, Stachelvoegel, Flatter-Korb, Nilpferde, Stapel-Sprung,
// Pinguine, Piranhas, Mistkaefer, Farbschlacht, Piratenschiffe. Alles Echtzeit, Gastgeber rechnet.
// Eingaben: Tippen = Zaehler [n], Steuern = [x,y,0] oder [n,winkel] (siehe arIn)

const arIn=(i,k)=>{const a=Array.isArray(i)?i:[i],o=[];for(let j=0;j<k;j++){const v=+a[j];o.push(Number.isFinite(v)?v:0);}return o;};
const arCl=(v,a,b)=>Math.max(a,Math.min(b,v));
const arR=(v,d)=>+v.toFixed(d==null?1:d);
// Antippen zaehlen (Zaehler waechst beim Spieler; erste Ablesung gleicht nur ab)
function arTaps(s,p,inp){const v=Math.floor(arIn(inp[p],1)[0]),o=s.tc[p];s.tc[p]=v;return o==null?0:arCl(v-o,0,2);}
// Ablauf in kleine Schritte teilen, damit nichts durch Waende faellt
function arSteps(dt,fn,max){const k=Math.max(1,Math.ceil(dt/(max||.025))),h=dt/k;for(let i=0;i<k;i++)fn(h);}
// Zufall aus Zahl (gleich fuer alle Geraete, ohne Zustand)
const arH=(i,k)=>{let x=Math.imul((i|0)+1+(k|0)*7919,0x9E3779B1);x^=x>>>15;x=Math.imul(x,0x85EBCA6B);x^=x>>>13;return(x>>>0)/4294967296;};
// Punkte-Plaettchen oben
function arHud(c,s,me,vals,y,W,dim){const n=vals.length,w=n>3?90:104,g=6,x0=(W-(n*w+(n-1)*g))/2+w/2;
  vals.forEach((v,p)=>{const on=dim?dim[p]!==false:true;c.globalAlpha=on?1:.5;zxPill(c,x0+p*(w+g),y,w,p,(p===me?'Du':nm(p).slice(0,5))+' '+v);c.globalAlpha=1;});}
function arCount(c,s,W,H){if(s.wait>0&&!s.end)label(c,s.wait>.6?Math.ceil(s.wait-.5)+'':'LOS!',W/2,H*.3,60,'#ffc629');}
function arStar(c,x,y,r,f,rot){c.save();c.translate(x,y);c.rotate(rot||0);c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.5:r;c[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q);}c.closePath();c.fillStyle=f;c.fill();c.lineWidth=3.5;c.strokeStyle=LINE;c.stroke();c.restore();}
// Spielerseiten fuer Rundum-Spiele: Sitz -> Seite; jeder sieht sich unten
const arSide=(p,n)=>n===3?['b','l','r'][p]:['b','t','l','r'][p];
// Ein Bild in Farben der Spieler
const arTint=(p,a)=>shade(col(p),a);

// ---------- Symbole
Object.assign(ART,{
i_ships:()=>`<path d="M30 60L14 82 36 77zM70 60l16 22-22-5z" fill="#ff5a4d"/><path d="M50 6c16 12 21 36 18 58H32C29 42 34 18 50 6z" fill="#f4f6fa"/><path d="M58 13c10 13 12 33 10 51H57c3-18 3-35 1-51z" fill="#c9d3e6"/><circle cx="50" cy="38" r="9" fill="#2f9bf2"/><path d="M38 66h24l-5 12H43z" fill="#ffc629"/><path d="M44 78h12l-6 17z" fill="#ff7f32"/><circle cx="86" cy="20" r="5" fill="#ffc629"/><circle cx="13" cy="34" r="4" fill="#ffc629"/>`,
i_birds:()=>`<path d="M20 44L4 30l24 2z" fill="#1f7ed0"/><ellipse cx="46" cy="54" rx="32" ry="25" fill="#2f9bf2"/><path d="M28 56c10 13 32 11 42-4 2 13-10 27-27 25-12-2-19-10-15-21z" fill="#1f7ed0"/><path d="M76 44l20 9-20 9z" fill="#ffc629"/><circle cx="62" cy="44" r="8" fill="#fff"/><circle cx="64" cy="45" r="4" fill="#14161f"/><path d="M6 96l9-15 9 15zM34 96l9-15 9 15zM62 96l9-15 9 15z" fill="#8f9bb5"/>`,
i_flappydunk:()=>`<ellipse cx="50" cy="80" rx="42" ry="13" fill="none" stroke="#ff5a4d" stroke-width="9"/><circle cx="50" cy="46" r="27" fill="#ff8a2e"/><path d="M23 46h54M50 19v54M32 27c10 12 10 32 0 42M68 27c-10 12-10 32 0 42" stroke="#a84a0c" stroke-width="4" fill="none"/><path d="M26 28C10 12 2 28 12 40c8 2 12-2 16-6z" fill="#fff"/><path d="M22 36C10 26 6 36 14 44" fill="none" stroke="#c9d3e6" stroke-width="4"/>`,
i_hippos:()=>`<circle cx="24" cy="26" r="9" fill="#1fa6c8"/><circle cx="76" cy="26" r="9" fill="#1fa6c8"/><path d="M8 62c0-24 15-36 42-36s42 12 42 36c0 17-15 26-42 26S8 79 8 62z" fill="#27c4e8"/><path d="M8 66c8 14 22 20 42 20s34-6 42-20c-2 17-16 24-42 24S10 83 8 66z" fill="#1fa6c8"/><circle cx="30" cy="38" r="9" fill="#fff"/><circle cx="70" cy="38" r="9" fill="#fff"/><circle cx="32" cy="40" r="4.500" fill="#14161f"/><circle cx="68" cy="40" r="4.500" fill="#14161f"/><ellipse cx="34" cy="62" rx="5" ry="7" fill="#0f6f88"/><ellipse cx="66" cy="62" rx="5" ry="7" fill="#0f6f88"/><path d="M40 78l5 8 5-8 5 8 5-8z" fill="#fff"/>`,
i_stackjump:()=>`<rect x="14" y="74" width="60" height="18" rx="3" fill="#8e5aa8"/><rect x="34" y="56" width="56" height="18" rx="3" fill="#a06bb8"/><path d="M42 10c-4-6 0-8 4-4 2-4 8-4 8 0 4-2 6 2 2 6z" fill="#ff5a4d"/><circle cx="56" cy="32" r="22" fill="#ffc629"/><path d="M34 34c-12-2-14 10-4 14 6 0 8-8 4-14z" fill="#f0a020"/><path d="M76 30l14 5-14 6z" fill="#ff7f32"/><circle cx="64" cy="28" r="4.500" fill="#14161f"/><circle cx="52" cy="40" r="5" fill="#ff8a8a"/>`,
i_penguins:()=>`<path d="M22 86l14 6 2-12zM78 86L64 92 62 80z" fill="#ff8a2e"/><path d="M50 8c22 0 32 20 32 46 0 20-12 34-32 34S18 74 18 54C18 28 28 8 50 8z" fill="#3b4258"/><path d="M50 30c14 0 20 12 20 28 0 16-8 26-20 26S30 74 30 58c0-16 6-28 20-28z" fill="#fff"/><path d="M40 40l10 6 10-6-10 14z" fill="#ffc629"/><circle cx="41" cy="30" r="5" fill="#fff"/><circle cx="59" cy="30" r="5" fill="#fff"/><circle cx="42" cy="31" r="2.500" fill="#14161f"/><circle cx="58" cy="31" r="2.500" fill="#14161f"/><path d="M18 50c-8 8-10 22-4 30 6-6 8-18 4-30zM82 50c8 8 10 22 4 30-6-6-8-18-4-30z" fill="#2c3246"/>`,
i_piranha:()=>`<path d="M78 50l20-22v44z" fill="#1f7ed0"/><path d="M8 50c8-22 30-30 50-26 14 3 22 14 22 26s-8 23-22 26c-20 4-42-4-50-26z" fill="#27c4e8"/><path d="M8 50c10 6 20 10 40 10s24-2 32-8c-2 12-10 22-22 24-20 4-42-4-50-26z" fill="#1fa6c8"/><path d="M8 50l10-8 6 8 6-8 6 8 6-8 6 8 4-6v10l-6 4-6-6-6 6-6-6-6 6-6-6-8 6z" fill="#fff"/><circle cx="46" cy="34" r="8" fill="#fff"/><circle cx="44" cy="35" r="4" fill="#14161f"/><path d="M52 14l10 12h-18z" fill="#1f7ed0"/>`,
i_dung:()=>`<circle cx="26" cy="32" r="22" fill="#6b4226"/><circle cx="20" cy="24" r="6" fill="#8a5a36"/><ellipse cx="68" cy="60" rx="20" ry="26" fill="#27a4e0"/><path d="M68 34c-11 0-20 11-20 26 0 2 0 4 1 6 6 2 13 2 19 0 6 0 12 0 18-2 2-2 2-4 2-6 0-15-9-24-20-24z" fill="#1d83b8"/><path d="M68 34v52" stroke="#0e5f8a" stroke-width="3" fill="none"/><circle cx="68" cy="30" r="10" fill="#1d83b8"/><path d="M52 50L34 42M50 62L32 66M52 74l-16 16M84 50l16-8M86 62l14 4M84 74l14 16M60 22l-8-14M76 22l8-14" stroke="#1d83b8" stroke-width="5" stroke-linecap="round" fill="none"/>`,
i_paint:()=>`<rect x="18" y="14" width="64" height="26" rx="6" fill="#ff5a4d"/><path d="M28 14v26M42 14v26" stroke="#ffb0a8" stroke-width="5" fill="none"/><path d="M82 27h10v22H52v14" stroke="#8f9bb5" stroke-width="7" fill="none" stroke-linejoin="round"/><rect x="42" y="60" width="20" height="34" rx="6" fill="#ffc629"/><path d="M8 88c8-10 18-8 22 0s-2 10-10 8-12 4-12-8z" fill="#2f9bf2"/>`,
i_pirates:()=>`<path d="M48 8v60" stroke="#6b4226" stroke-width="6" fill="none"/><path d="M52 12c22 4 34 18 34 40H52z" fill="#f4f6fa"/><path d="M52 12c22 4 34 18 34 40H70c2-18-6-32-18-40z" fill="#2fc4e8"/><path d="M44 22c-14 6-24 18-24 30h24z" fill="#ffc629"/><path d="M6 64h88c-2 16-12 28-28 28H34C18 92 8 80 6 64z" fill="#a8572f"/><path d="M6 64h88c0 4-1 8-2 10H8c-1-2-2-6-2-10z" fill="#c8794a"/><circle cx="34" cy="78" r="4.500" fill="#14161f"/><circle cx="54" cy="78" r="4.500" fill="#14161f"/><circle cx="74" cy="78" r="4.500" fill="#14161f"/>`,
});

// ================= Raumschiffe =================
const ARSHIP_SC=8;
function arShipsStar(s,R){for(let t=0;t<30;t++){const x=40+R.int(320),y=40+R.int(320);if(s.sh.every(h=>Math.hypot(h.x-x,h.y-y)>60)&&(!s.bh||Math.hypot(s.bh.x-x,s.bh.y-y)>100)){s.stars.push({x,y});return;}}}
G({id:'ships',n:'Raumschiffe',c:ACT,i:'i_ships',bg:'#2a2450',h:'Steuere dein Raumschiff mit dem Steuerkreuz. Sammle Sterne, wer zuerst 8 hat, gewinnt. Weiche dem schwarzen Loch aus, es saugt dich ein und kostet einen Stern. Asteroiden werfen dich zurück und betäuben dich kurz. Am Rand kommst du auf der anderen Seite wieder heraus.',
  init(n,R){const sp=[[90,90],[310,310],[310,90],[90,310]],s={n,turn:null,t:0,wait:2.2,sc:Array(n).fill(0),stars:[],bh:null,tb:12,ts:0,
    sh:range(n).map(p=>({x:sp[p][0],y:sp[p][1],vx:0,vy:0,a:-Math.PI/2,st:0})),
    as:range(3).map(i=>{const a=R()*TAU;return{x:60+R.int(280),y:R.int(2)?330:70,vx:arR(Math.cos(a)*34,1),vy:arR(Math.sin(a)*34,1),r:15+R.int(7),g:R()*6};})};
    arShipsStar(s,R);arShipsStar(s,R);s.note='Sammle 8 Sterne!';return s;},
  score:(s,i)=>s.sc[i],bot:(s,p,R)=>{const h=s.sh[p],t=s.stars[0];if(!t||!h)return[R()*2-1,R()*2-1,0];const l=Math.hypot(t.x-h.x,t.y-h.y)||1;return[(t.x-h.x)/l,(t.y-h.y)/l,0];},
  tick(s,dt,inp,R){if(s.end)return;if(s.wait>0){s.wait-=dt;return;}s.t=arR(s.t+dt,2);
    arSteps(dt,h=>{
      if(s.bh){s.bh.t-=h;if(s.bh.t<=0)s.bh=null;}else{s.tb-=h;if(s.tb<=0){s.tb=14+R()*6;s.bh={x:110+R.int(180),y:110+R.int(180),t:7};}}
      if(s.stars.length<2){s.ts-=h;if(s.ts<=0){s.ts=1.5;arShipsStar(s,R);}}
      for(const a of s.as){a.x+=a.vx*h;a.y+=a.vy*h;a.g+=h;a.x=(a.x+400)%400;a.y=(a.y+400)%400;if(s.bh){const dx=s.bh.x-a.x,dy=s.bh.y-a.y,d=Math.hypot(dx,dy)||1;if(d<110){a.vx+=dx/d*90*h;a.vy+=dy/d*90*h;}if(d<20){a.x=R.int(400);a.y=R.int(2)?380:20;}}const v=Math.hypot(a.vx,a.vy);if(v>46){a.vx*=46/v;a.vy*=46/v;}if(v<22){a.vx*=1.02;a.vy*=1.02;}}
      s.sh.forEach((q,p)=>{const[ix,iy]=zxIn(inp[p]);q.st=Math.max(0,q.st-h);
        if(q.st<=0){q.vx+=ix*330*h;q.vy+=iy*330*h;if(ix||iy)q.a=zxTurn(q.a,Math.atan2(iy,ix),Math.min(1,h*10));}
        if(s.bh){const dx=s.bh.x-q.x,dy=s.bh.y-q.y,d=Math.hypot(dx,dy)||1;if(d<120){const f=(1-d/120)*300+40;q.vx+=dx/d*f*h;q.vy+=dy/d*f*h;}
          if(d<20){s.sc[p]=Math.max(0,s.sc[p]-1);zxPush(s,'bh',p,q.x,q.y);q.x=40+R.int(320);q.y=40+R.int(320);q.vx=q.vy=0;q.st=1.2;}}
        const k=Math.exp(-1.25*h);q.vx*=k;q.vy*=k;const v=Math.hypot(q.vx,q.vy);if(v>200){q.vx*=200/v;q.vy*=200/v;}
        q.x=(q.x+q.vx*h+400)%400;q.y=(q.y+q.vy*h+400)%400;
        for(const a of s.as){const dx=q.x-a.x,dy=q.y-a.y,d=Math.hypot(dx,dy)||1;if(d<a.r+12){q.vx=dx/d*230;q.vy=dy/d*230;q.x=a.x+dx/d*(a.r+13);q.y=a.y+dy/d*(a.r+13);if(q.st<=0)zxPush(s,'as',p,q.x,q.y);q.st=.7;}}
        s.stars=s.stars.filter(st=>{if(Math.hypot(st.x-q.x,st.y-q.y)<26&&!s.end){s.sc[p]++;zxPush(s,'st',p,st.x,st.y);if(s.sc[p]>=ARSHIP_SC)winBest(s,s.sc);return false;}return true;});});
      for(let i=0;i<s.n;i++)for(let j=i+1;j<s.n;j++){const a=s.sh[i],b=s.sh[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>0&&d<26){const o=(26-d)/2;a.x-=dx/d*o;a.y-=dy/d*o;b.x+=dx/d*o;b.y+=dy/d*o;}}});
    for(const q of s.sh){q.x=arR(q.x);q.y=arR(q.y);q.vx=arR(q.vx);q.vy=arR(q.vy);q.a=arR(q.a,2);q.st=arR(q.st,2);}for(const a of s.as){a.x=arR(a.x);a.y=arR(a.y);a.vx=arR(a.vx);a.vy=arR(a.vy);a.g=arR(a.g,2);}
    if(s.bh)s.bh.t=arR(s.bh.t,1);s.note=s.bh?'Achtung, schwarzes Loch!':'Sammle 8 Sterne!';},
  draw(r,s,me,act,mem,input){mem.s=s;
    stage(r,mem,{w:400,h:400,stick:true,hint:'Steuerkreuz ziehen, Sterne einsammeln'},input,(c,dt,t)=>{const s=mem.s;c.clearRect(0,0,400,400);
      c.fillStyle='#1b1834';c.fillRect(0,0,400,400);for(let i=0;i<46;i++){c.globalAlpha=.3+.4*Math.abs(Math.sin(t*1.4+i));ell(c,arH(i,1)*400,arH(i,2)*400,1+arH(i,3)*1.6,1+arH(i,3)*1.6,'#dfe6ff',0);}c.globalAlpha=1;
      zxEach(mem,s,e=>{if(e.t==='st'){zxBurst(mem,e.a,e.b,14,['#ffc629','#fff'],170,{life:.6,r:5});zxText(mem,'+1',e.a,e.b-10,'#ffc629',30,'fx');}else if(e.t==='bh'){zxBurst(mem,e.a,e.b,18,[col(e.p),'#9b5de5'],200,{life:.8,r:6});zxText(mem,'-1',e.a,e.b-10,'#ff6b6b',30,'fx');}else zxBurst(mem,e.a,e.b,10,['#c9c3b0','#fff'],150,{life:.5,r:5});});
      if(s.bh){const b=s.bh,k=Math.min(1,b.t*1.4,(7.2-b.t)*3);c.save();c.translate(b.x,b.y);c.scale(k,k);for(let i=3;i>=0;i--){c.globalAlpha=.16+i*.05;ell(c,0,0,118-i*22,118-i*22,i%2?'#7a4ed0':'#4b2f9a',0);}c.globalAlpha=1;
        c.rotate(t*2.4);for(let i=0;i<3;i++){c.beginPath();c.arc(0,0,38-i*9,i*2,i*2+3.4);c.strokeStyle=i%2?'#b08cff':'#fff';c.lineWidth=4;c.stroke();}ell(c,0,0,21,21,'#07060d',4);c.restore();}
      s.as.forEach((a,i)=>{const g=glide(mem,'a'+i,a.x,a.y,dt);c.save();c.translate(g.x,g.y);c.rotate(a.g*.6);zxShadow(c,5,7,a.r,a.r*.9,.3);c.beginPath();for(let i=0;i<9;i++){const q=i*TAU/9,rr=a.r*(.82+.18*arH(i,a.r));c[i?'lineTo':'moveTo'](Math.cos(q)*rr,Math.sin(q)*rr);}c.closePath();c.fillStyle='#8d8aa6';c.fill();c.lineWidth=4;c.strokeStyle=LINE;c.stroke();ell(c,-a.r*.25,-a.r*.2,a.r*.24,a.r*.2,'#6d6a88',0);ell(c,a.r*.3,a.r*.25,a.r*.18,a.r*.16,'#6d6a88',0);c.restore();});
      for(const st of s.stars)arStar(c,st.x,st.y+Math.sin(t*3+st.x)*2,15,'#ffc629',Math.sin(t*2+st.y)*.25);
      mem.tr=mem.tr||{};
      s.sh.forEach((q,p)=>{const g=glide(mem,'s'+p,q.x,q.y,dt),tr=mem.tr[p]||(mem.tr[p]=[]);if(Math.hypot(q.vx,q.vy)>30&&q.st<=0)tr.push({x:g.x,y:g.y,l:0});
        for(const o of tr)o.l+=dt;while(tr.length&&tr[0].l>.5)tr.shift();for(const o of tr){const f=1-o.l/.5;c.globalAlpha=f*.55;ell(c,o.x,o.y,3+6*f,3+6*f,'#aab3d6',0);}c.globalAlpha=1;
        const sp=Math.hypot(q.vx,q.vy);c.save();c.translate(g.x,g.y);c.rotate(q.a+Math.PI/2);if(q.st>0&&Math.sin(t*30)>0)c.globalAlpha=.45;
        if(p===me){c.strokeStyle='#fff';c.lineWidth=3;c.setLineDash([6,6]);c.lineDashOffset=-t*14;c.beginPath();c.arc(0,0,27,0,TAU);c.stroke();c.setLineDash([]);}
        const fl=(q.st<=0?6+sp*.12:2)*(.8+.2*Math.sin(t*40));c.beginPath();c.moveTo(-6,14);c.lineTo(0,14+fl+6);c.lineTo(6,14);c.closePath();c.fillStyle='#ff9a2e';c.fill();c.lineWidth=3;c.strokeStyle=LINE;c.stroke();
        c.beginPath();c.moveTo(-10,2);c.lineTo(-19,17);c.lineTo(-7,13);c.closePath();c.moveTo(10,2);c.lineTo(19,17);c.lineTo(7,13);c.closePath();c.fillStyle=shade(col(p),-.2);c.fill();c.lineWidth=3.5;c.stroke();
        c.beginPath();c.moveTo(0,-21);c.quadraticCurveTo(13,-8,9,14);c.lineTo(-9,14);c.quadraticCurveTo(-13,-8,0,-21);c.closePath();c.fillStyle=col(p);c.fill();c.lineWidth=3.5;c.stroke();
        ell(c,0,-4,5.5,5.5,'#dff3ff',3);c.restore();label(c,p===me?'Du':nm(p),g.x,g.y-33,14,'#fff');});
      zxDraw(c,mem,dt,'fx');arHud(c,s,me,s.sc,20,400);arCount(c,s,400,400);});}});

// ================= Stachelvoegel =================
const ARB={W:400,H:520,L:37,R:363,G:1000,F:-335,N:9};
const arBSlot=i=>62+i*49.5;
function arBSpikes(s,R){const k=Math.min(6,2+(s.bo>>1)),a=[];while(a.length<k){const i=R.int(ARB.N);if(!a.includes(i)&&!a.some(j=>Math.abs(j-i)===0))a.push(i);}return a.sort((x,y)=>x-y);}
function arBRound(s,R){s.x=200;s.dir=1;s.bo=0;s.v=150;s.wait=2.2;s.pause=0;s.y=range(s.n).map(p=>250+(p-(s.n-1)/2)*34);s.note='Gleich geht es los …';s.vy=range(s.n).map(()=>0);s.alive=Array(s.n).fill(true);s.dd=Array(s.n).fill(0);s.lw=[];s.rw=arBSpikes(s,R);s.rw=s.rw.slice(0,2);}
function arBirdDraw(c,x,y,dir,p,fl,tilt,dead){c.save();c.translate(x,y);c.scale(dir,1);c.rotate(tilt);
  c.beginPath();c.moveTo(-12,-3);c.lineTo(-31,-13);c.lineTo(-26,3);c.lineTo(-31,13);c.lineTo(-10,8);c.closePath();c.fillStyle=shade(col(p),-.3);c.fill();c.lineWidth=3.5;c.strokeStyle=LINE;c.stroke();
  ell(c,0,0,19,16,col(p),4);ell(c,3,6,12,7,shade(col(p),.45),0);
  c.beginPath();c.moveTo(16,-2);c.lineTo(32,3);c.lineTo(16,8);c.closePath();c.fillStyle='#ffc629';c.fill();c.lineWidth=3;c.stroke();
  if(dead){c.strokeStyle=LINE;c.lineWidth=3;c.beginPath();c.moveTo(5,-10);c.lineTo(13,-2);c.moveTo(13,-10);c.lineTo(5,-2);c.stroke();}
  else{ell(c,9,-6,6,6,'#fff',3);ell(c,10.5,-5.5,2.8,2.8,LINE);}
  c.save();c.translate(-4,1);c.rotate(-.35-fl*1.15);c.beginPath();c.ellipse(-8,0,13,6.5,0,0,TAU);c.fillStyle=shade(col(p),-.22);c.fill();c.lineWidth=3.5;c.strokeStyle=LINE;c.stroke();c.restore();c.restore();}
G({id:'birds',n:'Stachelvögel',c:ACT,i:'i_birds',bg:'#5aa9d6',h:'Tippe, damit dein Vogel flattert. Die Vögel fliegen von Wand zu Wand. Weiche den Stacheln an der Wand sowie oben und unten aus. Wer als Letzter übrig bleibt, gewinnt die Runde. 3 Runden gewinnen.',
  init(n,R){const s={n,turn:null,t:0,sc:Array(n).fill(0),tc:Array(n).fill(null),ev:[],eid:0,note:'Tippen zum Flattern!'};arBRound(s,R);return s;},
  score:(s,i)=>s.sc[i],bot:(s,p,R)=>[(s.bt=(s.bt||0)+(s.y[p]>300&&R()<.6?1:0))],
  tick(s,dt,inp,R){if(s.end)return;for(let p=0;p<s.n;p++){const k=arTaps(s,p,inp);if(k&&s.alive[p]&&s.wait<=0&&!s.pause){s.vy[p]=ARB.F;zxPush(s,'fl',p,s.x,s.y[p]);}}
    if(s.pause>0){s.pause-=dt;if(s.pause<=0)arBRound(s,R);else{arSteps(dt,h=>{for(let p=0;p<s.n;p++)if(!s.alive[p]){s.vy[p]+=ARB.G*h;s.y[p]+=s.vy[p]*h;}});for(let p=0;p<s.n;p++){s.y[p]=arR(s.y[p]);s.vy[p]=arR(s.vy[p]);}}return;}
    if(s.wait>0){s.wait-=dt;return;}
    s.t=arR(s.t+dt,2);
    arSteps(dt,h=>{if(s.pause>0)return;s.x+=s.dir*s.v*h;
      for(let p=0;p<s.n;p++){s.vy[p]=Math.min(540,s.vy[p]+ARB.G*h);s.y[p]+=s.vy[p]*h;if(s.alive[p]&&(s.y[p]<36||s.y[p]>ARB.H-36)){s.alive[p]=false;s.dd[p]=s.t;s.vy[p]=-160;zxPush(s,'die',p,s.x,s.y[p]);}}
      const hit=s.dir>0?s.x>=ARB.R:s.x<=ARB.L;
      if(hit){const wall=s.dir>0?s.rw:s.lw;for(let p=0;p<s.n;p++)if(s.alive[p]&&wall.some(i=>Math.abs(s.y[p]-arBSlot(i))<31)){s.alive[p]=false;s.dd[p]=s.t;s.vy[p]=-200;zxPush(s,'die',p,s.x,s.y[p]);}
        s.x=s.dir>0?ARB.R:ARB.L;s.dir=-s.dir;s.bo++;s.v=Math.min(230,150+s.bo*3);const nw=arBSpikes(s,R);if(s.dir>0)s.rw=nw,s.lw=[];else s.lw=nw,s.rw=[];zxPush(s,'bo',0,s.x,0);}
      const left=range(s.n).filter(p=>s.alive[p]);
      if(left.length<=1&&!s.pause){let w=left[0];if(w==null){const m=Math.max(...s.dd);w=s.dd.indexOf(m);}s.sc[w]++;s.pause=2;s.note=nm(w)+' gewinnt die Runde!';if(s.sc[w]>=3)winBest(s,s.sc);}
    });
    s.x=arR(s.x);for(let p=0;p<s.n;p++){s.y[p]=arR(s.y[p]);s.vy[p]=arR(s.vy[p]);}if(!s.pause)s.note=s.bo+' Wandkontakte';},
  draw(r,s,me,act,mem,input){mem.s=s;mem.tr=performance.now();let n=mem.taps||0;const tap=()=>{n=mem.taps=n+1;input([n]);mem.fw=mem.fw||[];mem.fw[me]=.22;};
    stage(r,mem,{w:400,h:520,down:tap,hint:'Tippe irgendwo zum Flattern'},input,(c,dt,t)=>{const s=mem.s,ex=Math.min(.12,(performance.now()-mem.tr)/1000);c.clearRect(0,0,400,520);
      c.fillStyle='#b9dff0';c.fillRect(0,0,400,520);for(let i=0;i<5;i++){c.globalAlpha=.5;box(c,arH(i,1)*300+10-((t*8+i*70)%80),arH(i,2)*420+50,70+arH(i,3)*40,22,11,'#e8f5fb',0);}c.globalAlpha=1;
      mem.fw=mem.fw||[];mem.sp=mem.sp||{l:[],r:[]};
      zxEach(mem,s,e=>{if(e.t==='fl'){mem.fw[e.p]=.22;}else if(e.t==='die'){const x=200+(e.p-(s.n-1)/2)*0;zxBurst(mem,arBX(s,e.p,0),e.b,14,[col(e.p),'#fff','#ffc629'],220,{life:.7,r:6});}else if(e.t==='bo')mem.bp=.25;});
      // Waende
      const sp=(k,list)=>{const a=mem.sp[k];for(let i=0;i<ARB.N;i++){a[i]=a[i]||0;a[i]+=((list.includes(i)?1:0)-a[i])*Math.min(1,dt*(list.includes(i)?9:14));}};sp('l',s.lw);sp('r',s.rw);
      box(c,-10,0,26,520,0,'#8fb8d0',0);box(c,384,0,26,520,0,'#8fb8d0',0);c.fillStyle=LINE;c.fillRect(14,0,4,520);c.fillRect(382,0,4,520);
      for(const[k,side]of[['l',1],['r',-1]])for(let i=0;i<ARB.N;i++){const q=mem.sp[k][i];if(q<.02)continue;const y=arBSlot(i),x0=side>0?18:382,d=30*q;c.beginPath();c.moveTo(x0,y-23);c.lineTo(x0+side*d,y);c.lineTo(x0,y+23);c.closePath();c.fillStyle='#6a5aa6';c.fill();c.lineWidth=4;c.strokeStyle=LINE;c.stroke();}
      // Decke und Boden
      for(const top of[1,0]){const y0=top?0:520;c.beginPath();c.moveTo(0,y0);for(let i=0;i<=8;i++){c.lineTo(i*50,y0);if(i<8)c.lineTo(i*50+25,y0+(top?1:-1)*36);}c.lineTo(400,y0);c.closePath();c.fillStyle=top?'#6a5aa6':'#8fa6c8';c.fill();c.lineWidth=4;c.strokeStyle=LINE;c.stroke();}
      // grosse Zahl
      c.globalAlpha=.2;label(c,s.bo+'',200,250,130,'#fff',0);c.globalAlpha=1;
      const ord=range(s.n).sort((a,b)=>(b===me)-(a===me));
      for(const p of ord.reverse()){const dir=s.dir,ox=(p-(s.n-1)/2)*14;let x=s.x+dir*s.v*ex*(s.alive[p]?1:0),y=s.y[p]+s.vy[p]*ex+.5*ARB.G*ex*ex;x=arCl(x,ARB.L,ARB.R);const g=glide(mem,'b'+p,x+ox,y,dt),dead=!s.alive[p];
        mem.fw[p]=Math.max(0,(mem.fw[p]||0)-dt);const tilt=dead?Math.PI*.9:arCl(s.vy[p]/900,-.5,.6);
        if(!dead||y<560){c.globalAlpha=p===me||dead?1:.92;arBirdDraw(c,g.x,g.y,dead?1:dir,p,mem.fw[p]/.22,tilt,dead);c.globalAlpha=1;}
        if(!dead)label(c,p===me?'Du':nm(p),g.x,g.y-30,14,'#fff');}
      zxDraw(c,mem,dt,'fx');arHud(c,s,me,s.sc,62,400);arCount(c,s,400,520);});}});
function arBX(s,p,o){return arCl(s.x,ARB.L,ARB.R)+(p-(s.n-1)/2)*14;}

// ================= Flatter-Korb =================
const ARF={SPD:112,HX:330,HS:215,BX:110,T:45};
const arFY=i=>150+arH(i,9)*230,arFR=i=>(arH(i,4)-.5)*.9;
function arRing(c,x,y,rot,half,col){c.save();c.translate(x,y);c.rotate(rot);c.beginPath();if(half)c.ellipse(0,0,15,41,0,-Math.PI/2,Math.PI/2);else c.ellipse(0,0,15,41,0,0,TAU);c.strokeStyle=LINE;c.lineWidth=14;c.stroke();c.strokeStyle=col;c.lineWidth=7;c.stroke();
  c.beginPath();if(half)c.ellipse(0,0,15,41,0,-Math.PI/2,0);else c.ellipse(0,0,15,41,0,Math.PI*1.05,Math.PI*1.55);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2.5;c.stroke();c.restore();}
function arBall(c,x,y,rot,fl,p,ghost){c.save();c.translate(x,y);
  c.save();c.rotate(-.5-fl*.9);c.translate(-8,-4);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-18,-20,-36,-8);c.quadraticCurveTo(-28,0,-34,8);c.quadraticCurveTo(-18,10,0,6);c.closePath();c.fillStyle='#fff';c.fill();c.lineWidth=3.5;c.strokeStyle=LINE;c.stroke();c.restore();
  c.rotate(rot);ell(c,0,0,19,19,'#ff8a2e',4);c.strokeStyle='#8a3f08';c.lineWidth=2.5;c.beginPath();c.moveTo(-19,0);c.lineTo(19,0);c.moveTo(0,-19);c.lineTo(0,19);c.moveTo(-12,-14);c.quadraticCurveTo(-3,0,-12,14);c.moveTo(12,-14);c.quadraticCurveTo(3,0,12,14);c.stroke();
  c.restore();c.save();c.translate(x,y);c.lineWidth=3;ell(c,0,0,24,24,null,0);c.restore();}
G({id:'flappydunk',n:'Flatter-Korb',c:ACT,i:'i_flappydunk',bg:'#f5b52a',h:'Tippe, damit dein Ball mit Flügeln hochflattert. Fliege durch die Ringe, jeder Treffer gibt einen Punkt. Alle fliegen durch dieselben Ringe, die anderen siehst du als Geisterbälle. Nach 45 Sekunden gewinnt, wer die meisten Ringe getroffen hat.',
  init(n){return{n,turn:null,t:0,wait:2.2,sc:Array(n).fill(0),y:Array(n).fill(260),vy:Array(n).fill(0),tc:Array(n).fill(null),ev:[],eid:0,note:'Fliege durch die Ringe!'};},
  score:(s,i)=>s.sc[i],bot:(s,p,R)=>[(s.bt=(s.bt||0)+(s.y[p]>arFY(Math.max(0,Math.floor((s.t*ARF.SPD-ARF.HX+ARF.HS*.6)/ARF.HS)))+10&&R()<.7?1:0))],
  tick(s,dt,inp){if(s.end)return;for(let p=0;p<s.n;p++){const k=arTaps(s,p,inp);if(k&&s.wait<=0){s.vy[p]=-325;zxPush(s,'fl',p,0,0);}}
    if(s.wait>0){s.wait-=dt;return;}
    arSteps(dt,h=>{const w0=s.t*ARF.SPD;s.t+=h;const w1=s.t*ARF.SPD,i=Math.floor((w1-ARF.HX)/ARF.HS),hx=ARF.HX+i*ARF.HS;
      for(let p=0;p<s.n;p++){s.vy[p]=Math.min(560,s.vy[p]+950*h);s.y[p]+=s.vy[p]*h;if(s.y[p]<24){s.y[p]=24;s.vy[p]=Math.max(0,s.vy[p]);}if(s.y[p]>496){s.y[p]=496;s.vy[p]=-300;zxPush(s,'bn',p,0,0);}
        if(i>=0&&hx>w0&&hx<=w1){if(Math.abs(s.y[p]-arFY(i))<=33){s.sc[p]++;zxPush(s,'dk',p,i,0);}else zxPush(s,'ms',p,i,0);}}});
    s.t=arR(s.t,3);for(let p=0;p<s.n;p++){s.y[p]=arR(s.y[p]);s.vy[p]=arR(s.vy[p]);}s.note=Math.max(0,Math.ceil(ARF.T-s.t))+' s';
    if(s.t>=ARF.T)winBest(s,s.sc);},
  draw(r,s,me,act,mem,input){mem.s=s;mem.tr=performance.now();let n=mem.taps||0;const tap=()=>{n=mem.taps=n+1;input([n]);mem.fw=mem.fw||[];mem.fw[me]=.25;};
    stage(r,mem,{w:400,h:520,down:tap,hint:'Tippe irgendwo zum Flattern'},input,(c,dt,t)=>{const s=mem.s,ex=Math.min(.12,(performance.now()-mem.tr)/1000),run=s.wait<=0&&!s.end;c.clearRect(0,0,400,520);
      const wx=(s.t+(run?ex:0))*ARF.SPD;c.fillStyle='#ffbf30';c.fillRect(0,0,400,520);
      c.fillStyle='#ffd058';for(let i=-1;i<4;i++){const x=i*180-((wx*.3)%180);c.beginPath();c.moveTo(x,520);c.lineTo(x+130,0);c.lineTo(x+200,0);c.lineTo(x+70,520);c.closePath();c.fill();}
      for(let i=0;i<6;i++){const x=((arH(i,1)*700-wx*.5)%700+700)%700-150;ell(c,x,60+arH(i,2)*400,26+arH(i,3)*30,14+arH(i,3)*10,'rgba(255,255,255,.22)',0);}
      mem.fw=mem.fw||[];zxEach(mem,s,e=>{if(e.t==='fl')mem.fw[e.p]=.25;else if(e.t==='dk'&&e.p===me){zxBurst(mem,ARF.BX+30,s.y[me],16,['#fff','#ff5a4d','#ffe27a'],230,{life:.7,r:6});zxText(mem,'+1',ARF.BX+40,s.y[me]-36,'#fff',36,'fx');}else if(e.t==='ms'&&e.p===me)zxText(mem,'Daneben',ARF.BX+30,s.y[me]-40,'#fff',22,'fx');});
      const i0=Math.max(0,Math.floor((wx-ARF.BX-60-ARF.HX)/ARF.HS)),i1=Math.floor((wx+400-ARF.BX+60-ARF.HX)/ARF.HS);
      for(let i=i0;i<=i1;i++){const x=ARF.BX+ARF.HX+i*ARF.HS-wx,hy=arFY(i);zxShadow(c,x+6,hy+58,24,8,.18);arRing(c,x,hy,arFR(i),false,i%2?'#ff5a4d':'#ff7f32');}
      const ord=range(s.n).sort((a,b)=>(b===me)-(a===me)).reverse();
      for(const p of ord){const vy=s.vy[p],y=arCl(s.y[p]+vy*ex+475*ex*ex,24,496),g=glide(mem,'f'+p,ARF.BX+(p-(s.n-1)/2)*0,y,dt);mem.fw[p]=Math.max(0,(mem.fw[p]||0)-dt);mem.rot=mem.rot||[];mem.rot[p]=(mem.rot[p]||0)+dt*4;
        c.globalAlpha=p===me?1:.42;zxShadow(c,g.x+5,500,16,5,.18);arBall(c,g.x,g.y,mem.rot[p],mem.fw[p]/.25,p,p!==me);c.globalAlpha=1;
        const f=p===me?'Du':nm(p);label(c,f,g.x,g.y-32,13,col(p));}
      for(let i=i0;i<=i1;i++){const x=ARF.BX+ARF.HX+i*ARF.HS-wx,hy=arFY(i);arRing(c,x,hy,arFR(i),true,i%2?'#ff5a4d':'#ff7f32');}
      zxDraw(c,mem,dt,'fx');arHud(c,s,me,s.sc,24,400);arCount(c,s,400,520);});}});

// ================= Stapel-Sprung =================
const ARS={BW:130,LV:36,AP:78,T:.56,A:215,TIME:60};
ARS.U1=(1+Math.sqrt(1-ARS.LV/ARS.AP))/2;
const arSBX=(k,tm)=>200+(arH(k,3)<.5?-1:1)*ARS.A*Math.cos((1.5+Math.min(k,26)*.085)*tm);
function arChick(c,x,y,sq,p,air,t){c.save();c.translate(x,y);c.scale(1+(1-sq)*.35,sq);
  c.lineWidth=4;c.strokeStyle=LINE;for(const z of[-1,1]){c.beginPath();c.moveTo(z*8,-8);c.lineTo(z*8,0);c.stroke();c.strokeStyle='#ff8a2e';c.lineWidth=2;c.stroke();c.strokeStyle=LINE;c.lineWidth=4;}
  for(const z of[-1,1]){c.save();c.translate(z*19,-22);c.rotate(z*(air?-.95:-.35));ell(c,0,-3,8,13,shade(col(p),-.2),3.5);c.restore();}
  ell(c,0,-22,22,21,col(p),4.5);ell(c,0,-14,14,9,shade(col(p),.42),0);
  for(const[a,b]of[[-7,-41],[0,-45],[7,-41]])ell(c,a,b,5.5,6,'#ffcf4a',3);
  c.beginPath();c.moveTo(-6,-21);c.lineTo(0,-13);c.lineTo(6,-21);c.closePath();c.fillStyle='#ff9a2e';c.fill();c.lineWidth=3;c.stroke();
  for(const z of[-1,1]){ell(c,z*10,-26,4.2,4.8,LINE);ell(c,z*11,-28,1.4,1.4,'#fff',0);ell(c,z*15,-19,3.8,2.6,'#ff8a9a',0);}
  c.restore();}
G({id:'stackjump',n:'Stapel-Sprung',c:ACT,i:'i_stackjump',bg:'#f0a860',h:'Jeder baut seinen eigenen Turm. Tippe, damit dein Küken springt, und lande auf dem Block, der hereinfährt. Landest du in der Mitte, gibt es einen Bonuspunkt. Daneben ist Zeit verloren. Nach 60 Sekunden gewinnt, wer die meisten Punkte hat.',
  init(n){return{n,turn:null,wait:2.2,left:ARS.TIME,sc:Array(n).fill(0),tc:Array(n).fill(null),ev:[],eid:0,note:'Springe auf die Blöcke!',
    pl:range(n).map(()=>({h:0,tm:0,st:0,jt:0,rc:0,chk:0,bx:[200]}))};},
  score:(s,i)=>s.sc[i],bot:(s,p,R)=>{const q=s.pl[p];return[(s.bt=(s.bt||[]))[p]=((s.bt[p]||0)+(q&&Math.abs(arSBX(q.h+1,q.tm+.45)-200)<30&&R()<.8?1:0))];},
  tick(s,dt,inp){if(s.end)return;const tp=range(s.n).map(p=>arTaps(s,p,inp));
    if(s.wait>0){s.wait-=dt;return;}s.left=arR(s.left-dt,2);
    for(let p=0;p<s.n;p++){const q=s.pl[p],k=tp[p];q.tm=arR(q.tm+dt,2);q.rc=Math.max(0,q.rc-dt);
      if(q.st===0&&k&&q.rc<=0){q.st=1;q.jt=0;q.chk=0;}
      if(q.st===1){q.jt=arR(q.jt+dt,3);const u=q.jt/ARS.T;
        if(!q.chk&&u>=ARS.U1){q.chk=1;const bx=arSBX(q.h+1,q.tm);if(Math.abs(bx-200)<ARS.BW/2+6){const pf=Math.abs(bx-200)<15;q.h++;q.bx=[...q.bx.slice(-7),arR(bx)];q.tm=0;q.st=0;q.jt=0;q.rc=0;s.sc[p]+=pf?2:1;zxPush(s,'ld',p,pf?1:0,bx);}}
        if(q.st===1&&u>=1){q.st=0;q.jt=0;q.rc=.2;zxPush(s,'ms',p,0,0);}}}
    if(s.left<=0){s.left=0;winBest(s,s.sc);}},
  draw(r,s,me,act,mem,input){mem.s=s;mem.tr=performance.now();let n=mem.taps||0;const tap=()=>{n=mem.taps=n+1;input([n]);};
    stage(r,mem,{w:400,h:520,down:tap,hint:'Tippe zum Springen, lande auf dem Block'},input,(c,dt,t)=>{const s=mem.s,ex=Math.min(.12,(performance.now()-mem.tr)/1000),run=s.wait<=0&&!s.end;c.clearRect(0,0,400,520);
      const q=s.pl[me],tm=q.tm+(run?ex:0),jt=q.st===1?Math.min(ARS.T*(q.chk?1:ARS.U1),q.jt+ex):0,u=jt/ARS.T;
      mem.cam=mem.cam==null?q.h:mem.cam+(q.h-mem.cam)*Math.min(1,dt*7);const cam=mem.cam;
      c.fillStyle='#ffe0b5';c.fillRect(0,0,400,520);
      for(let i=0;i<5;i++){const y=((i*190+cam*ARS.LV*.35)%760)-120;c.fillStyle='#ffd3a0';c.beginPath();c.ellipse(60+arH(i,1)*280,y,120,70+arH(i,2)*40,0,0,TAU);c.fill();}
      mem.sq=mem.sq||0;mem.sq=Math.max(0,mem.sq-dt);
      zxEach(mem,s,e=>{if(e.p!==me)return;if(e.t==='ld'){mem.sq=.22;const y0=410;zxBurst(mem,200,y0,12,['#fff','#ffd9a0',col(me)],200,{life:.5,r:5});zxText(mem,e.a?'Perfekt! +2':'+1',200,y0-80,e.a?'#ffc629':'#fff',e.a?34:30,'fx');}else zxText(mem,'Daneben',200,330,'#fff',24,'fx');});
      const base=410,top=L=>base-(L-cam)*ARS.LV;
      // Turm
      const lv0=Math.max(0,Math.floor(cam)-2);
      for(let L=lv0;L<=q.h;L++){const y=top(L);if(y>530)continue;if(L===0){box(c,-10,y,420,200,0,'#c79a6a',4);c.fillStyle='#dcb283';c.fillRect(-10,y,420,9);continue;}
        const x=q.bx[q.bx.length-1-(q.h-L)];if(x==null)continue;const cl=['#8e5aa8','#a56bbd','#7a4d96'][L%3];
        zxShadow(c,x+6,y+ARS.LV,ARS.BW/2,8,.15);box(c,x-ARS.BW/2,y,ARS.BW,ARS.LV,7,cl,4);box(c,x-ARS.BW/2+5,y+4,ARS.BW-10,7,3,shade(cl,.3),0);}
      // naechster Block
      const nx=arSBX(q.h+1,tm),ny=top(q.h+1);if(!s.end){box(c,nx-ARS.BW/2,ny,ARS.BW,ARS.LV,7,'#5a3f78',4);box(c,nx-ARS.BW/2+5,ny+4,ARS.BW-10,7,3,'#7a5a9a',0);
        c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=3;c.setLineDash([6,8]);c.beginPath();c.moveTo(200,ny-8);c.lineTo(200,ny-60);c.stroke();c.setLineDash([]);}
      // Kueken
      const air=q.st===1,yo=air?4*ARS.AP*u*(1-u):0,sq=air?1+.16*Math.sin(Math.min(1,u*3)*Math.PI):1-mem.sq/.22*.22;
      zxShadow(c,204,base+2,air?Math.max(8,22-yo*.2):22,7,.22);arChick(c,200,base-yo,sq,me,air,t);
      label(c,'Du',200,base-yo-62,15,'#fff');
      // Fortschritt der anderen
      const mx=Math.max(8,...s.pl.map(o=>o.h))+2;box(c,381,90,10,360,5,'rgba(255,255,255,.5)',3);
      s.pl.forEach((o,p)=>{const g=glide(mem,'m'+p,386,450-o.h/mx*340,dt);ell(c,g.x,g.y,p===me?9:7,p===me?9:7,col(p),3);});
      zxDraw(c,mem,dt,'fx');arHud(c,s,me,s.sc,24,400);label(c,Math.ceil(s.left)+'',30,62,28,'#fff');arCount(c,s,400,520);});}});

// ================= Hungrige Nilpferde =================
const ARH={T:60,MAX:4,L0:84,LM:255,DUR:.5,FA:{b:-Math.PI/2,t:Math.PI/2,l:0,r:Math.PI},BS:{b:[200,442],t:[200,-42],l:[-42,200],r:[442,200]}};
const arWrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function arHippoTip(s,p,rel,prog){const sd=arSide(p,s.n),B=ARH.BS[sd],a=ARH.FA[sd]+rel,len=ARH.L0+(prog>0?ARH.LM*Math.sin(Math.PI*Math.min(1,prog)):0);return[B[0]+Math.cos(a)*len,B[1]+Math.sin(a)*len,a,B];}
function arHippo(c,s,p,x,y,a,B,open,me){const col0=col(p);
  c.beginPath();c.moveTo(B[0],B[1]);c.lineTo(x,y);c.lineCap='round';c.strokeStyle=LINE;c.lineWidth=46;c.stroke();c.strokeStyle=shade(col0,-.12);c.lineWidth=36;c.stroke();c.strokeStyle=shade(col0,.2);c.lineWidth=8;c.save();c.translate(-6*Math.sin(a),6*Math.cos(a));c.stroke();c.restore();
  c.save();c.translate(x,y);c.rotate(a);
  for(const z of[-1,1])ell(c,-14,z*24,9,9,shade(col0,-.2),3.5);
  box(c,-26,-28,56,56,24,col0,4.5);
  box(c,6,-25,42,50,20,shade(col0,.22),4.5);
  if(open>0){box(c,18,-19,28,38,13,'#6e1a36',3.5);ell(c,37,0,8,13,'#ff8aa0',0);for(const z of[-1,1]){c.fillStyle='#fff';c.fillRect(21,z*15-3.5,7,7);c.fillRect(21,z*5-3.5,0,0);}}
  else{for(const z of[-1,1])ell(c,40,z*11,4,5.5,shade(col0,-.5),0);}
  for(const z of[-1,1]){ell(c,-3,z*19,8.5,8.5,'#fff',3.5);ell(c,-1,z*19,4,4,LINE);}
  c.restore();c.lineCap='round';}
G({id:'hippos',n:'Hungrige Nilpferde',c:ACT,i:'i_hippos',bg:'#1c6fc0',h:'Tippe auf die Stelle, wohin dein Nilpferd schnappen soll. Schnappe dir die Kugeln in deiner Farbe, jede gibt einen Punkt. Frisst du eine fremde Kugel, verlierst du einen Punkt. Nach 60 Sekunden gewinnt, wer die meisten Punkte hat.',
  init(n){return{n,turn:null,wait:2.2,left:ARH.T,ts:.3,sc:Array(n).fill(0),tc:Array(n).fill(null),ev:[],eid:0,note:'Schnappe deine Farbe!',hp:range(n).map(()=>({a:0,t:0})),bl:[],tg:Array(n).fill(0)};},
  score:(s,i)=>s.sc[i],bot:(s,p,R)=>{const b=s.bl.find(q=>q[4]===p);return[(s.bt=(s.bt||[]))[p]=((s.bt[p]||0)+(R()<.5?1:0)),b?arWrap(Math.atan2(b[1]-ARH.BS[arSide(p,s.n)][1],b[0]-ARH.BS[arSide(p,s.n)][0])-ARH.FA[arSide(p,s.n)]):0];},
  tick(s,dt,inp,R){if(s.end)return;const tp=[];for(let p=0;p<s.n;p++){tp[p]=arTaps(s,p,inp);const rel=arCl(arWrap(arIn(inp[p],2)[1]),-.95,.95);if(tp[p]&&s.wait<=0&&s.hp[p].t<=0){s.hp[p].a=arR(rel,2);s.hp[p].t=.001;}}
    if(s.wait>0){s.wait-=dt;return;}s.left=arR(s.left-dt,2);
    arSteps(dt,h=>{s.ts-=h;const cnt=range(s.n).map(p=>s.bl.filter(b=>b[4]===p).length);
      if(s.ts<=0){const p=cnt.indexOf(Math.min(...cnt));if(cnt[p]<ARH.MAX){const a=R()*TAU,v=70+R()*60;s.bl.push([200+Math.cos(a)*20,200+Math.sin(a)*20,Math.cos(a)*v,Math.sin(a)*v,p,s.bid=(s.bid||0)+1]);}s.ts=s.bl.length<s.n*3?.12:.6;}
      for(const b of s.bl){b[0]+=b[2]*h;b[1]+=b[3]*h;if(b[0]<12){b[0]=12;b[2]=Math.abs(b[2]);}if(b[0]>388){b[0]=388;b[2]=-Math.abs(b[2]);}if(b[1]<12){b[1]=12;b[3]=Math.abs(b[3]);}if(b[1]>388){b[1]=388;b[3]=-Math.abs(b[3]);}}
      for(let p=0;p<s.n;p++){const q=s.hp[p];if(q.t<=0)continue;q.t+=h/ARH.DUR;const[x,y]=arHippoTip(s,p,q.a,q.t);
        if(q.t>=1){q.t=0;continue;}
        s.bl=s.bl.filter(b=>{if(Math.hypot(b[0]-x,b[1]-y)<36){const own=b[4]===p;s.sc[p]+=own?1:-1;zxPush(s,own?'ok':'bad',p,b[0],b[1]);return false;}return true;});}});
    for(const b of s.bl){b[0]=arR(b[0]);b[1]=arR(b[1]);b[2]=arR(b[2]);b[3]=arR(b[3]);}for(const q of s.hp)q.t=arR(q.t,2)||(q.t>0?.01:0);
    if(s.left<=0){s.left=0;winBest(s,s.sc);}},
  draw(r,s,me,act,mem,input){mem.s=s;mem.tr=performance.now();let n=mem.taps||0;const side=arSide(me,s.n),mp=zxMap(side,1);mem.aim=mem.aim||0;
    const aim=(x,y)=>{const[wx,wy]=mp.from(x,y),B=ARH.BS[side];mem.aim=arCl(arWrap(Math.atan2(wy-B[1],wx-B[0])-ARH.FA[side]),-.95,.95);};
    stage(r,mem,{w:400,h:400,up:()=>{mem.down=0;},down:(x,y)=>{mem.down=1;aim(x,y);n=mem.taps=n+1;input([n,+mem.aim.toFixed(2)]);},move:(x,y)=>{if(mem.down)aim(x,y);},hint:'Tippe dorthin, wo dein Nilpferd schnappen soll'},input,(c,dt,t)=>{const s=mem.s;c.clearRect(0,0,400,400);
      c.fillStyle='#1c6fc0';c.fillRect(0,0,400,400);c.strokeStyle='rgba(255,255,255,.1)';c.lineWidth=14;for(let i=0;i<4;i++){c.beginPath();c.arc(200,200,40+i*52+Math.sin(t+i)*4,0,TAU);c.stroke();}
      zxEach(mem,s,e=>{const cl=e.t==='ok'?col(e.p):'#ff6b6b',[ex,ey]=mp.to(e.a,e.b);zxBurst(mem,ex,ey,e.t==='ok'?14:10,[cl,'#fff'],180,{life:.6,r:5});zxText(mem,e.t==='ok'?'+1':'-1',ex,ey-14,e.t==='ok'?'#fff':'#ffd0d0',28,'fx');});
      
      c.save();zxView(c,side,1);
      s.bl.forEach(b=>{const k='b'+b[5],g=glide(mem,k,b[0]+b[2]*.04,b[1]+b[3]*.04,dt);zxShadow(c,g.x+3,g.y+5,10,8,.25);ell(c,g.x,g.y,10,10,col(b[4]),3.5);ell(c,g.x-3,g.y-3.5,3,2.5,'rgba(255,255,255,.75)',0);});
      const ord=range(s.n).sort((a,b)=>(b===me)-(a===me)).reverse();
      for(const p of ord){const q=s.hp[p],mine=p===me,rel=mine&&q.t<=0?mem.aim:q.a;mem.pr=mem.pr||[];mem.pr[p]=mem.pr[p]==null?q.t:mem.pr[p];
        const prog=q.t>0?Math.min(1,q.t+Math.min(.1,(performance.now()-mem.tr)/1000)/ARH.DUR):0;const sm=glide(mem,'h'+p,rel*100,0,dt);
        const[x,y,a,B]=arHippoTip(s,p,sm.x/100,prog);arHippo(c,s,p,x,y,a,B,prog>0?1:0,mine);}
      c.restore();
      arHud(c,s,me,s.sc,20,400);label(c,Math.ceil(s.left)+'',368,62,26,'#fff');zxDraw(c,mem,dt,'fx');arCount(c,s,400,400);});
  }});

// ================= Pinguin-Rutsche =================
const ARP={T:50,HOLES:[[100,110],[300,110],[100,290],[300,290],[200,200]]};
function arPenguin(c,x,y,a,p,ph,mv,stun,t){c.save();c.translate(x,y);c.rotate(a);const w=Math.sin(ph)*mv;
  for(const z of[-1,1]){ell(c,-1,z*9,9,6,'#ff8a2e',3);} // Fuesse
  for(const z of[-1,1]){c.save();c.translate(0,z*17);c.rotate(z*(.5+w*.3));ell(c,0,0,14,6.5,'#2f3446',3.5);ell(c,7,0,5,4.5,col(p),0);c.restore();}
  ell(c,-2,0,19,16,'#2f3446',4);ell(c,3,0,12,9.5,'#f4f6fa',0);
  c.beginPath();c.ellipse(-2,0,19,16,0,-1.1,1.1);c.strokeStyle=col(p);c.lineWidth=5;c.stroke();
  ell(c,13,0,9,9,'#2f3446',3.5);for(const z of[-1,1])ell(c,16,z*4,2.3,2.3,'#fff',0);
  c.beginPath();c.moveTo(20,-3);c.lineTo(28,0);c.lineTo(20,3);c.closePath();c.fillStyle='#ffc629';c.fill();c.lineWidth=2.5;c.strokeStyle=LINE;c.stroke();
  c.restore();}
function arFish(c,x,y,a,t,sz){c.save();c.translate(x,y);c.rotate(a);const k=sz||1;c.scale(k,k);const w=Math.sin(t*14)*.4;
  c.save();c.translate(-9,0);c.rotate(w);c.beginPath();c.moveTo(2,0);c.lineTo(-9,-7);c.lineTo(-9,7);c.closePath();c.fillStyle='#ff8a2e';c.fill();c.lineWidth=3;c.strokeStyle=LINE;c.stroke();c.restore();
  ell(c,0,0,12,7,'#9fd4f0',3.5);ell(c,1,2,8,3,'#e6f6ff',0);ell(c,6,-2,1.8,1.8,LINE);c.restore();}
G({id:'penguins',n:'Pinguin-Rutsche',c:ACT,i:'i_penguins',bg:'#4ea5d9',h:'Steuere deinen Pinguin mit dem Steuerkreuz, auf dem Eis rutschst du weit. Fische springen aus den Löchern, schnapp sie dir, jeder gibt einen Punkt. Fällst du in ein Loch, bist du kurz weg. Mit Rempeln kannst du andere wegschubsen. Nach 50 Sekunden gewinnt, wer die meisten Fische hat.',
  init(n,R){const sp=[[90,90],[310,310],[310,90],[90,310]];return{n,turn:null,wait:2.2,left:ARP.T,ts:.5,fid:0,sc:Array(n).fill(0),ev:[],eid:0,note:'Fang die Fische!',
    pg:range(n).map(p=>({x:sp[p][0],y:sp[p][1],vx:0,vy:0,a:p%2?Math.PI:0,st:0})),fs:[]};},
  score:(s,i)=>s.sc[i],bot:(s,p,R)=>{const q=s.pg[p],f=s.fs.filter(o=>o[2]>.6).sort((a,b)=>Math.hypot(a[0]-q.x,a[1]-q.y)-Math.hypot(b[0]-q.x,b[1]-q.y))[0];if(!f)return[R()*2-1,R()*2-1,0];const l=Math.hypot(f[0]-q.x,f[1]-q.y)||1;return[(f[0]-q.x)/l,(f[1]-q.y)/l,0];},
  tick(s,dt,inp,R){if(s.end)return;if(s.wait>0){s.wait-=dt;return;}s.left=arR(s.left-dt,2);
    arSteps(dt,h=>{s.ts-=h;if(s.ts<=0&&s.fs.length<5){s.ts=1.3;const H=R.pick(ARP.HOLES),a=R()*TAU,d=50+R()*70;s.fs.push([arR(arCl(H[0]+Math.cos(a)*d,24,376)),arR(arCl(H[1]+Math.sin(a)*d,24,376)),0,++s.fid,H[0],H[1]]);}
      for(const f of s.fs)f[2]+=h;s.fs=s.fs.filter(f=>f[2]<7);
      s.pg.forEach((q,p)=>{q.st=Math.max(0,q.st-h);if(q.st>0){if(q.st<.3&&q.fall){q.fall=0;let x,y;for(let k=0;k<20;k++){x=40+R.int(320);y=40+R.int(320);if(ARP.HOLES.every(o=>Math.hypot(o[0]-x,o[1]-y)>60))break;}q.x=x;q.y=y;q.vx=q.vy=0;}return;}
        const[ix,iy]=zxIn(inp[p]);q.vx+=ix*330*h;q.vy+=iy*330*h;if(ix||iy)q.a=zxTurn(q.a,Math.atan2(iy,ix),Math.min(1,h*9));
        const k=Math.exp(-1.05*h);q.vx*=k;q.vy*=k;const v=Math.hypot(q.vx,q.vy);if(v>185){q.vx*=185/v;q.vy*=185/v;}
        q.x+=q.vx*h;q.y+=q.vy*h;if(q.x<20){q.x=20;q.vx=Math.abs(q.vx)*.5;}if(q.x>380){q.x=380;q.vx=-Math.abs(q.vx)*.5;}if(q.y<20){q.y=20;q.vy=Math.abs(q.vy)*.5;}if(q.y>380){q.y=380;q.vy=-Math.abs(q.vy)*.5;}
        for(const H of ARP.HOLES)if(Math.hypot(H[0]-q.x,H[1]-q.y)<20){q.st=1.6;q.fall=1;q.x=H[0];q.y=H[1];q.vx=q.vy=0;zxPush(s,'fall',p,H[0],H[1]);break;}
        if(q.st<=0)s.fs=s.fs.filter(f=>{if(f[2]>.6&&Math.hypot(f[0]-q.x,f[1]-q.y)<24){s.sc[p]++;zxPush(s,'eat',p,f[0],f[1]);return false;}return true;});});
      for(let i=0;i<s.n;i++)for(let j=i+1;j<s.n;j++){const a=s.pg[i],b=s.pg[j];if(a.st>0||b.st>0)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>0&&d<32){const nx=dx/d,ny=dy/d,o=(32-d)/2;a.x-=nx*o;a.y-=ny*o;b.x+=nx*o;b.y+=ny*o;const vr=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(vr>0){const im=vr+60;a.vx-=nx*im;a.vy-=ny*im;b.vx+=nx*im;b.vy+=ny*im;zxPush(s,'bump',i,(a.x+b.x)/2,(a.y+b.y)/2);}}}});
    for(const q of s.pg){q.x=arR(q.x);q.y=arR(q.y);q.vx=arR(q.vx);q.vy=arR(q.vy);q.a=arR(q.a,2);q.st=arR(q.st,2);}for(const f of s.fs)f[2]=arR(f[2],2);
    if(s.left<=0){s.left=0;winBest(s,s.sc);}},
  draw(r,s,me,act,mem,input){mem.s=s;
    stage(r,mem,{w:400,h:400,stick:true,hint:'Steuerkreuz ziehen, Fische fangen, Löcher meiden'},input,(c,dt,t)=>{const s=mem.s;c.clearRect(0,0,400,400);
      c.fillStyle='#cfe8f5';c.fillRect(0,0,400,400);c.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<3;i++){c.beginPath();c.moveTo(-100+i*190,400);c.lineTo(100+i*190,-10);c.lineTo(150+i*190,-10);c.lineTo(-50+i*190,400);c.closePath();c.fill();}
      c.strokeStyle='rgba(120,170,205,.35)';c.lineWidth=2;for(let i=0;i<10;i++){const x=arH(i,1)*400,y=arH(i,2)*400,a=arH(i,3)*6;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*40,y+Math.sin(a)*40);c.lineTo(x+Math.cos(a+.5)*60,y+Math.sin(a+.5)*60);c.stroke();}
      zxEach(mem,s,e=>{if(e.t==='eat'){zxBurst(mem,e.a,e.b,12,['#fff','#9fd4f0',col(e.p)],170,{life:.5,r:5});zxText(mem,'+1',e.a,e.b-14,'#fff',28,'fx');}else if(e.t==='fall'){zxBurst(mem,e.a,e.b,16,['#fff','#7ec0e8'],190,{life:.7,r:6});}else zxBurst(mem,e.a,e.b,6,['#fff'],120,{life:.35,r:4});});
      for(const H of ARP.HOLES){ell(c,H[0],H[1]+3,30,25,'#9fc8e0',4);ell(c,H[0],H[1]+2,24,19,'#1f5a8a',0);ell(c,H[0]-3,H[1]+6,15,10,'#154a74',0);ell(c,H[0],H[1]+2,24,19,null,0);}
      for(const f of s.fs){const Hh=[f[4],f[5]],k=Math.min(1,f[2]/.6),x=Hh[0]+(f[0]-Hh[0])*k,y=Hh[1]+(f[1]-Hh[1])*k-Math.sin(k*Math.PI)*46;if(k<1)zxShadow(c,x,y+Math.sin(k*Math.PI)*46+8,9,5,.2);else zxShadow(c,x+2,y+8,10,5,.2);
        const fade=f[2]>5.3?(Math.sin(t*28)>0?.4:1):1;c.globalAlpha=fade;arFish(c,x,y,k<1?k*7:Math.sin(f[3]+t*3)*.7,t,1.15);c.globalAlpha=1;}
      s.pg.forEach((q,p)=>{const g=glide(mem,'g'+p,q.x,q.y,dt);const fall=q.st>0&&q.fall;
        c.save();if(fall){c.translate(g.x,g.y);c.scale(Math.max(.05,(q.st-.3)/1.3),Math.max(.05,(q.st-.3)/1.3));c.translate(-g.x,-g.y);}
        if(!fall&&Math.hypot(q.vx,q.vy)>50){c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=4;c.beginPath();c.moveTo(g.x-q.vx*.1,g.y-q.vy*.1);c.lineTo(g.x,g.y);c.stroke();}
        zxShadow(c,g.x+4,g.y+7,20,16,.22);arPenguin(c,g.x,g.y,q.a,p,g.ph,g.mv,0,t);c.restore();
        if(p===me&&!fall){c.strokeStyle='#fff';c.lineWidth=3;c.setLineDash([5,6]);c.lineDashOffset=-t*12;c.beginPath();c.arc(g.x,g.y,28,0,TAU);c.stroke();c.setLineDash([]);}
        if(!fall)label(c,p===me?'Du':nm(p),g.x,g.y-32,14,'#fff');});
      zxDraw(c,mem,dt,'fx');arHud(c,s,me,s.sc,20,400);label(c,Math.ceil(s.left)+'',368,56,26,'#fff');arCount(c,s,400,400);});}});

// ================= Piranha-Alarm =================
function arPiranha(c,x,y,a,t,op,sz){c.save();c.translate(x,y);c.rotate(a);if(Math.cos(a)<0)c.scale(1,-1);const k=sz||1;c.scale(k,k);const w=Math.sin(t*9+x)*.3;
  c.save();c.translate(-15,0);c.rotate(w);c.beginPath();c.moveTo(4,0);c.lineTo(-14,-11);c.lineTo(-14,11);c.closePath();c.fillStyle='#1f7ed0';c.fill();c.lineWidth=3.5;c.strokeStyle=LINE;c.stroke();c.restore();
  c.beginPath();c.moveTo(-4,-10);c.lineTo(2,-18);c.lineTo(8,-10);c.closePath();c.fillStyle='#1f7ed0';c.fill();c.lineWidth=3.5;c.stroke();
  const m=op*.5;ell(c,0,0,19,13,'#27c4e8',4);ell(c,-2,5,14,6,'#1fa6c8',0);
  c.beginPath();c.moveTo(12,-2-m*7);c.lineTo(20,-m*9);c.lineTo(22,-1);c.lineTo(20,m*9+1);c.lineTo(12,2+m*7);c.closePath();c.fillStyle='#0d3a55';c.fill();c.lineWidth=3;c.stroke();
  c.fillStyle='#fff';for(let i=0;i<3;i++){const yy=-m*6+i*(m*6+1);c.beginPath();c.moveTo(14+i*2,-2-m*6+i*2);c.lineTo(16+i*2,0);c.lineTo(18+i*2,-2-m*6+i*2);c.fill();}
  ell(c,6,-5,5.5,5.5,'#fff',3);ell(c,7.5,-5,2.5,2.5,LINE);c.restore();}
function arFishMe(c,x,y,a,t,p,sz){c.save();c.translate(x,y);c.rotate(a);if(Math.cos(a)<0)c.scale(1,-1);const k=sz||1;c.scale(k,k);const w=Math.sin(t*12+x)*.35;
  c.save();c.translate(-10,0);c.rotate(w);c.beginPath();c.moveTo(3,0);c.lineTo(-11,-9);c.lineTo(-11,9);c.closePath();c.fillStyle=shade(col(p),-.2);c.fill();c.lineWidth=3.5;c.strokeStyle=LINE;c.stroke();c.restore();
  ell(c,0,0,15,10.5,col(p),4);ell(c,-1,4,10,4.5,shade(col(p),.4),0);ell(c,6,-3,4.5,4.5,'#fff',2.8);ell(c,7,-3,2,2,LINE);c.restore();}
G({id:'piranha',n:'Piranha-Alarm',c:ACT,i:'i_piranha',bg:'#2f6f8f',h:'Du bist ein Fisch. Steuere ihn mit dem Steuerkreuz und lass dich nicht vom Piranha-Schwarm fressen. Der Schwarm jagt immer den Fisch, der ihm am nächsten ist, und wird mit der Zeit größer. Wer am längsten überlebt, gewinnt.',
  init(n,R){const sp=[[80,200],[320,200],[200,80],[200,320]],s={n,turn:null,wait:2.2,t:0,ts:4,fid:0,alive:Array(n).fill(true),dd:Array(n).fill(0),ev:[],eid:0,note:'Bleib am Leben!',
    fh:range(n).map(p=>({x:sp[p][0],y:sp[p][1],vx:0,vy:0,a:p%2?Math.PI:0})),pr:[]};
    for(let i=0;i<n+1;i++)arPiranhaSpawn(s,R);return s;},
  score:(s,i)=>s.alive[i]?Math.floor(s.t):Math.floor(s.dd[i]),bot:(s,p,R)=>{const q=s.fh[p];let b=null,bd=1e9;for(const o of s.pr){const d=Math.hypot(o[0]-q.x,o[1]-q.y);if(d<bd){bd=d;b=o;}}if(!b)return[0,0,0];const l=bd||1;return[(q.x-b[0])/l+(200-q.x)/800,(q.y-b[1])/l+(200-q.y)/800,0];},
  tick(s,dt,inp,R){if(s.end)return;if(s.wait>0){s.wait-=dt;return;}s.t=arR(s.t+dt,2);
    arSteps(dt,h=>{s.ts-=h;if(s.ts<=0){s.ts=Math.max(2.6,5.5-s.t*.04);if(s.pr.length<6+s.n*3)arPiranhaSpawn(s,R);}
      s.fh.forEach((q,p)=>{if(!s.alive[p])return;const[ix,iy]=zxIn(inp[p]);q.vx+=ix*560*h;q.vy+=iy*560*h;if(ix||iy)q.a=zxTurn(q.a,Math.atan2(iy,ix),Math.min(1,h*12));const k=Math.exp(-3.3*h);q.vx*=k;q.vy*=k;
        q.x=arCl(q.x+q.vx*h,14,386);q.y=arCl(q.y+q.vy*h,14,386);});
      const sp=Math.min(132,92+s.t*.6);
      for(const o of s.pr){let tx=null,td=1e9;s.fh.forEach((q,p)=>{if(!s.alive[p])return;const d=Math.hypot(q.x-o[0],q.y-o[1]);if(d<td){td=d;tx=q;}});
        let dx=0,dy=0;if(tx){dx=tx.x-o[0];dy=tx.y-o[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;}
        for(const w of s.pr)if(w!==o){const ax=o[0]-w[0],ay=o[1]-w[1],d=Math.hypot(ax,ay);if(d>0&&d<30){dx+=ax/d*.9*(30-d)/30;dy+=ay/d*.9*(30-d)/30;}}
        const l=Math.hypot(dx,dy)||1;o[2]+=(dx/l*sp-o[2])*Math.min(1,h*2.6);o[3]+=(dy/l*sp-o[3])*Math.min(1,h*2.6);o[0]=arCl(o[0]+o[2]*h,8,392);o[1]=arCl(o[1]+o[3]*h,8,392);
        s.fh.forEach((q,p)=>{if(s.alive[p]&&Math.hypot(q.x-o[0],q.y-o[1])<26){s.alive[p]=false;s.dd[p]=s.t;zxPush(s,'eat',p,q.x,q.y);}});}
      const left=range(s.n).filter(p=>s.alive[p]);if(left.length<=1&&!s.end){const m=Math.max(...s.dd);s.end={w:left.length?left:range(s.n).filter(p=>s.dd[p]===m),t:range(s.n).map(p=>nm(p)+': '+Math.floor(s.alive[p]?s.t:s.dd[p])+' s').join(' · ')};}});
    for(const q of s.fh){q.x=arR(q.x);q.y=arR(q.y);q.vx=arR(q.vx);q.vy=arR(q.vy);q.a=arR(q.a,2);}for(const o of s.pr)for(let i=0;i<4;i++)o[i]=arR(o[i]);
    s.note=s.alive.filter(a=>a).length+' Fische übrig';},
  draw(r,s,me,act,mem,input){mem.s=s;
    stage(r,mem,{w:400,h:400,stick:true,hint:'Weg vom Schwarm: Steuerkreuz ziehen'},input,(c,dt,t)=>{const s=mem.s;c.clearRect(0,0,400,400);
      c.fillStyle='#2f6f8f';c.fillRect(0,0,400,400);c.fillStyle='rgba(255,255,255,.06)';for(let i=0;i<4;i++){c.beginPath();c.moveTo(i*120-40,0);c.lineTo(i*120+30,0);c.lineTo(i*120-60,400);c.lineTo(i*120-130,400);c.closePath();c.fill();}
      for(let i=0;i<14;i++){const y=400-((t*(18+arH(i,2)*24)+arH(i,1)*400)%440)+20;ell(c,arH(i,3)*400+Math.sin(t*2+i)*6,y,2+arH(i,4)*4,2+arH(i,4)*4,'rgba(255,255,255,.35)',0);}
      zxEach(mem,s,e=>{zxBurst(mem,e.a,e.b,18,[col(e.p),'#fff','#ff6b6b'],210,{life:.7,r:6});zxText(mem,e.p===me?'Gefressen!':nm(e.p)+' weg',e.a,e.b-16,'#fff',24,'fx');});
      s.pr.forEach((o,i)=>{const g=glide(mem,'p'+i,o[0]+o[2]*.05,o[1]+o[3]*.05,dt),a=Math.atan2(o[3],o[2]),open=s.fh.some((q,p)=>s.alive[p]&&Math.hypot(q.x-o[0],q.y-o[1])<70)?.5+.5*Math.sin(t*16+i):.15+.1*Math.sin(t*6+i);zxShadow(c,g.x+5,g.y+10,17,9,.18);arPiranha(c,g.x,g.y,a,t,open,1.3);});
      s.fh.forEach((q,p)=>{if(!s.alive[p])return;const g=glide(mem,'f'+p,q.x,q.y,dt);zxShadow(c,g.x+4,g.y+10,13,7,.18);arFishMe(c,g.x,g.y,q.a,t,p,1.1);
        if(p===me){c.strokeStyle='#fff';c.lineWidth=3;c.setLineDash([5,6]);c.lineDashOffset=-t*12;c.beginPath();c.arc(g.x,g.y,24,0,TAU);c.stroke();c.setLineDash([]);}label(c,p===me?'Du':nm(p),g.x,g.y-24,14,'#fff');});
      zxDraw(c,mem,dt,'fx');arHud(c,s,me,range(s.n).map(p=>Math.floor(s.alive[p]?s.t:s.dd[p])+' s'),20,400,s.alive);arCount(c,s,400,400);});}});
function arPiranhaSpawn(s,R){for(let k=0;k<30;k++){const e=R.int(4),u=R()*400,x=e<2?(e?392:8):u,y=e<2?u:(e===2?8:392);if(s.fh.every((q,p)=>!s.alive[p]||Math.hypot(q.x-x,q.y-y)>140)){s.pr.push([arR(x),arR(y),0,0]);return;}}}

// ================= Mistkaefer =================
const ARD={BUMP:[[82,200],[318,200]],WIN:3};
function arDReset(s){s.ball={x:200,y:200,vx:0,vy:0,r:28};s.bt=range(s.n).map(p=>{const m=range(s.n).filter(q=>team(q)===team(p)),ix=m.indexOf(p),x=200+(ix-(m.length-1)/2)*90;return{x,y:team(p)?90:310,vx:0,vy:0,a:team(p)?Math.PI/2:-Math.PI/2,fo:0,tf:6+p*1.7};});s.wait=1.6;s.pause=0;}
function arBeetle(c,x,y,a,p,ph,mv,dizzy,t){c.save();c.translate(x,y);c.rotate(a+Math.PI/2);const w=Math.sin(ph*1.6)*mv;
  c.strokeStyle=LINE;c.lineCap='round';for(let i=0;i<3;i++)for(const z of[-1,1]){const yy=-8+i*9,sw=Math.sin(ph*1.6+i*2+(z>0?Math.PI:0))*5*mv;c.lineWidth=7;c.beginPath();c.moveTo(z*9,yy);c.lineTo(z*(22+(i===1?3:0)),yy+sw+(i-1)*5);c.stroke();c.strokeStyle=shade(col(p),-.35);c.lineWidth=3;c.stroke();c.strokeStyle=LINE;}
  ell(c,0,-16,9,8,shade(col(p),-.3),3.5);for(const z of[-1,1]){c.beginPath();c.moveTo(z*4,-22);c.quadraticCurveTo(z*10,-30,z*14,-28+Math.sin(t*8+z)*2*mv);c.lineWidth=3;c.stroke();}
  ell(c,0,4,16,21,col(p),4.5);c.strokeStyle=shade(col(p),-.35);c.lineWidth=2.5;c.beginPath();c.moveTo(0,-15);c.lineTo(0,25);c.stroke();ell(c,-6,-4,4,7,shade(col(p),.35),0);
  if(dizzy){for(let i=0;i<3;i++){const q=t*7+i*2.1;stamp(c,'star',Math.cos(q)*16,-26+Math.sin(q)*5,13);}}c.restore();}
function arDBall(c,x,y,r,rot){c.save();c.translate(x,y);ell(c,0,0,r,r,'#4a2a18',5);c.save();c.rotate(rot);ell(c,0,0,r-3,r-3,'#6a3e24',0);c.fillStyle='#4a2a18';for(const[a,b,k]of[[-.3,-.4,.22],[.4,.2,.18],[-.1,.5,.16],[.5,-.5,.13]]){ell(c,a*r,b*r,r*k,r*k,'#4a2a18',0);}
  c.strokeStyle='#8a5a36';c.lineWidth=2.5;for(const[a,b]of[[-.6,.1],[.2,.6],[.6,-.2]]){c.beginPath();c.arc(a*r,b*r,r*.22,0,2);c.stroke();}c.restore();ell(c,-r*.35,-r*.4,r*.2,r*.14,'rgba(255,255,255,.3)',0);c.restore();}
G({id:'dung',n:'Mistkäfer',c:ACT,i:'i_dung',bg:'#8d4b2e',h:'Ihr spielt in zwei Teams um eine große Kugel. Steuere deinen Käfer mit dem Steuerkreuz und schiebe die Kugel über die obere Linie. Die Marienkäfer am Rand schleudern sie zurück. Schiebst du die Kugel, wirst du langsamer und wirst ab und zu schwindlig. Wer zuerst 3 Tore hat, gewinnt.',
  init(n){const s={n,turn:null,sc:[0,0],ev:[],eid:0,note:'Schiebe die Kugel nach oben!'};arDReset(s);return s;},
  score:(s,i)=>s.sc[team(i)],bot:(s,p,R)=>{const b=s.bt[p];if(!b)return[0,0,0];const tx=s.ball.x,ty=s.ball.y+(team(p)?-40:40),l=Math.hypot(tx-b.x,ty-b.y)||1;const f=team(p)?-1:1;return[f*(tx-b.x)/l,f*(ty-b.y)/l,0];},
  tick(s,dt,inp,R){if(s.end)return;if(s.pause>0){s.pause-=dt;if(s.pause<=0)arDReset(s);return;}if(s.wait>0){s.wait-=dt;return;}
    arSteps(dt,h=>{if(s.pause>0)return;const B=s.ball;let touch=Array(s.n).fill(false);
      s.bt.forEach((b,p)=>{let[ix,iy]=zxIn(inp[p]);if(team(p)){ix=-ix;iy=-iy;}
        const d0=Math.hypot(B.x-b.x,B.y-b.y),near=d0<B.r+24;if(near)b.tf-=h;if(b.tf<=0){b.fo=1;b.tf=7+R()*4;}b.fo=Math.max(0,b.fo-h);if(b.fo>0){const ox=ix;ix=-iy;iy=ox;}
        const sp=near?92:128;b.vx+=(ix*sp-b.vx)*Math.min(1,h*9);b.vy+=(iy*sp-b.vy)*Math.min(1,h*9);b.x=arCl(b.x+b.vx*h,16,384);b.y=arCl(b.y+b.vy*h,16,384);if(ix||iy)b.a=zxTurn(b.a,Math.atan2(b.vy,b.vx),Math.min(1,h*12));});
      for(const b of s.bt){const dx=B.x-b.x,dy=B.y-b.y,d=Math.hypot(dx,dy)||1,m=B.r+15;if(d<m){const nx=dx/d,ny=dy/d;B.x+=nx*(m-d)*.85;B.y+=ny*(m-d)*.85;b.x-=nx*(m-d)*.15;b.y-=ny*(m-d)*.15;const vr=(b.vx-B.vx)*nx+(b.vy-B.vy)*ny;if(vr>0){B.vx+=nx*vr*.55;B.vy+=ny*vr*.55;B.r=Math.min(40,B.r+vr*.0035);}}}
      for(let i=0;i<s.n;i++)for(let j=i+1;j<s.n;j++){const a=s.bt[i],b=s.bt[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>0&&d<28){const o=(28-d)/2;a.x-=dx/d*o;a.y-=dy/d*o;b.x+=dx/d*o;b.y+=dy/d*o;}}
      B.x+=B.vx*h;B.y+=B.vy*h;const k=Math.exp(-1.5*h);B.vx*=k;B.vy*=k;
      if(B.x<B.r){B.x=B.r;B.vx=Math.abs(B.vx)*.6;}if(B.x>400-B.r){B.x=400-B.r;B.vx=-Math.abs(B.vx)*.6;}
      for(const u of ARD.BUMP){const dx=B.x-u[0],dy=B.y-u[1],d=Math.hypot(dx,dy)||1;if(d<B.r+20){const nx=dx/d,ny=dy/d;B.x=u[0]+nx*(B.r+21);B.y=u[1]+ny*(B.r+21);const vn=B.vx*nx+B.vy*ny;B.vx+=nx*(Math.max(0,230-vn)),B.vy+=ny*(Math.max(0,230-vn));zxPush(s,'bp',0,u[0],u[1]);}}
      const sp=Math.hypot(B.vx,B.vy);if(sp>300){B.vx*=300/sp;B.vy*=300/sp;}
      const g=B.y<10?0:B.y>390?1:-1;if(g>=0){s.sc[g]++;s.pause=1.8;s.note=teamName(g)+(s.n>2?' treffen!':' trifft!');zxPush(s,'goal',g,B.x,B.y);if(s.sc[g]>=ARD.WIN)winTeam(s,g);}});
    const B=s.ball;for(const k of['x','y','vx','vy','r'])B[k]=arR(B[k]);for(const b of s.bt){b.x=arR(b.x);b.y=arR(b.y);b.vx=arR(b.vx);b.vy=arR(b.vy);b.a=arR(b.a,2);b.fo=arR(b.fo,2);b.tf=arR(b.tf,1);}},
  draw(r,s,me,act,mem,input){mem.s=s;const side=team(me)?'t':'b',mp=zxMap(side,1);
    stage(r,mem,{w:400,h:400,stick:true,hint:'Schiebe die Kugel über die obere Linie'},input,(c,dt,t)=>{const s=mem.s;c.clearRect(0,0,400,400);
      c.fillStyle='#8d4b2e';c.fillRect(0,0,400,400);for(let i=0;i<9;i++){c.globalAlpha=.25;ell(c,arH(i,1)*400,arH(i,2)*400,30+arH(i,3)*40,22+arH(i,3)*26,'#733b22',0);}c.globalAlpha=1;
      zxEach(mem,s,e=>{const[x,y]=mp.to(e.a,e.b);if(e.t==='goal'){zxBurst(mem,x,y,26,['#ffc629','#fff',teamCol(e.p)],260,{life:.9,r:7});zxText(mem,'TOR!',200,200,'#ffc629',52,'fx');}else{zxBurst(mem,x,y,8,['#ff5a4d','#fff'],140,{life:.4,r:4});mem.bw=.3;}});
      c.save();zxView(c,side,1);
      for(const[gy,tm]of[[0,0],[400,1]]){c.fillStyle=shade(teamCol(tm),-.05);c.globalAlpha=.4;c.fillRect(0,gy?386:0,400,14);c.globalAlpha=1;c.strokeStyle='#fff';c.lineWidth=4;c.setLineDash([14,10]);c.beginPath();c.moveTo(0,gy?386:14);c.lineTo(400,gy?386:14);c.stroke();c.setLineDash([]);}
      mem.bw=Math.max(0,(mem.bw||0)-dt);for(const u of ARD.BUMP){c.save();c.translate(u[0],u[1]);zxShadow(c,3,5,22,18,.25);const op=mem.bw>0?.8:.15;for(const z of[-1,1]){c.save();c.rotate(z*(.4+op));ell(c,z*10,-8,10,15,'#fff',3.5);c.restore();}ell(c,0,0,18,17,'#ff5a4d',4);c.fillStyle=LINE;for(const[a,b]of[[-7,-3],[7,-3],[0,7],[-4,-11],[5,-10]])ell(c,a,b,3,3,LINE);ell(c,0,-16,7,6,LINE);c.restore();}
      const B=s.ball,g=glide(mem,'ball',B.x+B.vx*.04,B.y+B.vy*.04,dt);mem.br=(mem.br||0)+(B.vx*dt+B.vy*dt)*.03;
      s.bt.forEach((b,p)=>{const q=glide(mem,'c'+p,b.x+b.vx*.04,b.y+b.vy*.04,dt);mem['z'+p]=[q.x,q.y,q.a,q.ph,q.mv];});
      const items=[{y:g.y,f:()=>{zxShadow(c,g.x+6,g.y+B.r*.7,B.r,B.r*.8,.3);arDBall(c,g.x,g.y,B.r,mem.br);}},...s.bt.map((b,p)=>({y:mem['z'+p][1],f:()=>{const z=mem['z'+p];zxShadow(c,z[0]+4,z[1]+6,16,20,.25);arBeetle(c,z[0],z[1],b.a,p,z[3],z[4],b.fo>0,t);}}))].sort((a,b)=>a.y-b.y);
      for(const it of items)it.f();
      c.restore();
      s.bt.forEach((b,p)=>{const z=mem['z'+p],[x,y]=mp.to(z[0],z[1]);label(c,p===me?'Du':nm(p),x,y-30,14,'#fff');});
      const A=team(me),sc=[s.sc[A],s.sc[1-A]];label(c,sc[0]+'',30,368,40,teamCol(A));label(c,sc[1]+'',30,40,40,teamCol(1-A));
      zxDraw(c,mem,dt,'fx');arCount(c,s,400,400);});}});

// ================= Farbschlacht =================
const ARPN={N:25,C:16,T:45};
function arPaintAt(a,x,y,r,p){const N=ARPN.N,C=ARPN.C;for(let j=Math.max(0,Math.floor((y-r)/C));j<=Math.min(N-1,Math.floor((y+r)/C));j++)for(let i=Math.max(0,Math.floor((x-r)/C));i<=Math.min(N-1,Math.floor((x+r)/C));i++)if(Math.hypot((i+.5)*C-x,(j+.5)*C-y)<=r)a[j*N+i]=p;}
function arPuDraw(c,ty,x,y,t){const k=1+Math.sin(t*5+x)*.06;c.save();c.translate(x,y);c.scale(k,k);ell(c,0,0,17,17,'#fff',4);
  if(ty===0){c.beginPath();c.moveTo(3,-11);c.lineTo(-7,2);c.lineTo(0,2);c.lineTo(-3,11);c.lineTo(8,-3);c.lineTo(1,-3);c.closePath();c.fillStyle='#ffc629';c.fill();c.lineWidth=2.5;c.strokeStyle=LINE;c.stroke();}
  else if(ty===1){c.strokeStyle=LINE;c.lineWidth=3.5;for(const z of[-1,1]){c.beginPath();c.moveTo(z*3,z*-3);c.lineTo(z*10,z*-10);c.moveTo(z*10,z*-4);c.lineTo(z*10,z*-10);c.lineTo(z*4,z*-10);c.stroke();}}
  else{ell(c,0,2,8,8,'#2a2f45',2.5);c.strokeStyle=LINE;c.lineWidth=3;c.beginPath();c.moveTo(3,-4);c.quadraticCurveTo(7,-10,11,-8);c.stroke();ell(c,11,-8,2.5,2.5,'#ff8a2e',0);}
  c.restore();}
G({id:'paint',n:'Farbschlacht',c:ACT,i:'i_paint',bg:'#e2574c',h:'Steuere deine Farbrolle mit dem Steuerkreuz und male die Fläche in deiner Farbe an. Du malst auch über fremde Farbe. Sammle Blitz für Tempo, Pfeile für eine breitere Rolle und Bomben für einen großen Farbklecks. Nach 45 Sekunden gewinnt, wer die größte Fläche hat.',
  init(n){const sp=[[60,60],[340,340],[340,60],[60,340]];return{n,turn:null,wait:2.2,left:ARPN.T,ts:3,pid:0,g:'.'.repeat(ARPN.N*ARPN.N),sc:Array(n).fill(0),ev:[],eid:0,note:'Male alles an!',
    r:range(n).map(p=>({x:sp[p][0],y:sp[p][1],vx:0,vy:0,a:p%2?Math.PI/2:-Math.PI/2,sp:0,bg:0})),pu:[]};},
  score:(s,i)=>Math.round(s.sc[i]/ARPN.N/ARPN.N*100)+'%',bot:(s,p,R)=>{const q=s.r[p],a=(s.bt=s.bt||[])[p]=s.bt[p]==null||R()<.05?R()*TAU:s.bt[p];return[Math.cos(a),Math.sin(a),0];},
  tick(s,dt,inp,R){if(s.end)return;if(s.wait>0){s.wait-=dt;return;}s.left=arR(s.left-dt,2);
    const a=s.g.split('');
    arSteps(dt,h=>{s.ts-=h;if(s.ts<=0&&s.pu.length<2){s.ts=4.5;s.pu.push([30+R.int(340),30+R.int(340),R.int(3),++s.pid]);}
      s.r.forEach((q,p)=>{q.sp=Math.max(0,q.sp-h);q.bg=Math.max(0,q.bg-h);const[ix,iy]=zxIn(inp[p]),sp=q.sp>0?175:110;q.vx+=(ix*sp-q.vx)*Math.min(1,h*10);q.vy+=(iy*sp-q.vy)*Math.min(1,h*10);q.x=arCl(q.x+q.vx*h,8,392);q.y=arCl(q.y+q.vy*h,8,392);if(ix||iy)q.a=zxTurn(q.a,Math.atan2(q.vy,q.vx),Math.min(1,h*10));
        arPaintAt(a,q.x,q.y,q.bg>0?40:27,p);
        s.pu=s.pu.filter(u=>{if(Math.hypot(u[0]-q.x,u[1]-q.y)<26){if(u[2]===0)q.sp=6;else if(u[2]===1)q.bg=7;else{arPaintAt(a,u[0],u[1],72,p);}zxPush(s,'pu'+u[2],p,u[0],u[1]);return false;}return true;});});});
    s.g=a.join('');s.sc=range(s.n).map(p=>{let k=0;const ch=String(p);for(const x of a)if(x===ch)k++;return k;});
    for(const q of s.r){q.x=arR(q.x);q.y=arR(q.y);q.vx=arR(q.vx);q.vy=arR(q.vy);q.a=arR(q.a,2);q.sp=arR(q.sp,1);q.bg=arR(q.bg,1);}
    if(s.left<=0){s.left=0;winBest(s,s.sc);}},
  draw(r,s,me,act,mem,input){mem.s=s;
    stage(r,mem,{w:400,h:400,stick:true,hint:'Steuerkreuz ziehen und alles anmalen'},input,(c,dt,t)=>{const s=mem.s,N=ARPN.N,C=ARPN.C;c.clearRect(0,0,400,400);
      c.fillStyle='#f4eeeb';c.fillRect(0,0,400,400);
      for(let j=0;j<N;j++)for(let i=0;i<N;i++){const v=s.g[j*N+i];if(v!=='.'){c.fillStyle=col(+v);c.fillRect(i*C-.4,j*C-.4,C+.8,C+.8);}}
      c.strokeStyle='rgba(0,0,0,.1)';c.lineWidth=2;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const v=s.g[j*N+i];if(i<N-1&&s.g[j*N+i+1]!==v){c.beginPath();c.moveTo((i+1)*C,j*C);c.lineTo((i+1)*C,(j+1)*C);c.stroke();}if(j<N-1&&s.g[(j+1)*N+i]!==v){c.beginPath();c.moveTo(i*C,(j+1)*C);c.lineTo((i+1)*C,(j+1)*C);c.stroke();}}
      zxEach(mem,s,e=>{zxBurst(mem,e.a,e.b,e.t==='pu2'?30:14,[col(e.p),'#fff'],e.t==='pu2'?320:200,{life:.6,r:6});});
      for(const u of s.pu)arPuDraw(c,u[2],u[0],u[1],t);
      s.r.forEach((q,p)=>{const g=glide(mem,'r'+p,q.x,q.y,dt),rr=q.bg>0?40:27;c.save();c.translate(g.x,g.y);c.rotate(g.a);zxShadow(c,5,6,rr*.5,rr,.22);
        c.strokeStyle=LINE;c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(-8,0);c.lineTo(-30,0);c.stroke();c.strokeStyle='#8f9bb5';c.lineWidth=4;c.stroke();box(c,-40,-6,14,12,5,shade(col(p),-.3),3.5);
        box(c,-9,-rr,18,rr*2,8,col(p),4.5);c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=3;c.beginPath();c.moveTo(-3,-rr+6);c.lineTo(-3,rr-6);c.stroke();
        if(q.sp>0){c.strokeStyle='#ffc629';c.lineWidth=3;for(let i=-1;i<=1;i++){c.beginPath();c.moveTo(-50,i*10);c.lineTo(-64-Math.sin(t*30+i)*6,i*10);c.stroke();}}c.restore();
        if(p===me){c.strokeStyle=LINE;c.lineWidth=3.5;c.setLineDash([5,6]);c.lineDashOffset=-t*12;c.beginPath();c.arc(g.x,g.y,rr+8,0,TAU);c.stroke();c.setLineDash([]);}});
      zxDraw(c,mem,dt,'fx');arHud(c,s,me,s.sc.map(v=>Math.round(v/N/N*100)+'%'),20,400);label(c,Math.ceil(s.left)+'',368,56,26,'#fff');arCount(c,s,400,400);});}});

// ================= Piratenschiffe =================
const ARPI={HP:3,SW:46,V:28,BR:9,CORN:[[6,6],[394,6],[6,394],[394,394]],ROT:{b:0,t:Math.PI,l:Math.PI/2,r:-Math.PI/2}};
// Welt <-> Kante: u laeuft entlang der Kante (wie auf dem eigenen Bildschirm von links nach rechts), v ist der Abstand zur Kante
const arUV={b:(x,y)=>[x,400-y],t:(x,y)=>[400-x,y],l:(x,y)=>[y,x],r:(x,y)=>[400-y,400-x]};
const arXY={b:(u,v)=>[u,400-v],t:(u,v)=>[400-u,v],l:(u,v)=>[v,u],r:(u,v)=>[400-v,400-u]};
function arPShip(c,p,hp,hurt,t){ // Schiff zeigt nach oben, Kante liegt unten
  c.save();zxShadow(c,6,8,30,34,.28);
  c.beginPath();c.moveTo(0,-36);c.quadraticCurveTo(26,-20,22,14);c.quadraticCurveTo(18,34,0,36);c.quadraticCurveTo(-18,34,-22,14);c.quadraticCurveTo(-26,-20,0,-36);c.closePath();c.fillStyle=hurt>0?'#e2574c':'#a8572f';c.fill();c.lineWidth=4.5;c.strokeStyle=LINE;c.stroke();
  c.beginPath();c.moveTo(0,-28);c.quadraticCurveTo(17,-16,15,12);c.quadraticCurveTo(12,28,0,29);c.quadraticCurveTo(-12,28,-15,12);c.quadraticCurveTo(-17,-16,0,-28);c.closePath();c.fillStyle='#c8794a';c.fill();
  c.strokeStyle='rgba(90,40,20,.5)';c.lineWidth=2;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*6,-18+Math.abs(i)*5);c.lineTo(i*6,24-Math.abs(i)*4);c.stroke();}
  for(const z of[-1,1]){ell(c,z*17,2,4.5,4.5,'#2a2f45',2.5);}
  box(c,-19,-5,38,9,4,'#f4f6fa',3.5);box(c,-19,-5,14,9,4,col(p),0);box(c,5,-5,14,9,4,col(p),0);ell(c,0,0,7,7,'#6b4226',3.5);
  for(let i=0;i<ARPI.HP;i++)ell(c,(i-(ARPI.HP-1)/2)*11,19,4.2,4.2,i<hp?'#ffc629':'#5a4a40',2.5);
  c.restore();}
G({id:'pirates',n:'Piratenschiffe',c:ACT,i:'i_pirates',bg:'#1d3a5f',h:'Jedes Schiff liegt an einer Seite. Ziehe den Finger hin und her, dann fährt dein Schiff mit. Aus den Ecken feuern Kanonen, halte die Kugeln mit deinem Schild ab. Kommt eine Kugel durch, verliert dein Schiff ein Leben. Wer als Letzter übrig ist, gewinnt.',
  init(n){const sd=range(n).map(p=>arSide(p,n));return{n,turn:null,t:0,wait:2.2,ts:.8,bid:0,sh:range(n).map(()=>({u:200,hp:ARPI.HP,hit:0})),alive:Array(n).fill(true),dd:Array(n).fill(0),bl:[],ev:[],eid:0,note:'Schild hoch!'};},
  score:(s,i)=>s.sh[i].hp,bot:(s,p,R)=>{const sd=arSide(p,s.n);let b=null,bv=1e9;for(const q of s.bl){const[u,v]=arUV[sd](q[0],q[1]);if(v<bv&&q[3]!==undefined){bv=v;b=u;}}return[b==null?200:b+(R()-.5)*30];},
  tick(s,dt,inp,R){if(s.end)return;if(s.wait>0){s.wait-=dt;return;}s.t=arR(s.t+dt,2);
    const sides=range(s.n).map(p=>arSide(p,s.n)),mx=Math.min(6,2+Math.floor(s.t/14)),spd=Math.min(270,140+s.t*2.2);
    arSteps(dt,h=>{s.ts-=h;if(s.ts<=0){s.ts=2;if(s.bl.length<mx){const c0=ARPI.CORN[R.int(4)],tx=120+R()*160,ty=120+R()*160,a=Math.atan2(ty-c0[1],tx-c0[0]);s.bl.push([c0[0],c0[1],Math.cos(a)*spd,Math.sin(a)*spd,-1,++s.bid]);zxPush(s,'fire',0,c0[0],c0[1]);}}
      s.sh.forEach((q,p)=>{if(!s.alive[p])return;const tg=arCl(arIn(inp[p],1)[0]||200,ARPI.SW+8,392-ARPI.SW),d=tg-q.u;q.u+=arCl(d,-260*h,260*h);q.hit=Math.max(0,q.hit-h);});
      for(const b of s.bl){b[0]+=b[2]*h;b[1]+=b[3]*h;b.dead=0;
        if(b[0]<ARPI.BR&&b[2]<0&&!sides.some((sd,p)=>sd==='l'&&s.alive[p])){b[0]=ARPI.BR;b[2]=-b[2];}if(b[0]>400-ARPI.BR&&b[2]>0&&!sides.some((sd,p)=>sd==='r'&&s.alive[p])){b[0]=400-ARPI.BR;b[2]=-b[2];}
        if(b[1]<ARPI.BR&&b[3]<0&&!sides.some((sd,p)=>sd==='t'&&s.alive[p])){b[1]=ARPI.BR;b[3]=-b[3];}if(b[1]>400-ARPI.BR&&b[3]>0&&!sides.some((sd,p)=>sd==='b'&&s.alive[p])){b[1]=400-ARPI.BR;b[3]=-b[3];}
        for(let p=0;p<s.n;p++){if(!s.alive[p])continue;const sd=sides[p],[u,v]=arUV[sd](b[0],b[1]);
          const du=sd==='b'?b[2]:sd==='t'?-b[2]:sd==='l'?b[3]:-b[3],dv=sd==='b'?-b[3]:sd==='t'?b[3]:sd==='l'?b[2]:-b[2];
          if(dv<0&&v<ARPI.BR+30){if(Math.abs(u-s.sh[p].u)<ARPI.SW+ARPI.BR*.5&&v>ARPI.BR+12){const nv=Math.min(320,-dv*1.05+6),nu=du+(u-s.sh[p].u)/ARPI.SW*75;
              const[vx,vy]=sd==='b'?[nu,-nv]:sd==='t'?[-nu,nv]:sd==='l'?[nv,nu]:[-nv,-nu];b[2]=vx;b[3]=vy;b[4]=p;const[wx,wy]=arXY[sd](u,ARPI.BR+31);b[0]=wx;b[1]=wy;zxPush(s,'blk',p,b[0],b[1]);}
            else if(v<=ARPI.BR){s.sh[p].hp--;s.sh[p].hit=.5;b.dead=1;zxPush(s,'hit',p,b[0],b[1]);if(s.sh[p].hp<=0){s.alive[p]=false;s.dd[p]=s.t;}}}}}
      s.bl=s.bl.filter(b=>!b.dead);
      const left=range(s.n).filter(p=>s.alive[p]);if(left.length<=1&&!s.end){const m=Math.max(...s.dd);s.end={w:left.length?left:range(s.n).filter(p=>s.dd[p]===m),t:range(s.n).map(p=>nm(p)+': '+Math.max(0,s.sh[p].hp)+' Leben').join(' · ')};}});
    for(const b of s.bl)for(let i=0;i<4;i++)b[i]=arR(b[i]);for(const q of s.sh)q.u=arR(q.u);s.note=s.alive.filter(a=>a).length+' Schiffe im Rennen';},
  draw(r,s,me,act,mem,input){mem.s=s;const side=arSide(me,s.n),mp=zxMap(side,1);let last=0;mem.tx=mem.tx==null?200:mem.tx;
    const put=x=>{mem.tx=x;const now=performance.now();if(now-last>45){last=now;input([+x.toFixed(1)]);}};
    stage(r,mem,{w:400,h:400,down:x=>{mem.down=1;put(x);},move:(x)=>{if(mem.down)put(x);},up:()=>{mem.down=0;input([+mem.tx.toFixed(1)]);},hint:'Finger hin und her ziehen: Schild vor die Kugeln'},input,(c,dt,t)=>{const s=mem.s;c.clearRect(0,0,400,400);
      c.fillStyle='#24507f';c.fillRect(0,0,400,400);c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=3;for(let i=0;i<9;i++){const x=arH(i,1)*400,y=(arH(i,2)*400+t*6)%400;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+14,y-7,x+28,y);c.quadraticCurveTo(x+42,y+7,x+56,y);c.stroke();}
      zxEach(mem,s,e=>{const[x,y]=mp.to(e.a,e.b);if(e.t==='blk'){zxBurst(mem,x,y,8,['#fff','#9fd4f0'],150,{life:.4,r:4});}else if(e.t==='hit'){zxBurst(mem,x,y,20,['#ff8a2e','#ffc629','#fff'],230,{life:.7,r:6});zxText(mem,'Treffer!',x,y-16,'#fff',24,'fx');}});
      c.save();zxView(c,side,1);
      for(const co of ARPI.CORN){c.save();c.translate(co[0],co[1]);c.rotate(Math.atan2(200-co[1],200-co[0]));box(c,-4,-9,26,18,5,'#3a4056',4);ell(c,-3,0,13,13,'#2a2f45',4);c.restore();}
      const ship=p=>{const sd=arSide(p,s.n),q=s.sh[p],g=glide(mem,'u'+p,q.u,0,dt),[x,y]=arXY[sd](g.x,26);if(!s.alive[p]){c.globalAlpha=.3;}
        c.save();c.translate(x,y);c.rotate(ARPI.ROT[sd]);arPShip(c,p,Math.max(0,q.hp),q.hit,t);
        if(s.alive[p]){c.beginPath();c.arc(0,30,ARPI.SW+22,-Math.PI/2-1.02,-Math.PI/2+1.02);c.lineCap='round';c.strokeStyle=LINE;c.lineWidth=14;c.stroke();c.strokeStyle=col(p);c.lineWidth=8;c.stroke();c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=2.5;c.beginPath();c.arc(0,30,ARPI.SW+22,-Math.PI/2-.8,-Math.PI/2-.2);c.stroke();}
        c.restore();c.globalAlpha=1;};
      for(let p=0;p<s.n;p++)ship(p);
      s.bl.forEach(b=>{const g=glide(mem,'c'+b[5],b[0]+b[2]*.04,b[1]+b[3]*.04,dt);zxShadow(c,g.x+3,g.y+5,9,7,.3);ell(c,g.x,g.y,ARPI.BR,ARPI.BR,b[4]>=0?shade(col(b[4]),-.55):'#2a2f45',3.5);ell(c,g.x-3,g.y-3,3,2.5,'rgba(255,255,255,.7)',0);});
      c.restore();
      arHud(c,s,me,s.sh.map(q=>Math.max(0,q.hp)+' Leben'),20,400,s.alive);zxDraw(c,mem,dt,'fx');arCount(c,s,400,400);});}});
