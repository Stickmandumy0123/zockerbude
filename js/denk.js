'use strict';
// ---------- Denk- und Würfelspiele (Präfix dk)
const dkB='Brett',dkC='Karten & Würfel';
document.head.append(el('style',null,`
.dkdice{display:flex;justify-content:center;align-items:center;gap:10px;margin:4px 0;min-height:66px;flex-wrap:wrap}
.dkdice svg{width:62px;height:62px;overflow:visible;display:block}
.dkrl{transform-box:fill-box;transform-origin:center;animation:dkRl .6s cubic-bezier(.16,1,.3,1) backwards}
@keyframes dkRl{0%{transform:translateY(-40px) rotate(-260deg) scale(.5);opacity:0}60%{transform:translateY(4px) rotate(12deg) scale(1.08);opacity:1}100%{transform:none}}
.dkpop{transform-box:fill-box;transform-origin:center;animation:dkPop .32s cubic-bezier(.16,1,.3,1) backwards}
@keyframes dkPop{0%{transform:scale(.2);opacity:0}60%{transform:scale(1.2);opacity:1}100%{transform:none}}
.dkfall{animation:dkFall .4s cubic-bezier(.3,1.3,.5,1) backwards}
@keyframes dkFall{from{transform:translateY(-50px);opacity:0}}
.dkpulse{transform-box:fill-box;transform-origin:center;animation:dkPu 1s ease-in-out infinite}
@keyframes dkPu{50%{transform:scale(1.13)}}
.dkbtn{display:flex;align-items:center;justify-content:center;gap:12px;width:100%;margin:8px 0;padding:10px 14px;font-size:24px;background:#ffc629;border-radius:20px;box-shadow:0 5px 0 var(--ink)}
.dkbtn:active{transform:translateY(3px);box-shadow:0 2px 0 var(--ink)}.dkbtn:disabled{background:#e9edf4;opacity:.85}
.dkbtn.go{animation:bdBeat 1.1s ease-in-out infinite}
.dkrow{display:flex;gap:10px;justify-content:center;margin:8px 0}.dkrow .dkbtn{margin:0}
svg.dk{display:block;width:100%;margin:6px auto;overflow:visible;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
`));
const dkTx=(x,y,t,sz,f,sw)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${sz}" font-family="Lilita,sans-serif" fill="${f||'#fff'}" stroke="${LINE}" stroke-width="${sw==null?sz/5:sw}" paint-order="stroke" stroke-linejoin="round">${t}</text>`;
const dkSv=(w,h,html,mw)=>{const s=svg('svg',{viewBox:`0 0 ${w} ${h}`,class:'dk',style:mw?`max-width:${mw}px`:''});s.innerHTML=html;return s;};
function dkBind(sv,fn){sv.querySelectorAll('[data-q]').forEach(e=>e.onclick=()=>fn(e.getAttribute('data-q')));return sv;}
const dkHit=(x,y,w,h,q,rx)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx||0}" fill="transparent" style="cursor:pointer" data-q="${q}"/>`;
const dkDie=(n,x,y,s,c,used,anim)=>`<g transform="translate(${x} ${y}) scale(${s/100})" opacity="${used?.32:1}"><g class="${anim?'dkrl':''}"><rect x="8" y="13" width="90" height="88" rx="20" fill="${LINE}" opacity=".28"/><rect x="3" y="3" width="92" height="92" rx="20" fill="#fff" stroke="${LINE}" stroke-width="6"/>${(PIPS[n]||[]).map(([a,b])=>`<circle cx="${a}" cy="${b-1}" r="9.5" fill="${c||LINE}"/>`).join('')}</g></g>`;
// Würfelreihe als eigene Grafik; list: [{n,used}]
function dkDiceRow(list,c,anim){const w=list.length*70+4,sv=dkSv(Math.max(w,70),70,list.map((d,i)=>dkDie(d.n,i*70+4,4,62,c,d.used,anim)).join(''));sv.style.width=Math.max(w,70)+'px';sv.style.maxWidth='100%';sv.style.margin='0';return sv;}
const dkCheck=(pa,pb)=>pa&&pb?pa.map((v,i)=>v!==pb[i]):null;
// Taste mit Würfel-Schrift
const dkButton=(t,on,dis,go)=>el('button',{class:'dkbtn'+(go?' go':''),onclick:on,disabled:!!dis},t);

// ---------- Backgammon
// pts[i]: + = Seite 0, - = Seite 1. Seite 0 läuft von 23 nach 0, Seite 1 von 0 nach 23. Abstand zum Ziel: Seite 0 i+1, Seite 1 24-i. Bar = 25.
const bgDist=(sd,i)=>sd?24-i:i+1,bgIdx=(sd,d)=>sd?24-d:d-1;
const bgCnt=(pts,sd,i)=>{const v=pts[i];return sd?(v<0?-v:0):(v>0?v:0);};
const bgClone=S=>({pts:S.pts.slice(),bar:S.bar.slice(),off:S.off.slice()});
function bgLegal(S,sd,v){const out=[],opp=1-sd;
  if(S.bar[sd]>0){if(bgCnt(S.pts,opp,bgIdx(sd,25-v))<2)out.push(25);return out;}
  let maxd=0;for(let f=1;f<=24;f++)if(bgCnt(S.pts,sd,bgIdx(sd,f)))maxd=f;
  for(let f=1;f<=24;f++){if(!bgCnt(S.pts,sd,bgIdx(sd,f)))continue;const t=f-v;
    if(t>=1){if(bgCnt(S.pts,opp,bgIdx(sd,t))<2)out.push(f);}else if(maxd<=6&&(t===0||f===maxd))out.push(f);}
  return out;}
function bgApply(S,sd,f,v){const opp=1-sd;
  if(f===25)S.bar[sd]--;else S.pts[bgIdx(sd,f)]+=sd?1:-1;
  const t=f-v;if(t<1){S.off[sd]++;return{off:true};}
  const i=bgIdx(sd,t);let hit=false;
  if(bgCnt(S.pts,opp,i)===1){S.pts[i]=0;S.bar[opp]++;hit=true;}
  S.pts[i]+=sd?-1:1;return{hit,i};}
function bgDepth(S,sd,dice){let best=0;const seen={};
  for(const v of dice){if(seen[v])continue;seen[v]=1;const r=dice.slice();r.splice(r.indexOf(v),1);
    for(const f of bgLegal(S,sd,v)){const T=bgClone(S);bgApply(T,sd,f,v);best=Math.max(best,1+bgDepth(T,sd,r));if(best===dice.length)return best;}}
  return best;}
// Erlaubte Züge: nur solche, mit denen möglichst viele Würfel genutzt werden (bei einem nur der größere)
function bgMoves(S,sd,dice){const mx=bgDepth(S,sd,dice),out=[];if(!mx)return out;const seen={};
  for(const v of dice){if(seen[v])continue;seen[v]=1;const r=dice.slice();r.splice(r.indexOf(v),1);
    for(const f of bgLegal(S,sd,v)){const T=bgClone(S);bgApply(T,sd,f,v);if(1+bgDepth(T,sd,r)===mx)out.push({f,v});}}
  if(mx===1&&dice.length===2&&dice[0]!==dice[1]){const big=Math.max(...dice);if(out.some(m=>m.v===big))return out.filter(m=>m.v===big);}
  return out;}
function bgEnd(s){s.dice=[];s.rolled=false;nextP(s);}
G({id:'backgammon',n:'Backgammon',c:dkB,i:'i_bg',bg:'#e0926a',
  h:'Würfle und ziehe deine Steine um das Brett bis in dein Heimfeld unten. Ein einzelner Stein des Gegners wird geschlagen und muss über die Bar neu starten. Ein Pasch zählt vierfach. Wer zuerst alle 15 Steine hinausgewürfelt hat, gewinnt. Zu dritt oder viert spielen Teams: Sitz 1 und 3 gegen Sitz 2 und 4.',
  init:()=>{const pts=Array(24).fill(0);pts[23]=2;pts[12]=5;pts[7]=3;pts[5]=5;pts[0]=-2;pts[11]=-5;pts[16]=-3;pts[18]=-5;
    return{turn:0,pts,bar:[0,0],off:[0,0],phase:'open',op:[null,null],dice:[],last:[],rolled:false,rid:0,note:'Auswürfeln: höchste Zahl beginnt'};},
  act(s,p,a,R){if(s.end||p!==s.turn)return;const sd=p%2;
    if(s.phase==='open'){if(a!=='roll'||s.op[sd]!=null)return;return void bgOpen(s,p,sd,R);}
    if(!s.rolled){if(a!=='roll')return;const d1=1+R.int(6),d2=1+R.int(6);s.last=[d1,d2];s.dice=d1===d2?[d1,d1,d1,d1]:[d1,d2];s.rolled=true;s.rid++;s.hit=null;
      if(!bgMoves(s,sd,s.dice).length){s.note=nm(p)+' kann nicht ziehen';bgEnd(s);}else s.note='';return;}
    if(!a||typeof a!=='object'||!s.dice.includes(a.v))return;
    const mv=bgMoves(s,sd,s.dice).filter(m=>m.f===a.f&&m.v===a.v);if(!mv.length)return;
    const r=bgApply(s,sd,a.f,a.v);s.dice.splice(s.dice.indexOf(a.v),1);s.hit=r.hit?r.i:null;s.mv=(s.mv||0)+1;
    if(s.off[sd]===15){winTeam(s,sd);s.dice=[];return;}
    if(!s.dice.length||!bgMoves(s,sd,s.dice).length)bgEnd(s);},
  draw:(r,s,me,act,mem)=>bgDraw(r,s,me,act,mem,true)});
