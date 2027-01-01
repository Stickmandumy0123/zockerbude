'use strict';
// ---------- Logik & Karten: Solitaer, Schiebepuzzle, Kacheln stapeln, Ringe sortieren, Pfeile, Koeniginnen, Labyrinth ausmalen, Zahlenpaare, Steine sprengen, Aufreihen, Suchbild
const loC='Rätsel',loK='Karten & Würfel';
document.head.append(el('style',null,`
.losay{text-align:center;min-height:30px;font:22px Lilita,sans-serif;color:#fff;paint-order:stroke;-webkit-text-stroke:4.5px var(--ink);margin:8px 0 2px}
.lobar{display:flex;gap:8px;margin:12px 0 0}
.lobar button{flex:1;min-height:50px;font-size:18px;box-shadow:0 4px 0 rgba(20,22,31,.35);padding:6px 4px;min-width:0}
.lobar button:active{transform:translateY(2px);box-shadow:0 2px 0 rgba(20,22,31,.35)}
svg.lobd{display:block;width:100%;height:auto;touch-action:manipulation;margin:6px 0}
svg.lobd text{font-family:Lilita,sans-serif;pointer-events:none}
svg.lobd [data-k]{cursor:pointer}
.lopop{animation:loPop .3s cubic-bezier(.16,1,.3,1) backwards}
@keyframes loPop{0%{transform:scale(.3);opacity:0}60%{transform:scale(1.15);opacity:1}100%{transform:scale(1)}}
.loshake{animation:loShake .3s}
@keyframes loShake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.lowin{animation:loWin .7s ease-out}
@keyframes loWin{0%{transform:scale(.6);opacity:0}50%{transform:scale(1.08)}100%{transform:scale(1);opacity:1}}
`));
const loSay=t=>el('div',{class:'losay'},t);
const loBar=(...b)=>el('div',{class:'lobar'},b);
// SVG-Feld aus Text bauen; Elemente mit data-k rufen on(k) auf
function loMount(w,h,html,on){const s=svg('svg',{viewBox:`0 0 ${w} ${h}`,class:'lobd'});s.innerHTML=html;
  s.querySelectorAll('[data-k]').forEach(e=>{e.onclick=()=>on(e.getAttribute('data-k'));});return s;}
// Gleitanimation: Elemente mit data-id (Innenhuelle) fliegen von der alten zur neuen Position
function loFly(s,mem,ms){const pos=mem.lp||{},np={};if(!s.querySelectorAll)return;
  s.querySelectorAll('[data-id]').forEach(e=>{const id=e.getAttribute('data-id'),x=+e.getAttribute('data-x'),y=+e.getAttribute('data-y');np[id]=[x,y];const o=pos[id];
    if(o&&(o[0]!==x||o[1]!==y)&&e.animate)e.animate([{transform:`translate(${o[0]-x}px,${o[1]-y}px)`},{transform:'none'}],{duration:ms||240,easing:'cubic-bezier(.16,1,.3,1)'});});
  mem.lp=np;}
// Farbflaechen mit Kontur als SVG-Text
const loR=(x,y,w,h,r,f,lw,st,ex)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${lw?st||LINE:'none'}" stroke-width="${lw||0}"${ex||''}/>`;
const loT=(t,x,y,sz,f,lw)=>`<text x="${x}" y="${y}" font-size="${sz}" text-anchor="middle" dominant-baseline="central" fill="${f||'#fff'}"${lw===0?'':` stroke="${LINE}" stroke-width="${lw||sz*.22}" stroke-linejoin="round" paint-order="stroke"`}>${t}</text>`;
const loSh=(x,y,w,h,r)=>`<rect x="${x+2}" y="${y+4}" width="${w}" height="${h}" rx="${r}" fill="#14161f" opacity=".22"/>`;
// Kartenzeichen
const LOSU=[
 c=>`<path d="M50 6C32 32 10 44 10 62c0 14 11 22 24 18 6-2 10-5 13-9-1 10-5 17-12 23h30c-7-6-11-13-12-23 3 4 7 7 13 9 13 4 24-4 24-18C90 44 68 32 50 6z" fill="${c}"/>`,
 c=>`<path d="M50 90C20 68 6 52 8 34 10 14 38 8 50 30 62 8 90 14 92 34c2 18-12 34-42 56z" fill="${c}"/>`,
 c=>`<path d="M50 4 88 50 50 96 12 50z" fill="${c}"/>`,
 c=>`<circle cx="50" cy="28" r="21" fill="${c}"/><circle cx="26" cy="61" r="21" fill="${c}"/><circle cx="74" cy="61" r="21" fill="${c}"/><path d="M43 55h14l9 38H34z" fill="${c}"/>`];
