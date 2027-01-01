'use strict';
// Duell-Spiele: Haende, Seil, Hammer, Holz, Pop It, Sushi, Kreisel, Disco, Rechnen (Gastgeber rechnet, Helfer zx* aus action.js)
const DUW=400;
document.head.append(el('style',null,`.du-b{touch-action:none;height:96px;font-size:32px;color:#fff;paint-order:stroke;-webkit-text-stroke:5px var(--ink)}.du-b:disabled{opacity:.5}
.du-row{display:grid;gap:8px;margin-top:10px}.du-row button{height:96px;padding:0;display:grid;place-items:center;touch-action:none;position:relative}.du-row canvas{width:70px;height:70px;pointer-events:none}
.du-row button.on{transform:scale(.94);box-shadow:inset 0 0 0 5px var(--ink)}.du-ans{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}.du-ans button{height:92px;font-size:42px;touch-action:none;color:var(--ink)}
.du-ans button:disabled{opacity:1}.du-ans button.off{opacity:.45}.du-ans button.bad{opacity:.35}.du-ans button.ok{background:#35b56a;color:#fff}`));
const duBtn=(t,color,fn)=>el('button',{class:'big du-b',style:'background:'+color,onpointerdown:e=>{e.preventDefault();fn(e);}},t);
const duCl=(a,lo,hi)=>Math.max(lo,Math.min(hi,a));
const duNum=(v,d)=>Number.isFinite(+v)?+v:(d||0);
// Spielstand gross in die Ecke
function duScore(c,v,x,y,color,size){c.globalAlpha=.9;label(c,String(v),x,y,size||46,color,6);c.globalAlpha=1;}
// Zacken-Stern (Treffer)
function duStar(c,x,y,r,f,rot,sp){c.save();c.translate(x,y);c.rotate(rot||0);c.beginPath();const n=sp||9;for(let i=0;i<n*2;i++){const a=i*Math.PI/n,q=i%2?r*.55:r;c[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q);}c.closePath();c.fillStyle=f;c.fill();c.lineWidth=4;c.strokeStyle=LINE;c.stroke();c.restore();}
// ---------- Symbole fuer das Menue
const duOpen='<rect x="28" y="46" width="44" height="40" rx="13" fill="#fff"/><rect x="28" y="16" width="10.500" height="44" rx="5" fill="#fff"/><rect x="39.500" y="8" width="10.500" height="52" rx="5" fill="#fff"/><rect x="51" y="11" width="10.500" height="50" rx="5" fill="#fff"/><rect x="62" y="19" width="10" height="42" rx="5" fill="#fff"/><rect x="12" y="50" width="30" height="13" rx="6.500" fill="#fff" transform="rotate(38 27 56)"/>';
const duFistA='<rect x="20" y="30" width="60" height="56" rx="18" fill="#fff"/><circle cx="31" cy="30" r="9" fill="#fff"/><circle cx="45" cy="28" r="9" fill="#fff"/><circle cx="59" cy="28" r="9" fill="#fff"/><circle cx="72" cy="31" r="9" fill="#fff"/><rect x="24" y="58" width="44" height="17" rx="8.500" fill="#fff" transform="rotate(-8 46 66)"/>';
Object.assign(ART,{
i_redhands:()=>`<path d="M30 6l8 16 16-6-4 17 18 3-14 11 14 14-19-1 2 18-15-11-10 15-4-18-18 4 10-15L4 44l19-3-3-19z" fill="#ff5a4f" transform="translate(6 4) scale(.8)"/><g transform="translate(-6 -4) rotate(-28 40 60) scale(.74)">${duOpen}</g><g transform="translate(40 26) rotate(152 40 50) scale(.62)">${duOpen}</g>`,
i_rps:()=>`<g transform="translate(-8 -4) rotate(-18 40 60) scale(.66)">${duFistA}</g><g transform="translate(34 30) rotate(26 50 50) scale(.62)"><rect x="24" y="50" width="52" height="40" rx="14" fill="#fff"/><rect x="28" y="6" width="14" height="52" rx="7" fill="#fff" transform="rotate(-10 35 50)"/><rect x="50" y="8" width="14" height="50" rx="7" fill="#fff" transform="rotate(12 57 50)"/><circle cx="58" cy="62" r="9" fill="#fff"/><circle cx="70" cy="62" r="9" fill="#fff"/></g>`,
i_rope:()=>`<path d="M14 18L86 82" stroke="#ff9a2e" stroke-width="10" stroke-linecap="round"/><path d="M26 30l8 3M40 42l8 3M54 54l8 3M68 66l8 3" stroke="#c4823a" stroke-width="4" stroke-linecap="round"/><path d="M50 50V22l20 7-20 7z" fill="#ffc629"/><circle cx="20" cy="22" r="13" fill="#2f9bf2"/><circle cx="18" cy="20" r="7" fill="#ffd0a0"/><circle cx="80" cy="78" r="13" fill="#f0483e"/><circle cx="82" cy="80" r="7" fill="#ffd0a0"/>`,
i_hammer:()=>`<rect x="56" y="10" width="28" height="78" rx="6" fill="#ffd23a"/><path d="M62 24h10M62 40h10M62 56h10M62 72h10" stroke="#b47a08" stroke-width="4" stroke-linecap="round"/><rect x="50" y="84" width="40" height="10" rx="4" fill="#4a4e5e"/><path d="M14 80L46 40" stroke="#b57a43" stroke-width="9" stroke-linecap="round"/><rect x="26" y="14" width="34" height="44" rx="8" fill="#5a6072" transform="rotate(38 43 36)"/>${HL('M28 26l16-4')}`,
i_lumber:()=>`<rect x="32" y="8" width="26" height="82" rx="6" fill="#a26a40"/><path d="M58 20h-2c14-2 26 0 34-8" stroke="#8d5732" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="82" cy="16" r="12" fill="#5cbf4a"/><circle cx="90" cy="26" r="8" fill="#4aa63a"/><path d="M32 56c-12 0-22 4-26 8" stroke="#8d5732" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="10" cy="60" r="11" fill="#5cbf4a"/><rect x="62" y="58" width="8" height="34" rx="4" fill="#a26a40" transform="rotate(-18 66 75)"/><path d="M62 56l22-10 6 14-22 10z" fill="#dfe6ee" transform="rotate(-10 72 58)"/>`,
i_popit:()=>`<rect x="6" y="6" width="88" height="88" rx="20" fill="#8d5cb8"/>${[[26,26,'#ff8fbd'],[50,26,'#34c7f5'],[74,26,'#5fc85a'],[26,50,'#34c7f5'],[50,50,'#5fc85a'],[74,50,'#ffa53a'],[26,74,'#5fc85a'],[50,74,'#ffa53a'],[74,74,'#ff6b5e']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="10" fill="${c}"/><circle cx="${x-3}" cy="${y-3}" r="3.500" fill="#fff" opacity=".8"/>`).join('')}`,
i_sushi:()=>`<rect x="2" y="60" width="96" height="32" rx="6" fill="#c9302f"/><path d="M2 72h96" stroke="#8c1f1e" stroke-width="5"/><rect x="18" y="46" width="52" height="22" rx="11" fill="#fff"/><rect x="14" y="32" width="60" height="22" rx="11" fill="#ff8a3d"/><path d="M28 36l8 10M42 36l8 10M56 36l8 10" stroke="#ffe0b8" stroke-width="4" stroke-linecap="round"/><path d="M34 2l16 40M82 2L58 40" stroke="#2f9bf2" stroke-width="7" stroke-linecap="round"/><path d="M82 2L58 40" stroke="#ff6b5e" stroke-width="7" stroke-linecap="round"/>`,
i_beyblade:()=>`<path d="${Array.from({length:24},(_,i)=>{const a=i*Math.PI/12,q=i%2?34:46;return(i?'L':'M')+(50+Math.cos(a)*q).toFixed(1)+' '+(50+Math.sin(a)*q).toFixed(1);}).join('')}Z" fill="#20232f"/><circle cx="50" cy="50" r="31" fill="#1d9fd6"/><circle cx="50" cy="50" r="22" fill="#34c7f5"/><circle cx="50" cy="50" r="10" fill="#20232f"/><circle cx="50" cy="50" r="4" fill="#fff"/><path d="M30 38a24 24 0 0 1 14-10" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>`,
i_disco:()=>`<circle cx="22" cy="24" r="14" fill="#5a2a6e"/><circle cx="82" cy="60" r="10" fill="#5a2a6e"/><rect x="28" y="54" width="44" height="38" rx="12" fill="#1d9fd6"/><rect x="45" y="54" width="10" height="26" rx="3" fill="#fff"/><path d="M30 60L12 36M70 60l18-22" stroke="#1d9fd6" stroke-width="11" stroke-linecap="round"/><circle cx="50" cy="36" r="21" fill="#f5c79d"/><path d="M28 34c-2-18 10-24 26-22 12 0 20 8 19 22-5-10-12-14-22-13-10 0-18 5-23 13z" fill="#20232f"/><path d="M40 38h6M54 38h6" stroke="#14161f" stroke-width="3.500" stroke-linecap="round"/>`,
i_math:()=>`<path d="M18 40c0-14 10-22 24-22s24 8 24 20c0 14-14 16-18 28" stroke="#ffc629" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="46" cy="84" r="8" fill="#ffc629"/><path d="M70 22l20 20M90 22L70 42" stroke="#ff6b5e" stroke-width="9" stroke-linecap="round"/><path d="M70 64h20M70 80h20" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`});

// ---------- Haende (zeigen nach oben, Mass 100 Einheiten)
const duHandParts={
 open:[c=>{c.beginPath();c.roundRect(-27,-8,54,52,17);},...[0,1,2,3].map(i=>c=>{const t=[-46,-56,-52,-42][i];c.beginPath();c.roundRect(-26+i*13.6,t,12.6,-2-t,6.3);}),c=>{c.save();c.translate(-22,24);c.rotate(.95);c.beginPath();c.roundRect(-32,-7.5,40,15,7.5);c.restore();}],
 fist:[c=>{c.beginPath();c.roundRect(-30,-20,60,62,20);},...[0,1,2,3].map(i=>c=>{c.beginPath();c.arc(-21+i*14,-20,9.5,0,TAU);}),c=>{c.save();c.translate(-2,20);c.rotate(-.18);c.beginPath();c.roundRect(-28,-8,48,17,8.5);c.restore();}],
 peace:[c=>{c.beginPath();c.roundRect(-30,-8,60,52,19);},c=>{c.save();c.translate(-10,-4);c.rotate(-.2);c.beginPath();c.roundRect(-6.5,-52,13,56,6.5);c.restore();},c=>{c.save();c.translate(10,-4);c.rotate(.22);c.beginPath();c.roundRect(-6.5,-50,13,54,6.5);c.restore();},
  ...[0,1].map(i=>c=>{c.beginPath();c.arc(16+i*12,-4,8.5,0,TAU);}),c=>{c.beginPath();c.roundRect(-26,22,44,18,9);}]};
function duHand(c,x,y,rot,S,pose,o){o=o||{};const k=S/100;c.save();c.translate(x,y);c.rotate(rot||0);c.scale(k,k);
  if(o.shadow!==0){c.save();c.translate(10,14);c.globalAlpha*=.22;for(const p of duHandParts[pose]){p(c);c.fillStyle='#000';c.fill();c.lineWidth=9;c.strokeStyle='#000';c.stroke();}c.restore();}
  c.lineJoin='round';for(const p of duHandParts[pose]){p(c);c.fillStyle=LINE;c.fill();c.lineWidth=10;c.strokeStyle=LINE;c.stroke();}
  for(const p of duHandParts[pose]){p(c);c.fillStyle=o.fill||'#fff';c.fill();}
  if(pose!=='open'){const P=duHandParts[pose];P[P.length-1](c);c.strokeStyle=o.line||'#c9cfdf';c.lineWidth=3.5;c.stroke();}
  c.strokeStyle=o.line||'#c9cfdf';c.lineWidth=3;c.lineCap='round';c.beginPath();
  if(pose==='open'){for(const i of[1,2,3]){c.moveTo(-26+i*13.6-.5,-8);c.lineTo(-26+i*13.6-.5,-36);}c.moveTo(-18,22);c.lineTo(-4,30);}
  else if(pose==='fist'){c.moveTo(-28,19);c.lineTo(-18,17);c.moveTo(-22,-2);c.lineTo(-22,8);c.moveTo(-8,-2);c.lineTo(-8,8);c.moveTo(6,-2);c.lineTo(6,8);c.moveTo(20,-2);c.lineTo(20,8);}
  else{c.moveTo(-18,22);c.lineTo(-4,30);c.moveTo(16,4);c.lineTo(16,14);c.moveTo(28,4);c.lineTo(28,14);}
  c.stroke();
  if(o.red){const n=o.red,r=Math.min(24,9+n*4);c.globalAlpha=.92;c.fillStyle='#f0483e';for(const[dx,dy,q]of[[0,16,1],[-14,0,.55],[15,-4,.5],[-8,32,.4],[12,30,.45]]){if(q<=Math.min(1,n/2+.2)){c.beginPath();c.arc(dx,dy,r*q,0,TAU);c.fill();}}c.globalAlpha=1;}
  c.restore();}
// ---------- Haendeklatschen: einer schlaegt, der andere zieht die Hand weg
function duRhStart(s,R){s.ph='w';s.tm=0;s.w=+(1.1+R()*1.4).toFixed(2);s.ok=0;s.ts=-9;s.dg=-9;s.r=-1;}
G({id:'redhands',n:'Händeklatschen',c:ACT,i:'i_redhands',bg:'#8e59a6',h:'Ein Team schlägt zu, das andere zieht die Hand weg. Zuschlagen: tippe, sobald dein Pfeil leuchtet. Wegziehen: tippe, sobald die Hand losfliegt. Zu früh weggezogen gilt nicht, danach ist deine Hand kurz gesperrt. Nach jedem Schlag tauschen die Teams. Wer zuerst 5 Treffer hat, gewinnt. Zu dritt oder viert spielt ihr in Teams.',
  init(n,R){const s={n,sc:[0,0],at:0,k:1};duRhStart(s,R);return s;},score:(s,i)=>s.sc[team(i)],
  act(s,p,a,R){if(s.end||!a||!Number.isInteger(p)||p<0||p>=s.n)return;const at=team(p)===s.at;
    if(a.t==='hit'){if(at&&s.ph==='w'&&s.ok){s.ph='s';s.ts=+s.tm.toFixed(2);zxPush(s,'go',p,0,s.k);}}
    else if(a.t==='dodge'){if(!at&&(s.ph==='w'||s.ph==='s')&&s.tm>=s.dg+1){s.dg=+s.tm.toFixed(2);}}},
  tick(s,dt,inp,R){if(s.end)return;s.tm=+(s.tm+dt).toFixed(3);const fl=Math.max(.34,.56-.03*(s.sc[0]+s.sc[1]));s.fl=+fl.toFixed(2);
    if(s.ph==='w'){if(!s.ok&&s.tm>=s.w)s.ok=1;if(s.tm>s.w+7){s.ph='s';s.ts=+s.tm.toFixed(2);}s.note=s.ok?(teamName(s.at)+(s.n>2?' schlagen zu':' schlägt zu')):'Achtung …';}
    else if(s.ph==='s'){s.note='Jetzt!';if(s.tm>=s.ts+fl+.12){const away=s.dg>=s.ts&&s.dg<=s.ts+fl+.12;s.r=away?0:1;s.ph='r';s.tm=0;if(!away){s.sc[s.at]++;zxPush(s,'hit',s.at,0,s.k);}else zxPush(s,'miss',s.at,0,s.k);s.note=away?'Weggezogen!':'Treffer!';}}
    else if(s.ph==='r'&&s.tm>1.3){if(s.sc[s.at]>=5)return winTeam(s,s.at);s.at=1-s.at;s.k++;duRhStart(s,R);}},
  draw(r,s,me,act,mem,input){mem.s=s;mem.act=act;mem.me=me;const mt=team(me);
    const go=()=>{const s=mem.s,now=performance.now();if(s.end)return;const at=team(mem.me)===s.at;
      if(at){if(s.ph==='w'&&s.ok&&!mem.tsL){mem.tsL=now;mem.act({t:'hit'});}}
      else if((s.ph==='w'||s.ph==='s')&&s.tm>=s.dg+1&&now>(mem.dgL||0)+1000){mem.dgL=now;mem.act({t:'dodge'});}};
    stage(r,mem,{w:DUW,h:560,down:go},input,(c,dt,t)=>{const s=mem.s,now=performance.now();c.clearRect(0,0,DUW,560);c.fillStyle='#8e59a6';c.fillRect(0,0,DUW,560);
      if(s.k!==mem.k){mem.k=s.k;mem.tsL=0;mem.dgT=0;mem.tsT=0;mem.done=0;}
      if(s.ts>=0&&s.ph!=='w'&&!mem.tsT)mem.tsT=mem.tsL||now;if(s.ph==='w'){mem.tsT=0;}
      if(s.dg>=0&&s.dg!==mem.dgS){mem.dgS=s.dg;if(team(me)===s.at||!mem.dgL||now-mem.dgL>700)mem.dgT=now;}
      if(mem.dgL&&now-mem.dgL<80)mem.dgT=mem.dgL;
      zxEach(mem,s,e=>{if(e.t==='hit'){mem.shake=.3;const q=[200,282];zxBurst(mem,q[0],q[1],22,['#fff','#ffc629','#f0483e'],280,{life:.7,r:6});zxText(mem,'KLATSCH!',200,282,'#ffc629',46,'fs');}else if(e.t==='miss')zxText(mem,'Daneben!',200,282,'#fff',40,'fs');});
      mem.shake=Math.max(0,(mem.shake||0)-dt);
      c.save();if(mem.shake>0)c.translate((Math.random()-.5)*16*mem.shake*3,(Math.random()-.5)*16*mem.shake*3);
      // dunkle Streifen im Hintergrund
      c.fillStyle='rgba(0,0,0,.09)';c.beginPath();c.moveTo(0,140);c.lineTo(DUW,30);c.lineTo(DUW,120);c.lineTo(0,250);c.fill();c.beginPath();c.moveTo(0,420);c.lineTo(DUW,330);c.lineTo(DUW,400);c.lineTo(0,500);c.fill();
      c.translate(200,282);c.rotate(-.42);
      // Stange
      const mine=teamCol(mt),opp=teamCol(1-mt);c.globalAlpha=.25;box(c,-4,-302,34,620,12,'#000');c.globalAlpha=1;
      box(c,-17,-310,34,310,12,opp,4.5);box(c,-17,0,34,310,12,mine,4.5);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(-9,-300,6,290);c.fillRect(-9,10,6,290);
      // Rollen
      const atMine=s.at===mt,sg=atMine?1:-1,flight=s.fl||.56;let u=0;
      if(s.ph==='s'||s.ph==='r'){const tt=(now-(mem.tsT||now))/1000;u=s.ph==='r'?1:zxOut(Math.min(1,tt/flight));}
      const aHome=200;
      // Abwehrhand
      let away=0;if(mem.dgT){const q=(now-mem.dgT)/1000;away=q<.6?Math.sin(Math.min(1,q/.18)*Math.PI/2)*(q>.42?1-(q-.42)/.18:1):0;}
      if(s.ph==='r'&&s.r===1)away=0;if(s.ph==='r'&&s.r===0)away=Math.max(away,Math.max(0,1-s.tm/.9));
      const dSide=-sg;const hand=(side,pose,ay,ax,red)=>{const f=side>0?0:Math.PI;duHand(c,ax,side*ay,f,150,pose,{red});};
      const hitsOn=tm=>s.sc[1-tm];
      // Verteidiger (fester Platz, weicht seitlich aus)
      const dHome=126,dx=away*190*(dSide>0?1:-1);
      hand(dSide,'open',dHome,dx,hitsOn(dSide===1?mt:1-mt));
      // Angreifer
      const aRest=aHome+(s.ph==='w'?Math.sin(t*3)*3:0),tgt=dHome-30;
      const aY=s.ph==='w'?aRest:aRest+(tgt-aRest)*u-(s.ph==='r'&&s.r===0?40*Math.min(1,s.tm/.4):0);
      hand(-dSide,'open',aY,0,hitsOn(dSide===1?1-mt:mt));
      if(s.ph!=='w'&&u>.9&&s.ph==='r'&&s.r===1){duStar(c,0,dSide*(dHome-4),66,'#ff5a4f',t*2,11);duStar(c,0,dSide*(dHome-4),36,'#ffc629',-t*2,9);}
      c.restore();
      // Namen und Stand
      const names=tm=>teamName(tm);label(c,names(1-mt),200,26,19,'#fff');label(c,names(mt),200,478,19,'#fff');
      duScore(c,s.sc[1-mt],362,58,opp,50);duScore(c,s.sc[mt],38,440,mine,50);
      const at=team(me)===s.at;let msg='',col2='#fff';
      if(s.end)msg='';else if(s.ph==='w'){msg=at?(s.ok?'SCHLAG ZU!':'Warte …'):'Pass auf!';col2=at&&s.ok?'#ffc629':'#fff';}else if(s.ph==='s')msg=at?'':'WEG DAMIT!';
      if(msg)label(c,msg,200,62+Math.sin(t*9)*3,at&&s.ok?44:38,col2);
      zxDraw(c,mem,dt,'fs');});
    if(!mem.ui){mem.ui=1;mem.b=duBtn('',col(me),go);r.append(mem.b);}
    {const at=team(me)===s.at;mem.b.textContent=s.end?'':at?'SCHLAGEN!':'WEGZIEHEN!';mem.b.disabled=!!s.end||(at&&(!s.ok||s.ph!=='w'));}}});

// ---------- Schere, Stein, Papier: verdeckt waehlen, dann zeigen alle gleichzeitig
let duPk=[];   // nur beim Gastgeber: verdeckte Wahl
const duPose=['fist','open','peace'],duRpsN=['Stein','Papier','Schere'];
function duIcon(pose,size){const cv=el('canvas',{width:size*2,height:size*2});const c=cv.getContext('2d');c.scale(2,2);c.lineJoin='round';duHand(c,size/2,size*.56,0,size*.78,pose,{shadow:0});return cv;}
function duRpsWin(ch){const set=[...new Set(ch)];if(set.length!==2)return[];const a=set[0],b=set[1],w=(a-b+3)%3===1?a:b;return ch.map((v,i)=>v===w?i:-1).filter(i=>i>=0);}
function duRpsNext(s){s.ph='p';s.t=0;s.ok=Array(s.n).fill(0);s.rv=null;s.wn=[];s.k++;duPk=Array(s.n).fill(-1);}
G({id:'rps',n:'Schere Stein Papier',c:ACT,i:'i_rps',bg:'#2fb343',h:'Wähle verdeckt Stein, Papier oder Schere. Dann zeigen alle gleichzeitig ihre Hand. Stein schlägt Schere, Schere schlägt Papier, Papier schlägt Stein. Wer gewinnt, bekommt 1 Punkt. Zu dritt oder viert zählen alle mit der siegreichen Hand, bei drei verschiedenen Händen gibt es keinen Punkt. Wer zuerst 3 Punkte hat, gewinnt.',
  init(n){const s={n,sc:Array(n).fill(0),k:0};duRpsNext(s);return s;},score:(s,i)=>s.sc[i],
  act(s,p,a){if(s.end||s.ph!=='p'||!a||!Number.isInteger(p)||p<0||p>=s.n||s.ok[p])return;const c=a.c;if(!(c===0||c===1||c===2))return;duPk[p]=c;s.ok[p]=1;if(s.ok.every(x=>x)){s.rv=duPk.slice();s.ph='s';s.t=0;}},
  tick(s,dt,inp,R){if(s.end)return;s.t=+(s.t+dt).toFixed(2);
    if(s.ph==='p'){s.note='Wähle deine Hand';if(s.t>9){for(let p=0;p<s.n;p++)if(!s.ok[p]){duPk[p]=R.int(3);s.ok[p]=1;}s.rv=duPk.slice();s.ph='s';s.t=0;}}
    else if(s.ph==='s'){if(s.t>1.3&&!s.ev2){s.ev2=1;s.wn=duRpsWin(s.rv);for(const w of s.wn)s.sc[w]++;s.note=s.wn.length?s.wn.map(nm).join(' & ')+' punkten!':'Unentschieden';}
      if(s.t>3.2){s.ev2=0;if(s.sc.some(v=>v>=3))return winBest(s,s.sc);duRpsNext(s);}}},
  draw(r,s,me,act,mem,input){mem.s=s;mem.me=me;mem.act=act;
    const pick=c=>{const s=mem.s;if(s.end||s.ph!=='p'||s.ok[mem.me]||mem.pick>=0&&mem.pk===s.k)return;mem.pick=c;mem.pk=s.k;mem.act({c});sync();};
    const sync=()=>{if(!mem.bs)return;const s=mem.s,mine=mem.pk===s.k&&mem.pick>=0;mem.bs.forEach((b,i)=>{b.classList.toggle('on',mine&&mem.pick===i);b.disabled=s.end||s.ph!=='p'||(mine&&mem.pick!==i)&&true;});};
    stage(r,mem,{w:DUW,h:430},input,(c,dt,t)=>{const s=mem.s,now=performance.now();c.clearRect(0,0,DUW,430);c.fillStyle='#2fb343';c.fillRect(0,0,DUW,430);
      c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.ellipse(90,60,170,80,-.3,0,TAU);c.fill();c.beginPath();c.ellipse(330,380,190,90,-.3,0,TAU);c.fill();
      if(s.k!==mem.k){mem.k=s.k;mem.t0=now;mem.pick=mem.pk===s.k?mem.pick:-1;mem.ping=0;sync();}
      const others=range(s.n).filter(p=>p!==me),m=others.length;
      const place=p=>{if(p===me)return{x:m===1?262:200,y:318,S:m===1?190:170,rot:m===1?-.55:0};const i=others.indexOf(p);if(m===1)return{x:138,y:120,S:190,rot:Math.PI-.55};return{x:400*(i+1)/(m+1),y:118,S:m===2?118:92,rot:Math.PI};};
      const showT=s.ph==='s'?s.t:0;
      // Zeitbalken
      if(s.ph==='p'){box(c,40,14,320,12,6,'rgba(0,0,0,.3)');box(c,40,14,Math.max(0,320*(1-s.t/9)),12,6,'#ffc629',3);}
      for(const p of range(s.n)){const q=place(p);let pose='fist',y=q.y,sc=1,dim=1,shake=0;
        if(s.ph==='p'){if(p===me&&mem.pk===s.k&&mem.pick>=0)pose=duPose[mem.pick];y+=Math.sin(t*3+p)*4;}
        else{if(showT<1.25){const u=showT/1.25;shake=-Math.abs(Math.sin(u*Math.PI*3))*34*(1-u*.2);pose='fist';}
          else{pose=duPose[s.rv[p]];const u=zxOut((showT-1.25)/.3);sc=1+.22*(1-u);if(s.wn.length&&!s.wn.includes(p))dim=.55;}}
        c.save();c.globalAlpha=dim;const tilt=q.rot;
        if(s.ph==='s'&&showT>=1.25&&s.wn.includes(p)){const u=(showT-1.25);c.globalAlpha=1;duStar(c,q.x,q.y-q.S*.08,q.S*.78*(1+Math.sin(t*8)*.04),'#ffe27a',t,12);}
        const off=shake;const dx=Math.sin(tilt)*off*-1,dy=Math.cos(tilt)*off*-1*-1;
        duHand(c,q.x+(tilt>1?-off*.5:0),y+(tilt>1?off*-1:off),tilt,q.S*sc,pose,{shadow:1});
        c.restore();
        // Name / Haken
        const ly=p===me?q.y+q.S*.52:q.y-q.S*.5-2;label(c,p===me?'Du':nm(p),q.x,duCl(ly,34,412),p===me?20:16,'#fff');
        if(s.ph==='p'&&s.ok[p]){const bx=q.x+q.S*.42*(p===me?1:-1),by=q.y-q.S*.3;ell(c,bx,by,17,17,col(p),4);c.beginPath();c.moveTo(bx-7,by);c.lineTo(bx-2,by+6);c.lineTo(bx+8,by-6);c.strokeStyle='#fff';c.lineWidth=5;c.stroke();}
        if(s.ph==='s'&&showT>=1.25&&s.wn.includes(p))label(c,'+1',q.x+q.S*.4,q.y-q.S*.4,34,'#ffc629');}
      if(s.ph==='s'&&showT>=1.4&&!s.wn.length)label(c,'Unentschieden',200,215,34,'#fff');
      // Stand
      label(c,String(s.sc[me]),40,400,40,col(me),6);});
    if(!mem.ui){mem.ui=1;mem.bs=[0,1,2].map(i=>el('button',{style:'background:#fff',onpointerdown:e=>{e.preventDefault();pick(i);}},el('span',{style:'display:flex;flex-direction:column;align-items:center;gap:2px;font-size:16px;line-height:1.1'},duIcon(duPose[i],58),duRpsN[i])));
      r.append(el('div',{class:'du-row',style:'grid-template-columns:repeat(3,1fr)'},mem.bs));sync();}
    sync();}});

// ---------- Tauziehen: schnell tippen, die Fahne wandert
function duRopeRound(s){s.x=0;s.wait=2.4;s.pause=0;}
G({id:'rope',n:'Tauziehen',c:ACT,i:'i_rope',bg:'#0fc690',h:'Tippe so schnell du kannst! Jeder Tipp zieht das Seil zu dir. Wer die Fahne aus dem Wasser auf seine Seite zieht, gewinnt die Runde. 3 Runden gewinnen. Zu dritt oder viert ziehen Teams gegeneinander.',
  init(n){const s={n,sc:[0,0],c:Array(n).fill(0),got:Array(n).fill(0)};duRopeRound(s);return s;},score:(s,i)=>s.sc[team(i)],act(){},bot:(s,p,R)=>(s.got[p]||0)+1+R.int(3),
  tick(s,dt,inp,R){if(s.end)return;
    if(s.pause>0){s.pause-=dt;if(s.pause<=0)duRopeRound(s);for(let p=0;p<s.n;p++)s.got[p]=Math.max(s.got[p],duNum(inp[p]));return;}
    if(s.wait>0){s.wait-=dt;s.note='Gleich geht es los …';for(let p=0;p<s.n;p++)s.got[p]=Math.max(s.got[p],duNum(inp[p]));return;}
    s.note='Tippen, tippen, tippen!';
    for(let p=0;p<s.n;p++){const now=duNum(inp[p]),d=duCl(now-s.got[p],0,3);if(now<s.got[p]||d<=0)continue;s.got[p]+=d;s.c[p]+=d;const size=range(s.n).filter(q=>team(q)===team(p)).length;s.x+=(team(p)?1:-1)*d*1.5/size;}
    s.x=+duCl(s.x,-100,100).toFixed(1);
    if(Math.abs(s.x)>=100){const w=s.x<0?0:1;zxPush(s,'win',w,0,s.sc[w]);s.sc[w]++;s.note=teamName(w)+(s.n>2?' gewinnen':' gewinnt')+' die Runde!';if(s.sc[w]>=3)return winTeam(s,w);s.pause=2;}},
  draw(r,s,me,act,mem,input){mem.s=s;const mt=team(me);mem.n=mem.n||0;
    const tap=()=>{if(mem.s.end)return;mem.n++;mem.kick=1;mem.ph=(mem.ph||0)+1;input(mem.n);};
    stage(r,mem,{w:DUW,h:540,down:tap},input,(c,dt,t)=>{const s=mem.s;c.clearRect(0,0,DUW,540);c.fillStyle='#0fc690';c.fillRect(0,0,DUW,540);
      mem.kick=Math.max(0,(mem.kick||0)-dt*7);mem.cc=mem.cc||s.c.slice();mem.kk=mem.kk||s.c.map(()=>0);mem.pp=mem.pp||s.c.map(()=>0);
      s.c.forEach((v,p)=>{if(v!==mem.cc[p]){mem.pp[p]+=v-mem.cc[p];mem.cc[p]=v;mem.kk[p]=1;}mem.kk[p]=Math.max(0,mem.kk[p]-dt*7);});
      zxEach(mem,s,e=>{if(e.t==='win'){zxBurst(mem,200,270,34,[teamCol(e.p),'#fff','#ffc629'],320,{life:1.1,r:7});zxText(mem,'RUNDE!',200,230,'#ffc629',52,'fs');}});
      const sg=mt===0?-1:1;mem.fy=mem.fy==null||Math.abs(mem.fy-s.x)>60?s.x:mem.fy+(s.x-mem.fy)*Math.min(1,dt*10);const fo=sg*mem.fy*1.1;
      c.save();c.translate(200,270);c.rotate(-.46);
      // Wasserband
      c.globalAlpha=.3;box(c,-330,-100,660,220,0,'#000');c.globalAlpha=1;box(c,-330,-110,660,220,0,'#2d5f80');box(c,-330,-110,660,14,0,'#3e7ea4');box(c,-330,96,660,14,0,'#21485f');
      c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=4;c.lineCap='round';for(let i=0;i<8;i++){const x=-280+i*82+Math.sin(t*1.5+i)*8,y=-60+(i%3)*50;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+14,y-10,x+28,y);c.quadraticCurveTo(x+42,y+10,x+56,y);c.stroke();}
      c.strokeStyle='#fff';c.lineWidth=4;c.setLineDash([14,10]);for(const y of[-110,110]){c.beginPath();c.moveTo(-330,y);c.lineTo(330,y);c.stroke();}c.setLineDash([]);
      // Seil
      c.globalAlpha=.25;c.lineWidth=17;c.strokeStyle='#000';c.beginPath();c.moveTo(6,-300);c.lineTo(6,300);c.stroke();c.globalAlpha=1;
      c.lineWidth=17;c.strokeStyle=LINE;c.beginPath();c.moveTo(0,-300);c.lineTo(0,300);c.stroke();c.lineWidth=11;c.strokeStyle='#f2b36b';c.stroke();
      c.lineWidth=3.5;c.strokeStyle='#c4823a';for(let y=-300;y<300;y+=13){c.beginPath();c.moveTo(-4.5,y+fo*0);c.lineTo(4.5,y+8);c.stroke();}
      // Fahne
      c.save();c.translate(0,fo);c.beginPath();c.moveTo(0,0);c.lineTo(0,-46);c.lineWidth=5;c.strokeStyle=LINE;c.stroke();box(c,0,-48,34,22,4,'#ffc629',3.5);c.restore();
      // Spieler in Reihen am Seil
      for(const tm of[0,1]){const mates=range(s.n).filter(p=>team(p)===tm),mine=tm===mt,end=mine?1:-1;
        mates.forEach((p,i)=>{const rest=end*(140+i*72),pull=end*(fo*.55)+rest+(mem.kk[p]>0?-end*mem.kk[p]*7:0)+(p===me?-end*mem.kick*7:0);
          const g={x:0,y:pull,a:end>0?-Math.PI/2:Math.PI/2,ph:(p===me?mem.ph:mem.pp[p])*1.6,mv:.9};
          walker(c,g,{color:col(p),hat:'cap',size:1.5},t);
          if(p===me)label(c,'Du',-40,pull,16,'#fff');});}
      c.restore();
      label(c,teamName(1-mt),200,22,18,'#fff');label(c,teamName(mt),200,522,18,'#fff');
      duScore(c,s.sc[1-mt],366,58,teamCol(1-mt),46);duScore(c,s.sc[mt],34,492,teamCol(mt),46);
      if(s.wait>0&&!s.end)label(c,s.wait>.7?String(Math.ceil(s.wait-.7)):'ZIEH!',200,270,72,'#ffc629',7);
      zxDraw(c,mem,dt);zxDraw(c,mem,dt,'fs');});
    if(!mem.ui){mem.ui=1;r.append(duBtn('ZIEHEN!',col(me),tap));}}});

// ---------- Hau den Lukas: Pendel im richtigen Moment stoppen
const DUHMSP=[1.6,2.4,3.4],DUHMN=['Langsam','Mittel','Schnell'];
const duHmInv=(pw,k)=>pw>=100?0:(.06+.94*(1-Math.pow(pw/100,.8)))*(k&1?1:-1);
const duHmPw=a=>{const q=Math.abs(a);return Math.round(100*(q<.06?1:Math.pow(1-(q-.06)/.94,1.25)));};
function duHmDone(s,pw){s.ph='h';s.t=0;s.pw=pw;s.sc[s.turn]+=pw;s.h[s.turn][s.rd]=pw;zxPush(s,'hit',s.turn,pw,s.k);s.note=pw>=100?'Volltreffer!':pw+' Punkte';}
function duHmNext(s){s.turn++;if(s.turn>=s.n){s.turn=0;s.rd++;if(s.rd>=3)return winBest(s,s.sc);}s.sp=DUHMSP[s.rd];s.ph='c';s.t=0;s.k++;s.note=nm(s.turn)+' ist dran';}
G({id:'hammer',n:'Hau den Lukas',c:ACT,i:'i_hammer',bg:'#12b88a',h:'Ein Pendel schwingt hin und her. Tippe auf STOPP, wenn es ganz in der Mitte ist: Dann schlägt der Hammer am stärksten zu. Jeder ist reihum dran, 3 Runden lang, und das Pendel wird schneller. Wer am Ende die meisten Punkte hat, gewinnt.',
  init(n){return{n,sc:Array(n).fill(0),h:range(n).map(()=>[-1,-1,-1]),rd:0,turn:0,k:1,ph:'c',t:0,sp:DUHMSP[0],pw:0};},score:(s,i)=>s.sc[i],
  skip(s){if(s.ph==='g'||s.ph==='c'){duHmDone(s,0);}duHmNext(s);},
  act(s,p,a){if(s.end||s.ph!=='g'||p!==s.turn||!a)return;const pw=Math.round(+a.pw);if(!(pw>=0&&pw<=100))return;duHmDone(s,pw);},
  tick(s,dt){if(s.end)return;s.t=+(s.t+dt).toFixed(2);
    if(s.ph==='c'){s.note=nm(s.turn)+' ist dran';if(s.t>1.4){s.ph='g';s.t=0;}}
    else if(s.ph==='g'){if(s.t>9)duHmDone(s,0);}
    else if(s.t>2.8)duHmNext(s);},
  draw(r,s,me,act,mem,input){mem.s=s;mem.me=me;mem.act=act;
    const stop=()=>{const s=mem.s;if(s.end||s.ph!=='g'||s.turn!==mem.me||mem.sent===s.k||!mem.g0)return;mem.sent=s.k;const tl=(performance.now()-mem.g0)/1000,a=Math.sin(s.sp*tl-Math.PI/2);mem.stopA=a;mem.act({pw:duHmPw(a)});};
    stage(r,mem,{w:DUW,h:530,down:stop},input,(c,dt,t)=>{const s=mem.s,now=performance.now();c.clearRect(0,0,DUW,530);c.fillStyle='#12b88a';c.fillRect(0,0,DUW,530);
      c.fillStyle='rgba(255,255,255,.14)';c.beginPath();c.ellipse(60,90,140,70,-.4,0,TAU);c.fill();c.beginPath();c.ellipse(350,480,170,60,-.2,0,TAU);c.fill();
      if(s.ph==='g'&&mem.gk!==s.k){mem.gk=s.k;mem.g0=now;mem.stopA=null;}
      zxEach(mem,s,e=>{if(e.t==='hit'){mem.hit={t:0,pw:e.a,p:e.p};if(e.a>=90){mem.bell=1;}}});
      const X0=238,X1=322,TOP=66,BOT=300,yOf=v=>BOT-(BOT-TOP)*v/100;
      // Turm
      c.globalAlpha=.25;box(c,X0+8,TOP-14,X1-X0,BOT-TOP+36,14,'#000');c.globalAlpha=1;box(c,X0-8,TOP-16,X1-X0+16,BOT-TOP+34,14,'#5a6072',4.5);box(c,X0,TOP-8,X1-X0,BOT-TOP+18,8,'#ffd23a',0);
      box(c,X0+6,TOP-8,14,BOT-TOP+18,6,'rgba(255,255,255,.35)');box(c,X1-16,TOP-8,16,BOT-TOP+18,0,'rgba(200,130,0,.35)');
      c.strokeStyle='#b47a08';c.lineWidth=3;c.lineCap='round';for(let v=0;v<=100;v+=10){const y=yOf(v);c.beginPath();c.moveTo(X0+8,y);c.lineTo(X0+(v%50?22:34),y);c.stroke();if(v%50===0||v===20||v===80)label(c,String(v),X1-28,y,v%50?15:19,'#8a5a00',0);}
      // Gloecke
      const bt=mem.bell||0;mem.bell=Math.max(0,bt-dt*1.2);c.save();c.translate(280,TOP-36);c.rotate(Math.sin(t*30)*.35*bt);c.beginPath();c.moveTo(-20,14);c.quadraticCurveTo(-18,-16,0,-18);c.quadraticCurveTo(18,-16,20,14);c.closePath();c.fillStyle='#ffc629';c.fill();c.lineWidth=4;c.strokeStyle=LINE;c.stroke();ell(c,0,17,5,5,'#e79f13',3);c.restore();
      // Hammerschlag
      let hp=mem.hit;if(hp)hp.t+=dt;const ht=hp?hp.t:9;
      const up=-1.25,ang=hp&&ht<.5?(ht<.16?up*(1-Math.pow(ht/.16,2)):Math.sin((ht-.16)*9)*.03*Math.max(0,1-(ht-.16)/.3)):(s.ph==='h'?0:up+Math.sin(t*2.2)*.025);
      const ha=s.ph==='h'&&hp&&ht>=.5?up*Math.min(1,(ht-.5)/.6):ang;
      // Sockel
      box(c,X0-46,BOT+4,X1-X0+72,34,8,'#3a3f52',4.5);box(c,X0-38,BOT+8,X1-X0+56,9,4,'#5a6072');
      // Puck
      let py=BOT-2,pw=0;if(hp&&s.ph==='h'){pw=hp.pw;const u=zxOut((ht-.14)/1.1);py=ht<.14?BOT-2:BOT-2-(BOT-2-yOf(pw))*u+(ht>1.4?(ht-1.4)*40:0);}
      const pc=hp?col(hp.p):col(s.turn);box(c,(X0+X1)/2-26,py-12,52,22,11,pc,4);box(c,(X0+X1)/2-20,py-9,26,6,3,'rgba(255,255,255,.55)');
      // Hammer
      c.save();c.translate(112,BOT+14);c.rotate(ha);c.globalAlpha=.25;box(c,6,-4,150,18,6,'#000');c.globalAlpha=1;box(c,0,-8,148,16,6,'#b57a43',4);box(c,128,-36,62,72,12,'#4a4e5e',4.5);box(c,134,-30,12,60,5,'rgba(255,255,255,.3)');ell(c,0,0,13,13,'#ffd45e',4);c.restore();
      if(hp&&ht>.14&&ht<.5)duStar(c,X0-16,BOT-2,(1-(ht-.14)/.36)*46+10,'#fff',ht*3,10);
      // Pendel
      const PX=200,PY=356,L=96,sp=s.sp||1.6;let a=-1;if(s.ph==='g'&&mem.g0)a=Math.sin(sp*(now-mem.g0)/1000-Math.PI/2);else if(s.ph==='h'&&hp)a=mem.stopA!=null&&hp.p===me?mem.stopA:duHmInv(hp.pw,hp.p);
      for(let i=0;i<40;i++){const a0=-.95+i*1.9/40,v=duHmPw(Math.sin(a0/.95*1.5707963)),k=v/100;c.beginPath();c.arc(PX,PY,L,Math.PI/2+a0,Math.PI/2+a0+1.9/40+.02);c.strokeStyle=k>.9?'#ffc629':k>.6?'#8ee26b':k>.3?'#ff9a3c':'#f0483e';c.lineWidth=18;c.stroke();}
      c.beginPath();c.arc(PX,PY,L+9,Math.PI/2-.97,Math.PI/2+.97);c.strokeStyle=LINE;c.lineWidth=3;c.stroke();c.beginPath();c.arc(PX,PY,L-9,Math.PI/2-.97,Math.PI/2+.97);c.stroke();
      const th=a*.95,bx=PX+Math.sin(th)*L,by=PY+Math.cos(th)*L;c.beginPath();c.moveTo(PX,PY);c.lineTo(bx,by);c.lineWidth=8;c.strokeStyle=LINE;c.stroke();c.lineWidth=3.5;c.strokeStyle='#d9dde8';c.stroke();ell(c,bx,by,17,17,col(s.turn),4);ell(c,bx-5,by-5,5,5,'rgba(255,255,255,.7)');ell(c,PX,PY,9,9,'#ffc629',3.5);
      // Texte
      label(c,'Runde '+Math.min(3,s.rd+1)+' von 3',70,26,20,'#fff');label(c,DUHMN[Math.min(2,s.rd)],70,52,17,'#ffe27a');
      if(hp&&s.ph==='h'&&ht>.4)label(c,String(hp.pw),70,170+(1-zxOut((ht-.4)/.3))*20,hp.pw>=100?70:56,hp.pw>=90?'#ffc629':'#fff',7);
      if(s.ph==='c')label(c,s.turn===me?'Du bist dran!':nm(s.turn)+' ist dran',200,508,24,'#fff');
      else if(s.ph==='g')label(c,s.turn===me?'STOPP in der Mitte!':nm(s.turn)+' schlägt zu …',200,508,22,'#fff');
      zxDraw(c,mem,dt);});
    if(!mem.ui){mem.ui=1;mem.b=duBtn('STOPP!',col(me),stop);r.append(mem.b);}
    mem.b.disabled=!!s.end||!(s.ph==='g'&&s.turn===me);mem.b.textContent=s.ph==='g'&&s.turn===me?'STOPP!':s.turn===me?'Gleich …':'Warte …';}});

// ---------- Holzfaellerspiel: links/rechts hacken, Aesten ausweichen (jeder hat seinen eigenen Baum, gleiche Aeste)
const DULJN=32,DULJP=62;
function duLjB(sd,i){if(i<3)return 0;let h=Math.imul((sd|0)^Math.imul(i+1,0x9E3779B1),0x85EBCA6B);h^=h>>>13;h=Math.imul(h,0xC2B2AE35);h^=h>>>16;const v=(h>>>0)%100;return v<27?1:v<54?2:0;}
function duLjRound(s,R){s.sd=R.int(1e6);s.pos=Array(s.n).fill(0);s.sid=Array(s.n).fill(1);s.st=Array(s.n).fill(0);s.bk=Array(s.n).fill(-1);s.wait=2.2;s.pause=0;s.k++;}
G({id:'lumber',n:'Holzfäller',c:ACT,i:'i_lumber',bg:'#74c93d',h:'Hacke deinen Baumstamm so schnell du kannst: Tippe links oder rechts, dann steht dein Holzfäller auf dieser Seite. Steht ein Ast auf deiner Seite, trifft er dich und du bist kurz betäubt. Wer zuerst den ganzen Baum gefällt hat, gewinnt die Runde. 2 Runden gewinnen. Jeder hat seinen eigenen Baum, die Äste sind für alle gleich.',
  init(n,R){const s={n,w:Array(n).fill(0),ack:Array(n).fill(0),k:0};duLjRound(s,R);return s;},score:(s,i)=>s.w[i],
  act(s,p,a){if(s.end||s.wait>0||s.pause>0||!a||!Number.isInteger(p)||p<0||p>=s.n)return;const x=a.x===1?1:a.x===0?0:-1;if(x<0||s.st[p]>0||s.pos[p]>=DULJN)return;s.ack[p]=(s.ack[p]||0)+1;
    s.sid[p]=x;s.pos[p]++;const nb=duLjB(s.sd,s.pos[p]);zxPush(s,'cut',p,x,s.pos[p]);
    if(s.pos[p]>=DULJN){s.w[p]++;zxPush(s,'win',p,0,s.k);s.pause=2.4;s.note=nm(p)+' ist fertig!';if(s.w[p]>=2)s.end={w:[p],t:range(s.n).map(i=>nm(i)+': '+s.w[i]).join(' · ')};return;}
    if(nb===x+1&&s.bk[p]!==s.pos[p]){s.bk[p]=s.pos[p];s.st[p]=.9;zxPush(s,'hit',p,x,s.pos[p]);}},
  tick(s,dt,inp,R){if(s.end)return;for(let p=0;p<s.n;p++)if(s.st[p]>0)s.st[p]=Math.max(0,+(s.st[p]-dt).toFixed(2));
    if(s.pause>0){s.pause-=dt;if(s.pause<=0)duLjRound(s,R);return;}if(s.wait>0){s.wait-=dt;s.note='Gleich geht es los …';return;}s.note='Hacken!';},
  draw(r,s,me,act,mem,input){mem.s=s;mem.me=me;mem.act=act;
    const L=mem.L=mem.L||{pos:0,sid:1,st:0,seq:0,bk:-1,k:0};
    const chop=x=>{const s=mem.s;if(s.end||s.wait>0||s.pause>0||L.st>0||L.pos>=DULJN)return;L.seq++;L.sid=x;L.pos++;L.kick=1;L.drop=1;L.fly=(L.fly||[]).concat([{i:L.pos-1,x,t:0}]);if(duLjB(s.sd,L.pos)===x+1&&L.bk!==L.pos){L.bk=L.pos;L.st=.9;L.hit=1;}mem.act({x});};
    stage(r,mem,{w:DUW,h:560,down:(x)=>chop(x<200?0:1)},input,(c,dt,t)=>{const s=mem.s,now=performance.now();c.clearRect(0,0,DUW,560);c.fillStyle='#74c93d';c.fillRect(0,0,DUW,560);
      if(L.k!==s.k){L.k=s.k;Object.assign(L,{pos:0,sid:1,st:0,seq:0,bk:-1,fly:[]});mem.ack0=s.ack[me];mem.cn=0;}
      if(s.ack[me]-mem.ack0>=L.seq||!L.seq){L.pos=s.pos[me];L.sid=s.sid[me];L.st=s.st[me];L.bk=s.bk[me];if(!L.seq)L.seqDone=0;}
      L.st=Math.max(0,L.st-dt);L.kick=Math.max(0,(L.kick||0)-dt*6);L.drop=Math.max(0,(L.drop||0)-dt*9);L.hit=Math.max(0,(L.hit||0)-dt*2);
      zxEach(mem,s,e=>{if(e.t==='win'){zxBurst(mem,200,260,30,[col(e.p),'#fff','#ffc629'],300,{life:1,r:7});zxText(mem,nm(e.p)+'!',200,220,'#fff',46,'fs');}});
      mem.ot=mem.ot||s.pos.map(()=>0);
      // Hintergrund: Wiese, Hecken
      c.fillStyle='#63b533';c.fillRect(0,470,DUW,90);c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.ellipse(70,110,110,50,-.2,0,TAU);c.fill();c.beginPath();c.ellipse(340,230,90,40,.2,0,TAU);c.fill();
      const TX=200,CH=462,now2=now/1000;
      // Stamm
      const dropOff=(L.drop||0)*DULJP*.6;
      c.globalAlpha=.25;ell(c,TX+10,CH+10,74,16,'#000');c.globalAlpha=1;
      for(let j=7;j>=0;j--){const i=L.pos+j;if(i>=DULJN+1)continue;const y=CH-DULJP*(j+1)-dropOff+(j===0?0:0);if(i>=DULJN){box(c,TX-42,y+DULJP-14,84,18,9,'#7a4a2b',4);continue;}
        const b=(L.bk===i)?0:duLjB(s.sd,i);
        if(b){const sgn=b===1?-1:1;c.save();c.translate(TX+sgn*30,y+DULJP*.5);c.beginPath();c.moveTo(0,-9);c.quadraticCurveTo(sgn*50,-22,sgn*96,-16);c.lineTo(sgn*96,6);c.quadraticCurveTo(sgn*50,8,0,14);c.closePath();c.fillStyle='#8d5732';c.fill();c.lineWidth=4;c.strokeStyle=LINE;c.stroke();
          for(const[lx,ly,lr]of[[sgn*96,-5,26],[sgn*74,-26,19],[sgn*72,14,17]])ell(c,lx,ly,lr,lr,'#4fae3a',4);ell(c,sgn*101,-12,9,7,'#86d96b',0);c.restore();}
        box(c,TX-42,y,84,DULJP+2,6,'#a26a40',4);c.fillStyle='rgba(0,0,0,.14)';c.fillRect(TX+14,y+3,24,DULJP-4);c.strokeStyle='#7d4c2a';c.lineWidth=3;c.beginPath();c.moveTo(TX-22,y+10);c.lineTo(TX-22,y+DULJP-12);c.moveTo(TX-4,y+16);c.lineTo(TX-4,y+DULJP-6);c.stroke();}
      // fliegende Stuecke
      L.fly=(L.fly||[]).filter(f=>(f.t+=dt)<.7);for(const f of L.fly){const u=f.t/.7,sg=f.x?-1:1;c.save();c.globalAlpha=1-u*u;c.translate(TX+sg*(u*170),CH-DULJP*.5-u*110+u*u*240);c.rotate(sg*u*5);box(c,-42,-DULJP/2,84,DULJP,6,'#a26a40',4);c.restore();}
      // Holzfaeller
      const sx=L.sid?1:-1,jx=TX+sx*(86+L.kick*-18),jy=CH-20;c.globalAlpha=.25;ell(c,jx+6,CH+6,34,9,'#000');c.globalAlpha=1;
      duJack(c,jx,jy,-sx,col(me),L.kick,L.st>0,t,1);
      if(L.st>0){for(let q=0;q<3;q++)stamp(c,'star',jx+Math.cos(t*6+q*2.1)*32,jy-86+Math.sin(t*6+q*2.1)*8,18);}
      if(L.hit>0)label(c,'AUA!',jx,jy-100-(1-L.hit)*20,30,'#f0483e');
      // Rennbalken der anderen
      const bars=range(s.n);bars.forEach((p,i)=>{const y=22+i*21,f=Math.min(1,(p===me?L.pos:s.pos[p])/DULJN);box(c,64,y-6,240,13,6.5,'rgba(0,0,0,.4)');if(f>0)box(c,64,y-6,Math.max(13,240*f),13,6.5,col(p),3);ell(c,64+Math.max(7,240*f)-3,y,8,8,'#fff',3);label(c,p===me?'Du':nm(p),34,y,13,'#fff',3.5);label(c,String(s.w[p]),340,y,15,'#ffc629',4);});
      label(c,'Siege',372,14,11,'#fff',3);
      if(s.wait>0&&!s.end)label(c,s.wait>.7?String(Math.ceil(s.wait-.7)):'HACK!',200,230,72,'#fff',7);
      zxDraw(c,mem,dt,'fs');});
    if(!mem.ui){mem.ui=1;const ic=d=>{const cv=el('canvas',{width:120,height:120});const c=cv.getContext('2d');c.lineCap=c.lineJoin='round';c.strokeStyle=LINE;c.lineWidth=16;c.beginPath();c.moveTo(d>0?34:86,24);c.lineTo(d>0?86:34,60);c.lineTo(d>0?34:86,96);c.stroke();c.strokeStyle='#fff';c.lineWidth=8;c.stroke();cv.style.cssText='width:60px;height:60px';return cv;};
      r.append(el('div',{class:'du-row',style:'grid-template-columns:1fr 1fr'},el('button',{style:'background:'+col(me),onpointerdown:e=>{e.preventDefault();chop(0);}},ic(-1)),el('button',{style:'background:'+col(me),onpointerdown:e=>{e.preventDefault();chop(1);}},ic(1))));}}});
// Holzfaeller mit Beil: (x,y) Fuesse, face: -1 schaut nach links, 1 nach rechts
function duJack(c,x,y,face,color,kick,stun,t,S){c.save();c.translate(x,y);c.scale(face*S,S);
  const sw=stun?Math.sin(t*20)*.05:0;c.rotate(sw);
  box(c,-16,-10,13,22,5,'#2b2f45',3.5);box(c,3,-10,13,22,5,'#2b2f45',3.5);box(c,-19,9,17,9,4,'#4a3220',3);box(c,1,9,17,9,4,'#4a3220',3);
  box(c,-22,-52,44,48,14,color,4);c.fillStyle='rgba(0,0,0,.18)';c.fillRect(8,-46,9,38);c.strokeStyle=LINE;c.lineWidth=3;c.beginPath();c.moveTo(-22,-18);c.lineTo(22,-18);c.stroke();box(c,-5,-24,10,10,2,'#ffc629',2.5);
  // Arm mit Beil
  c.save();c.translate(14,-40);c.rotate(-1.5+kick*1.9);c.beginPath();c.moveTo(0,0);c.lineTo(46,0);c.lineWidth=12;c.strokeStyle=LINE;c.stroke();c.lineWidth=6;c.strokeStyle='#f0b48a';c.stroke();
  box(c,34,-4,50,8,3,'#a26a40',3);c.beginPath();c.moveTo(68,-4);c.lineTo(76,-26);c.lineTo(94,-22);c.lineTo(90,14);c.lineTo(76,12);c.closePath();c.fillStyle='#dfe6ee';c.fill();c.lineWidth=3.5;c.strokeStyle=LINE;c.stroke();c.restore();
  ell(c,0,-66,19,19,'#f5c79d',4);c.beginPath();c.moveTo(-17,-62);c.quadraticCurveTo(0,-34,17,-62);c.quadraticCurveTo(0,-54,-17,-62);c.fillStyle='#8a8f9c';c.fill();c.lineWidth=3.5;c.strokeStyle=LINE;c.stroke();
  box(c,-20,-90,40,13,6,'#ff9a2e',3.5);ell(c,7,-68,2.5,2.5,LINE);ell(c,-5,-68,2.5,2.5,LINE);c.restore();}

// ---------- Pop It: 1 bis 3 Blasen aus einer Reihe druecken, wer die letzte drueckt, verliert
const DUPR=[4,5,6,6,5,4],DUPC=['#e98ab8','#34c7f5','#5fc85a','#ffa53a','#b98af0','#ff6b5e'];
const duPx=(r,j)=>[200+(j-(DUPR[r]-1)/2)*58,98+r*64];
G({id:'popit',n:'Blasen drücken',c:'Party',i:'i_popit',bg:'#ffbf2f',h:'Wer dran ist, drückt 1 bis 3 Blasen nebeneinander aus einer Reihe. Mit Fertig gibst du weiter, du kannst vorher noch zurücktippen. Wer die letzte Blase drückt, verliert. Zu dritt oder viert gewinnen alle anderen.',
  init(n){const b=DUPR.map(l=>Array(l).fill(0));return{n,b,cur:-1,cnt:0,turn:0,left:b.flat().length};},score:(s,i)=>0,
  skip(s){duPoUndoAll(s);nextP(s);},
  act(s,p,a){if(s.end||p!==s.turn||!a)return;const r=a.r|0,j=a.j|0;
    if(a.t==='pop'){const row=s.b[r];if(!row||row[j]!==0)return;if(s.cnt>0&&(r!==s.cur||s.cnt>=3||!(row[j-1]===2||row[j+1]===2)))return;row[j]=2;s.cur=r;s.cnt++;s.note=s.cnt+' von höchstens 3';}
    else if(a.t==='undo'){const row=s.b[r];if(!row||row[j]!==2)return;if(row[j-1]===2&&row[j+1]===2)return;row[j]=0;s.cnt--;if(!s.cnt)s.cur=-1;}
    else if(a.t==='pass'&&s.cnt>0){const done=s.turn;for(const row of s.b)row.forEach((v,i)=>{if(v===2)row[i]=1;});s.left-=s.cnt;s.cnt=0;s.cur=-1;
      if(s.left<=0){s.end={w:range(s.n).filter(q=>q!==done),t:nm(done)+' hat die letzte Blase gedrückt'};return;}nextP(s);s.note='';}},
  tick(){},
  draw(r,s,me,act,mem,input){mem.s=s;mem.me=me;mem.act=act;
    mem.pv=mem.pv||s.b.map(row=>row.slice());mem.an=mem.an||{};
    s.b.forEach((row,ri)=>row.forEach((v,j)=>{const o=mem.pv[ri][j];if(v!==o){if(v>0&&o===0){mem.an[ri+'_'+j]=performance.now();const q=duPx(ri,j);zxBurst(mem,q[0],q[1],8,[DUPC[ri],'#fff'],140,{life:.5,r:4});}mem.pv[ri][j]=v;}}));
    const tap=(x,y)=>{const s=mem.s;if(s.end||s.turn!==mem.me)return;for(let ri=0;ri<DUPR.length;ri++)for(let j=0;j<DUPR[ri];j++){const q=duPx(ri,j);if(Math.hypot(x-q[0],y-q[1])<31){const v=s.b[ri][j];if(v===0)mem.act({t:'pop',r:ri,j});else if(v===2)mem.act({t:'undo',r:ri,j});return;}}};
    stage(r,mem,{w:DUW,h:492,down:tap},input,(c,dt,t)=>{const s=mem.s,now=performance.now();c.clearRect(0,0,DUW,492);c.fillStyle='#ffbf2f';c.fillRect(0,0,DUW,492);
      c.fillStyle='rgba(255,255,255,.22)';c.beginPath();c.moveTo(0,40);c.lineTo(DUW,0);c.lineTo(DUW,60);c.lineTo(0,120);c.fill();c.beginPath();c.moveTo(0,440);c.lineTo(DUW,380);c.lineTo(DUW,450);c.lineTo(0,492);c.fill();
      c.globalAlpha=.25;box(c,28,60,352,402,34,'#000');c.globalAlpha=1;box(c,20,48,360,402,34,'#7b4d9e',5);box(c,30,58,340,382,26,'#9a64c2',0);
      s.b.forEach((row,ri)=>row.forEach((v,j)=>{const[x,y]=duPx(ri,j),col0=DUPC[ri],pa=mem.an[ri+'_'+j],age=pa?(now-pa)/1000:9;
        const sq=v>0?(age<.25?1+Math.sin(age/.25*Math.PI)*.16:1):1;
        // Loch / Fuss
        ell(c,x,y+2,30,30,'#5e3a7a',0);ell(c,x,y+2,29,29,null,0);c.beginPath();c.arc(x,y+2,30,0,TAU);c.fillStyle='#5e3a7a';c.fill();c.strokeStyle=LINE;c.lineWidth=4;c.stroke();
        if(v===0){c.save();c.translate(x,y-3);ell(c,0,4,25,25,shade(col0,-.28));ell(c,0,0,25,25,col0);c.beginPath();c.arc(0,0,25,0,TAU);c.lineWidth=4;c.strokeStyle=LINE;c.stroke();ell(c,-7,-8,12,8,'rgba(255,255,255,.55)');ell(c,-11,-11,4,3,'#fff');c.restore();}
        else{c.save();c.translate(x,y+2);c.scale(sq,sq);ell(c,0,0,23,23,shade(col0,-.38));c.beginPath();c.arc(0,0,23,0,TAU);c.lineWidth=3;c.strokeStyle=LINE;c.stroke();ell(c,2,3,17,17,shade(col0,-.18));c.beginPath();c.arc(0,0,17,.3,Math.PI*.9);c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=3;c.stroke();
          if(v===2){c.beginPath();c.arc(0,0,27,0,TAU);c.strokeStyle=col(s.turn);c.lineWidth=5;c.stroke();}c.restore();}}));
      label(c,s.end?'Alle Blasen sind weg!':s.turn===me?'Du bist dran: 1 bis 3 nebeneinander':nm(s.turn)+' ist dran',200,24,s.turn===me?19:21,'#fff');
      label(c,'Noch '+(s.left-s.cnt)+' Blasen',200,472,20,'#fff');
      zxDraw(c,mem,dt);});
    if(!mem.ui){mem.ui=1;mem.b=duBtn('',col(me),()=>{const s=mem.s;if(s.turn===mem.me&&s.cnt>0&&!s.end)mem.act({t:'pass'});});r.append(mem.b);}
    mem.b.textContent=s.turn===me&&!s.end?(s.cnt?'FERTIG ('+s.cnt+')':'Drück eine Blase'):'Warte …';mem.b.disabled=!!s.end||s.turn!==me||!s.cnt;}});
function duPoUndoAll(s){for(const row of s.b)row.forEach((v,i)=>{if(v===2)row[i]=0;});s.cnt=0;s.cur=-1;}

// ---------- Sushi schnappen: das gesuchte Stueck vom Band greifen
const DUSXN=['Thunfisch','Lachs','Garnele','Ei','Rolle','Kaviar'],DUSXL=588;
function duSushi(c,ty,x,y,S){const k=S/64;c.save();c.translate(x,y);c.scale(k,k);c.lineJoin='round';
  c.globalAlpha*=.24;ell(c,5,19,32,11,'#000');c.globalAlpha=1;
  if(ty===4){ell(c,0,0,27,27,'#26382d',4);ell(c,0,0,20,20,'#fff',3);ell(c,0,0,10,10,'#7fd14a',3);ell(c,-2,-2,4,4,'#c5f08a');c.strokeStyle='#e5e9f2';c.lineWidth=2;c.beginPath();c.arc(0,0,15,.3,1.4);c.stroke();}
  else if(ty===5){box(c,-23,-8,46,30,10,'#26382d',4);box(c,-19,-14,38,18,9,'#fff',3);for(const[dx,dy]of[[-11,-8],[-2,-12],[8,-8],[-6,-3],[4,-3],[13,-4]])ell(c,dx,dy-3,5.5,5.5,'#ff8a1f',2);}
  else{box(c,-28,-2,56,24,12,'#fff',4);c.strokeStyle='#dfe3ee';c.lineWidth=2.5;c.beginPath();c.moveTo(-20,14);c.lineTo(20,14);c.stroke();
    const f=['#e0435b','#ff8a3d','#ffb3a7','#ffd23a'][ty];box(c,-32,-18,64,26,13,f,4);
    if(ty===0){c.strokeStyle='#f9a3b0';c.lineWidth=3;c.beginPath();c.moveTo(-18,-9);c.quadraticCurveTo(0,-15,18,-9);c.stroke();}
    if(ty===1){c.strokeStyle='#ffe0b8';c.lineWidth=3.5;c.beginPath();for(const q of[-18,-6,6,18]){c.moveTo(q-4,-14);c.lineTo(q+5,-4);}c.stroke();}
    if(ty===2){c.strokeStyle='#ff8a7a';c.lineWidth=3;c.beginPath();for(const q of[-16,-4,8,20]){c.moveTo(q,-16);c.lineTo(q+2,-3);}c.stroke();c.beginPath();c.moveTo(30,-10);c.lineTo(42,-16);c.lineTo(40,-2);c.closePath();c.fillStyle='#ff8a7a';c.fill();c.lineWidth=3;c.strokeStyle=LINE;c.stroke();}
    if(ty===3){box(c,-7,-20,14,32,3,'#26382d',3);c.strokeStyle='#ffe98a';c.lineWidth=3;c.beginPath();c.moveTo(-26,-11);c.lineTo(-12,-11);c.moveTo(14,-11);c.lineTo(26,-11);c.stroke();}
    ell(c,-18,-13,9,3.5,'rgba(255,255,255,.55)');}
  c.restore();}
function duChop(c,x,y,u,color,t){c.save();c.translate(x,y);const o=30*(1-u)+2;
  for(const sd of[-1,1]){c.save();c.beginPath();c.moveTo(sd*(o+58),-230);c.lineTo(sd*(o*.5),-6);c.lineCap='round';c.lineWidth=13;c.strokeStyle=LINE;c.stroke();c.lineWidth=7.5;c.strokeStyle=sd<0?color:shade(color,.45);c.stroke();c.restore();}
  c.restore();}
function duSxRound(s,R){s.k++;s.on=0;s.w=1.3;s.tm=0;s.pend=[];const ty=R.int(6);s.ty=ty;s.ti=R.int(14);s.pc=range(14).map(i=>i===s.ti?ty:(ty+1+R.int(5))%6);s.of=R.int(DUSXL);s.lk=Array(s.n).fill(0);}
G({id:'sushi',n:'Sushi schnappen',c:ACT,i:'i_sushi',bg:'#e2403f',h:'Oben steht, welches Sushi gesucht wird. Tippe es auf dem Band an, bevor es jemand anderes schnappt. Wer das richtige Stück zuerst greift, bekommt 1 Punkt. Wer das falsche Stück erwischt, ist kurz gesperrt. Wer zuerst 5 Punkte hat, gewinnt.',
  init(n,R){const s={n,sc:Array(n).fill(0),k:0};duSxRound(s,R);return s;},score:(s,i)=>s.sc[i],
  act(s,p,a){if(s.end||!s.on||!a||a.k!==s.k||!Number.isInteger(p)||p<0||p>=s.n||s.lk[p]>0||s.pend.some(q=>q[0]===p))return;const i=a.i|0,ms=+a.ms;if(!(i>=0&&i<14)||!(ms>=60&&ms<=60000))return;
    if(i!==s.ti){s.lk[p]=1.1;zxPush(s,'bad',p,i,s.k);return;}s.pend.push([p,Math.round(ms)]);if(s.pend.length===1)s.pt=.4;},
  tick(s,dt,inp,R){if(s.end)return;for(let p=0;p<s.n;p++)if(s.lk[p]>0)s.lk[p]=Math.max(0,+(s.lk[p]-dt).toFixed(2));
    if(!s.on){s.w-=dt;s.note=s.last||'Gleich geht es los …';if(s.w<=0){s.on=1;s.last='';}return;}
    s.tm+=dt;s.note='Such das Sushi!';
    if(s.pend.length){s.pt-=dt;if(s.pt<=0){const w=s.pend.reduce((a,b)=>b[1]<a[1]?b:a);s.sc[w[0]]++;zxPush(s,'grab',w[0],s.ti,s.k);s.last=nm(w[0])+' war schneller!';if(s.sc[w[0]]>=5)return winBest(s,s.sc);duSxRound(s,R);}}
    else if(s.tm>12){zxPush(s,'gone',-1,0,s.k);s.last='Zu langsam!';duSxRound(s,R);}},
  draw(r,s,me,act,mem,input){mem.s=s;mem.me=me;mem.act=act;const V=mem.V=mem.V||{an:[]};
    const pos=(i,tt)=>{const lane=i<7?0:1,ii=i%7,sp=46+7*Math.min(8,mem.s.k),sg=lane?1:-1;let x=((ii*84+mem.s.of+sg*sp*tt)%DUSXL+DUSXL)%DUSXL-80;return[x,lane?410:262];};
    const tap=(x,y)=>{const s=mem.s,now=performance.now();if(s.end||!s.on)return;if(now<(mem.lock||0))return;const tt=(now-mem.t0)/1000;let hit=-1;for(let i=0;i<14;i++){const q=pos(i,tt);if(Math.abs(x-q[0])<40&&Math.abs(y-q[1])<36)hit=i;}
      if(hit<0){if(y>190&&y<470){V.an.push({x,y,p:mem.me,t:0,lift:-1,bad:1});}return;}V.an.push({x:pos(hit,tt)[0],y:pos(hit,tt)[1],p:mem.me,t:0,lift:-1,mine:hit});if(!s.pend.some(q=>q[0]===mem.me)&&!mem.sent){mem.sent=s.pc[hit]===s.ty?1:0;mem.act({k:s.k,i:hit,ms:Math.round(tt*1000)});if(s.pc[hit]!==s.ty)mem.lock=now+1100;}};
    stage(r,mem,{w:DUW,h:560,down:tap},input,(c,dt,t)=>{const s=mem.s,now=performance.now();c.clearRect(0,0,DUW,560);c.fillStyle='#f1eff4';c.fillRect(0,0,DUW,560);
      if(s.k!==mem.k){mem.k=s.k;mem.t0=now;mem.sent=0;mem.tk=0;mem.lock=0;mem.pop=1;}
      mem.pop=Math.max(0,mem.pop-dt*3);const tt=(now-mem.t0)/1000;
      zxEach(mem,s,e=>{if(e.t==='grab'){const q=pos(e.a,tt);let an=V.an.filter(a=>a.p===e.p&&a.t<1.3&&a.lift<0&&!a.bad).pop();if(!an){an={x:q[0],y:q[1],p:e.p,t:0};V.an.push(an);}an.lift=e.a;an.x=q[0];an.y=q[1];mem.tk=e.a;mem.tkk=e.k;zxBurst(mem,q[0],q[1],18,['#fff','#ffc629',col(e.p)],220,{life:.7,r:5});zxText(mem,'+1',q[0],q[1]-40,col(e.p),40,'fs');}
        else if(e.t==='bad'&&e.p!==me){const q=pos(e.a,tt);V.an.push({x:q[0],y:q[1],p:e.p,t:0,lift:-1,bad:1});}});
      // Wand oben + Banderolen
      c.fillStyle='#7f2523';c.fillRect(0,0,DUW,186);c.fillStyle='#f3e9d8';c.fillRect(0,0,DUW,180);c.fillStyle='rgba(0,0,0,.06)';for(let x=0;x<DUW;x+=50)c.fillRect(x,0,25,180);
      for(const ly of[0,1]){const by=ly?410:262;c.globalAlpha=.3;box(c,-10,by-50,DUW+20,128,0,'#000');c.globalAlpha=1;box(c,-10,by-62,DUW+20,124,0,'#c9302f',0);box(c,-10,by-62,DUW+20,12,0,'#8c1f1e');box(c,-10,by+50,DUW+20,12,0,'#8c1f1e');c.fillStyle='rgba(255,255,255,.12)';
        const sp=(46+7*Math.min(8,s.k))*(ly?1:-1),ph=((t*sp)%56+56)%56;for(let x=-56;x<DUW+56;x+=56)c.fillRect(x+ph,by-50,24,100);
        c.strokeStyle=LINE;c.lineWidth=4;c.beginPath();c.moveTo(-10,by-62);c.lineTo(DUW+10,by-62);c.moveTo(-10,by+62);c.lineTo(DUW+10,by+62);c.stroke();}
      // Stuecke
      for(let i=0;i<14;i++){if(mem.tk===i&&mem.tkk===s.k)continue;const q=pos(i,s.on?tt:0),gone=s.on?1:0;if(q[0]<-50||q[0]>450)continue;const l=V.an.find(a=>a.lift===i);duSushi(c,s.pc[i],q[0],q[1],62+(mem.pop?mem.pop*10:0));}
      // Stabchen
      V.an=V.an.filter(a=>(a.t+=dt)<1.4);for(const a of V.an){const close=zxOut(a.t/.18),col2=col(a.p);let y=a.y;let dx=0;if(a.lift>=0&&a.t>.25){const u=zxOut((a.t-.25)/.6);y=a.y-u*230;}
        if(a.lift>=0){duSushi(c,s.pc[a.lift],a.x,y-4+ (a.t<.18?0:0),62);}duChop(c,a.x,y,close,col2,t);if(a.bad||a.mine!=null&&s.pc[a.mine]!==s.ty){c.globalAlpha=Math.max(0,1-a.t/.9);label(c,a.p===me?'Falsch!':nm(a.p)+'?',a.x,a.y-50-a.t*30,22,'#ffe27a');c.globalAlpha=1;}
        label(c,a.p===me?'Du':nm(a.p),a.x,y-238>-20?y-238:14,14,'#fff');}
      // Zettel: gesuchtes Sushi
      ell(c,70,92,56,56,'#fff',5);ell(c,70,92,44,44,'#e7ecf5',0);duSushi(c,s.ty,70,90,82+mem.pop*14);
      label(c,'Gesucht:',210,50,26,'#3a2a2a',0);label(c,DUSXN[s.ty],250,100,42,'#ff5a4f',6);
      label(c,s.lk&&s.lk[me]>0?'Gesperrt …':(s.on?'Tippe es auf dem Band an!':'Gleich …'),200,508,22,'#fff');
      range(s.n).forEach((p,i)=>{const x=200+(i-(s.n-1)/2)*92;box(c,x-40,524,80,28,14,'#fff',3);ell(c,x-24,538,8,8,col(p),2.5);label(c,String(s.sc[p]),x+10,539,19,LINE,0);});
      zxDraw(c,mem,dt,'fs');zxDraw(c,mem,dt);});}});

// ---------- Kreisel-Kampf: Kreisel stossen sich aus der Arena
const DUBAR=150,DUBTR=26;
function duBeRound(s){s.k++;s.wait=2;s.pause=0;s.tm=0;s.ar=DUBAR;s.T=range(s.n).map(p=>{const a=Math.PI/2+p*TAU/s.n;return{x:+(Math.cos(a)*92).toFixed(1),y:+(Math.sin(a)*92).toFixed(1),vx:0,vy:0,a:1};});}
G({id:'beyblade',n:'Kreisel-Kampf',c:ACT,i:'i_beyblade',bg:'#5a4470',h:'Zieh mit dem Finger: Dein Kreisel rollt zu der Stelle, die du berührst. Stoß die anderen Kreisel aus der Arena, ohne selbst hinauszufliegen. Wer als Letzter übrig ist, gewinnt die Runde. Die Arena wird mit der Zeit kleiner. 3 Runden gewinnen, jeder gegen jeden.',
  init(n){const s={n,sc:Array(n).fill(0),k:0,tg:range(n).map(()=>[0,0])};duBeRound(s);return s;},score:(s,i)=>s.sc[i],act(){},
  bot:(s,p,R)=>{let b=null,bd=1e9;s.T.forEach((o,q)=>{if(q===p||!o.a)return;const d=Math.hypot(o.x-s.T[p].x,o.y-s.T[p].y);if(d<bd){bd=d;b=o;}});return b?[b.x+b.vx*.3,b.y+b.vy*.3]:[0,0];},
  tick(s,dt,inp,R){if(s.end)return;
    if(s.pause>0){s.pause-=dt;if(s.pause<=0)duBeRound(s);return;}
    if(s.wait>0){s.wait-=dt;s.note='Gleich geht es los …';return;}
    s.tm+=dt;s.note='Raus mit den anderen!';if(s.tm>9)s.ar=Math.max(92,DUBAR-(s.tm-9)*7);
    const st=2,h=dt/st;
    for(let i=0;i<st;i++){
      s.T.forEach((o,p)=>{if(!o.a)return;const g=inp[p];let tx=o.x,ty=o.y;if(Array.isArray(g)&&Number.isFinite(+g[0])&&Number.isFinite(+g[1])){tx=duCl(+g[0],-200,200);ty=duCl(+g[1],-200,200);}
        const dx=tx-o.x,dy=ty-o.y,d=Math.hypot(dx,dy)||1,k=Math.min(1,d/50)*560;o.vx+=dx/d*k*h;o.vy+=dy/d*k*h;const f=Math.pow(.28,h);o.vx*=f;o.vy*=f;const sp=Math.hypot(o.vx,o.vy);if(sp>300){o.vx*=300/sp;o.vy*=300/sp;}o.x+=o.vx*h;o.y+=o.vy*h;});
      for(let a=0;a<s.n;a++)for(let b=a+1;b<s.n;b++){const A=s.T[a],B=s.T[b];if(!A.a||!B.a)continue;const dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy);if(d<DUBTR*2&&d>0){const nx=dx/d,ny=dy/d,ov=DUBTR*2-d;A.x-=nx*ov/2;A.y-=ny*ov/2;B.x+=nx*ov/2;B.y+=ny*ov/2;const rel=(A.vx-B.vx)*nx+(A.vy-B.vy)*ny;if(rel>0){const j=rel*1.45;A.vx-=j*nx;A.vy-=j*ny;B.vx+=j*nx;B.vy+=j*ny;zxPush(s,'hit',a,(A.x+B.x)/2+200,(A.y+B.y)/2+200);}}}
      s.T.forEach((o,p)=>{if(o.a&&Math.hypot(o.x,o.y)>s.ar+DUBTR*.35){o.a=0;zxPush(s,'out',p,o.x+200,o.y+200);}});}
    s.T.forEach(o=>{o.x=+o.x.toFixed(1);o.y=+o.y.toFixed(1);o.vx=Math.round(o.vx);o.vy=Math.round(o.vy);});s.ar=+s.ar.toFixed(1);
    const al=range(s.n).filter(p=>s.T[p].a);if(al.length<=1){if(al.length)s.sc[al[0]]++;s.note=al.length?nm(al[0])+' gewinnt die Runde!':'Niemand gewinnt die Runde.';zxPush(s,'rnd',al.length?al[0]:-1,0,s.k);if(al.length&&s.sc[al[0]]>=3)return winBest(s,s.sc);s.pause=2.2;}},
  draw(r,s,me,act,mem,input){mem.s=s;mem.me=me;const om=-me*TAU/s.n,cs=Math.cos(om),sn=Math.sin(om),K=1.2,CY=246;
    const W2S=(x,y)=>[200+(x*cs-y*sn)*K,CY+(x*sn+y*cs)*K],S2W=(X,Y)=>{const x=(X-200)/K,y=(Y-CY)/K;return[x*cs+y*sn,-x*sn+y*cs];};
    let last=0;const put=(X,Y,force)=>{const w=S2W(X,Y);mem.tg=w;if(force||Date.now()-last>45){last=Date.now();input([+w[0].toFixed(0),+w[1].toFixed(0)]);}};
    stage(r,mem,{w:DUW,h:490,hint:'Zieh mit dem Finger, dein Kreisel folgt.',down:(x,y)=>put(x,y,true),move:(x,y)=>put(x,y),up:()=>{if(mem.tg)input(mem.tg.map(Math.round));}},input,(c,dt,t)=>{const s=mem.s;c.clearRect(0,0,DUW,490);c.fillStyle='#5a4470';c.fillRect(0,0,DUW,490);
      mem.shake=Math.max(0,(mem.shake||0)-dt);
      zxEach(mem,s,e=>{if(e.t==='hit'){const q=W2S(e.a-200,e.b-200);zxBurst(mem,q[0],q[1],10,['#fff','#ffc629'],230,{life:.4,r:5});mem.shake=Math.min(.25,mem.shake+.1);}else if(e.t==='out'){mem.fall=mem.fall||{};mem.fall[e.p]=0;mem.fo=mem.fo||{};mem.fo[e.p]=[e.a-200,e.b-200];}else if(e.t==='rnd'){if(e.p>=0){zxText(mem,nm(e.p)+'!',200,130,col(e.p),48,'fs');}}});
      if(s.k!==mem.k){mem.k=s.k;mem.fall={};mem.tr={};mem.gl={};}
      // dunkle Kreise im Hintergrund
      c.fillStyle='rgba(0,0,0,.13)';ell(c,50,90,60,60,'rgba(0,0,0,.13)');ell(c,340,450,90,70,'rgba(0,0,0,.13)');ell(c,360,60,34,34,'rgba(0,0,0,.13)');
      c.save();if(mem.shake>0)c.translate((Math.random()-.5)*12*mem.shake*4,(Math.random()-.5)*12*mem.shake*4);
      // Arena
      const R0=DUBAR*K,Rn=s.ar*K;c.globalAlpha=.3;ell(c,208,CY+10,R0+6,R0+6,'#000');c.globalAlpha=1;ell(c,200,CY,R0+6,R0+6,'#14161f');ell(c,200,CY,R0,R0,'#f7c97d');ell(c,200,CY,R0-16,R0-16,'#ffd996');
      c.strokeStyle='rgba(160,100,40,.3)';c.lineWidth=3;for(const q of[.3,.6]){c.beginPath();c.arc(200,CY,R0*q,0,TAU);c.stroke();}
      if(Rn<R0-2){c.save();c.beginPath();c.arc(200,CY,R0,0,TAU);c.arc(200,CY,Rn,0,TAU,true);c.fillStyle='rgba(240,72,62,.5)';c.fill('evenodd');c.restore();c.beginPath();c.arc(200,CY,Rn,0,TAU);c.strokeStyle='#f0483e';c.lineWidth=5;c.setLineDash([12,9]);c.lineDashOffset=-t*20;c.stroke();c.setLineDash([]);}
      // Kreisel
      const order=range(s.n).sort((a,b)=>s.T[a].y-s.T[b].y);
      for(const p of order){const o=s.T[p];let fx=0;if(!o.a){mem.fall=mem.fall||{};mem.fall[p]=(mem.fall[p]||0)+dt;fx=mem.fall[p];if(fx>1.1)continue;}
        const key='t'+p;let g=mem.gl[key];const tx=o.a?o.x:(mem.fo&&mem.fo[p]?mem.fo[p][0]+o.vx*fx*.3:o.x),ty=o.a?o.y:(mem.fo&&mem.fo[p]?mem.fo[p][1]+o.vy*fx*.3:o.y);
        if(!g||Math.hypot(tx-g.x,ty-g.y)>90)g=mem.gl[key]={x:tx,y:ty};const kk=1-Math.exp(-dt*14);g.x+=(tx-g.x+o.vx*.04)*kk;g.y+=(ty-g.y+o.vy*.04)*kk;
        const q=W2S(g.x,g.y),sc=fx?Math.max(.2,1-fx*.9):1;mem.tr=mem.tr||{};const tr=mem.tr[p]=mem.tr[p]||[];tr.push([q[0],q[1]]);if(tr.length>8)tr.shift();
        if(o.a){tr.forEach((z,i)=>{c.globalAlpha=i/tr.length*.3;ell(c,z[0],z[1],DUBTR*K*.8*(i/tr.length),DUBTR*K*.8*(i/tr.length),col(p),0);});c.globalAlpha=1;}
        c.save();c.globalAlpha=fx?Math.max(0,1-fx*.9):1;duTop(c,q[0],q[1],DUBTR*K*sc,col(p),t*(16+p)+p,p===me);c.restore();
        if(o.a)label(c,p===me?'Du':nm(p),q[0],q[1]+DUBTR*K+14,14,'#fff');}
      c.restore();
      range(s.n).forEach(p=>label(c,String(s.sc[p]),200+(p-(s.n-1)/2)*56,26,30,col(p),5));
      if(s.wait>0&&!s.end)label(c,s.wait>.6?String(Math.ceil(s.wait-.6)):'LOS!',200,CY,72,'#fff',7);
      zxDraw(c,mem,dt);zxDraw(c,mem,dt,'fs');});}});
function duTop(c,x,y,R,color,ang,mine){c.save();c.translate(x,y);c.globalAlpha*=.25;ell(c,R*.3,R*.45,R*1.05,R*.95,'#000');c.globalAlpha=1;
  c.rotate(ang);const n=12;c.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n,q=i%2?R*.84:R*1.12;c[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q);}c.closePath();c.fillStyle='#20232f';c.fill();c.lineWidth=4;c.strokeStyle=LINE;c.lineJoin='round';c.stroke();
  ell(c,0,0,R*.86,R*.86,shade(color,-.3),3.5);ell(c,0,0,R*.66,R*.66,color,0);c.beginPath();c.arc(0,0,R*.66,0,TAU);c.lineWidth=3.5;c.strokeStyle=LINE;c.stroke();
  c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=3;c.beginPath();c.arc(0,0,R*.5,.3,1.3);c.stroke();ell(c,0,0,R*.3,R*.3,'#2b2f45',3);ell(c,0,0,R*.13,R*.13,'#fff',0);c.restore();
  if(mine){c.save();c.translate(x,y);c.strokeStyle='#fff';c.lineWidth=3;c.setLineDash([6,6]);c.lineDashOffset=-ang*8;c.beginPath();c.arc(0,0,R*1.45,0,TAU);c.stroke();c.restore();}}

// ---------- Disco-Tanz: Noten aus den Boxen im Takt auf die Pedale treffen (jeder hat seine eigene Bahn, gleiche Noten)
function duDiPat(sd){const R=RNG(sd),T=[],S=[];let t=2.2,i=0,sd0=R()<.5?0:1;while(t<41){T.push(+t.toFixed(2));if(R()<.62)sd0=1-sd0;S.push(sd0);t+=Math.max(.4,.84-.0085*i);i++;}return{T,S};}
let duDiC=null;const duDiGet=sd=>duDiC&&duDiC.sd===sd?duDiC.P:(duDiC={sd,P:duDiPat(sd)}).P;
function duDiJudge(P,i,x,at){const d=at-P.T[i];if(d<-.2||d>.2)return{r:d<-.32?'err':'none'};if(P.S[i]!==x)return{r:'err'};const a=Math.abs(d);return{r:'hit',q:a<.07?3:a<.14?2:1};}
G({id:'disco',n:'Disco-Tanz',c:ACT,i:'i_disco',bg:'#241a3b',h:'Aus den Lautsprechern oben fallen Noten. Tippe links oder rechts aufs Pedal, wenn die Note genau darauf landet. Je genauer, desto mehr Punkte, und Serien geben Bonus. Daneben getippt gibt eine Tomate ab. Jeder hat seine eigene Bahn, die Noten sind für alle gleich. Wer nach dem Lied die meisten Punkte hat, gewinnt.',
  init(n,R){const sd=R.int(1e6),P=duDiPat(sd);return{n,sd,tm:-2.4,sc:Array(n).fill(0),cb:Array(n).fill(0),ni:Array(n).fill(0),N:P.T.length,end2:+(P.T[P.T.length-1]+1.2).toFixed(1)};},score:(s,i)=>s.sc[i],
  act(s,p,a){if(s.end||s.tm<0||!a||!Number.isInteger(p)||p<0||p>=s.n)return;const x=a.x===1?1:a.x===0?0:-1;if(x<0)return;let at=+a.at;if(!(at>=s.tm-.45&&at<=s.tm+.08))at=s.tm;const P=duDiGet(s.sd),i=s.ni[p];if(i>=s.N)return;
    const j=duDiJudge(P,i,x,at);if(j.r==='hit'){s.ni[p]++;s.cb[p]++;s.sc[p]+=j.q+(s.cb[p]>=10?1:0)+(s.cb[p]>=20?1:0);}else if(j.r==='err'){s.cb[p]=0;s.sc[p]=Math.max(0,s.sc[p]-1);}},
  tick(s,dt){if(s.end)return;s.tm=+(s.tm+dt).toFixed(3);s.note=s.tm<0?'Gleich geht es los …':'Triff die Noten!';if(s.tm<0)return;const P=duDiGet(s.sd);
    for(let p=0;p<s.n;p++)while(s.ni[p]<s.N&&s.tm>P.T[s.ni[p]]+.3){s.ni[p]++;s.cb[p]=0;}
    if(s.tm>s.end2)winBest(s,s.sc);},
  draw(r,s,me,act,mem,input){mem.s=s;mem.me=me;mem.act=act;const P=duDiGet(s.sd);
    const est=()=>{const s=mem.s;return s.tm+(performance.now()-(mem.sT||performance.now()))/1000;};
    const step=x=>{const s=mem.s;if(s.end)return;mem.pose=x?1:-1;mem.pk=.2;if(s.tm<0)return;const ts=est(),i=Math.max(s.ni[mem.me],mem.li||0);mem.hm=mem.hm||{};let res={r:'none'};if(i<s.N)res=duDiJudge(P,i,x,ts);
      mem.pressed=mem.pressed||[0,0];mem.pressed[x]=.18;
      if(res.r==='hit'){mem.hm[i]=res.q;mem.li=i+1;mem.cc=(mem.cc||0)+1;mem.lastq=res.q;mem.fl=mem.fl||[];mem.fl.push({x:x?308:92,t:0,q:res.q});zxBurst(mem,x?308:92,430,10+res.q*4,[col(mem.me),'#fff','#ffc629'],200,{life:.5,r:5});zxText(mem,['','Gut','Fein!','Perfekt!'][res.q],x?308:92,370,res.q===3?'#ffc629':'#fff',res.q===3?34:28);}
      else if(res.r==='err'){mem.cc=0;mem.tom={t:0,x:x?1:-1};}
      mem.act({x,at:+ts.toFixed(3)});};
    stage(r,mem,{w:DUW,h:560,down:x=>step(x<200?0:1)},input,(c,dt,t)=>{const s=mem.s,now=performance.now();c.clearRect(0,0,DUW,560);
      if(s.tm!==mem.ltm){mem.ltm=s.tm;mem.sT=now;}const ts=est(),beat=Math.max(0,1-((ts%.6)/.6));
      // Hintergrund mit dunklen Discokreisen
      c.fillStyle='#241a3b';c.fillRect(0,0,DUW,560);for(const[x,y,rr]of[[60,150,58],[330,110,40],[250,250,70],[40,330,30],[350,300,46]]){ell(c,x,y,rr,rr,'rgba(120,30,90,'+(.3+.2*beat)+')');}
      // Tanzflaeche
      const fy=350;for(let i=0;i<6;i++)for(let j=0;j<4;j++){const x=i*70-10,y=fy+j*52,on=((i+j+Math.floor(ts*1.6))%3===0);c.fillStyle=on?'#4b3a8a':'#2f2457';c.fillRect(x+2,y+2,66,48);}
      c.fillStyle='rgba(0,0,0,.4)';c.fillRect(0,fy-4,DUW,4);
      // Lautsprecher
      for(const sx of[0,1]){const x=sx?320:80,y=52;c.save();c.translate(x,y);const pu=1+beat*.07;box(c,-46,-42,92,112,14,'#1a1a28',4.5);ell(c,0,-14,24*pu,24*pu,'#3b3f58',4);ell(c,0,-14,11*pu,11*pu,'#14161f',3);ell(c,0,34,17*pu,17*pu,'#3b3f58',4);ell(c,0,34,7*pu,7*pu,'#14161f',3);ell(c,-8,-22,4,3,'rgba(255,255,255,.5)');c.restore();}
      // Noten
      const fall=1.7,Y0=112,Y1=430;mem.hm=mem.hm||{};const myc=col(me);
      for(let i=Math.max(0,Math.min(s.ni[me],mem.li||0)-1);i<s.N;i++){const dt2=P.T[i]-ts;if(dt2>fall+.05)break;if(dt2<-.6)continue;const x=P.S[i]?308:92,hitq=mem.hm[i];const resolved=hitq!=null;if(resolved)continue;const y=Y0+(1-dt2/fall)*(Y1-Y0);const missed=i<s.ni[me]&&!resolved;
        c.save();c.globalAlpha=missed?Math.max(0,1-(-dt2)/.5)*.6:1;duNote(c,x,y+(missed?(-dt2)*60:0),myc,missed);c.restore();}
      // Pedale
      mem.pressed=mem.pressed||[0,0];for(const sx of[0,1]){mem.pressed[sx]=Math.max(0,mem.pressed[sx]-dt);const x=sx?308:92,pr=mem.pressed[sx]>0;ell(c,x,Y1+6,52,30,'rgba(0,0,0,.35)',0);ell(c,x,Y1,48,28,shade(myc,-.35),4);ell(c,x,Y1-(pr?1:5),45,26,pr?shade(myc,.35):myc,4);c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=3;c.beginPath();c.ellipse(x,Y1-(pr?1:5),34,18,0,0,TAU);c.stroke();}
      mem.fl=(mem.fl||[]).filter(f=>(f.t+=dt)<.4);for(const f of mem.fl){c.globalAlpha=1-f.t/.4;c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.ellipse(f.x,Y1-4,48+f.t*90,28+f.t*50,0,0,TAU);c.stroke();c.globalAlpha=1;}
      // Taenzer
      mem.pk=Math.max(0,(mem.pk||0)-dt);mem.dp=(mem.dp||0)+((mem.pk>0?mem.pose||0:0)-(mem.dp||0))*Math.min(1,dt*14);
      let hurt=0;if(mem.tom){mem.tom.t+=dt;if(mem.tom.t>.9)mem.tom=null;else hurt=mem.tom.t;}
      duDancer(c,200,fy+90,1.25,mem.dp,t,myc,hurt,mem.cc>=5);
      if(mem.tom){const u=Math.min(1,mem.tom.t/.25),sx=mem.tom.x<0?20:380;if(mem.tom.t<.25){const tx=sx+(200-sx)*u,ty=300+(fy+50-300)*u-Math.sin(u*Math.PI)*60;ell(c,tx,ty,13,13,'#f0483e',3.5);ell(c,tx+1,ty-12,6,3,'#4aa83a',2);}else{for(let i=0;i<7;i++){const a=i*.9,d=(mem.tom.t-.25)*60;ell(c,200+Math.cos(a)*(20+d),fy+50+Math.sin(a)*(14+d*.5),6,6,'#f0483e',0);}label(c,'Igitt!',200,fy-24,30,'#ff8a7a');}}
      // Anzeige
      range(s.n).forEach((p,i)=>{const x=200+(i-(s.n-1)/2)*96;box(c,x-44,168,88,30,15,'#fff',3);ell(c,x-28,183,8,8,col(p),2.5);label(c,String(s.sc[p]),x+10,184,20,LINE,0);});
      if(mem.cc>=3)label(c,'Serie x'+mem.cc,200,232,24,'#ffc629');
      if(s.tm<0)label(c,s.tm<-.6?String(Math.ceil(-s.tm-.6)):'LOS!',200,300,80,'#fff',8);
      zxDraw(c,mem,dt);});
    if(!mem.ui){mem.ui=1;const ic=d=>{const cv=el('canvas',{width:120,height:120});const c=cv.getContext('2d');c.lineCap=c.lineJoin='round';c.strokeStyle=LINE;c.lineWidth=16;c.beginPath();c.moveTo(d>0?34:86,24);c.lineTo(d>0?86:34,60);c.lineTo(d>0?34:86,96);c.stroke();c.strokeStyle='#fff';c.lineWidth=8;c.stroke();cv.style.cssText='width:60px;height:60px';return cv;};
      r.append(el('div',{class:'du-row',style:'grid-template-columns:1fr 1fr'},el('button',{style:'background:'+col(me),onpointerdown:e=>{e.preventDefault();step(0);}},ic(-1)),el('button',{style:'background:'+col(me),onpointerdown:e=>{e.preventDefault();step(1);}},ic(1))));}}});
function duNote(c,x,y,color,dim){ell(c,x,y+2,30,30,'rgba(0,0,0,.35)',0);ell(c,x,y,29,29,dim?'#777':color,4);ell(c,x-8,y-9,10,6,'rgba(255,255,255,.4)');
  c.save();c.translate(x,y);ell(c,-6,9,8,6.5,'#fff',3);c.beginPath();c.moveTo(1,9);c.lineTo(1,-13);c.quadraticCurveTo(12,-11,11,-2);c.strokeStyle=LINE;c.lineWidth=8;c.stroke();c.strokeStyle='#fff';c.lineWidth=4;c.stroke();ell(c,-6,9,6,5,'#fff',0);c.restore();}
function duDancer(c,x,y,S,pose,t,color,hurt,hot){c.save();c.translate(x,y);c.scale(S,S);const bob=Math.abs(Math.sin(t*6))*(hot?6:3),lean=pose*.12+(hurt?Math.sin(hurt*30)*.05:0);
  c.globalAlpha=.3;ell(c,6,50,34,9,'#000');c.globalAlpha=1;c.translate(0,-bob);c.rotate(lean);
  for(const sd of[-1,1])box(c,sd*13-9,14,18,34,7,'#1d2340',3.5),box(c,sd*13-12,42,24,11,5,'#fff',3);
  // Arme
  for(const sd of[-1,1]){const up=Math.abs(pose)>.3&&pose*sd>0?1:0;c.save();c.translate(sd*21,-12);c.rotate(-sd*(up?2.5:.6+Math.sin(t*6+sd)*.15));c.beginPath();c.moveTo(0,0);c.lineTo(0,30);c.lineWidth=17;c.strokeStyle=LINE;c.stroke();c.lineWidth=10;c.strokeStyle=color;c.stroke();ell(c,0,34,8,8,'#f5c79d',3.5);c.restore();}
  box(c,-24,-22,48,48,15,color,4);box(c,-6,-22,12,30,4,'#fff',3);ell(c,0,18,5,5,'#ffc629',2.5);
  ell(c,0,-44,24,23,'#f5c79d',4);c.beginPath();c.moveTo(-25,-48);c.quadraticCurveTo(-28,-78,-4,-76);c.quadraticCurveTo(22,-84,26,-60);c.lineTo(26,-46);c.quadraticCurveTo(18,-62,0,-58);c.quadraticCurveTo(-16,-56,-25,-48);c.closePath();c.fillStyle='#14161f';c.fill();c.lineWidth=3;c.strokeStyle=LINE;c.stroke();
  c.strokeStyle=LINE;c.lineWidth=3.5;c.lineCap='round';c.beginPath();c.moveTo(-14,-42);c.lineTo(-5,-41);c.moveTo(5,-41);c.lineTo(14,-42);c.stroke();c.beginPath();c.arc(0,-31,6,.2,Math.PI-.2);c.stroke();c.restore();}

// ---------- Kopfrechnen: Aufgabe fuer alle, die schnellste richtige Antwort zaehlt
function duMaQ(s,R){s.k++;s.on=0;s.w=1.4;s.tm=0;s.pend=[];s.lk=Array(s.n).fill(0);const lv=Math.min(5,s.k/2|0);let a,b,op,r;const t=R.int(lv<1?2:lv<3?3:4);
  if(t===0){a=2+R.int(9+lv*6);b=2+R.int(9+lv*6);op='+';r=a+b;}else if(t===1){a=8+R.int(12+lv*8);b=2+R.int(a-3);op='−';r=a-b;}
  else if(t===2){a=2+R.int(8+lv);b=2+R.int(8+lv);op='×';r=a*b;}else{b=2+R.int(8);r=2+R.int(9);a=b*r;op='÷';}
  s.q=a+' '+op+' '+b;s.r=r;const set=new Set([r]),cand=[r+1,r-1,r+2,r-2,r+10,r-10,r+R.int(5)+3,r-R.int(5)-3,r*2,r+3];let g=0;while(set.size<4&&g++<40){const v=R.pick(cand)+(g>10?R.int(7)-3:0);if(v>=0&&v!==r)set.add(v);}while(set.size<4)set.add(r+set.size*7);s.a=R.shuffle([...set]);}
G({id:'math',n:'Kopfrechnen',c:'Party',i:'i_math',bg:'#7d5260',h:'Alle bekommen dieselbe Aufgabe. Tippe so schnell wie möglich die richtige Antwort. Wer zuerst richtig liegt, bekommt 1 Punkt. Wer falsch tippt, ist bei dieser Aufgabe raus. Wer zuerst 7 Punkte hat, gewinnt.',
  init(n,R){const s={n,sc:Array(n).fill(0),k:0};duMaQ(s,R);return s;},score:(s,i)=>s.sc[i],
  act(s,p,a){if(s.end||!s.on||!a||a.k!==s.k||!Number.isInteger(p)||p<0||p>=s.n||s.lk[p]||s.pend.some(q=>q[0]===p))return;const c=a.c|0,ms=+a.ms;if(!(c>=0&&c<4)||!(ms>=150&&ms<=60000))return;
    if(s.a[c]!==s.r){s.lk[p]=1;zxPush(s,'bad',p,c,s.k);return;}s.pend.push([p,Math.round(ms)]);if(s.pend.length===1)s.pt=.4;},
  tick(s,dt,inp,R){if(s.end)return;
    if(s.show>0){s.show-=dt;if(s.show<=0){s.show=0;duMaQ(s,R);}return;}
    if(!s.on){s.w-=dt;s.note='Gleich kommt die Aufgabe …';if(s.w<=0)s.on=1;return;}
    s.tm+=dt;s.note='Rechne!';
    if(s.pend.length){s.pt-=dt;if(s.pt<=0){const w=s.pend.reduce((a,b)=>b[1]<a[1]?b:a);s.sc[w[0]]++;s.wn=w[0];zxPush(s,'ok',w[0],s.a.indexOf(s.r),s.k);s.note=nm(w[0])+' war am schnellsten!';if(s.sc[w[0]]>=7)return winBest(s,s.sc);s.on=0;s.show=1.6;}}
    else if(s.tm>15||s.lk.every(x=>x)){s.wn=-1;s.note='Niemand hat es gewusst.';s.on=0;s.show=1.6;}},
  draw(r,s,me,act,mem,input){mem.s=s;mem.me=me;mem.act=act;
    const pick=c=>{const s=mem.s,now=performance.now();if(s.end||!s.on||mem.sentK===s.k||s.lk[mem.me])return;mem.sentK=s.k;mem.ch=c;mem.act({k:s.k,c,ms:Math.round(now-mem.t0)});sync();};
    const sync=()=>{if(!mem.bs)return;const s=mem.s,res=!s.on&&s.show>0;mem.bs.forEach((b,i)=>{const v=s.on||res?String(s.a[i]):'';if(b.textContent!==v)b.textContent=v;b.className=res?(s.a[i]===s.r?'ok':'bad'):!s.on?'off':(mem.sentK===s.k&&mem.ch===i?'bad':'');b.disabled=!s.on||mem.sentK===s.k||!!s.lk[mem.me];if(mem.sentK===s.k&&mem.ch===i&&s.on)b.style.outline='5px solid '+col(mem.me);else b.style.outline='';});};
    stage(r,mem,{w:DUW,h:300},input,(c,dt,t)=>{const s=mem.s,now=performance.now();c.clearRect(0,0,DUW,300);c.fillStyle='#7d5260';c.fillRect(0,0,DUW,300);
      if(s.k!==mem.k){mem.k=s.k;mem.pop=1;mem.ch=-1;}if(s.on&&mem.onK!==s.k){mem.onK=s.k;mem.t0=now;mem.pop=1;}
      mem.pop=Math.max(0,(mem.pop||0)-dt*3);
      zxEach(mem,s,e=>{if(e.t==='ok'){zxBurst(mem,200,150,30,[col(e.p),'#fff','#ffc629'],300,{life:1,r:7});zxText(mem,'+1 '+nm(e.p),200,230,col(e.p),36,'fs');}});
      // schwebende Fragezeichen
      const R2=RNG(7);for(let i=0;i<6;i++){const x=R2()*360+20,y=R2()*260+20,ph=t*.6+i;c.save();c.translate(x,y+Math.sin(ph)*8);c.rotate(Math.sin(ph*.7)*.4);c.globalAlpha=.2;label(c,'?',0,0,64+R2()*40,'#ff6b5e',0);c.restore();}
      const sh=s.on||s.show>0?s.q+' = ':'? ';const u=zxOut(1-mem.pop);const sz=62*(.85+.15*u);
      if(s.on||s.show>0){label(c,s.q+' =',150,140,sz,'#ffc629',7);label(c,s.show>0?String(s.r):'?',345,140,sz,s.show>0?'#7ed08a':'#ff6b5e',7);}
      else label(c,'Achtung …',200,140,50,'#fff',6);
      if(s.on){box(c,60,214,280,14,7,'rgba(0,0,0,.3)');box(c,60,214,Math.max(0,280*(1-s.tm/15)),14,7,'#ffc629',3);}
      range(s.n).forEach((p,i)=>{const x=200+(i-(s.n-1)/2)*92;box(c,x-42,250,84,34,17,'#fff',3);ell(c,x-25,267,9,9,col(p),2.5);label(c,String(s.sc[p]),x+10,268,22,LINE,0);if(s.lk[p]&&s.on){c.globalAlpha=.55;box(c,x-42,250,84,34,17,'#7d5260');c.globalAlpha=1;}});
      sync();zxDraw(c,mem,dt,'fs');zxDraw(c,mem,dt);});
    if(!mem.ui){mem.ui=1;mem.bs=[0,1,2,3].map(i=>el('button',{onpointerdown:e=>{e.preventDefault();pick(i);}},''));r.append(el('div',{class:'du-ans'},mem.bs));}
    sync();}});