function bgDraw(r,s,me,act,mem,fresh){const sd=me%2,W=400,top=8,rh=44,barY=top+6*rh,barH=72,H=top+12*rh+barH+86,spike=158;
  const mine=!s.end&&s.turn===me,roll=mine&&(s.phase==='open'?s.op[sd]==null:!s.rolled);
  const mv=mine&&s.phase==='play'&&s.rolled?bgMoves(s,sd,s.dice):[];
  const src=[...new Set(mv.map(m=>m.f))],pc=q=>teamCol(q);
  if(mem.sel!=null&&!src.includes(mem.sel))mem.sel=null;
  const tg={};if(mem.sel!=null)for(const m of mv)if(m.f===mem.sel){const t=m.f-m.v<1?'o':'p'+bgIdx(sd,m.f-m.v);if(!tg[t]||m.v<tg[t])tg[t]=m.v;}
  const rowY=k=>k<6?top+k*rh+rh/2:barY+barH+(k-6)*rh+rh/2;
  const slot=i=>i<12?{L:1,k:11-i}:{L:0,k:i-12};
  const prev=fresh?mem.bpts:null,pbar=fresh?mem.bbar:null;mem.bpts=s.pts.slice();mem.bbar=s.bar.slice();
  let h=`<rect x="6" y="${top+9}" width="${W-12}" height="${12*rh+barH}" rx="22" fill="${LINE}" opacity=".28"/><rect x="2" y="${top-4}" width="${W-4}" height="${12*rh+barH+8}" rx="22" fill="#fbe6cb" stroke="${LINE}" stroke-width="5"/>`;
  h+=`<rect x="2" y="${barY}" width="${W-4}" height="${barH}" fill="#e0926a" stroke="${LINE}" stroke-width="4"/>`;
  for(let i=0;i<24;i++){const q=slot(i),y=rowY(q.k),x0=q.L?12:W-12,x1=q.L?12+spike:W-12-spike;
    h+=`<path d="M${x0} ${y-rh/2+1}L${x1} ${y}L${x0} ${y+rh/2-1}z" fill="${(q.k+q.L)%2?'#f0a46a':'#c9603f'}" stroke="${LINE}" stroke-width="3" stroke-linejoin="round"/>`;}
  // Heimfelder: farbiger Balken am Rand
  {const a=rowY(6)-rh/2,b=rowY(11)+rh/2;
    h+=`<rect x="0" y="${a}" width="9" height="${b-a}" rx="4" fill="${pc(0)}" stroke="${LINE}" stroke-width="2.5"/><rect x="${W-9}" y="${a}" width="9" height="${b-a}" rx="4" fill="${pc(1)}" stroke="${LINE}" stroke-width="2.5"/>`;}
  const chk=(x,y,t,cls)=>`<g class="${cls||''}"><ellipse cx="${x+2}" cy="${y+5}" rx="19" ry="17" fill="${LINE}" opacity=".3"/><circle cx="${x}" cy="${y}" r="19" fill="${pc(t)}" stroke="${LINE}" stroke-width="3.5"/><circle cx="${x}" cy="${y}" r="12" fill="none" stroke="${shade(pc(t),.35)}" stroke-width="3"/></g>`;
  let hits='',after='';
  for(let i=0;i<24;i++){const v=s.pts[i],q=slot(i),y=rowY(q.k),c=Math.abs(v),o=v>0?0:1,f=bgDist(sd,i),mineP=c&&o===sd;
    if(c){const sp=Math.min(39,(spike-44)/Math.max(1,c-1)),was=prev?Math.abs(prev[i]):c;
      for(let k=0;k<c;k++){const x=q.L?12+22+k*sp:W-12-22-k*sp,tp=k===c-1;
        h+=chk(x,y,o,tp&&c>was?'dkpop':'');
        if(tp&&c>5)h+=dkTx(x,y+6,c,18);
        if(tp&&mineP&&src.includes(f)&&mem.sel==null)after+=`<circle class="dkpulse" cx="${x}" cy="${y}" r="24" fill="none" stroke="#ffe45c" stroke-width="5" stroke-dasharray="9 6"/>`;
        if(tp&&mineP&&mem.sel===f)after+=`<circle cx="${x}" cy="${y}" r="25" fill="#ffe45c" fill-opacity=".5" stroke="#fff" stroke-width="4"/>`;}}
    const t='p'+i;
    if(tg[t]){const sp=Math.min(39,(spike-44)/Math.max(1,c)),x=q.L?12+22+c*sp:W-12-22-c*sp,hitT=c===1&&o!==sd;
      after+=`<circle class="dkpulse" cx="${x}" cy="${y}" r="20" fill="${hitT?'#ff6b5e':'#ffe45c'}" fill-opacity=".75" stroke="${LINE}" stroke-width="3" stroke-dasharray="7 5"/>`;}
    if(tg[t]||(mineP&&src.includes(f)))hits+=dkHit(q.L?10:W-10-spike-2,y-rh/2,spike+2,rh,t);}
  for(const t of[0,1]){const c=s.bar[t],bx=t?290:110,gap=Math.min(34,120/Math.max(1,c-1));
    for(let k=0;k<c;k++)h+=chk(bx+(k-(c-1)/2)*gap,barY+barH/2,t,pbar&&k===c-1&&c>pbar[t]?'dkpop':'');}
  h+=dkTx(W/2,barY+barH/2+8,'BAR',22);
  if(src.includes(25)){h+=''; after+=`<rect class="dkpulse" x="${sd?180:20}" y="${barY+6}" width="200" height="${barH-12}" rx="26" fill="none" stroke="#ffe45c" stroke-width="5" stroke-dasharray="9 6"/>`;hits+=dkHit(sd?180:20,barY,200,barH,'b');}
  const ty=top+12*rh+barH+14;
  for(const t of[0,1]){const x=t?206:12;h+=`<rect x="${x}" y="${ty}" width="182" height="60" rx="16" fill="${shade(pc(t),.6)}" stroke="${LINE}" stroke-width="4"/>`;
    for(let k=0;k<s.off[t];k++)h+=`<rect x="${x+10+k*11}" y="${ty+10}" width="9" height="40" rx="4" fill="${pc(t)}" stroke="${LINE}" stroke-width="2.5"/>`;
    if(!s.off[t])h+=dkTx(x+91,ty+39,'Aus',24);
    if(t===sd&&tg.o){after+=`<rect class="dkpulse" x="${x-3}" y="${ty-3}" width="188" height="66" rx="18" fill="#ffe45c" fill-opacity=".4" stroke="#ffe45c" stroke-width="4" stroke-dasharray="9 6"/>`;hits+=dkHit(x,ty,182,60,'o');}}
  h+=after+hits;
  const sv=dkBind(dkSv(W,H,h,460),q=>{
    if(q==='o'||tg[q]){act({f:mem.sel,v:tg[q]});mem.sel=null;return;}
    const f=q==='b'?25:bgDist(sd,+q.slice(1));mem.sel=mem.sel===f?null:src.includes(f)?f:null;bgDraw(r,s,me,act,mem,false);});
  const newRoll=fresh&&mem.rid!==undefined&&s.rid&&mem.rid!==s.rid;if(fresh)mem.rid=s.rid||0;
  let dl;
  if(s.phase==='open'){dl=dkDiceRow(s.op.map(n=>({n:n||1,used:n==null})),null,false);
    dl=el('div',{style:'text-align:center'},dl,el('div',{class:'hint',style:'margin:0'},s.op.map((n,t)=>nm(t)+': '+(n||'…')).join('   ')));}
  else if(s.last.length){const rem=s.dice.slice(),all=s.last[0]===s.last[1]?[0,1,2,3].map(k=>({n:s.last[0],used:k>=rem.length})):s.last.map(n=>{const i=rem.indexOf(n);if(i>=0){rem.splice(i,1);return{n};}return{n,used:true};});
    dl=dkDiceRow(all,pc(((s.turn==null?0:s.turn)%2)),newRoll);}else dl=el('div');
  sv.style.maxHeight='calc(100dvh - 215px)';
  const bt=dkButton(roll?(s.phase==='open'?'Auswürfeln':'Würfeln'):s.end?'Ende':mine&&s.rolled?'Ziehe einen Stein':nm(s.turn)+' ist dran',()=>act('roll'),!roll,roll);
  r.replaceChildren(el('div',{class:'dkdice'},dl),bt,sv);
  if(mv.length)r.append(el('p',{class:'hint'},mem.sel==null?'Tippe einen leuchtenden Stein an.':'Tippe ein markiertes Feld an.'));}
function bgOpen(s,p,sd,R){s.op[sd]=1+R.int(6);s.rid++;
  if(s.op[0]!=null&&s.op[1]!=null){if(s.op[0]===s.op[1]){s.note='Gleichstand, nochmal';s.op=[null,null];s.turn=0;return;}
    const w=s.op[1]>s.op[0]?1:0;s.last=s.op.slice();s.dice=s.op.slice();s.phase='play';s.rolled=true;s.turn=w;s.note=nm(w)+' beginnt';
    if(!bgMoves(s,w,s.dice).length){bgEnd(s);}}
  else s.turn=1-sd;}

// ---------- Domino
const dmOK=(t,e)=>t[0]===e||t[1]===e;
// Enden der Kette: [links, rechts]
const dmEnds=s=>s.chain.length?[s.chain[0][0],s.chain[s.chain.length-1][1]]:null;
const dmCan=(s,h)=>{const e=dmEnds(s);return h.map((t,i)=>dmOK(t,e[0])||dmOK(t,e[1])?i:-1).filter(i=>i>=0);};
function dmSettle(s){ // automatisch passen, wenn nichts geht und nichts zu ziehen ist; Sperre erkennen
  for(let k=0;k<=s.n;k++){if(s.end)return;const h=s.hands[s.turn];
    if(!h.length){s.end={w:[s.turn]};return;}
    if(dmCan(s,h).length||s.stock.length){s.pass=0;return;}
    s.pass=(s.pass||0)+1;s.note=nm(s.turn)+' muss passen';
    if(s.pass>=s.n){const sums=s.hands.map(x=>x.reduce((a,t)=>a+t[0]+t[1],0));winBest(s,sums,true);s.end.t='Gesperrt! Wenigste Augen: '+s.end.t;return;}
    nextP(s);}}
function dmPlace(s,p,i,side){const t=s.hands[p][i],e=dmEnds(s);
  if(side==='L'){if(!dmOK(t,e[0]))return false;s.chain.unshift(t[1]===e[0]?[t[0],t[1]]:[t[1],t[0]]);}
  else{if(!dmOK(t,e[1]))return false;s.chain.push(t[0]===e[1]?[t[0],t[1]]:[t[1],t[0]]);}
  s.hands[p].splice(i,1);s.ev={k:'play',p,side};return true;}