const loSuit=(s,x,y,z)=>`<svg x="${x}" y="${y}" width="${z}" height="${z}" viewBox="0 0 100 100">${LOSU[s](s===1||s===2?'#e0314a':'#2b3050')}</svg>`;
const LORK=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
ART.lospade=c=>LOSU[0](c||'#2b3050');ART.lo_heart=c=>LOSU[1](c||'#e0314a');
// Karte (Innenhuelle mit data-id fuer Gleitanimation)
function loCard(id,x,y,w,h,s,rk,o){o=o||{};const sz=w*.42;
  const body=o.back?`${loR(0,0,w,h,w*.13,'#3a82f0',2.5)}${loR(w*.14,h*.1,w*.72,h*.8,w*.07,'none',2,'#9cc4ff')}<path d="M${w/2} ${h*.28}l${w*.22} ${h*.22}-${w*.22} ${h*.22}-${w*.22}-${h*.22}z" fill="#9cc4ff"/>`
   :`${loR(0,0,w,h,w*.13,o.lit?'#fff6c9':'#fff',2.5)}${loT(LORK[rk],w*.27,h*.17,w*.36,s===1||s===2?'#e0314a':'#2b3050',0)}${loSuit(s,w*.08,h*.3,sz*.62)}`+
    (rk>=10?`<rect x="${w*.36}" y="${h*.4}" width="${w*.52}" height="${h*.5}" rx="5" fill="${rk===12?'#ffe27a':rk===11?'#ffc3d6':'#bfe0ff'}" stroke="${LINE}" stroke-width="1.8"/>${loSuit(s,w*.42,h*.5,w*.4)}`:
    loSuit(s,w*.62-w*.24,h*.6-w*.24,w*.48));
  return `<g transform="translate(${x} ${y})"><g data-id="${id}" data-x="${x}" data-y="${y}">${o.nosh?'':loSh(0,0,w,h,w*.13)}${body}${o.sel?loR(-2,-2,w+4,h+4,w*.15,'none',4,'#ffc629'):''}</g></g>`;}
// ================= Solitaer (Klondike, 1 Karte ziehen)
const loSR=c=>c%13,loSS=c=>c/13|0,loSRed=c=>{const s=c/13|0;return s===1||s===2;};
const loSFits=(c,d)=>loSR(d)===loSR(c)+1&&loSRed(c)!==loSRed(d);
// Loeser: Vorrat + Ablage gelten als frei erreichbar (unbegrenzt umwaelzen), deshalb reicht eine Menge
function loSolve(T0,U0,S0,cap){let nodes=0;const seen=new Set();
  const moves=st=>{const{T,U,F,S}=st,m=[];
    T.forEach((p,i)=>{if(p.length){const c=p[p.length-1];if(loSR(c)===F[loSS(c)])m.push([0,'f',i]);}});
    S.forEach(c=>{if(loSR(c)===F[loSS(c)])m.push([0,'sf',c]);});
    T.forEach((p,a)=>{const st0=p.length-U[a];for(let k=st0;k<p.length;k++){const c=p[k];
      T.forEach((q,b)=>{if(a===b)return;const ok=q.length?loSFits(c,q[q.length-1]):(loSR(c)===12&&k>0);
        if(ok)m.push([k===st0?(k>0?1:2):4,'t',a,k,b]);});}});
    const seenS=new Set();S.forEach(c=>{if(seenS.has(c))return;seenS.add(c);T.forEach((q,b)=>{if(q.length?loSFits(c,q[q.length-1]):loSR(c)===12)m.push([3,'st',c,b]);});});
    return m.sort((x,y)=>x[0]-y[0]);};
  const fix=(T,U,a)=>{if(T[a].length&&U[a]<=0)U[a]=1;};
  const apply=(st,m)=>{const T=st.T.map(p=>p.slice()),U=st.U.slice(),F=st.F.slice(),S=st.S.slice();
    if(m[1]==='f'){const c=T[m[2]].pop();F[loSS(c)]++;U[m[2]]--;fix(T,U,m[2]);}
    else if(m[1]==='sf'){S.splice(S.indexOf(m[2]),1);F[loSS(m[2])]++;}
    else if(m[1]==='t'){const run=T[m[2]].splice(m[3]);T[m[4]].push(...run);U[m[2]]-=run.length;U[m[4]]+=run.length;fix(T,U,m[2]);}
    else{S.splice(S.indexOf(m[2]),1);T[m[3]].push(m[2]);U[m[3]]++;}
    return{T,U,F,S};};
  const go=st=>{if(st.F.every(v=>v===13))return true;if(++nodes>cap)return false;
    const k=st.T.map((p,i)=>p.join(',')+'|'+st.U[i]).join(';')+st.F.join('')+st.S.slice().sort((a,b)=>a-b).join(',');
    if(seen.has(k))return false;seen.add(k);
    for(const m of moves(st)){if(go(apply(st,m)))return true;if(nodes>cap)return false;}return false;};
  return go({T:T0.map(p=>p.slice()),U:U0.slice(),F:[0,0,0,0],S:S0.slice()});}