G({id:'domino',n:'Domino',c:dkC,i:'i_dom',bg:'#10a5d8',
  h:'Jeder bekommt 7 Steine. Lege einen Stein mit passender Augenzahl an ein Ende der Kette. Hast du keinen, ziehe vom Vorrat, bis du einen hast, oder passe, wenn nichts mehr da ist. Wer zuerst alle Steine los ist, gewinnt. Bei einer Sperre gewinnt, wer die wenigsten Augen hat.',
  init:(n,R)=>{const all=[];for(let a=0;a<7;a++)for(let b=a;b<7;b++)all.push([a,b]);R.shuffle(all);
    const hands=range(n).map(()=>all.splice(0,7)),s={turn:0,chain:[],hands,stock:all,pass:0,n};
    let best=-1,who=0,wi=0;hands.forEach((h,p)=>h.forEach((t,i)=>{const v=(t[0]===t[1]?100:0)+t[0]+t[1];if(v>best){best=v;who=p;wi=i;}}));
    const t=hands[who].splice(wi,1)[0];s.chain.push(t);s.turn=who;s.ev={k:'start'};s.note=nm(who)+' beginnt mit dem höchsten Stein';nextP(s);dmSettle(s);return s;},
  score:(s,i)=>s.hands[i].length+' Steine',
  act(s,p,a){if(s.end||p!==s.turn||!a)return;const h=s.hands[p];s.note='';
    if(a.t==='draw'){if(dmCan(s,h).length||!s.stock.length)return;h.push(s.stock.pop());s.ev={k:'draw',p};dmSettle(s);return;}
    if(a.t==='play'){const i=+a.i;if(!(i>=0&&i<h.length)||(a.side!=='L'&&a.side!=='R'))return;if(!dmPlace(s,p,i,a.side))return;
      if(!h.length){s.end={w:[p],t:nm(p)+' hat keine Steine mehr'};return;}
      nextP(s);dmSettle(s);}},
  draw(r,s,me,act,mem){dmDraw(r,s,me,act,mem,true);}});
function dmTile(x,y,w,h,a,b,o){ // o: 'v' senkrecht (a oben), 'h' waagerecht (a links)
  const v=o==='v',q=v?w:h,half=q;let g=`<g transform="translate(${x} ${y})"><rect x="3" y="5" width="${w}" height="${h}" rx="9" fill="${LINE}" opacity=".28"/><rect x="0" y="0" width="${w}" height="${h}" rx="9" fill="#fff6df" stroke="${LINE}" stroke-width="3.5"/>`;
  const pips=(n,ox,oy)=>(PIPS[n]||[]).map(([px,py])=>`<circle cx="${ox+(0.08+0.84*(px/100))*half}" cy="${oy+(0.08+0.84*(py/100))*half}" r="${half*.085}" fill="#2a2f45"/>`).join('');
  if(v){g+=`<path d="M${w*.16} ${h/2}H${w*.84}" stroke="${LINE}" stroke-width="2.5" stroke-linecap="round"/>`+pips(a,0,0)+pips(b,0,h/2);}
  else g+=`<path d="M${w/2} ${h*.16}V${h*.84}" stroke="${LINE}" stroke-width="2.5" stroke-linecap="round"/>`+pips(a,0,0)+pips(b,w/2,0);
  return g+'</g>';}
const dmBack=(x,y,w,h,v)=>`<g transform="translate(${x} ${y})"><rect x="2" y="3" width="${w}" height="${h}" rx="6" fill="${LINE}" opacity=".28"/><rect width="${w}" height="${h}" rx="6" fill="#2f6fd0" stroke="${LINE}" stroke-width="3"/><path d="M${v?w*.2:w/2} ${v?h/2:h*.2}${v?'H'+w*.8:'V'+h*.8}" stroke="#fff" stroke-opacity=".6" stroke-width="2.5" stroke-linecap="round"/></g>`;
function dmDraw(r,s,me,act,mem,fresh){
  const W=400,mine=!s.end&&s.turn===me,e=dmEnds(s),can=mine?dmCan(s,s.hands[me]):[],pile=s.stock.length;
  if(mem.sel!=null&&(mem.sel>=s.hands[me].length||!can.includes(mem.sel)))mem.sel=null;
  const sel=mem.sel,st=sel!=null?s.hands[me][sel]:null;
  const ends=st?[dmOK(st,e[0])?'L':null,dmOK(st,e[1])?'R':null].filter(Boolean):[];
  const prevC=fresh?mem.chain:null;mem.chain=s.chain.length;const added=prevC!=null&&s.chain.length>prevC?(s.ev&&s.ev.side==='L'?0:s.chain.length-1):-1;
  // Kette als Schlange
  const seq=s.chain.map((t,i)=>({t,i,new:i===added}));
  const ghosts=[];if(ends.includes('L'))ghosts.push({g:'L',n:e[0]});if(ends.includes('R'))ghosts.push({g:'R',n:e[1]});
  const list=[...ghosts.filter(g=>g.g==='L'),...seq,...ghosts.filter(g=>g.g==='R')];
  const per=4,tw=86,th=43,gx=(W-4*tw)/3,rowH=54;let h='';
  const rows=Math.ceil(list.length/per);const cH=Math.max(rows,2)*rowH+12;
  list.forEach((o,k)=>{const rr=Math.floor(k/per),c=k%per,rtl=rr%2===1,x=(rtl?per-1-c:c)*(tw+gx),y=8+rr*rowH;
    if(o.g){h+=`<g class="dkpulse"><rect x="${x+2}" y="${y+2}" width="${tw-4}" height="${th-4}" rx="9" fill="#ffe45c" fill-opacity=".55" stroke="${LINE}" stroke-width="3.5" stroke-dasharray="8 6"/></g>`+dkTx(x+tw/2,y+th/2+8,o.n,24)+dkHit(x,y,tw,th,o.g,9);return;}
    const [a,b]=o.t,ra=rtl?b:a,rb=rtl?a:b;
    h+=`<g class="${o.new?'dkfall':''}">${dmTile(x,y,tw,th,ra,rb,'h')}</g>`;});
  const chain=dkSv(W,cH,h,460);
  // Enden beschriften
  // andere Spieler: verdeckte Hände
  const others=range(s.n).filter(p=>p!==me);
  let oh='';others.forEach((p,k)=>{const y=k*46,c=s.hands[p].length;oh+=`<circle cx="18" cy="${y+22}" r="12" fill="${col(p)}" stroke="${LINE}" stroke-width="3.5"/>`+dkTx(48,y+28,'',14)+`<text x="36" y="${y+28}" font-size="17" font-family="Lilita,sans-serif" fill="#fff" stroke="${LINE}" stroke-width="3.5" paint-order="stroke">${nm(p).slice(0,9)}</text>`;
    for(let i=0;i<c;i++)oh+=dmBack(150+i*30+(c>7?(i*(-8)):0)*0,y+4,20,36,true);
    if(s.turn===p&&!s.end)oh+=`<rect x="0" y="${y}" width="${W}" height="44" rx="14" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 5"/>`;});
  const oS=dkSv(W,Math.max(46*others.length,10),oh,460);
  // Vorrat
  const sp=el('div',{class:'dkrow'},pile?dkButton(`Ziehen (${pile})`,()=>act({t:'draw'}),!(mine&&!can.length),mine&&!can.length):el('span',{class:'hint'},'Vorrat leer'));
  // eigene Hand
  const hand=s.hands[me],hw=Math.min(54,(W-12)/Math.max(hand.length,1)),tw2=Math.min(48,hw-4),th2=tw2*2;
  let hh='';hand.forEach((t,i)=>{const x=6+i*hw+(hw-tw2)/2,ok=can.includes(i),y=(i===sel?0:ok?10:22);
    hh+=`<g style="opacity:${mine&&!ok?.55:1}">${dmTile(x,y,tw2,th2,t[0],t[1],'v')}${i===sel?`<rect x="${x-3}" y="${y-3}" width="${tw2+6}" height="${th2+6}" rx="11" fill="none" stroke="#ffe45c" stroke-width="5"/>`:''}</g>`;
    if(mine&&ok)hh+=dkHit(x-2,0,tw2+4,th2+26,'t'+i);});
  const hS=dkBind(dkSv(W,th2+32,hh,460),q=>{const i=+q.slice(1),t=hand[i];
    const fit=[dmOK(t,e[0])?'L':null,dmOK(t,e[1])?'R':null].filter(Boolean);
    if(fit.length===1||(fit.length===2&&e[0]===e[1]&&false)){mem.sel=null;act({t:'play',i,side:fit[0]});return;}
    mem.sel=mem.sel===i?null:i;dmDraw(r,s,me,act,mem,false);});
  dkBind(chain,q=>{if(sel==null)return;mem.sel=null;act({t:'play',i:sel,side:q});});
  r.replaceChildren(oS,chain,s.end?'':sp,hS,mine&&can.length?el('p',{class:'hint'},sel!=null?'Tippe die gelbe Stelle an.':'Tippe einen Stein an, der passt.'):mine&&!pile?el('p',{class:'hint'},'Du kannst nicht legen.'):'');}