function loSDeal(R){const d=R.shuffle(range(52)),T=[];let k=0;for(let i=0;i<7;i++){T.push(d.slice(k,k+i+1));k+=i+1;}return{T,U:range(7).map(()=>1),S:d.slice(k)};}
const loSSnap=l=>JSON.stringify({t:l.t,u:l.u,f:l.f,stock:l.stock,waste:l.waste});
// legale Ziele fuer die Auswahl: {f:Suit|-1, t:[Stapel]}
function loSTargets(l){const sel=l.sel;if(!sel)return{f:-1,t:[]};
  const c=sel.src==='w'?l.waste[l.waste.length-1]:l.t[sel.p][sel.i],run=sel.src==='w'||sel.i===l.t[sel.p].length-1,out={f:-1,t:[]};
  if(run&&l.f[loSS(c)]===loSR(c))out.f=loSS(c);
  l.t.forEach((q,b)=>{if(sel.src==='t'&&sel.p===b)return;if(q.length?loSFits(c,q[q.length-1]):(loR0(c)&&!(sel.src==='t'&&sel.i===0)))out.t.push(b);});return out;}
const loR0=c=>loSR(c)===12;
RACE({id:'solitaire',n:'Solitär',c:loK,i:'i_solitaire',bg:'#2fae4a',first:true,
  h:'Alle spielen dieselbe Kartenmischung, und sie ist lösbar. Tippe eine Karte und dann den Ort, wohin sie soll. Im Stapel legst du absteigend und abwechselnd rot und schwarz. Die vier Ablagen oben füllst du je Farbe von Ass bis König. Tippe den Vorrat, um eine Karte zu ziehen. Mit Rückgängig nimmst du Züge zurück. Wer zuerst alles abgelegt hat, gewinnt.',
  make(R){let d=null;for(let t=0;t<40;t++){d=loSDeal(R);if(loSolve(d.T,d.U,d.S,30000))return d;}return d;},
  start(q){return{t:q.T.map(p=>p.slice()),u:q.U.slice(),f:[0,0,0,0],stock:q.S.slice().reverse(),waste:[],sel:null,hist:[],moves:0,done:false,bad:0};},
  draw(r,l,redraw,report,mem){
    const W=356,CW=46,CH=64,X=i=>6+i*50,TY=92;
    const save=()=>{l.hist.push(loSSnap(l));if(l.hist.length>300)l.hist.shift();};
    const done=()=>l.f.every(v=>v===13);
    const fin=()=>{l.moves++;l.sel=null;if(done())l.done=true;report(l.f.reduce((a,b)=>a+b,0)*10,l.done,l.done);redraw();};
    const fixUp=a=>{if(l.t[a].length&&l.u[a]<=0)l.u[a]=1;};
    const tryF=()=>{const sel=l.sel,tg=loSTargets(l);if(tg.f<0)return false;save();
      if(sel.src==='w')l.waste.pop();else{l.t[sel.p].pop();l.u[sel.p]--;fixUp(sel.p);}l.f[tg.f]++;fin();return true;};
    const toPile=b=>{const sel=l.sel,tg=loSTargets(l);if(!tg.t.includes(b)){l.bad=1;l.sel=null;redraw();return;}save();
      if(sel.src==='w'){l.t[b].push(l.waste.pop());l.u[b]++;}
      else{const run=l.t[sel.p].splice(sel.i);l.t[b].push(...run);l.u[sel.p]-=run.length;l.u[b]+=run.length;fixUp(sel.p);}fin();};
    const on=k=>{if(l.done)return;const[a,x,y]=k.split(':');
      if(a==='stock'){save();if(l.stock.length)l.waste.push(l.stock.pop());else{l.stock=l.waste.reverse();l.waste=[];}l.sel=null;fin();return;}
      if(a==='w'){if(!l.waste.length)return;if(l.sel&&l.sel.src==='w'){if(!tryF())l.sel=null;redraw();return;}l.sel={src:'w'};redraw();return;}
      if(a==='f'){if(l.sel&&!tryF()){l.sel=null;redraw();}return;}
      const p=+x,i=+y;
      if(l.sel){if(l.sel.src==='t'&&l.sel.p===p&&l.sel.i===i){if(!tryF())l.sel=null;redraw();return;}toPile(p);return;}
      if(a==='t'&&i>=l.t[p].length-l.u[p]){l.sel={src:'t',p,i};redraw();}};
    const undo=()=>{if(l.done||!l.hist.length)return;const o=JSON.parse(l.hist.pop());Object.assign(l,o,{sel:null});report(l.f.reduce((a,b)=>a+b,0)*10,false,false);redraw();};
    const tg=loSTargets(l);    const ys=l.t.map((p,a)=>{const o=[];let y=TY;p.forEach((c,i)=>{o.push(y);y+=i>=p.length-l.u[a]?24:11;});return o;});
    const H=Math.max(400,...ys.map((o,a)=>(o.length?o[o.length-1]:TY)+CH+16));
    let m='';
    // Vorrat
    m+=l.stock.length?loCard('stock',X(0),8,CW,CH,0,0,{back:true}):loR(X(0),8,CW,CH,6,'rgba(255,255,255,.25)',3,'rgba(20,22,31,.5)');
    m+=`<rect data-k="stock" x="${X(0)-3}" y="5" width="${CW+6}" height="${CH+6}" fill="transparent"/>`;
    if(!l.stock.length&&l.waste.length)m+=loT('neu',X(0)+CW/2,8+CH/2,15,'#fff');
    // Ablage (Waste)
    if(l.waste.length){const c=l.waste[l.waste.length-1];m+=loCard('c'+c,X(1),8,CW,CH,loSS(c),loSR(c),{sel:l.sel&&l.sel.src==='w'})+`<rect data-k="w" x="${X(1)}" y="8" width="${CW}" height="${CH}" fill="transparent"/>`;}
    // Ziele
    for(let s=0;s<4;s++){const x=X(3+s);
      if(l.f[s]){const c=s*13+l.f[s]-1;m+=loCard('c'+c,x,8,CW,CH,s,loSR(c),{});}else m+=loR(x,8,CW,CH,6,'rgba(255,255,255,.3)',3,'rgba(20,22,31,.5)')+loSuit(s,x+CW*.22,8+CH*.3,CW*.56).replace('<svg ','<svg opacity=".35" ');
      if(tg.f===s)m+=loR(x-2,6,CW+4,CH+4,8,'none',4,'#ffc629',' class="lopop"');
      m+=`<rect data-k="f:${s}" x="${x}" y="8" width="${CW}" height="${CH}" fill="transparent"/>`;}
    // Stapel
    l.t.forEach((p,a)=>{const x=X(a),top=p.length-l.u[a];
      if(!p.length){m+=loR(x,TY,CW,CH,6,'rgba(255,255,255,.22)',3,'rgba(20,22,31,.45)')+`<rect data-k="e:${a}:0" x="${x}" y="${TY}" width="${CW}" height="${CH}" fill="transparent"/>`;if(tg.t.includes(a))m+=loR(x-2,TY-2,CW+4,CH+4,8,'none',4,'#ffc629');return;}
      p.forEach((c,i)=>{const y=ys[a][i],up=i>=top,selc=l.sel&&l.sel.src==='t'&&l.sel.p===a&&i>=l.sel.i;
        m+=loCard('c'+c,x,y,CW,CH,loSS(c),loSR(c),{back:!up,lit:selc,nosh:i<p.length-1&&!up});
        m+=`<rect data-k="t:${a}:${i}" x="${x}" y="${y}" width="${CW}" height="${i<p.length-1?(up?24:11):CH}" fill="transparent"/>`;});
      if(tg.t.includes(a))m+=loR(x-2,ys[a][p.length-1]-2,CW+4,CH+4,8,'none',4,'#ffc629');});
    const sv=loMount(W,H,m,on);l.bad=0;
    r.replaceChildren(loSay(l.done?'Geschafft in '+l.moves+' Zügen!':'Ablage: '+l.f.reduce((a,b)=>a+b,0)+' von 52'),sv,loBar(btn('Rückgängig',undo,!l.hist.length||l.done)));
    loFly(sv,mem);
  }});