// ---------- Klappe zu
const sbOpen=b=>b.map((o,i)=>o?i+1:0).filter(Boolean);
const sbSum=b=>sbOpen(b).reduce((a,v)=>a+v,0);
function sbCombo(list,t){if(t===0)return true;if(t<0||!list.length)return false;const[f,...r]=list;return sbCombo(r,t-f)||sbCombo(r,t);}
const sbCol=i=>i<3?'#ffc629':i<6?'#ff9a3c':'#7ed14a';
G({id:'shutbox',n:'Klappe zu',c:dkC,i:'i_box',bg:'#a8573c',
  h:'Jeder hat sein eigenes Brett mit den Zahlen 1 bis 9. Würfle und klappe Zahlen zu, die zusammen genau die Augensumme ergeben. Geht das nicht mehr, ist deine Runde vorbei und die offenen Zahlen zählen als Punkte. Wer alles zuklappt, gewinnt sofort, sonst gewinnen die wenigsten Punkte.',
  init:n=>({turn:0,boxes:range(n).map(()=>Array(9).fill(true)),dice:[],last:[],rid:0,done:range(n).map(()=>false),sc:range(n).map(()=>0),note:''}),
  score:(s,i)=>s.done[i]?s.sc[i]+' Pkt':sbSum(s.boxes[i])+' offen',
  act(s,p,a,R){if(s.end||p!==s.turn)return;const b=s.boxes[p];
    if(a==='roll'){if(s.dice.length)return;const one=b[6]===false&&b[7]===false&&b[8]===false;
      s.dice=one?[1+R.int(6)]:[1+R.int(6),1+R.int(6)];s.last=s.dice.slice();s.rid++;s.note='';
      if(!sbCombo(sbOpen(b),s.dice.reduce((x,y)=>x+y,0))){s.done[p]=true;s.sc[p]=sbSum(b);s.dice=[];s.note=nm(p)+': nichts passt, '+s.sc[p]+' Punkte';
        if(s.done.every(Boolean))winBest(s,s.sc,true);else nextP(s,q=>s.done[q]);}return;}
    if(a&&a.t==='flip'&&s.dice.length&&Array.isArray(a.set)){const set=[...new Set(a.set.map(Number))];
      if(!set.length||set.some(v=>!(v>=1&&v<=9)||!b[v-1])||set.reduce((x,y)=>x+y,0)!==s.dice.reduce((x,y)=>x+y,0))return;
      set.forEach(v=>b[v-1]=false);s.dice=[];s.flip=set;
      if(!sbOpen(b).length){s.done[p]=true;s.sc[p]=0;s.end={w:[p],t:nm(p)+' hat alles zugeklappt!'};}}},
  draw(r,s,me,act,mem){const W=400,mine=!s.end&&s.turn===me&&!s.done[me],dsum=s.dice.reduce((a,b)=>a+b,0);
    if(mem.rid!==s.rid||!s.dice.length||!mine)mem.pick=[];
    const newRoll=mem.rid!==undefined&&mem.rid!==s.rid;mem.rid=s.rid;
    const pick=mem.pick,ps=pick.reduce((a,b)=>a+b,0),ob=s.boxes[me];
    const prev=mem.bx;mem.bx=s.boxes.map(b=>b.slice());
    const box=(b,y,sc,mineBox,pid)=>{const tw=40*sc,th=92*sc,g=4*sc,x0=(W-(9*tw+8*g))/2;let h=`<rect x="${x0-10*sc}" y="${y-8*sc}" width="${9*tw+8*g+20*sc}" height="${th+16*sc}" rx="${16*sc}" fill="#6b3a26" stroke="${LINE}" stroke-width="${4*sc}"/><rect x="${x0-5*sc}" y="${y-3*sc}" width="${9*tw+8*g+10*sc}" height="${th+6*sc}" rx="${11*sc}" fill="#3e2418"/>`;
      for(let i=0;i<9;i++){const x=x0+i*(tw+g),open=b[i],was=prev&&prev[pid]?prev[pid][i]:open,sel=pick.includes(i+1);
        const cl=(was&&!open)?'dkfall':'',c=open?sbCol(i):'#ff5a4f';
        if(open){h+=`<g transform="translate(0 ${sel?-8*sc:0})"><rect x="${x+2}" y="${y+5*sc}" width="${tw}" height="${th}" rx="${9*sc}" fill="${LINE}" opacity=".35"/><rect x="${x}" y="${y}" width="${tw}" height="${th}" rx="${9*sc}" fill="${c}" stroke="${LINE}" stroke-width="${3.5*sc}"/><rect x="${x+4*sc}" y="${y+4*sc}" width="${tw-8*sc}" height="${th*.3}" rx="${6*sc}" fill="#fff" opacity=".3"/>${sel?`<rect x="${x-3}" y="${y-3}" width="${tw+6}" height="${th+6}" rx="${11*sc}" fill="none" stroke="#fff" stroke-width="${4*sc}"/>`:''}${dkTx(x+tw/2,y+th*.62,i+1,sc>.6?34:17)}</g>`;}
        else h+=`<g class="${cl}"><rect x="${x}" y="${y+th*.45}" width="${tw}" height="${th*.5}" rx="${8*sc}" fill="${c}" stroke="${LINE}" stroke-width="${3.5*sc}"/><rect x="${x+4*sc}" y="${y+th*.5}" width="${tw-8*sc}" height="${th*.12}" rx="${4*sc}" fill="#fff" opacity=".28"/></g>`;
        if(mineBox&&mine&&open&&s.dice.length&&ps+i+1<=dsum||mineBox&&mine&&open&&sel)h+=dkHit(x-2,y-10,tw+4,th+14,'n'+(i+1));}
      return h;};
    let h=box(ob,14,1,true,me);const sv=dkBind(dkSv(W,128,h,460),q=>{const n=+q.slice(1);const i=pick.indexOf(n);if(i>=0)pick.splice(i,1);else pick.push(n);
      if(pick.reduce((a,b)=>a+b,0)===dsum){const set=pick.slice();mem.pick=[];act({t:'flip',set});}else sbRedraw(r,s,me,act,mem);});
    mem.rd=()=>{};
    // Würfel
    const dl=s.last.length?dkDiceRow(s.last.map(n=>({n,used:!s.dice.length})),null,newRoll):el('div');
    const roll=mine&&!s.dice.length,one=ob[6]===false&&ob[7]===false&&ob[8]===false;
    const bt=dkButton(roll?(one?'Würfeln (1 Würfel)':'Würfeln'):s.end?'Ende':mine?(ps?`Summe ${ps} von ${dsum}`:`Klappe Zahlen zu: ${dsum}`):s.done[me]?'Deine Runde ist vorbei':nm(s.turn)+' ist dran',()=>act('roll'),!roll,roll);
    const others=range(s.n).filter(p=>p!==me);
    const os=others.length?dkSv(W,others.length*82,others.map((p,k)=>`<circle cx="24" cy="${k*82+14}" r="11" fill="${col(p)}" stroke="${LINE}" stroke-width="3.5"/>`+`<text x="42" y="${k*82+20}" font-size="17" font-family="Lilita,sans-serif" fill="#fff" stroke="${LINE}" stroke-width="3.5" paint-order="stroke">${nm(p).slice(0,10)}${s.done[p]?' ('+s.sc[p]+')':''}</text>`+box(s.boxes[p],k*82+28,.5,false,p)).join(''),460):'';
    r.replaceChildren(el('div',{class:'dkdice'},dl),bt,sv,os);}});
function sbRedraw(r,s,me,act,mem){const g=GAMES.find(x=>x.id==='shutbox');g.draw(r,s,me,act,mem);}

// ---------- Farkle
// Wertung einer Auswahl: 0 = ungültig (ein Würfel zählt nicht mit)
function fkScore(v){const c=[0,0,0,0,0,0,0];v.forEach(x=>c[x]++);const n=v.length;if(!n)return 0;
  if(n===6){if(c.slice(1).every(k=>k===1))return 1500;if(c.slice(1).filter(k=>k===2).length===3||(c.slice(1).includes(4)&&c.slice(1).includes(2)))return 1500;}
  let sc=0;for(let f=1;f<=6;f++){const k=c[f];if(!k)continue;
    if(k>=3)sc+=k===3?(f===1?1000:f*100):(k-3)*1000;else if(f===1)sc+=k*100;else if(f===5)sc+=k*50;else return 0;}
  return sc;}
function fkHas(v){const c=[0,0,0,0,0,0,0];v.forEach(x=>c[x]++);if(c[1]||c[5])return true;if(c.some(k=>k>=3))return true;
  if(v.length===6&&(c.slice(1).every(k=>k===1)||c.slice(1).filter(k=>k===2).length===3))return true;return false;}
function fkRoll(s,R){const idx=range(6).filter(i=>!s.lk[i]);idx.forEach(i=>s.d[i]=1+R.int(6));s.rid++;s.phase='pick';
  if(!fkHas(idx.map(i=>s.d[i]))){s.note=nm(s.turn)+': Farkle! '+(s.tp?s.tp+' Punkte verloren':'Kein Punkt');s.fk=s.rid;s.tp=0;fkNext(s);}}