// ================= Schiebepuzzle
const loBirds=(x,y,k)=>`<path d="M${x} ${y}q${8*k} ${-9*k} ${16*k} 0q${8*k} ${-9*k} ${16*k} 0" fill="none" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/>`;
const loScene=`<rect width="400" height="400" fill="#ffc94d"/><rect width="400" height="130" fill="#ff8a5c"/><rect y="130" width="400" height="60" fill="#ffad5a"/>
<circle cx="250" cy="170" r="74" fill="#ffe9a0" stroke="${LINE}" stroke-width="5"/><circle cx="250" cy="170" r="50" fill="#fff6cf"/>
<path d="M-10 230L70 120 135 200 190 150 270 240Z" fill="#8d5fc9" stroke="${LINE}" stroke-width="5" stroke-linejoin="round"/><path d="M70 120l30 36-14-6-12 14-10-16z" fill="#fff" opacity=".85"/>
<path d="M170 240L270 140 340 210 410 160V250Z" fill="#6a43a8" stroke="${LINE}" stroke-width="5" stroke-linejoin="round"/>
<rect y="240" width="400" height="160" fill="#2fa6e8" stroke="${LINE}" stroke-width="5"/><path d="M0 268h70M110 268h110M250 268h120M40 300h120M190 300h150M0 335h90M130 335h140M310 335h100M60 370h120M220 370h140" stroke="#bfeaff" stroke-width="7" stroke-linecap="round"/>
<path d="M60 318l130 0-18 34H82z" fill="#e2573f" stroke="${LINE}" stroke-width="5" stroke-linejoin="round"/><path d="M124 316V214l-50 86z" fill="#fff" stroke="${LINE}" stroke-width="5" stroke-linejoin="round"/><path d="M130 316V240l36 66z" fill="#ffdb3a" stroke="${LINE}" stroke-width="5" stroke-linejoin="round"/><path d="M124 214V196l16 8-16 8" fill="#f0483e" stroke="${LINE}" stroke-width="4"/>
<path d="M310 400c-4-50 0-100 14-150" stroke="${LINE}" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M310 400c-4-50 0-100 14-150" stroke="#a8714a" stroke-width="12" fill="none" stroke-linecap="round"/>
<path d="M324 250c-22-30-50-24-64-8 26-6 44 2 64 8zM324 250c10-34 40-44 64-30-26 4-44 14-64 30zM324 250c-30-6-48 6-54 26 20-14 36-22 54-26zM324 250c26 0 44 16 46 34-18-16-30-26-46-34z" fill="#3fbf58" stroke="${LINE}" stroke-width="5" stroke-linejoin="round"/>
${loBirds(40,60,1)}${loBirds(150,40,.8)}${loBirds(290,72,.7)}`;
const loSLS=4;
function loSShuffle(R,n){const b=range(loSLS*loSLS).map(i=>(i+1)%(loSLS*loSLS));let z=loSLS*loSLS-1,last=-1;
  for(let k=0;k<n||b.every((v,i)=>v===(i+1)%16);k++){const o=[];const r=z/loSLS|0,c=z%loSLS;if(r>0)o.push(z-loSLS);if(r<loSLS-1)o.push(z+loSLS);if(c>0)o.push(z-1);if(c<loSLS-1)o.push(z+1);
    const f=o.filter(x=>x!==last),t=R.pick(f.length?f:o);[b[z],b[t]]=[b[t],b[z]];last=z;z=t;}
  return b;}