function fkNext(s){s.phase='first';s.lk=Array(6).fill(false);s.tp=0;nextP(s);}
G({id:'farkle',n:'Farkle',c:dkC,i:'i_farkle',bg:'#3daa45',
  h:'Würfle mit 6 Würfeln und lege Würfel beiseite, die Punkte bringen. Eine 1 zählt 100, eine 5 zählt 50, drei gleiche die Zahl mal 100, drei Einsen 1000. Vier, fünf oder sechs gleiche bringen 1000, 2000 oder 3000, Straße und drei Paare 1500. Würfle weiter oder sichere deine Punkte, aber ohne Punktwurf verlierst du alles aus dieser Runde. Sind alle sechs Würfel beiseite, würfelst du wieder mit allen sechs. Wer zuerst 5000 Punkte sichert, gewinnt.',
  init:n=>({turn:0,d:[1,2,3,4,5,6],lk:Array(6).fill(false),tp:0,phase:'first',tot:Array(n).fill(0),rid:0,fk:0,note:''}),
  score:(s,i)=>s.tot[i]+' Pkt',
  act(s,p,a,R){if(s.end||p!==s.turn)return;
    if(a==='roll'){if(s.phase!=='first'&&s.phase!=='roll')return;s.note='';if(s.phase==='first')s.lk=Array(6).fill(false);fkRoll(s,R);return;}
    if(a==='bank'){if(s.phase!=='roll'||!s.tp)return;s.tot[p]+=s.tp;s.note=nm(p)+' sichert '+s.tp;if(s.tot[p]>=5000){s.end={w:[p],t:nm(p)+' hat '+s.tot[p]+' Punkte'};return;}fkNext(s);return;}
    if(a&&a.t==='keep'&&s.phase==='pick'&&Array.isArray(a.idx)){const idx=[...new Set(a.idx.map(Number))];
      if(!idx.length||idx.some(i=>!(i>=0&&i<6)||s.lk[i]))return;const sc=fkScore(idx.map(i=>s.d[i]));if(!sc)return;
      s.tp+=sc;idx.forEach(i=>s.lk[i]=true);s.note='';
      if(s.lk.every(Boolean)){s.lk=Array(6).fill(false);s.note='Alle Würfel zählen, nochmal mit sechs!';}
      s.phase='roll';
      if(a.go==='bank'){s.tot[p]+=s.tp;if(s.tot[p]>=5000){s.end={w:[p],t:nm(p)+' hat '+s.tot[p]+' Punkte'};return;}s.note=nm(p)+' sichert '+s.tp;fkNext(s);}
      else if(a.go==='roll')fkRoll(s,R);}},
  draw(r,s,me,act,mem){const W=400,mine=!s.end&&s.turn===me,pk=mem.pk=(mem.pk&&mem.rid===s.rid&&mine)?mem.pk:[];
    const newRoll=mem.rid!==undefined&&mem.rid!==s.rid,prevLk=mem.lk;mem.rid=s.rid;mem.lk=s.lk.slice();
    const vals=pk.map(i=>s.d[i]),sc=fkScore(vals),ok=pk.length&&sc>0;
    const ds=96,gp=10,x0=(W-3*ds-2*gp)/2;let h='';
    // Würfelfeld: gesicherte liegen oben klein, freie unten groß
    const locked=range(6).filter(i=>s.lk[i]&&s.phase!=='first'),free=range(6).filter(i=>!s.lk[i]||s.phase==='first');
    const showAll=s.phase==='first'&&!s.tp;
    const cl=(i,c)=>c;
    h+=`<rect x="4" y="6" width="${W-8}" height="316" rx="28" fill="${LINE}" opacity=".3"/><rect x="4" y="2" width="${W-8}" height="316" rx="28" fill="#1e7a35" stroke="${LINE}" stroke-width="5"/>`;
    // gesicherte
    if(locked.length){h+=dkTx(W/2,28,'Beiseite',18);locked.forEach((i,k)=>{h+=dkDie(s.d[i],W/2-locked.length*34+k*68+4,36,60,'#b88a00',false,false);});}
    const fy=locked.length?112:50;
    const fr=free.filter(i=>s.phase!=='first'||true);
    (s.phase==='first'&&!s.fk?range(6):free).forEach((i,k)=>{const c=k%3,rw=Math.floor(k/3),x=x0+c*(ds+gp),y=fy+rw*(ds+gp)+(pk.includes(i)?-8:0);
      const isNew=newRoll&&!(prevLk&&prevLk[i]&&s.lk[i]);
      const usable=s.phase==='pick';
      h+=`<g opacity="${s.phase==='first'&&s.fk===s.rid&&false?1:1}">${dkDie(s.d[i],x,y,ds,'#e8403a',false,isNew&&s.phase!=='first')}</g>`;
      if(pk.includes(i))h+=`<rect x="${x-3}" y="${y-3}" width="${ds+6}" height="${ds+6}" rx="24" fill="none" stroke="#ffe45c" stroke-width="6"/>`;
      if(mine&&usable)h+=dkHit(x,y-8,ds,ds+8,'d'+i,22);});
    const sv=dkBind(dkSv(W,locked.length?326:326,h,460),q=>{const i=+q.slice(1),j=pk.indexOf(i);if(j>=0)pk.splice(j,1);else pk.push(i);mem.pk=pk;GAMES.find(x=>x.id==='farkle').draw(r,s,me,act,mem);});
    const st=el('div',{class:'dkrow',style:'margin:2px 0'});
    let info=s.end?'':`${s.tot[s.turn==null?me:s.turn]} von 5000  ·  Runde ${s.tp}`+(ok?` + ${sc}`:'');
    let btns;
    if(!mine||s.end)btns=[dkButton(s.end?'Ende':nm(s.turn)+' ist dran',()=>{},true)];
    else if(s.phase==='first'||(s.phase==='roll'&&false))btns=[dkButton('Würfeln',()=>act('roll'),false,true)];
    else if(s.phase==='roll')btns=[dkButton(`Sichern (${s.tp})`,()=>act('bank'),!s.tp),dkButton('Würfeln',()=>act('roll'),false,true)];
    else btns=[dkButton(ok?`Sichern (${s.tp+sc})`:'Sichern',()=>{mem.pk=[];act({t:'keep',idx:pk,go:'bank'});},!ok),dkButton('Weiter',()=>{mem.pk=[];act({t:'keep',idx:pk,go:'roll'});},!ok,ok)];
    btns.forEach(b=>{b.style.flex='1';st.append(b);});
    const hint=mine&&s.phase==='pick'?(pk.length&&!sc?'Jeder gewählte Würfel muss zählen.':'Tippe die Würfel an, die du behalten willst.'):mine&&s.phase==='first'?'Würfle mit allen sechs Würfeln.':'';
    const tp=s.turn==null?me:s.turn,goal=dkSv(W,40,`<rect x="6" y="6" width="${W-12}" height="28" rx="14" fill="#1f5a2c" stroke="${LINE}" stroke-width="3.5"/><rect x="9" y="9" width="${Math.max(0,Math.min(1,s.tot[tp]/5000))*(W-18)}" height="22" rx="11" fill="${col(tp)}"/>`+dkTx(W/2,28,info,19),460);
    r.replaceChildren(goal,sv,st,hint?el('p',{class:'hint'},hint):'');}});

// ---------- Schlangen & Leitern
const ldJ={1:38,4:14,9:31,21:42,28:84,36:44,51:67,71:91,16:6,47:26,49:11,56:53,62:19,64:60,87:24,93:73,95:75,98:78};
const LDSN=[16,47,49,56,62,64,87,93,95,98];
function ldStep(pos,die){let q=pos+die;if(q>100)q=200-q;return q;}
G({id:'ladders',n:'Schlangen & Leitern',c:dkB,i:'i_lad',bg:'#3b4a5e',
  h:'Würfle und laufe Feld für Feld nach oben bis zur 100. Endest du unten an einer Leiter, steigst du hoch. Endest du auf dem Kopf einer Schlange, rutschst du hinunter. Eine 6 bringt einen zweiten Wurf. Wer über die 100 würfelt, läuft zurück. Wer die 100 zuerst erreicht, gewinnt.',
  init:n=>({turn:0,pos:Array(n).fill(0),die:0,rid:0,mv:null}),
  score:(s,i)=>'Feld '+s.pos[i],
  act(s,p,a,R){if(s.end||p!==s.turn||a!=='roll')return;const d=1+R.int(6),from=s.pos[p],steps=[];let q=from;
    for(let k=0;k<d;k++){q=from+k+1;if(q>100)q=200-q;steps.push(q);}
    let to=ldJ[q]||q;s.die=d;s.rid++;s.mv={p,from,steps,jump:to!==q?to:null,k:s.rid};s.pos[p]=to;
    s.note=to>q?nm(p)+' nimmt die Leiter':to<q?nm(p)+' rutscht die Schlange hinunter':'';
    if(to===100){s.end={w:[p]};return;}
    if(d!==6)nextP(s);else s.note+=(s.note?' · ':'')+'Sechs: nochmal!';},
  draw(r,s,me,act,mem){(mem.tm||[]).forEach(clearTimeout);mem.tm=[];clearInterval(mem.iv);
    const c=38,m=10,V=2*m+10*c,VH=V+34,P=n=>{if(n<1)return[m+c/2+(mem.k0||0),V+18];const i=n-1,row=Math.floor(i/10),cc=row%2?9-i%10:i%10;return[m+cc*c+c/2,m+(9-row)*c+c/2];};
    let h=`<rect x="${m-2}" y="${m+6}" width="${10*c+4}" height="${10*c+2}" rx="14" fill="${LINE}" opacity=".3"/>`;
    h+=`<clipPath id="ldc"><rect x="${m}" y="${m}" width="${10*c}" height="${10*c}" rx="12"/></clipPath><g clip-path="url(#ldc)">`;
    for(let n=1;n<=100;n++){const[x,y]=P(n);h+=`<rect x="${x-c/2}" y="${y-c/2}" width="${c}" height="${c}" fill="${(n+Math.floor((n-1)/10))%2?'#ffe9b8':'#ffc97a'}"/>`+`<text x="${x-c/2+3}" y="${y-c/2+12}" font-size="10.5" font-family="Lilita,sans-serif" fill="#8a5a2a">${n}</text>`;}
    h+=`</g><rect x="${m}" y="${m}" width="${10*c}" height="${10*c}" rx="12" fill="none" stroke="${LINE}" stroke-width="5"/>`;
    {const[x,y]=P(100);h+=bdIcon('crown','#ffc629',x-c/2+2,y-c/2+6,c-6);}
    // Leitern
    for(const a in ldJ){const b=ldJ[a];if(b<+a)continue;const[x1,y1]=P(+a),[x2,y2]=P(b),dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),nx=-dy/L*7,ny=dx/L*7;
      let rungs='';for(let t=12;t<L-6;t+=15){const u=t/L;rungs+=`M${x1+dx*u+nx} ${y1+dy*u+ny}L${x1+dx*u-nx} ${y1+dy*u-ny}`;}
      const rails=`M${x1+nx} ${y1+ny}L${x2+nx} ${y2+ny}M${x1-nx} ${y1-ny}L${x2-nx} ${y2-ny}`;
      h+=`<path d="${rails}${rungs}" stroke="${LINE}" stroke-width="10" stroke-linecap="round"/><path d="${rails}" stroke="#b9743d" stroke-width="5" stroke-linecap="round"/><path d="${rungs}" stroke="#d9954f" stroke-width="4" stroke-linecap="round"/>`;}
    // Schlangen
    const sc=['#2fb56a','#1fa7c9','#e0558a','#8a5ad6','#ef8a2b'];
    LDSN.forEach((a,k)=>{const b=ldJ[a],[x1,y1]=P(a),[x2,y2]=P(b),dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L,w=Math.min(26,L*.35)*(k%2?1:-1);
      const d=`M${x1} ${y1}C${x1+dx*.25+nx*w} ${y1+dy*.25+ny*w} ${x1+dx*.7-nx*w} ${y1+dy*.7-ny*w} ${x2} ${y2}`,col_=sc[k%5];
      h+=`<path d="${d}" stroke="${LINE}" stroke-width="17" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${col_}" stroke-width="10" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${shade(col_,.4)}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round" fill="none"/>`
       +`<circle cx="${x1}" cy="${y1}" r="10.5" fill="${col_}" stroke="${LINE}" stroke-width="3.5"/><circle cx="${x1-3.5}" cy="${y1-2}" r="3" fill="#fff" stroke="${LINE}" stroke-width="1.5"/><circle cx="${x1+3.5}" cy="${y1-2}" r="3" fill="#fff" stroke="${LINE}" stroke-width="1.5"/><circle cx="${x1-3.5}" cy="${y1-2}" r="1.3" fill="${LINE}"/><circle cx="${x1+3.5}" cy="${y1-2}" r="1.3" fill="${LINE}"/>`;});
    // Figuren
    const mv=s.mv,isNew=mv&&mem.mk!==mv.k&&mem.mk!==undefined;mem.mk=mv?mv.k:0;
    const at=(n,p)=>{if(n<1)return[m+18+p*30,V+20];const[x,y]=P(n);return[x+(p%2?7:-7),y+(p>1?6:-3)];};
    const list=s.pos.map((n,p)=>{let start=n;if(isNew&&mv.p===p)start=mv.from;return{p,n,start};});
    list.forEach(o=>{const[x,y]=at(o.start,o.p,0);
      h+=`<g class="ldp" data-p="${o.p}" style="transform:translate(${x}px,${y}px)"><g class="pin"><ellipse cx="2" cy="6" rx="14" ry="5" fill="${LINE}" opacity=".3"/>${bdIcon('pawn',col(o.p),-21,-36,42)}</g></g>`;});
    const can=!s.end&&s.turn===me,dieSp=die(s.die||5,col(s.turn==null?0:s.turn));
    const db=el('button',{class:'dbtn'+(can?' go':''),onclick:()=>act('roll'),disabled:!can},dieSp,s.end?'Ende':can?'Würfeln':nm(s.turn)+' ist dran');
    const sv=dkSv(V,VH,h,460);
    if(isNew){const g=sv.querySelector(`.ldp[data-p="${mv.p}"]`),pin=g.querySelector('.pin');
      const pts=mv.steps.map(q=>at(q,mv.p,1));if(mv.jump)pts.push(at(mv.jump,mv.p,1));
      g.style.transition='transform .13s ease-out';
      pts.forEach((q,i)=>mem.tm.push(setTimeout(()=>{if(!g.isConnected)return;const jump=mv.jump&&i===pts.length-1;g.style.transition=jump?'transform .6s cubic-bezier(.5,0,.3,1)':'transform .13s ease-out';g.style.transform=`translate(${q[0]}px,${q[1]}px)`;if(!jump&&pin.animate)pin.animate([{transform:'translateY(0)'},{transform:'translateY(-9px)'},{transform:'translateY(0)'}],{duration:130});},250+i*150+(jump_(mv,i,pts)?250:0))));
      mem.iv=ludoRoll(dieSp,s.die,col(s.turn==null?0:s.turn));
    }
    r.replaceChildren(sv,db);}});