RACE({id:'sliding',n:'Schiebepuzzle',c:loC,i:'i_sliding',bg:'#35617f',first:true,
  h:'Alle lösen dasselbe Schiebepuzzle. Tippe eine Kachel neben der Lücke, und sie rutscht hinein. Tippst du weiter weg in derselben Reihe, rutschen gleich mehrere mit. Sortiere die Zahlen von 1 bis 15, dann ist das Bild fertig. Wer zuerst fertig ist, gewinnt.',
  make(R){return{b:loSShuffle(R,220)};},
  start(q){return{b:q.b.slice(),moves:0,done:false,q};},
  draw(r,l,redraw,report,mem){
    const N=loSLS,T=84,X0=8,Y0=8,S=N*T+16,ok=i=>l.b[i]===(i+1)%16,good=()=>l.b.filter((v,i)=>v&&ok(i)).length;
    const on=k=>{if(l.done)return;const i=+k,z=l.b.indexOf(0),ri=i/N|0,ci=i%N,rz=z/N|0,cz=z%N;if(ri!==rz&&ci!==cz)return;
      const st=ri===rz?(i<z?1:-1):(i<z?N:-N);let p=z;while(p!==i){const q=p-st;l.b[p]=l.b[q];p=q;}l.b[i]=0;l.moves++;
      if(l.b.every((v,j)=>v===(j+1)%16))l.done=true;report(good()*10,l.done,l.done);redraw();};
    let m=`<defs><g id="loSc">${loScene}</g></defs>`+loR(0,0,S,S,18,'#1f3d52',5)+loR(6,6,S-12,S-12,13,'#274c66',0);
    for(let i=0;i<N*N;i++){const v=l.b[i],x=X0+(i%N)*T,y=Y0+(i/N|0)*T;const w=v?v:16;
      if(!v&&!l.done)continue;
      const sx=((w-1)%N)*100,sy=((w-1)/N|0)*100;
      m+=`<g transform="translate(${x} ${y})"><g data-id="${w}" data-x="${x}" data-y="${y}">${loSh(2,2,T-4,T-4,8)}<svg x="2" y="2" width="${T-4}" height="${T-4}" viewBox="${sx} ${sy} 100 100"><use href="#loSc"/></svg>${loR(2,2,T-4,T-4,8,'none',4)}${!l.done?loT(w,T-17,T-16,24,ok(i)?'#ffe27a':'#fff'):''}</g></g>`;
      m+=`<rect data-k="${i}" x="${x}" y="${y}" width="${T}" height="${T}" fill="transparent"/>`;}
    const sv=loMount(S,S,m,on);
    const pv=`<svg viewBox="0 0 400 400" width="64" height="64" style="flex:none;border:3px solid #14161f;border-radius:10px;background:#fff">${loScene}</svg>`;
    const top=el('div',{style:'display:flex;align-items:center;gap:12px;justify-content:center'});top.innerHTML=pv;top.append(loSay(l.done?'Bild fertig in '+l.moves+' Zügen!':'Zug '+l.moves+' · '+good()+' von 15 richtig'));
    r.replaceChildren(top,sv);loFly(sv,mem,180);
  }});