function jump_(mv,i,pts){return mv.jump&&i===pts.length-1;}

// ---------- Großes Tic-Tac-Toe (9 Felder aus je 9 Feldern)
const btL=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const btWin=(v,t)=>btL.some(l=>l.every(i=>v[i]===t));
G({id:'bigttt',n:'Großes Tic-Tac-Toe',c:dkB,i:'i_big',bg:'#2f5a7c',
  h:'Das Feld besteht aus 9 kleinen Tic-Tac-Toe-Feldern. Wohin du setzt, bestimmt, in welchem kleinen Feld der Gegner als Nächstes spielen muss. Wer ein kleines Feld gewinnt, besitzt es ganz. Wer drei große Felder in einer Reihe besitzt, gewinnt. Zu dritt und viert spielen zwei Teams, Sitz 1 und 3 gegen Sitz 2 und 4.',
  init:()=>({turn:0,b:Array(81).fill(null),big:Array(9).fill(null),next:-1,last:-1}),
  act(s,p,i){if(s.end||p!==s.turn||!(i>=0&&i<81)||s.b[i]!=null)return;const q=Math.floor(i/9),c=i%9,t=team(p);
    if(s.big[q]!=null||(s.next>=0&&s.next!==q))return;
    s.b[i]=t;s.last=i;const sub=s.b.slice(q*9,q*9+9);
    if(btWin(sub,t))s.big[q]=t;else if(sub.every(v=>v!=null))s.big[q]='d';
    if(btWin(s.big,t)){winTeam(s,t);return;}
    if(s.big.every(v=>v!=null)){const a=s.big.filter(v=>v===0).length,b=s.big.filter(v=>v===1).length;if(a===b)s.end={w:[],t:'Gleich viele Felder'};else winTeam(s,a>b?0:1);return;}
    s.next=s.big[c]==null?c:-1;nextP(s);},
  draw(r,s,me,act,mem){const u=41,m=12,V=9*u+2*m+4,prev=mem.bb;mem.bb=s.b.map(v=>v!=null);const mine=!s.end&&s.turn===me;
    const tm=team(me),SY=['mX','mO'];let h=bdPanel(m,m,9*u+4,9*u+4,18,'#fffdf4');
    for(let q=0;q<9;q++){const bx=m+2+(q%3)*3*u,by=m+2+Math.floor(q/3)*3*u,act_=!s.end&&s.big[q]==null&&(s.next<0||s.next===q);
      if(act_)h+=`<rect class="${mine?'dkpulse':''}" x="${bx+2}" y="${by+2}" width="${3*u-4}" height="${3*u-4}" rx="10" fill="#ffe45c" fill-opacity="${mine?.55:.3}"/>`;
      else if(s.big[q]!=null)h+=`<rect x="${bx+2}" y="${by+2}" width="${3*u-4}" height="${3*u-4}" rx="10" fill="${s.big[q]==='d'?'#e3e7ee':shade(col(s.big[q]),.7)}"/>`;
      h+=`<path d="M${bx+u} ${by+8}V${by+3*u-8}M${bx+2*u} ${by+8}V${by+3*u-8}M${bx+8} ${by+u}H${bx+3*u-8}M${bx+8} ${by+2*u}H${bx+3*u-8}" stroke="${LINE}" stroke-width="2.5" stroke-linecap="round" opacity=".75"/>`;}
    for(let i=0;i<81;i++){const q=Math.floor(i/9),c=i%9,x=m+2+(q%3)*3*u+(c%3)*u,y=m+2+Math.floor(q/3)*3*u+Math.floor(c/3)*u;
      if(s.b[i]!=null)h+=`<g class="${prev&&!prev[i]?'dkpop':''}" opacity="${s.big[q]!=null?.55:1}">${bdIcon(SY[s.b[i]],col(s.b[i]),x+3,y+3,u-6)}</g>`+(s.last===i?`<circle cx="${x+u-7}" cy="${y+7}" r="4" fill="#ffc629" stroke="${LINE}" stroke-width="2"/>`:'');}
    for(let q=0;q<9;q++)if(s.big[q]!=null&&s.big[q]!=='d'){const bx=m+2+(q%3)*3*u,by=m+2+Math.floor(q/3)*3*u;h+=`<g class="dkpop">${bdIcon(SY[s.big[q]],col(s.big[q]),bx+8,by+8,3*u-16)}</g>`;}
    h+=`<path d="M${m+2+3*u} ${m+6}V${m+9*u-2}M${m+2+6*u} ${m+6}V${m+9*u-2}M${m+6} ${m+2+3*u}H${m+9*u-2}M${m+6} ${m+2+6*u}H${m+9*u-2}" stroke="${LINE}" stroke-width="6" stroke-linecap="round"/>`;
    if(mine)for(let i=0;i<81;i++){const q=Math.floor(i/9);if(s.b[i]==null&&s.big[q]==null&&(s.next<0||s.next===q)){const x=m+2+(q%3)*3*u+(i%9%3)*u,y=m+2+Math.floor(q/3)*3*u+Math.floor(i%9/3)*u;h+=dkHit(x,y,u,u,i);}}
    const sv=dkBind(dkSv(V,V,h,500),q=>act(+q));
    const info=el('p',{class:'hint'},s.end?'':`Du spielst ${tm?'O':'X'}.`+(mine?(s.next<0?' Setze in ein beliebiges freies Feld.':' Setze ins gelbe Feld.'):''));
    r.replaceChildren(sv,info);}});

// ---------- SOS
const soN=7;
function soFind(b,i,l){const x=i%soN,y=Math.floor(i/soN),out=[],at=(a,c)=>a>=0&&c>=0&&a<soN&&c<soN?b[c*soN+a]:null;
  if(l==='S'){for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){if(!dx&&!dy)continue;if(at(x+dx,y+dy)==='O'&&at(x+2*dx,y+2*dy)==='S')out.push([i,(y+2*dy)*soN+x+2*dx]);}}
  else for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]])if(at(x-dx,y-dy)==='S'&&at(x+dx,y+dy)==='S')out.push([(y-dy)*soN+x-dx,(y+dy)*soN+x+dx]);
  return out;}