// ================= Kacheln stapeln
const LOTM=['apple','orange','lemon','melon','kiwi','cherry','banana','peach'],LOTMC=['#ffd9d4','#ffe2bd','#fff3b0','#d5f2cf','#e7e0c8','#ffd1e0','#fff3b0','#ffe0d2'];
const loTLay=[...range(20).map(i=>[i%4,(i/4|0),0]),...range(12).map(i=>[.5+i%3,.5+(i/3|0),1]),[1,1,2],[2,1,2],[1,2,2],[2,2,2]];
const loTCov=(T,a)=>T.some(b=>b.on&&b.z>a.z&&Math.abs(b.x-a.x)<1&&Math.abs(b.y-a.y)<1);
RACE({id:'tapmatch',n:'Kacheln stapeln',c:loC,i:'i_tapmatch',bg:'#ec5e54',first:true,
  h:'Alle haben dieselben Kachelstapel. Tippe eine freie Kachel, die nicht verdeckt ist, und sie wandert unten in die Leiste. Drei gleiche in der Leiste verschwinden. Ist die Leiste mit sieben Kacheln voll, ist die Runde aus. Räume alle Kacheln ab, um zu gewinnen. Wer zuerst fertig ist, gewinnt.',
  make(R){const T=loTLay.map(([x,y,z])=>({x,y,z,on:true,t:0})),ord=[];
    for(let k=0;k<T.length;k++){const f=T.filter(a=>a.on&&!loTCov(T,a)),a=R.pick(f);a.on=false;ord.push(a);}
    const ty=R.shuffle(range(T.length/3).map(i=>i%8));ord.forEach((a,i)=>a.t=ty[i/3|0]);
    return{T:T.map(a=>({x:a.x,y:a.y,z:a.z,t:a.t}))};},
  start(q){return{T:q.T.map(a=>({...a,on:true})),tray:[],q,moves:0,done:false,out:false,clr:null};},
  draw(r,l,redraw,report,mem){
    const W=356,TW=66,TH=76,SX=72,SY=78,X0=(W-3*SX-TW)/2+2,Y0=18,BY=Y0+4*SY+TH+26;
    const n=l.T.filter(a=>a.on).length,sc=()=>(l.T.length-l.T.filter(a=>a.on).length)*10;
    const face=(a,x,y,k,id,ex)=>{const z=a?a.t:0;return`<g transform="translate(${x} ${y}) scale(${k})"><g data-id="${id}" data-x="${x}" data-y="${y}">${loR(0,8,TW,TH,12,'#14161f',0,'','')}${loR(0,0,TW,TH,12,'#fffdf5',4)}${loR(6,6,TW-12,TH-12,8,LOTMC[z],0)}<svg x="8" y="${(TH-TW+16)/2}" width="${TW-16}" height="${TW-16}" viewBox="-6 -6 112 112">${inked(LOTM[z],null)}</svg>${ex||''}</g></g>`;};
    const on=k=>{const i=+k,a=l.T[i];if(l.done||l.clr||l.out||!a.on||loTCov(l.T,a)||l.tray.length>=7)return;
      a.on=false;l.moves++;
      // neben gleiche Kacheln einsortieren
      let at=l.tray.length;for(let j=l.tray.length-1;j>=0;j--)if(l.T[l.tray[j]].t===a.t){at=j+1;break;}l.tray.splice(at,0,i);
      const same=l.tray.filter(j=>l.T[j].t===a.t);
      if(same.length>=3){l.clr=same.slice(0,3);redraw();setTimeout(()=>{l.tray=l.tray.filter(j=>!l.clr.includes(j));l.clr=null;
        if(!l.T.some(b=>b.on)){l.done=true;}report(sc(),l.done,l.done);redraw();},320);return;}
      if(l.tray.length>=7)l.out=true;report(sc(),false,false);redraw();};
    let m=loR(0,0,W,BY+70,0,'none',0);
    const order=l.T.map((a,i)=>i).filter(i=>l.T[i].on).sort((a,b)=>l.T[a].z-l.T[b].z||l.T[a].y-l.T[b].y);
    for(const i of order){const a=l.T[i],x=X0+a.x*SX,y=Y0+a.y*SY,cov=loTCov(l.T,a);
      m+=face(a,x,y,1,'t'+i,cov?loR(0,0,TW,TH,12,'#1f2440',0,'',' opacity=".38"'):'');
      if(!cov&&!l.done)m+=`<rect data-k="${i}" x="${x}" y="${y}" width="${TW}" height="${TH}" fill="transparent"/>`;}
    m+=loR(2,BY-8,W-4,72,16,'#b93e36',4)+loR(8,BY-2,W-16,60,11,'#8f2f29',0);
    for(let j=0;j<7;j++)m+=loR(10+j*49,BY+2,45,54,9,'#a8362f',0);
    l.tray.forEach((id,j)=>{const a=l.T[id],c=l.clr&&l.clr.includes(id);m+=face(a,10+j*49,BY+2+(c?-4:0),.68,'t'+id,c?loR(0,0,TW,TH,12,'none',8,'#ffc629'):'');});
    const sv=loMount(W,BY+70,m,on);
    r.replaceChildren(loSay(l.done?'Alles abgeräumt!':l.out?'Leiste voll! Neustart?':'Noch '+n+' Kacheln'),sv,loBar(btn('Neustart',()=>{if(l.clr)return;l.T=l.q.T.map(a=>({...a,on:true}));l.tray=[];l.moves=0;l.done=false;l.out=false;report(0,false,false);redraw();},l.clr||l.done)));
    loFly(sv,mem,300);
  }});