G({id:'sos',n:'SOS',c:dkB,i:'i_sos',bg:'#7b4fd6',
  h:'Setze abwechselnd ein S oder ein O auf ein freies Feld. Bildest du mit drei Feldern in einer Reihe das Wort SOS, bekommst du einen Punkt und darfst nochmal. Es zählt waagerecht, senkrecht und schräg, auch mit Buchstaben der anderen. Wenn das Feld voll ist, gewinnen die meisten Punkte.',
  init:n=>({turn:0,b:Array(soN*soN).fill(null),own:Array(soN*soN).fill(null),sc:Array(n).fill(0),lines:[],last:-1}),
  score:(s,i)=>s.sc[i]+' Pkt',
  act(s,p,a){if(s.end||p!==s.turn||!a||(a.l!=='S'&&a.l!=='O'))return;const i=+a.i;if(!(i>=0&&i<soN*soN)||s.b[i]!=null)return;
    s.b[i]=a.l;s.own[i]=p;s.last=i;const f=soFind(s.b,i,a.l);f.forEach(l=>s.lines.push({a:l[0],b:l[1],p}));s.sc[p]+=f.length;
    if(s.b.every(v=>v!=null)){winBest(s,s.sc);return;}
    s.note=f.length?nm(p)+' bildet SOS und darf nochmal':'';if(!f.length)nextP(s);},
  draw(r,s,me,act,mem){const u=54,m=12,V=soN*u+2*m,mine=!s.end&&s.turn===me;const let_=mem.let||'S';
    const prev=mem.sb;mem.sb=s.b.map(v=>v!=null);const pl=mem.nl||0;mem.nl=s.lines.length;
    let h=bdPanel(m,m,soN*u,soN*u,20,'#fffdf4');
    h+=`<path d="${range(soN-1).map(k=>`M${m+(k+1)*u} ${m+12}V${m+soN*u-12}M${m+12} ${m+(k+1)*u}H${m+soN*u-12}`).join('')}" stroke="#c9c2d8" stroke-width="3" stroke-linecap="round"/>`;
    const P=i=>[m+i%soN*u+u/2,m+Math.floor(i/soN)*u+u/2];
    s.b.forEach((v,i)=>{if(v==null)return;const[x,y]=P(i);
      h+=`<g class="${prev&&!prev[i]?'dkpop':''}"><rect x="${x-u/2+5}" y="${y-u/2+5}" width="${u-10}" height="${u-10}" rx="12" fill="${LINE}" opacity=".25" transform="translate(2 3)"/><rect x="${x-u/2+5}" y="${y-u/2+5}" width="${u-10}" height="${u-10}" rx="12" fill="#fff0cf" stroke="${LINE}" stroke-width="3.5"/>${dkTx(x,y+13,v,38,col(s.own[i]),6)}</g>`;});
    s.lines.forEach((l,k)=>{const[x1,y1]=P(l.a),[x2,y2]=P(l.b),d=`M${x1} ${y1}L${x2} ${y2}`;h+=`<path d="${d}" stroke="${LINE}" stroke-width="15" stroke-linecap="round" opacity=".9"/><path class="${k>=pl&&mem.sb&&pl!==undefined&&prev?'bdwl':''}" pathLength="1" d="${d}" stroke="${col(l.p)}" stroke-width="8" stroke-linecap="round"/>`;});
    if(s.last>=0&&!s.end){const[x,y]=P(s.last);h+=`<circle cx="${x+u/2-12}" cy="${y-u/2+12}" r="5" fill="#ffc629" stroke="${LINE}" stroke-width="2.5"/>`;}
    if(mine)s.b.forEach((v,i)=>{if(v==null)h+=dkHit(m+i%soN*u,m+Math.floor(i/soN)*u,u,u,i);});
    const sv=dkBind(dkSv(V,V,h,500),q=>act({i:+q,l:mem.let||'S'}));
    const pick=el('div',{class:'dkrow'},['S','O'].map(l=>{const b=el('button',{class:'dkbtn'+(let_===l?' go':''),style:'flex:1;background:'+(let_===l?'#ffc629':'#fff'),onclick:()=>{mem.let=l;soSet(pick,l);}},l==='S'?'S setzen':'O setzen');b.dataset.l=l;return b;}));
    r.replaceChildren(sv,pick);}});
function soSet(pick,l){pick.querySelectorAll('button').forEach(b=>{const on=b.dataset.l===l;b.style.background=on?'#ffc629':'#fff';b.classList.toggle('go',on);});}

// ---------- Dreiecke
const trN=5,trId=(r,c)=>r*(r+1)/2+c;
const trPts=[],trE=[],trT=[],trEi={};
(()=>{for(let r=0;r<=trN;r++)for(let c=0;c<=r;c++)trPts.push([r,c]);
  const add=(a,b)=>{const k=a+'-'+b;trEi[k]=trEi[b+'-'+a]=trE.length;trE.push([a,b]);};
  for(let r=0;r<=trN;r++)for(let c=0;c<=r;c++){const a=trId(r,c);if(c<r)add(a,trId(r,c+1));if(r<trN){add(a,trId(r+1,c));add(a,trId(r+1,c+1));}}
  const e=(a,b)=>trEi[a+'-'+b];
  for(let r=0;r<trN;r++)for(let c=0;c<=r;c++){const a=trId(r,c),b=trId(r+1,c),d=trId(r+1,c+1);trT.push({v:[a,b,d],e:[e(a,b),e(a,d),e(b,d)]});}
  for(let r=1;r<trN;r++)for(let c=0;c<r;c++){const a=trId(r,c),b=trId(r,c+1),d=trId(r+1,c+1);trT.push({v:[a,b,d],e:[e(a,b),e(b,d),e(a,d)]});}})();
G({id:'triangles',n:'Dreiecke',c:dkB,i:'i_tri',bg:'#0f8a9c',
  h:'Zieh abwechselnd eine Linie zwischen zwei Nachbarpunkten. Wer mit seiner Linie ein Dreieck schließt, bekommt es und darf nochmal. Die meisten Dreiecke gewinnen.',
  init:n=>({turn:0,e:Array(trE.length).fill(null),tri:Array(trT.length).fill(null),sc:Array(n).fill(0),last:-1}),
  score:(s,i)=>s.sc[i]+' Dreiecke',
  act(s,p,a){if(s.end||p!==s.turn||!(a>=0&&a<trE.length)||s.e[a]!=null)return;s.e[a]=p;s.last=a;let got=0;
    trT.forEach((t,k)=>{if(s.tri[k]==null&&t.e.includes(a)&&t.e.every(x=>s.e[x]!=null)){s.tri[k]=p;got++;}});s.sc[p]+=got;
    if(s.e.every(v=>v!=null)){winBest(s,s.sc);return;}
    s.note=got?nm(p)+' schließt '+(got>1?got+' Dreiecke':'ein Dreieck')+' und darf nochmal':'';if(!got)nextP(s);},
  draw(r,s,me,act,mem){const W=400,sx=76,sy=66,ox=W/2,oy=34,V=oy+trN*sy+50,mine=!s.end&&s.turn===me;
    const P=i=>{const[rr,c]=trPts[i];return[ox+(c-rr/2)*sx,oy+rr*sy];};
    const pe=mem.te,pt=mem.tt;mem.te=s.e.map(v=>v!=null);mem.tt=s.tri.map(v=>v!=null);
    let h='';
    trT.forEach((t,k)=>{if(s.tri[k]==null)return;const[a,b,d]=t.v.map(P),cx=(a[0]+b[0]+d[0])/3,cy=(a[1]+b[1]+d[1])/3,c=col(s.tri[k]);
      h+=`<g class="${pt&&!pt[k]?'dkpop':''}"><path d="M${a}L${b}L${d}z" fill="${c}" stroke="${shade(c,-.25)}" stroke-width="10" stroke-linejoin="round"/>`
        +`<path d="M${a}L${b}L${d}z" fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>`
        +`<circle cx="${cx-8}" cy="${cy-2}" r="4.5" fill="#fff" stroke="${LINE}" stroke-width="2"/><circle cx="${cx+8}" cy="${cy-2}" r="4.5" fill="#fff" stroke="${LINE}" stroke-width="2"/><circle cx="${cx-7}" cy="${cy-1}" r="2" fill="${LINE}"/><circle cx="${cx+9}" cy="${cy-1}" r="2" fill="${LINE}"/><path d="M${cx-6} ${cy+7}q6 6 12 0" stroke="${LINE}" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>`;});
    trE.forEach((e,k)=>{const[a,b]=e.map(P);if(s.e[k]==null)h+=`<path d="M${a}L${b}" stroke="#fff" stroke-opacity=".38" stroke-width="5" stroke-dasharray="2 9" stroke-linecap="round"/>`;});
    trE.forEach((e,k)=>{if(s.e[k]==null)return;const[a,b]=e.map(P),c=col(s.e[k]),n=pe&&!pe[k];
      h+=`<path d="M${a}L${b}" stroke="${LINE}" stroke-width="15" stroke-linecap="round"/><path class="${n?'bdln':''}" pathLength="1" d="M${a}L${b}" stroke="${shade(c,.15)}" stroke-width="8" stroke-linecap="round"/>`;});
    trPts.forEach((_,i)=>{const[x,y]=P(i);h+=`<circle cx="${x}" cy="${y+2}" r="11" fill="${LINE}" opacity=".3"/><circle cx="${x}" cy="${y}" r="10" fill="#fff6c9" stroke="${LINE}" stroke-width="4"/>`;});
    if(mine)trE.forEach((e,k)=>{if(s.e[k]!=null)return;const[a,b]=e.map(P);h+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="transparent" stroke-width="34" stroke-linecap="round" style="cursor:pointer" data-q="${k}"/>`;});
    r.replaceChildren(dkBind(dkSv(W,V,h,500),q=>act(+q)),el('p',{class:'hint'},mine?'Tippe eine Linie zwischen zwei Punkten an.':''));}});

// ---------- Barriere
const brGoal=(p,x,y)=>p===0?y===0:p===1?y===8:p===2?x===8:x===0;
function brBlocked(w,x,y,dx,dy){if(dx)return w.some(q=>q[2]===1&&q[0]===Math.min(x,x+dx)&&(q[1]===y||q[1]===y-1));
  return w.some(q=>q[2]===0&&q[1]===Math.min(y,y+dy)&&(q[0]===x||q[0]===x-1));}
const brIn=(x,y)=>x>=0&&y>=0&&x<9&&y<9;
function brMoves(s,p){const[x,y]=s.pos[p],out=[],occ=(a,b)=>s.pos.some((q,i)=>i<s.n&&q[0]===a&&q[1]===b);
  for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0]]){const a=x+dx,b=y+dy;if(!brIn(a,b)||brBlocked(s.w,x,y,dx,dy))continue;
    if(!occ(a,b)){out.push([a,b]);continue;}
    const a2=a+dx,b2=b+dy;
    if(brIn(a2,b2)&&!brBlocked(s.w,a,b,dx,dy)&&!occ(a2,b2))out.push([a2,b2]);
    else for(const[ex,ey]of dx?[[0,-1],[0,1]]:[[-1,0],[1,0]]){const a3=a+ex,b3=b+ey;if(brIn(a3,b3)&&!brBlocked(s.w,a,b,ex,ey)&&!occ(a3,b3)&&!(brIn(a2,b2)&&!brBlocked(s.w,a,b,dx,dy)))out.push([a3,b3]);}}
  return out;}
function brPath(w,p,from){const seen={},q=[from];seen[from]=1;
  while(q.length){const c=q.shift(),x=c%9,y=Math.floor(c/9);if(brGoal(p,x,y))return true;
    for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0]]){const a=x+dx,b=y+dy;if(!brIn(a,b)||brBlocked(w,x,y,dx,dy))continue;const k=b*9+a;if(!seen[k]){seen[k]=1;q.push(k);}}}
  return false;}
function brWallOK(s,x,y,o){if(!(x>=0&&y>=0&&x<8&&y<8))return false;
  for(const q of s.w){if(q[2]===o){if(q[0]===x&&q[1]===y)return false;if(o===1&&q[0]===x&&Math.abs(q[1]-y)===1)return false;if(o===0&&q[1]===y&&Math.abs(q[0]-x)===1)return false;}
    else if(q[0]===x&&q[1]===y)return false;}
  const w=[...s.w,[x,y,o]];for(let p=0;p<s.n;p++)if(!brPath(w,p,s.pos[p][1]*9+s.pos[p][0]))return false;return true;}
G({id:'barrier',n:'Barriere',c:dkB,i:'i_bar',bg:'#262a36',
  h:'Bring deine Figur zur gegenüberliegenden Seite. In jedem Zug ziehst du ein Feld oder setzt eine Mauer, die zwei Felder lang ist. Eine Figur darf über eine andere springen, die direkt vor ihr steht. Mauern dürfen keinem den Weg ganz versperren, es muss immer ein Weg frei bleiben. Zu dritt und viert starten alle von einer eigenen Seite, jeder hat weniger Mauern.',
  init:n=>({turn:0,pos:[[4,8],[4,0],[0,4],[8,4]].slice(0,n),w:[],wl:Array(n).fill(n===2?10:n===3?7:5),last:null}),
  score:(s,i)=>s.wl[i]+' Mauern',
  act(s,p,a){if(s.end||p!==s.turn||!a)return;
    if(a.t==='mv'){if(!brMoves(s,p).some(m=>m[0]===a.x&&m[1]===a.y))return;s.pos[p]=[a.x,a.y];s.last={p,k:'mv'};s.note='';
      if(brGoal(p,a.x,a.y)){s.end={w:[p]};return;}nextP(s);return;}
    if(a.t==='wall'){const x=+a.x,y=+a.y,o=+a.o;if(s.wl[p]<1||(o!==0&&o!==1)||!brWallOK(s,x,y,o))return;s.w.push([x,y,o,p]);s.wl[p]--;s.last={p,k:'wall'};s.note=nm(p)+' setzt eine Mauer';nextP(s);}},
  draw(r,s,me,act,mem){brDraw(r,s,me,act,mem,true);}});
function brDraw(r,s,me,act,mem,fresh){
  const C=33,Gp=12,S=9*C+8*Gp,m=8,V=S+2*m,mine=!s.end&&s.turn===me,rot=s.n===2?(me===1?1:0):[0,1,2,3][me];
  if(fresh){mem.pre=null;}
  const T=(X,Y,w,h)=>rot===0?[X,Y,w,h]:rot===1?[S-X-w,S-Y-h,w,h]:rot===2?[Y,S-X-w,h,w]:[S-Y-h,X,h,w];
  const rc=(X,Y,w,h,at,rx)=>{const[a,b,c,d]=T(X,Y,w,h);return`<rect x="${m+a}" y="${m+b}" width="${c}" height="${d}" rx="${rx||0}" ${at}/>`;};
  const cx=(i,j)=>{const[a,b,c,d]=T(i*(C+Gp),j*(C+Gp),C,C);return[m+a+c/2,m+b+d/2];};
  const wallRect=(x,y,o)=>o===1?[(x+1)*C+x*Gp,y*(C+Gp),Gp,2*C+Gp]:[x*(C+Gp),(y+1)*C+y*Gp,2*C+Gp,Gp];
  const moves=mine&&mem.mode!=='wall'?brMoves(s,me):[];
  let h=bdPanel(0,0,V-6,V-6,22,'#2f3547');
  // Zielseiten
  for(let p=0;p<s.n;p++){const a=p===0?[0,0,S,6]:p===1?[0,S-6,S,6]:p===2?[S-6,0,6,S]:[0,0,6,S];h+=rc(...a,`fill="${col(p)}" opacity=".85"`,3);}
  for(let j=0;j<9;j++)for(let i=0;i<9;i++)h+=rc(i*(C+Gp),j*(C+Gp),C,C,`fill="#434b63" stroke="#1d2130" stroke-width="2"`,8);
  // Mauern
  const pw=fresh?mem.pw:null;mem.pw=s.w.length;
  s.w.forEach((q,k)=>{const[X,Y,w,hh]=wallRect(q[0],q[1],q[2]);h+=`<g class="${pw!=null&&k>=pw?'dkpop':''}">`+rc(X+1.5,Y+2.5,w,hh,`fill="#000" opacity=".3"`,5)+rc(X,Y,w,hh,`fill="${col(q[3])}" stroke="${LINE}" stroke-width="2.5"`,5)+'</g>';});
  // Ziele und Vorschau
  moves.forEach(([a,b])=>{const[x,y]=cx(a,b);h+=`<circle class="dkpulse" cx="${x}" cy="${y}" r="9" fill="#ffe45c" stroke="${LINE}" stroke-width="2.5"/>`;});
  if(mem.pre){const[X,Y,w,hh]=wallRect(...mem.pre);h+=rc(X,Y,w,hh,`fill="#fff" stroke="${col(me)}" stroke-width="4" class="dkpulse"`,5);}
  // Figuren
  const pp=fresh?mem.pp:null;mem.pp=s.pos.map(q=>q.slice());
  s.pos.forEach((q,p)=>{const[x,y]=cx(q[0],q[1]),o=pp&&pp[p]&&(pp[p][0]!==q[0]||pp[p][1]!==q[1])?cx(pp[p][0],pp[p][1]):[x,y];
    h+=`<g class="brp" data-p="${p}" data-x="${x}" data-y="${y}" style="transform:translate(${o[0]}px,${o[1]}px)"><ellipse cx="2" cy="5" rx="14" ry="12" fill="#000" opacity=".35"/><circle r="14.5" fill="${col(p)}" stroke="${LINE}" stroke-width="3.5"/><circle r="8.5" fill="${shade(col(p),.4)}"/><circle cx="-4" cy="-5" r="3.5" fill="#fff" opacity=".7"/></g>`;
    if(p===s.turn&&!s.end)h+=`<circle cx="${x}" cy="${y}" r="20" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="5 5" opacity=".8"/>`;});
  // Treffer
  if(mine&&mem.mode!=='wall')moves.forEach(([a,b])=>{const[x,y]=cx(a,b);h+=`<circle cx="${x}" cy="${y}" r="24" fill="transparent" style="cursor:pointer" data-q="m${a},${b}"/>`;});
  if(mine&&mem.mode==='wall'&&s.wl[me]>0){
    for(let j=0;j<9;j++)for(let i=0;i<8;i++){let[X,Y,w,hh]=[(i+1)*C+i*Gp-7,j*(C+Gp),Gp+14,C];h+=rc(X,Y,w,hh,`fill="#fff" opacity=".10" data-q="g1,${i},${j}" style="cursor:pointer"`,6);}
    for(let j=0;j<8;j++)for(let i=0;i<9;i++){let[X,Y,w,hh]=[i*(C+Gp),(j+1)*C+j*Gp-7,C,Gp+14];h+=rc(X,Y,w,hh,`fill="#fff" opacity=".10" data-q="g0,${i},${j}" style="cursor:pointer"`,6);}}
  const sv=dkSv(V,V,h,500);
  dkBind(sv,q=>{if(q[0]==='m'){const[a,b]=q.slice(1).split(',').map(Number);act({t:'mv',x:a,y:b});return;}
    const[o,i,j]=q.slice(1).split(',').map(Number),L=o===1?[[i,Math.min(j,7)],[i,Math.max(j-1,0)]]:[[Math.min(i,7),j],[Math.max(i-1,0),j]];
    for(const[a,b]of L)if(brWallOK(s,a,b,o)){mem.pre=[a,b,o];brDraw(r,s,me,act,mem,false);return;}});
  // Figuren sanft gleiten lassen
  cancelAnimationFrame(mem.raf);mem.raf=requestAnimationFrame(()=>sv.querySelectorAll('.brp').forEach(g=>{g.style.transition='transform .28s cubic-bezier(.16,1,.3,1)';g.style.transform=`translate(${g.dataset.x}px,${g.dataset.y}px)`;}));
  const bar=el('div',{class:'dkrow'},
    el('button',{class:'dkbtn',style:'flex:1;font-size:20px;background:'+(mem.mode!=='wall'?'#ffc629':'#fff'),onclick:()=>{mem.mode='mv';mem.pre=null;brDraw(r,s,me,act,mem,false);}},'Ziehen'),
    el('button',{class:'dkbtn',style:'flex:1;font-size:20px;background:'+(mem.mode==='wall'?'#ffc629':'#fff'),disabled:!mine||s.wl[me]<1,onclick:()=>{mem.mode='wall';brDraw(r,s,me,act,mem,false);}},'Mauer ('+s.wl[me]+')'));
  const ok=mem.pre?el('div',{class:'dkrow'},el('button',{class:'dkbtn go',style:'width:100%',onclick:()=>{const q=mem.pre;mem.pre=null;mem.mode='mv';act({t:'wall',x:q[0],y:q[1],o:q[2]});}},'Mauer hier setzen')):'';
  r.replaceChildren(sv,bar,ok,el('p',{class:'hint'},!mine?'':mem.mode==='wall'?'Tippe zwischen zwei Felder, dort soll die Mauer stehen.':'Tippe ein gelbes Feld an.'));}