// ================= Ringe sortieren
const LORC=['#f0483e','#2f9bf2','#35b56a','#ffc629','#9b5de5','#ff7f32'],LORN=4;
function loRSolve(P0,cap){let n=0;const seen=new Set(),P=P0.map(p=>p.slice());
  const done=()=>P.every(p=>!p.length||(p.length===LORN&&p.every(c=>c===p[0])));
  const go=()=>{if(done())return true;if(++n>cap)return false;const k=P.map(p=>p.join('')).sort().join('/');if(seen.has(k))return false;seen.add(k);
    for(let a=0;a<P.length;a++){const pa=P[a];if(!pa.length||pa.every(c=>c===pa[0])&&pa.length===LORN)continue;const c=pa[pa.length-1];
      for(let b=0;b<P.length;b++){const pb=P[b];if(a===b||pb.length>=LORN)continue;
        if(pb.length?pb[pb.length-1]!==c:pa.every(x=>x===c))continue;
        pa.pop();pb.push(c);const ok=go();pb.pop();pa.push(c);if(ok)return true;if(n>cap)return false;}}
    return false;};
  return go();}
function loNut(c,x,y,w,lit){const f=shade(c,.3),d=shade(c,-.25),h=w/2,q=w/4;
  return`<path d="M${x-h} ${y+10}v9l${q} 8h${w-2*q}l${q}-8v-9z" fill="${c}" stroke="${LINE}" stroke-width="3.5" stroke-linejoin="round"/><path d="M${x-q} ${y+18}v9M${x+q} ${y+18}v9" stroke="${d}" stroke-width="3"/>
<path d="M${x-h} ${y+10}l${q}-8h${w-2*q}l${q} 8-${q} 8h-${w-2*q}z" fill="${f}" stroke="${LINE}" stroke-width="3.5" stroke-linejoin="round"/><ellipse cx="${x}" cy="${y+10}" rx="${w*.17}" ry="4.5" fill="${lit?'#fff3a0':'#3a3f55'}" stroke="${LINE}" stroke-width="2"/>`;}
RACE({id:'ringsort',n:'Ringe sortieren',c:loC,i:'i_ringsort',bg:'#2a2638',first:true,
  h:'Alle haben dieselben Stangen mit bunten Ringen. Tippe eine Stange, um den obersten Ring abzuheben, und tippe dann die Stange, auf die er soll. Ein Ring darf nur auf einen Ring gleicher Farbe oder auf eine leere Stange. Auf jede Stange passen vier Ringe. Sortiere alles nach Farben. Wer zuerst fertig ist, gewinnt.',
  make(R){for(let t=0;t<200;t++){const u=R.shuffle(range(24).map(i=>i>>2)),P=range(6).map(i=>u.slice(i*4,i*4+4));
      if(P.some(p=>p.every(c=>c===p[0])))continue;P.push([],[]);if(loRSolve(P,40000))return{P};}
    return{P:[[0,1,2,3],[1,2,3,4],[2,3,4,5],[3,4,5,0],[4,5,0,1],[5,0,1,2],[],[]]};},
  start(q){return{P:q.P.map(p=>p.slice()),hist:[],sel:-1,moves:0,done:false,q,bad:-1};},
  draw(r,l,redraw,report,mem){
    const W=356,PW=89,RH=26,PH=4*RH+22,RY=208,BASE=[PH+76,PH+76+RY];
    const fin=p=>p.length===LORN&&p.every(c=>c===p[0]),nf=()=>l.P.filter(fin).length;
    const ids=[];let uid=0;const rid=l.P.map(p=>p.map(()=>uid++));// feste Ringnummern je Position: stabil per Farbe+Reihenfolge
    const on=k=>{if(l.done)return;const i=+k;
      if(l.sel<0){if(l.P[i].length){l.sel=i;redraw();}return;}
      if(l.sel===i){l.sel=-1;redraw();return;}
      const a=l.sel,pa=l.P[a],pb=l.P[i],c=pa[pa.length-1];
      if(pb.length>=LORN||(pb.length&&pb[pb.length-1]!==c)){if(pb.length)l.sel=i;else l.sel=-1;l.bad=i;redraw();return;}
      l.hist.push(JSON.stringify(l.P));pa.pop();pb.push(c);l.sel=-1;l.moves++;mem.mv=[c,a,i];
      if(l.P.every(p=>!p.length||fin(p)))l.done=true;report(nf()*10,l.done,l.done);redraw();};
    let m='';
    // Ringe einzeln verfolgen: jede Farbe hat vier Nummern, die beim Versetzen mitwandern
    if(!l.ids){let cn={};l.ids=l.P.map(p=>p.map(c=>{cn[c]=(cn[c]||0);return c*4+cn[c]++;}));}
    if(mem.mv){const[c,a,i]=mem.mv;mem.mv=null;const id=l.ids[a].pop();l.ids[i].push(id);}
    l.P.forEach((p,i)=>{const cx=PW*(i%4)+PW/2+(W-PW*4)/2,row=i/4|0,by=BASE[row],sel=l.sel===i,fn=fin(p);
      m+=`<ellipse cx="${cx+3}" cy="${by+8}" rx="38" ry="11" fill="#000" opacity=".3"/>`+`<ellipse cx="${cx}" cy="${by+4}" rx="38" ry="11" fill="#8d95a8" stroke="${LINE}" stroke-width="3.5"/><ellipse cx="${cx}" cy="${by}" rx="38" ry="11" fill="#c5ccda" stroke="${LINE}" stroke-width="3.5"/>`;
      m+=`<rect x="${cx-9}" y="${by-PH-6}" width="18" height="${PH+6}" rx="6" fill="#aab2c4" stroke="${LINE}" stroke-width="3.5"/>`+`<path d="M${cx-9} ${by-PH+10}l18 -8M${cx-9} ${by-PH+26}l18 -8M${cx-9} ${by-PH+42}l18 -8M${cx-9} ${by-PH+58}l18 -8M${cx-9} ${by-PH+74}l18 -8M${cx-9} ${by-PH+90}l18 -8" stroke="#7c849a" stroke-width="2.5"/>`;
      p.forEach((c,k)=>{const y=by-(k+1)*RH-10,up=sel&&k===p.length-1,yy=up?by-PH-RH-14:y,id=l.ids[i][k];
        m+=`<g data-id="r${id}" data-x="${cx}" data-y="${yy}"><g transform="translate(${cx} ${yy})">${loNut(LORC[c],0,0,66,fn)}</g></g>`;});
      if(l.bad===i&&!l.done){m+=loR(cx-42,by-PH-6,84,PH+26,14,'none',4,'#ffc629',' opacity=".0"');}
      m+=`<rect data-k="${i}" x="${cx-PW/2+2}" y="${by-PH-40}" width="${PW-4}" height="${PH+60}" rx="14" fill="${sel?'#ffc629':'#fff'}" opacity="${sel?.16:0}"/>`;});
    l.bad=-1;
    const sv=loMount(W,BASE[1]+36,m,on);
    const undo=()=>{if(l.done||!l.hist.length)return;l.P=JSON.parse(l.hist.pop());l.ids=null;l.sel=-1;l.moves++;report(nf()*10,false,false);redraw();};
    const again=()=>{if(l.done)return;l.P=l.q.P.map(p=>p.slice());l.hist=[];l.ids=null;l.sel=-1;report(0,false,false);redraw();};
    r.replaceChildren(loSay(l.done?'Sortiert in '+l.moves+' Zügen!':'Züge: '+l.moves+' · fertig: '+nf()),sv,loBar(btn('Rückgängig',undo,!l.hist.length||l.done),btn('Neustart',again,l.done)));
    loFly(sv,mem,260);
  }});
