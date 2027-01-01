'use strict';
const BR='Brett';
// ---------- gemeinsame Helfer und Animationen der Brettspiele
document.head.append(el('style',null,`
svg.bd{display:block;width:100%;margin:6px auto;overflow:visible;touch-action:manipulation}
.bdpop,.bdboom,.bdring,.bdhalo,.bdfo,.bdfi{transform-box:fill-box;transform-origin:center}
.bdpop{animation:bdPop .34s cubic-bezier(.16,1,.3,1) backwards}
@keyframes bdPop{0%{transform:scale(.15);opacity:0}55%{transform:scale(1.2);opacity:1}100%{transform:scale(1)}}
.bdfall{animation:bdFall var(--d,.5s) both}
@keyframes bdFall{0%{transform:translateY(var(--dy));animation-timing-function:cubic-bezier(.55,0,1,.6)}66%{transform:translateY(0);animation-timing-function:ease-out}80%{transform:translateY(-10px);animation-timing-function:ease-in}100%{transform:translateY(0)}}
.bdwl{stroke-dasharray:1;animation:bdWl .45s .1s ease-out backwards}
@keyframes bdWl{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.bdgl{animation:bdGl .4s 3 alternate ease-in-out}
@keyframes bdGl{from{opacity:.2}to{opacity:1}}
.bdfo{animation:bdFo .15s ease-in forwards}
@keyframes bdFo{to{transform:scaleX(0)}}
.bdfi{animation:bdFi .17s .15s ease-out backwards}
@keyframes bdFi{from{transform:scaleX(0)}}
.bdln{stroke-dasharray:1;animation:bdWl .28s ease-out backwards}
.bdboom{animation:bdBoom .7s cubic-bezier(.16,1,.3,1) both;pointer-events:none}
@keyframes bdBoom{0%{transform:scale(.1) rotate(-25deg);opacity:1}35%{transform:scale(1.6) rotate(8deg);opacity:1}100%{transform:scale(1.15);opacity:0}}
.bdring{animation:bdRing .65s ease-out both;pointer-events:none}
@keyframes bdRing{from{transform:scale(.3);opacity:1}to{transform:scale(2.3);opacity:0}}
.bddr{animation:bdDr .6s ease-out both;pointer-events:none}
@keyframes bdDr{from{transform:translate(0,0) scale(1);opacity:1}to{transform:translate(var(--dx),var(--dy)) scale(.3);opacity:0}}
.bdsunk{filter:grayscale(.7) brightness(.6)}
.fs{cursor:grab;transition:transform .14s cubic-bezier(.16,1,.3,1)}
.fs.lift{filter:drop-shadow(0 7px 4px rgba(0,0,0,.35))}
.fs .ov{fill:rgba(255,255,255,0)}.fs.bad .ov{fill:rgba(240,72,62,.6)}
.bdpw{transition:transform .14s ease-out}
.bdhalo{animation:bdHalo 1s ease-in-out infinite}
@keyframes bdHalo{50%{transform:scale(1.14)}}
.dbtn{display:flex;align-items:center;justify-content:center;gap:16px;width:100%;margin:10px 0;padding:9px 14px;font-size:26px;background:#ffc629;border-radius:22px;box-shadow:0 5px 0 var(--ink)}
.dbtn .pic{width:64px}.dbtn:active{transform:translateY(3px);box-shadow:0 2px 0 var(--ink)}
.dbtn:disabled{background:#e9edf4;opacity:.85}
.dbtn.go{animation:bdBeat 1.1s ease-in-out infinite}
@keyframes bdBeat{50%{transform:scale(1.03)}}
.dbtn.roll .pic{animation:bdRoll .65s ease-out}
@keyframes bdRoll{0%{transform:translateY(0) rotate(0)}30%{transform:translateY(-24px) rotate(200deg)}60%{transform:translateY(0) rotate(380deg)}80%{transform:translateY(-8px) rotate(500deg)}100%{transform:rotate(540deg)}}
.mg{gap:7px}
.mc{perspective:700px;background:none;border-radius:0;cursor:pointer}
.mi{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .4s cubic-bezier(.16,1,.3,1)}
.mc.up .mi{transform:rotateY(180deg)}
.mf{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border:3.5px solid var(--ink);border-radius:12px;display:grid;place-items:center;box-shadow:0 3px 0 rgba(20,22,31,.35)}
.mb{background:#ffc629;border-color:#fff;box-shadow:0 0 0 3.5px var(--ink),0 6px 0 3px rgba(20,22,31,.3)}
.mfr{transform:rotateY(180deg);background:#fff}.mfr .pic{width:80%}
.mc.got .mfr{background:var(--gc)}
`));
const bdC={};
const bdInk=(name,c)=>bdC[name+c]||(bdC[name+c]=inked(name,c));
const bdIcon=(name,c,x,y,s)=>`<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="-6 -6 112 112">${bdInk(name,c)}</svg>`;
function bdSvg(vw,vh,html,style){const s=svg('svg',{viewBox:`0 0 ${vw} ${vh}`,class:'bd',style});s.innerHTML=html;return s;}
// Elemente mit data-a bekommen den Klick (Wert als JSON)
function bdBind(sv,act){sv.querySelectorAll('[data-a]').forEach(e=>e.onclick=()=>act(JSON.parse(e.getAttribute('data-a'))));return sv;}
const bdHit=(x,y,w,h,a)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent" style="cursor:pointer" data-a='${JSON.stringify(a)}'/>`;
const bdPanel=(x,y,w,h,rx,fill)=>`<rect x="${x+6}" y="${y+9}" width="${w}" height="${h}" rx="${rx}" fill="${LINE}" opacity=".28"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${LINE}" stroke-width="5"/>`;
const bdStar=(n,a,b,cx,cy)=>range(n*2).map(i=>{const r=i%2?a:b,t=Math.PI*i/n-Math.PI/2;return(i?'L':'M')+(cx+Math.cos(t)*r).toFixed(1)+' '+(cy+Math.sin(t)*r).toFixed(1);}).join('')+'z';
Object.assign(ART,{
  boom:()=>`<path d="${bdStar(9,26,48,50,50)}" fill="#ff7f32"/><path d="${bdStar(9,14,32,50,50)}" fill="#ffc629"/><circle cx="50" cy="50" r="11" fill="#fff6c8"/>`,
  flame:()=>`<path d="M50 6c4 18 24 28 24 54 0 20-11 32-24 32S26 80 26 60c0-11 5-18 9-24 3 8 7 11 11 11-3-15-1-29 4-41z" fill="#ff7f32"/><path d="M50 46c3 11 13 17 13 30 0 10-6 16-13 16s-13-6-13-16c0-7 3-11 7-15 1 4 3 7 6 7-1-7-1-14 0-22z" fill="#ffd23a"/>`,
  splash:()=>`<path d="M50 14C36 34 26 46 26 60a24 24 0 0 0 48 0c0-14-10-26-24-46z" fill="#d9f2ff"/><path d="M62 40c6 8 12 14 12 22a24 24 0 0 1-30 23c18-2 24-22 18-45z" fill="#9fdcff"/>`
});
const bdLast=(a,b)=>a&&b?a.map((v,i)=>v!==b[i]):null;

// ---------- Tic Tac Toe
const bdSYM=['mX','mO','mT','mS'];
function lineWin(b,w,h,i,k){const x=i%w,y=i/w|0;for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){const line=[i];for(const s of[1,-1])for(let j=1;;j++){const X=x+dx*j*s,Y=y+dy*j*s;if(X<0||Y<0||X>=w||Y>=h||b[Y*w+X]!==b[i])break;line.push(Y*w+X);}if(line.length>=k)return line;}return null;}
G({id:'ttt',n:'Tic-Tac-Toe',c:BR,i:'i_ttt',bg:'#f08a3c',h:'Zu zweit: 3 in einer Reihe. Zu dritt oder viert ist das Feld größer und man braucht 4.',
  init:n=>{const w=n===2?3:n===3?6:7;return{turn:0,w,k:n===2?3:4,b:Array(w*w).fill(null)};},
  act(s,p,i){if(p!==s.turn||s.b[i]!=null||!(i>=0&&i<s.b.length))return;s.b[i]=p;const l=lineWin(s.b,s.w,s.w,i,s.k);
    if(l){s.line=l;s.end={w:[p]};}else if(s.b.every(v=>v!=null))s.end={w:[]};else nextP(s);},
  draw(r,s,me,act,mem){const w=s.w,u=100,m=14,V=w*u+2*m,prev=mem.tt;mem.tt=s.b.map(v=>v!=null);
    let h=bdPanel(m,m,w*u,w*u,20,'#fffdf4');
    h+=`<path d="${range(w-1).map(k=>`M${m+(k+1)*u} ${m+14}V${m+w*u-14}M${m+14} ${m+(k+1)*u}H${m+w*u-14}`).join('')}" stroke="${LINE}" stroke-width="6" stroke-linecap="round" fill="none"/>`;
    s.b.forEach((v,i)=>{if(v!=null)h+=`<g class="${prev&&!prev[i]?'bdpop':''}" style="transform-box:fill-box">${bdIcon(bdSYM[v],col(v),m+i%w*u+7,m+(i/w|0)*u+7,u-14)}</g>`;});
    if(s.line){const a=s.line[0],z=s.line[s.line.length-1],P=q=>[m+q%w*u+u/2,m+(q/w|0)*u+u/2],[x1,y1]=P(a),[x2,y2]=P(z),d=`M${x1} ${y1}L${x2} ${y2}`;
      h+=`<path d="${d}" stroke="${LINE}" stroke-width="22" stroke-linecap="round"/><path class="bdwl" pathLength="1" d="${d}" stroke="#fff" stroke-width="10" stroke-linecap="round"/>`;}
    if(!s.end)s.b.forEach((v,i)=>{if(v==null)h+=bdHit(m+i%w*u,m+(i/w|0)*u,u,u,i);});
    r.replaceChildren(bdBind(bdSvg(V,V,h,`max-width:${w===3?380:520}px`),act));}});
// ---------- 4 in einer Reihe
G({id:'c4',n:'4 in einer Reihe',c:BR,i:'i_c4',bg:'#2aa198',h:'Wirf Scheiben ein. Wer zuerst 4 in einer Reihe hat (auch schräg), gewinnt.',
  init:n=>{const w=n===2?7:n===3?9:10,h=n===2?6:n===3?7:8;return{turn:0,w,h,b:Array(w*h).fill(null)};},
  act(s,p,x){if(p!==s.turn||!(x>=0&&x<s.w))return;let y=s.h-1;while(y>=0&&s.b[y*s.w+x]!=null)y--;if(y<0)return;const i=y*s.w+x;s.b[i]=p;s.last=i;
    const l=lineWin(s.b,s.w,s.h,i,4);if(l){s.line=l;s.end={w:[p]};}else if(s.b.every(v=>v!=null))s.end={w:[]};else nextP(s);},
  draw(r,s,me,act,mem){const{w,h}=s,u=100,T=120,m=14,VW=w*u+2*m,VH=T+h*u+m+10,bx=m,by=T,bw=w*u,bh=h*u,prev=mem.c4;mem.c4=s.b.map(v=>v!=null);
    const cx=i=>m+i%w*u+u/2,cy=i=>T+(i/w|0)*u+u/2,newI=prev&&s.last!=null&&!prev[s.last]?s.last:-1;
    let back=`<rect x="${bx+4}" y="${by+10}" width="${bw}" height="${bh}" rx="22" fill="${LINE}" opacity=".3"/><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="22" fill="#141b3a"/>`,front='';
    s.b.forEach((v,i)=>{if(v==null)return;const y=i/w|0;
      back+=newI===i?`<g class="bdfall" style="--dy:${-(T+y*u)}px;--d:${(.32+.07*y).toFixed(2)}s">${bdIcon('disc',col(v),cx(i)-u/2-2,cy(i)-u/2-2,u+4)}</g>`:bdIcon('disc',col(v),cx(i)-u/2-2,cy(i)-u/2-2,u+4);});
    const rr=(x,y,W,H,q)=>`M${x+q} ${y}H${x+W-q}A${q} ${q} 0 0 1 ${x+W} ${y+q}V${y+H-q}A${q} ${q} 0 0 1 ${x+W-q} ${y+H}H${x+q}A${q} ${q} 0 0 1 ${x} ${y+H-q}V${y+q}A${q} ${q} 0 0 1 ${x+q} ${y}z`;
    const hole=i=>`M${cx(i)+41} ${cy(i)}A41 41 0 1 0 ${cx(i)-41} ${cy(i)}A41 41 0 1 0 ${cx(i)+41} ${cy(i)}z`;
    front+=`<path d="${rr(bx,by,bw,bh,22)}${s.b.map((_,i)=>hole(i)).join('')}" fill="#2f7fe8" fill-rule="evenodd" stroke="${LINE}" stroke-width="5" stroke-linejoin="round"/>`;
    front+=`<path d="M${bx+14} ${by+26}q0-12 12-12h${bw-52}" stroke="#fff" stroke-opacity=".45" stroke-width="7" stroke-linecap="round" fill="none"/>`;
    front+=s.b.map((_,i)=>`<circle cx="${cx(i)}" cy="${cy(i)}" r="41" fill="none" stroke="#1d57b5" stroke-width="5"/>`).join('');
    if(s.last!=null&&!s.end)front+=`<circle cx="${cx(s.last)}" cy="${cy(s.last)}" r="9" fill="#fff" opacity=".85"/>`;
    if(s.line)front+=s.line.map(i=>`<circle class="bdgl" cx="${cx(i)}" cy="${cy(i)}" r="45" fill="none" stroke="#fff" stroke-width="8"/>`).join('');
    const can=!s.end&&s.turn===me;
    range(w).forEach(x=>{if(s.b[x]!=null||s.end)return;if(can)front+=`<path d="M${m+x*u+u/2-22} 66l22 28 22-28z" fill="${col(me)}" stroke="${LINE}" stroke-width="5" stroke-linejoin="round"/>`;front+=bdHit(m+x*u,0,u,VH,x);});
    r.replaceChildren(bdBind(bdSvg(VW,VH,back+front),act));}});
// ---------- Kaesekaestchen
G({id:'dots',n:'Käsekästchen',c:BR,i:'i_dots',bg:'#e05c8a',h:'Zieh abwechselnd Striche. Wer die vierte Seite schließt, bekommt das Kästchen und ist nochmal dran. Die meisten Kästchen gewinnen.',
  init:n=>{const w=n===2?4:5,h=n===2?5:6;return{turn:0,w,h,H:Array(w*(h+1)).fill(null),V:Array((w+1)*h).fill(null),B:Array(w*h).fill(null)};},
  score:(s,i)=>s.B.filter(v=>v===i).length,
  act(s,p,[d,i]){if(p!==s.turn)return;const L_=d==='H'?s.H:s.V;if(!(i>=0&&i<L_.length)||L_[i]!=null)return;L_[i]=p;s.last=d+i;let got=false;const{w,h}=s;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const b=y*w+x;if(s.B[b]==null&&s.H[b]!=null&&s.H[b+w]!=null&&s.V[y*(w+1)+x]!=null&&s.V[y*(w+1)+x+1]!=null){s.B[b]=p;got=true;}}
    if(s.B.every(v=>v!=null))winBest(s,range(s.n).map(k=>this.score(s,k)));else if(!got)nextP(s);},
  draw(r,s,me,act,mem){const u=80,m=38,{w,h}=s,VW=w*u+2*m,VH=h*u+2*m,pb=mem.db,pl=mem.dl;mem.db=s.B.slice();mem.dl=s.last;
    let g=bdPanel(4,4,VW-12,VH-12,22,'#fffdf4'),boxes='',thin='',fat='',dots='',hits='';
    s.B.forEach((v,i)=>{if(v==null)return;const x=m+i%w*u,y=m+(i/w|0)*u;
      boxes+=`<g class="${pb&&pb[i]==null?'bdpop':''}"><rect x="${x+7}" y="${y+7}" width="${u-14}" height="${u-14}" rx="12" fill="${col(v)}" stroke="${LINE}" stroke-width="4"/><path d="M${x+14} ${y+u-22}V${y+24}q0-8 8-8h${u-36}" stroke="#fff" stroke-opacity=".45" stroke-width="5" stroke-linecap="round" fill="none"/><text x="${x+u/2}" y="${y+u/2+13}" text-anchor="middle" font-size="38" font-family="Lilita,sans-serif" fill="#fff" stroke="${LINE}" stroke-width="6" paint-order="stroke" stroke-linejoin="round">${nm(v)[0].toUpperCase()}</text></g>`;});
    const edge=(d,i,x1,y1,x2,y2)=>{const v=(d==='H'?s.H:s.V)[i],dd=`M${x1} ${y1}L${x2} ${y2}`;
      if(v==null){thin+=`<path d="${dd}" stroke="#dcd6c0" stroke-width="6" stroke-linecap="round"/>`;
        if(!s.end)hits+=`<line x1="${x1+(d==='H'?16:0)}" y1="${y1+(d==='V'?16:0)}" x2="${x2-(d==='H'?16:0)}" y2="${y2-(d==='V'?16:0)}" stroke="transparent" stroke-width="34" stroke-linecap="round" style="cursor:pointer" data-a='${JSON.stringify([d,i])}'/>`;}
      else fat+=`<path d="${dd}" stroke="${LINE}" stroke-width="17" stroke-linecap="round"/><path class="${s.last===d+i&&pl!==s.last&&pl!==undefined?'bdln':''}" pathLength="1" d="${dd}" stroke="${col(v)}" stroke-width="9" stroke-linecap="round"/>`;};
    for(let y=0;y<=h;y++)for(let x=0;x<w;x++)edge('H',y*w+x,m+x*u,m+y*u,m+(x+1)*u,m+y*u);
    for(let y=0;y<h;y++)for(let x=0;x<=w;x++)edge('V',y*(w+1)+x,m+x*u,m+y*u,m+x*u,m+(y+1)*u);
    for(let y=0;y<=h;y++)for(let x=0;x<=w;x++)dots+=`<circle cx="${m+x*u}" cy="${m+y*u}" r="13" fill="${LINE}"/><circle cx="${m+x*u-4}" cy="${m+y*u-4}" r="3.5" fill="#fff" opacity=".45"/>`;
    r.replaceChildren(bdBind(bdSvg(VW,VH,g+boxes+thin+fat+dots+hits),act));}});
// ---------- Schiffe versenken
const SEA=8,FLEET=[4,3,3,2];
function fleet(R){for(;;){const used=new Set(),ships=[];let ok=true;for(const len of FLEET){let placed=false;for(let t=0;t<100&&!placed;t++){const h=R()<.5,x=R.int(h?SEA-len+1:SEA),y=R.int(h?SEA:SEA-len+1),cs=range(len).map(k=>(y+(h?0:k))*SEA+x+(h?k:0));
      if(cs.every(c=>!used.has(c))){cs.forEach(c=>{for(const dy of[-1,0,1])for(const dx of[-1,0,1]){const X=c%SEA+dx,Y=(c/SEA|0)+dy;if(X>=0&&Y>=0&&X<SEA&&Y<SEA)used.add(Y*SEA+X);}});ships.push(cs);placed=true;}}if(!placed){ok=false;break;}}if(ok)return ships;}}
const alive=(s,p)=>s.ships[p].some(sh=>sh.some(c=>!s.shots[p].includes(c)));
const shipCells=(len,x,y,h)=>range(len).map(k=>(y+(h?0:k))*SEA+x+(h?k:0));
// kein Ueberlappen und kein Beruehren (auch nicht diagonal) mit den anderen Schiffen
const shipFit=(ships,i,cs)=>ships.every((o,j)=>j===i||o.every(b=>cs.every(a=>Math.abs(a%SEA-b%SEA)>1||Math.abs((a/SEA|0)-(b/SEA|0))>1)));
function shipRot(ships,fl,i){const f=fl[i],h=!f.h,cl=(v,mx)=>Math.max(0,Math.min(mx,v)),offs=[];
  for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++)offs.push([dx,dy]);offs.sort((a,b)=>Math.abs(a[0])+Math.abs(a[1])-Math.abs(b[0])-Math.abs(b[1]));
  for(const[dx,dy]of offs){const x=cl(f.x+dx,SEA-(h?f.len:1)),y=cl(f.y+dy,SEA-(h?1:f.len));if(shipFit(ships,i,shipCells(f.len,x,y,h)))return{x,y,h:h?1:0};}return null;}
function bdShip(len,c,horiz,cell){const inner=shipSvg(len,c).replace('<svg ',`<svg x="1" y="2" width="${len*cell-2}" height="${cell-4}" `);
  return horiz?inner:`<g transform="translate(${cell} 0) rotate(90)">${inner}</g>`;}
// Ein Meer als SVG. o: own, shoot, place(Flotte zum Verschieben), prev(Schusszahlen vorher), act, cells
function bdSea(s,p,o){const c=60,m=12,V=SEA*c+2*m,shots=s.shots[p],ships=s.ships[p],reveal=o.own||s.end,pc=col(p);
  let h=bdPanel(m,m,SEA*c,SEA*c,16,'#4db2ee');
  h+=`<path d="${range(SEA-1).map(k=>`M${m+(k+1)*c} ${m+6}V${m+SEA*c-6}M${m+6} ${m+(k+1)*c}H${m+SEA*c-6}`).join('')}" stroke="#fff" stroke-opacity=".38" stroke-width="2.5" fill="none"/>`;
  h+=range(SEA*SEA).filter(i=>(i*7+(i>>3)*5)%5===0).map(i=>{const x=m+i%SEA*c+12,y=m+(i/SEA|0)*c+36;return`<path d="M${x} ${y}q7-9 14 0t14 0" stroke="#fff" stroke-opacity=".4" stroke-width="3" fill="none" stroke-linecap="round"/>`;}).join('');
  const X=i=>m+i%SEA*c,Y=i=>m+(i/SEA|0)*c;
  ships.forEach((sh,i)=>{const sunk=sh.every(q=>shots.includes(q));if(!(reveal||sunk))return;const horiz=sh.length<2||sh[1]-sh[0]===1,x=X(sh[0]),y=Y(sh[0]);
    if(o.place)h+=`<g class="fs" data-i="${i}" style="transform:translate(${x}px,${y}px)"><g style="filter:drop-shadow(2px 3px 0 rgba(20,22,31,.35))">${bdShip(sh.length,pc,horiz,c)}</g><rect class="ov" x="0" y="0" width="${horiz?sh.length*c:c}" height="${horiz?c:sh.length*c}" rx="10" fill="transparent"/></g>`;
    else h+=`<g class="${sunk?'bdsunk':''}" transform="translate(${x} ${y})">${bdShip(sh.length,pc,horiz,c)}</g>`;});
  if(!o.place)shots.forEach((i,k)=>{const hit=ships.some(sh=>sh.includes(i)),nw=o.prev&&k>=o.prev[p],x=X(i)+c/2,y=Y(i)+c/2;
    if(hit){h+=bdIcon('flame','#ff7f32',x-22,y-28,44);
      if(nw)h+=`<circle class="bdring" cx="${x}" cy="${y}" r="26" fill="none" stroke="#ffc629" stroke-width="6"/><g class="bdboom">${bdIcon('boom','#ff7f32',x-42,y-42,84)}</g>`;}
    else{h+=`<circle cx="${x}" cy="${y}" r="10" fill="#fff" stroke="#2b6fa8" stroke-width="4" opacity=".9"/>`;
      if(nw)h+=`<circle class="bdring" cx="${x}" cy="${y}" r="20" fill="none" stroke="#fff" stroke-width="5"/>`+[[-26,-28],[0,-34],[26,-28],[-32,-4],[32,-4]].map(([dx,dy],q)=>`<circle class="bddr" style="--dx:${dx}px;--dy:${dy}px;animation-delay:${q*.02}s" cx="${x}" cy="${y}" r="7" fill="#fff" stroke="#2b6fa8" stroke-width="3"/>`).join('');}});
  if(o.shoot&&!s.end)range(SEA*SEA).forEach(i=>{if(!shots.includes(i))h+=bdHit(X(i),Y(i),c,c,{t:p,i});});
  const sv=bdBind(bdSvg(V,V,h,o.style),o.act);
  if(o.place){const fl=o.place;sv.style.touchAction='none';
    sv.querySelectorAll('.fs').forEach(g=>{const i=+g.getAttribute('data-i'),hit=g.querySelector('.ov');
      hit.onpointerdown=e=>{e.preventDefault();const f=fl[i],k=V/sv.getBoundingClientRect().width,sx=e.clientX,sy=e.clientY;let cur={x:f.x,y:f.y,ok:true},moved=false;
        try{sv.setPointerCapture(e.pointerId);}catch(_){}
        sv.append(g);g.classList.add('lift');g.style.transition='none';
        sv.onpointermove=ev=>{const dx=(ev.clientX-sx)*k,dy=(ev.clientY-sy)*k;if(!moved&&Math.hypot(dx,dy)<10)return;moved=true;
          const x=Math.max(0,Math.min(SEA-(f.h?f.len:1),f.x+Math.round(dx/c))),y=Math.max(0,Math.min(SEA-(f.h?1:f.len),f.y+Math.round(dy/c)));
          cur={x,y,ok:shipFit(ships,i,shipCells(f.len,x,y,f.h))};g.style.transform=`translate(${m+x*c}px,${m+y*c}px)`;g.classList.toggle('bad',!cur.ok);};
        sv.onpointerup=sv.onpointercancel=()=>{sv.onpointermove=sv.onpointerup=sv.onpointercancel=null;g.classList.remove('lift');g.style.transition='';
          if(moved){if(cur.ok&&(cur.x!==f.x||cur.y!==f.y))o.act({k:'put',i,x:cur.x,y:cur.y,h:f.h?1:0});else{g.classList.remove('bad');g.style.transform=`translate(${m+f.x*c}px,${m+f.y*c}px)`;}}
          else{const n=shipRot(ships,fl,i);if(n)o.act({k:'put',i,...n});else{g.classList.add('bad');setTimeout(()=>g.classList.remove('bad'),320);}}};};});}
  return sv;}
G({id:'ship',n:'Schiffe versenken',c:BR,i:'i_ship',bg:'#2b5d93',h:'Jeder hat eine Flotte. Wähle ein gegnerisches Meer und schieße. Bei einem Treffer darfst du nochmal. Wer als Letzter noch Schiffe hat, gewinnt.',
  init:(n,R)=>({turn:null,ready:Array(n).fill(false),ships:range(n).map(()=>fleet(R)),shots:range(n).map(()=>[]),note:'Stell deine Flotte auf'}),
  score:(s,i)=>{const k=s.ships[i].filter(sh=>sh.some(c=>!s.shots[i].includes(c))).length;return k+(k===1?' Schiff':' Schiffe');},
  act(s,p,a,R){if(s.turn==null){if(s.ready[p])return;if(a.k==='mix')s.ships[p]=fleet(R);
      if(a.k==='put'){const sh=s.ships[p][a.i];if(!sh||!Number.isInteger(a.x)||!Number.isInteger(a.y))return;const len=sh.length,h=!!a.h;
        if(a.x<0||a.y<0||a.x+(h?len:1)>SEA||a.y+(h?1:len)>SEA)return;const cs=shipCells(len,a.x,a.y,h);if(!shipFit(s.ships[p],a.i,cs))return;s.ships[p][a.i]=cs;}
      if(a.k==='ok'){s.ready[p]=true;if(s.ready.every(Boolean)){s.turn=0;s.note='';}}return;}
    const{t,i}=a;if(p!==s.turn||t===p||!s.ships[t]||!alive(s,t)||!(i>=0&&i<SEA*SEA)||s.shots[t].includes(i))return;s.shots[t].push(i);
    const sh=s.ships[t].find(x=>x.includes(i));
    if(sh){s.note=nm(p)+(sh.every(c=>s.shots[t].includes(c))?' hat ein Schiff von '+nm(t)+' versenkt!':' hat '+nm(t)+' getroffen!');
      const left=range(s.n).filter(k=>alive(s,k));if(left.length===1)s.end={w:left};}
    else{s.note=nm(p)+' hat ins Wasser geschossen.';nextP(s,k=>!alive(s,k));}},
  skip(s){nextP(s,k=>!alive(s,k));},
  draw(r,s,me,act,mem){const prev=mem.sh;mem.sh=s.shots.map(a=>a.length);
    if(s.turn==null){const fl=s.ships[me].map(cs=>({len:cs.length,x:cs[0]%SEA,y:cs[0]/SEA|0,h:cs.length<2||cs[1]-cs[0]===1}));
      r.replaceChildren(bdSea(s,me,{own:true,place:s.ready[me]?null:fl,act,style:'max-width:440px'}),
        ...(s.ready[me]?[el('p',{class:'hint'},'Warte auf die anderen …')]:[el('p',{class:'hint'},'Ziehen verschiebt ein Schiff, Antippen dreht es.'),row(btn('Mischen',()=>act({k:'mix'})),btn('Bereit',()=>act({k:'ok'}),false,'background:#ffc629'))]));return;}
    const foes=range(s.n).filter(p=>p!==me);if(mem.t==null||!foes.includes(mem.t)||!alive(s,mem.t))mem.t=foes.find(p=>alive(s,p))??foes[0];
    const redraw=()=>this.draw(r,s,me,act,mem);
    r.replaceChildren(foes.length>1?row(foes.map(p=>btn(nm(p),()=>{mem.t=p;redraw();},false,`background:${col(p)};color:#000;opacity:${p===mem.t?1:.45}`))):el('p',{class:'hint'},'Meer von '+nm(mem.t)),
      bdSea(s,mem.t,{shoot:!s.end&&s.turn===me,prev,act}),el('p',{class:'hint'},'Deine Flotte'),bdSea(s,me,{own:true,prev,act,style:'max-width:230px'}));}});
// ---------- Reversi
const DIR8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
function flips(s,p,i){if(s.b[i]!=null)return[];const w=s.w,out=[];for(const[dx,dy]of DIR8){let x=i%w+dx,y=(i/w|0)+dy;const run=[];while(x>=0&&y>=0&&x<w&&y<w){const v=s.b[y*w+x];if(v==null)break;if(v===p){out.push(...run);break;}run.push(y*w+x);x+=dx;y+=dy;}}return out;}
const canRev=(s,p)=>s.b.some((v,i)=>flips(s,p,i).length);
function revNext(s){for(let k=0;k<s.n;k++){nextP(s);if(canRev(s,s.turn))return;}winBest(s,range(s.n).map(p=>s.b.filter(v=>v===p).length));}
G({id:'rev',n:'Reversi',c:BR,i:'i_rev',bg:'#8a5a3a',h:'Schließe fremde Steine zwischen deinen ein, dann werden sie deine. Am Ende gewinnen die meisten Steine. Gültige Felder sind markiert.',
  init:n=>{const w=n===2?8:10,b=Array(w*w).fill(null),m=w/2;
    if(n===2){b[(m-1)*w+m-1]=1;b[m*w+m]=1;b[(m-1)*w+m]=0;b[m*w+m-1]=0;}else range(16).forEach(k=>{const x=k%4,y=k/4|0;b[(m-2+y)*w+m-2+x]=(x+y)%n;});
    return{turn:0,w,b};},
  score:(s,i)=>s.b.filter(v=>v===i).length,
  act(s,p,i){if(p!==s.turn)return;const f=flips(s,p,i);if(!f.length)return;[i,...f].forEach(c=>s.b[c]=p);s.last=i;revNext(s);},
  skip:revNext,
  draw(r,s,me,act,mem){const w=s.w,u=100,m=14,V=w*u+2*m,prev=mem.rv;mem.rv=s.b.slice();
    let h=bdPanel(m,m,w*u,w*u,20,'#2f9b5b'),d='',hints='';
    h+=`<path d="${range(w-1).map(k=>`M${m+(k+1)*u} ${m+10}V${m+w*u-10}M${m+10} ${m+(k+1)*u}H${m+w*u-10}`).join('')}" stroke="#1f7a47" stroke-width="4" stroke-linecap="round" fill="none"/>`;
    const can=!s.end&&s.turn===me;
    s.b.forEach((v,i)=>{const x=m+i%w*u+6,y=m+(i/w|0)*u+6;
      if(v!=null){const was=prev?prev[i]:v;
        if(was!=null&&was!==v)d+=`<g class="bdfo">${bdIcon('disc',col(was),x,y,u-12)}</g><g class="bdfi">${bdIcon('disc',col(v),x,y,u-12)}</g>`;
        else d+=`<g class="${prev&&was==null?'bdpop':''}">${bdIcon('disc',col(v),x,y,u-12)}</g>`;
        if(s.last===i&&!s.end)d+=`<circle cx="${x+(u-12)/2}" cy="${y+(u-12)/2}" r="9" fill="#fff" opacity=".8"/>`;}
      else if(can&&flips(s,me,i).length)hints+=`<circle cx="${x+(u-12)/2}" cy="${y+(u-12)/2}" r="15" fill="#fff" fill-opacity=".55" stroke="#fff" stroke-width="4"/>`+bdHit(x-6,y-6,u,u,i);});
    r.replaceChildren(bdBind(bdSvg(V,V,h+d+hints),act));}});
// ---------- Memory
const MEMO=['apple','banana','cherry','fish','star','heart','car','ball','house','crown','tree','sun','gem','rocket','balloon','ice','melon','pine'];
const mBack='url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><path d="M20 4l16 16-16 16L4 20z" fill="#ffe07a" opacity=".85"/><path d="M20 13l7 7-7 7-7-7z" fill="#ff9a1f"/></svg>')+'")';
document.head.append(el('style',null,'.mb{background:#ffc629 '+mBack+' center/48% auto no-repeat}'));
G({id:'memo',n:'Memory',c:'Party',i:'i_memo',bg:'#4c5fd0',h:'Decke 2 Karten auf. Bei einem Paar bekommst du den Punkt und bist nochmal dran.',
  init:(n,R)=>({turn:0,cards:R.shuffle([...MEMO,...MEMO]),open:[],got:Array(36).fill(null)}),
  score:(s,i)=>s.got.filter(v=>v===i).length/2,
  act(s,p,i){if(p!==s.turn||!(i>=0&&i<36)||s.got[i]!=null)return;if(s.open.length===2)s.open=[];if(s.open.includes(i))return;s.open.push(i);
    if(s.open.length===2){const[a,b]=s.open;if(s.cards[a]===s.cards[b]){s.got[a]=s.got[b]=p;s.open=[];if(s.got.every(v=>v!=null))winBest(s,range(s.n).map(k=>this.score(s,k)));}else nextP(s);}},
  draw(r,s,me,act,mem){const up=s.cards.map((_,i)=>s.open.includes(i)||s.got[i]!=null),prev=mem.mu||up;mem.mu=up;
    const els=s.cards.map((c,i)=>{const g=s.got[i];
      return el('div',{class:'c card mc'+(prev[i]?' up':'')+(g!=null?' got':''),style:g!=null?'--gc:'+col(g):'',onclick:g==null?()=>act(i):null},
        el('div',{class:'mi'},el('div',{class:'mf mb'}),el('div',{class:'mf mfr'},prev[i]||up[i]?pic(c):null)));});
    const gr=grid(6,els);gr.classList.add('mg');r.replaceChildren(gr);gr.offsetWidth;els.forEach((e,i)=>e.classList.toggle('up',up[i]));}});
// ---------- Wuerfelrennen (wie Mensch aerger dich nicht)
const TRACK=[[0,4],[1,4],[2,4],[3,4],[4,4],[4,3],[4,2],[4,1],[4,0],[5,0],[6,0],[6,1],[6,2],[6,3],[6,4],[7,4],[8,4],[9,4],[10,4],[10,5],[10,6],[9,6],[8,6],[7,6],[6,6],[6,7],[6,8],[6,9],[6,10],[5,10],[4,10],[4,9],[4,8],[4,7],[4,6],[3,6],[2,6],[1,6],[0,6],[0,5]];
const SEATPOS=[0,10,20,30];
const HOMES=[[[1,5],[2,5],[3,5],[4,5]],[[5,1],[5,2],[5,3],[5,4]],[[9,5],[8,5],[7,5],[6,5]],[[5,9],[5,8],[5,7],[5,6]]];
const BASES=[[[0,0],[1,0],[0,1],[1,1]],[[9,0],[10,0],[9,1],[10,1]],[[9,9],[10,9],[9,10],[10,10]],[[0,9],[1,9],[0,10],[1,10]]];
// zu zweit sitzen sich die Spieler gegenueber
const corner=(s,p)=>s.n===2?p*2:p;
function ludoMoves(s,p){const d=s.die,mine=s.pos[p];return range(4).filter(k=>{const v=mine[k];if(v<0)return d===6&&!mine.includes(0);const to=v+d;return to<=43&&!mine.some((o,j)=>j!==k&&o===to);});}
function ludoRoll(span,n,c){let k=0;const t=setInterval(()=>{if(!span.isConnected||++k>7){clearInterval(t);if(span.isConnected)span.innerHTML=`<svg viewBox="0 0 100 100">${dieSvg(n,c)}</svg>`;return;}span.innerHTML=`<svg viewBox="0 0 100 100">${dieSvg(1+Math.floor(Math.random()*6),c)}</svg>`;},80);return t;}
function ludo(id,n_,quick){G({id,n:n_,c:BR,i:quick?'i_ludoq':'i_ludo',bg:quick?'#e9a31c':'#36a85f',h:'Mit einer 6 kommst du raus (danach nochmal würfeln). Wer auf einem Gegner landet, schickt ihn zurück. '+(quick?'Die erste Figur im Ziel gewinnt.':'Alle 4 Figuren müssen ins Ziel.'),
  init:n=>({turn:0,pos:range(n).map(()=>[-1,-1,-1,-1]),die:0,roll:true,tries:0,rid:0}),
  act(s,p,a,R){if(p!==s.turn)return;
    if(a==='roll'){if(!s.roll)return;s.die=1+R.int(6);s.shown=s.die;s.rid=(s.rid||0)+1;const m=ludoMoves(s,p);
      if(m.length){s.roll=false;s.note=nm(p)+' hat eine '+s.die;return;}
      const stuck=s.pos[p].every(v=>v<0||v>=40);s.note=nm(p)+' hat eine '+s.die+' und kann nicht ziehen';
      if(stuck&&s.die!==6&&++s.tries<3)return;if(s.die!==6){s.tries=0;nextP(s);}return;}
    if(s.roll||!ludoMoves(s,p).includes(a))return;const v=s.pos[p][a],to=v<0?0:v+s.die;s.pos[p][a]=to;
    if(to<40){const f=(SEATPOS[corner(s,p)]+to)%40;s.pos.forEach((ps,q)=>{if(q!==p)ps.forEach((o,k)=>{if(o>=0&&o<40&&(SEATPOS[corner(s,q)]+o)%40===f){ps[k]=-1;s.note=nm(p)+' hat '+nm(q)+' rausgeworfen!';}});});}
    if(quick?to>=40:s.pos[p].every(x=>x>=40)){s.end={w:[p]};return;}
    s.roll=true;s.tries=0;if(s.die!==6)nextP(s);},
  skip(s){s.roll=true;s.tries=0;nextP(s);},
  draw(r,s,me,act,mem){(mem.tm||[]).forEach(clearTimeout);mem.tm=[];clearInterval(mem.iv);const c=60,m=12,V=11*c+2*m,P=([x,y])=>[m+x*c+c/2,m+y*c+c/2],used=range(s.n).map(p=>corner(s,p)),colOf=q=>{const p=used.indexOf(q);return p<0?'#d5dbe8':col(p);};
    let h=bdPanel(m,m,11*c,11*c,24,'#fff8e6');
    h+=`<clipPath id="ldc${id}"><rect x="${m}" y="${m}" width="${11*c}" height="${11*c}" rx="24"/></clipPath><g clip-path="url(#ldc${id})">`+[[0,0],[1,0],[1,1],[0,1]].map(([qx,qy],q)=>`<rect x="${m+qx*5.5*c}" y="${m+qy*5.5*c}" width="${5.5*c}" height="${5.5*c}" fill="${shade(colOf(q),.86)}"/>`).join('')+`</g>`;
    for(let q=0;q<4;q++){const b=BASES[q],x=m+Math.min(...b.map(a=>a[0]))*c+5,y=m+Math.min(...b.map(a=>a[1]))*c+5;
      h+=`<rect x="${x}" y="${y}" width="${2*c-10}" height="${2*c-10}" rx="18" fill="${shade(colOf(q),.5)}" stroke="${LINE}" stroke-width="4"/>`+b.map(t=>{const[px,py]=P(t);return`<circle cx="${px}" cy="${py}" r="19" fill="${shade(colOf(q),.78)}" stroke="${LINE}" stroke-width="3" stroke-opacity=".5"/>`;}).join('');}
    h+=`<path d="${TRACK.map((t,i)=>(i?'L':'M')+P(t).join(' ')).join('')}z" stroke="#efe4c4" stroke-width="50" stroke-linejoin="round" fill="none"/>`;
    for(let q=0;q<4;q++){const a=P(HOMES[q][0]),z=P(HOMES[q][3]);h+=`<path d="M${a.join(' ')}L${z.join(' ')}" stroke="${shade(colOf(q),.55)}" stroke-width="48" stroke-linecap="round"/>`;}
    TRACK.forEach((t,i)=>{const[x,y]=P(t),q=SEATPOS.indexOf(i);h+=`<circle cx="${x}" cy="${y}" r="21" fill="${q>=0&&used.includes(q)?colOf(q):'#fff'}" stroke="${LINE}" stroke-width="3.5"/>`;});
    for(let q=0;q<4;q++)HOMES[q].forEach((t,i)=>{const[x,y]=P(t);h+=`<circle cx="${x}" cy="${y}" r="21" fill="${shade(colOf(q),.35)}" stroke="${LINE}" stroke-width="3.5"/>`+(i===3?`<circle cx="${x}" cy="${y}" r="9" fill="${colOf(q)}" stroke="${LINE}" stroke-width="3"/>`:'');});
    {const[cx,cy]=P([5,5]),k=c/2+2;h+=[[colOf(0),`${cx-k} ${cy-k} ${cx-k} ${cy+k}`],[colOf(1),`${cx-k} ${cy-k} ${cx+k} ${cy-k}`],[colOf(2),`${cx+k} ${cy-k} ${cx+k} ${cy+k}`],[colOf(3),`${cx-k} ${cy+k} ${cx+k} ${cy+k}`]].map(([f,pts])=>`<path d="M${cx} ${cy}L${pts.split(' ').slice(0,2).join(' ')}L${pts.split(' ').slice(2).join(' ')}z" fill="${f}" stroke="${LINE}" stroke-width="3.5" stroke-linejoin="round"/>`).join('');}
    const moves=!s.end&&s.turn===me&&!s.roll?ludoMoves(s,me):[],prev=mem.pp,pos=(p,k,v)=>{const q=corner(s,p);return P(v<0?BASES[q][k]:v>=40?HOMES[q][v-40]:TRACK[(SEATPOS[q]+v)%40]);};
    const list=[],anims=[];
    s.pos.forEach((ps,p)=>ps.forEach((v,k)=>{const old=prev&&prev[p]?prev[p][k]:v;let start=v,pts=null;
      if(old!==v){if(v<0||old<0){start=old;pts=[pos(p,k,v)];}else{start=old;pts=[];for(let z=old+1;z<=v;z++)pts.push(pos(p,k,z));}}
      list.push({p,k,v,start,pts,can:p===me&&moves.includes(k)});}));
    mem.pp=s.pos.map(a=>a.slice());
    list.sort((a,b)=>(a.pts?1:0)-(b.pts?1:0)||pos(a.p,a.k,a.v)[1]-pos(b.p,b.k,b.v)[1]);
    let hits='';
    list.forEach(o=>{const[x,y]=pos(o.p,o.k,o.start),pc=col(o.p);
      h+=`<g class="bdpw" data-p="${o.p}" data-k="${o.k}" style="transform:translate(${x}px,${y}px)"><g class="pin" style="transform:translateY(${o.can?-9:0}px);transition:transform .15s">`
        +(o.can?`<ellipse class="bdhalo" cx="0" cy="8" rx="32" ry="22" fill="#ffe45c" stroke="${LINE}" stroke-width="3.5" stroke-dasharray="8 6"/>`:`<ellipse cx="2" cy="12" rx="20" ry="8" fill="${LINE}" opacity=".3"/>`)
        +bdIcon('pawn',pc,-36,-52,72)+`</g></g>`;
      if(o.can){const[fx,fy]=pos(o.p,o.k,o.v);hits+=`<circle cx="${fx}" cy="${fy-4}" r="32" fill="transparent" style="cursor:pointer" data-a='${o.k}'/>`;}});
    const sv=bdBind(bdSvg(V,V,h+hits),act);
    list.filter(o=>o.pts).forEach(o=>{const g=sv.querySelector(`.bdpw[data-p="${o.p}"][data-k="${o.k}"]`);if(!g)return;const pin=g.querySelector('.pin');
      o.pts.forEach((q,i)=>mem.tm.push(setTimeout(()=>{if(!g.isConnected)return;g.style.transform=`translate(${q[0]}px,${q[1]}px)`;if(pin.animate&&o.pts.length>1)pin.animate([{transform:'translateY(0)'},{transform:'translateY(-16px)'},{transform:'translateY(0)'}],{duration:150});},70+i*150)));});
    const can=!s.end&&s.turn===me&&s.roll,dieSp=die(s.shown||5,col(s.turn??0));
    const db=el('button',{class:'dbtn'+(can?' go':''),onclick:()=>act('roll'),disabled:!can},dieSp,s.end?'Ende':can?'Würfeln':s.turn===me?'Figur wählen':nm(s.turn)+' ist dran');
    if(mem.rid!==undefined&&s.rid&&mem.rid!==s.rid){db.classList.add('roll');mem.iv=ludoRoll(dieSp,s.shown,col(s.turn??0));}
    mem.rid=s.rid||0;
    r.replaceChildren(sv,db,moves.length?el('p',{class:'hint'},'Tippe eine Figur an, die leuchtet.'):'');}});}
ludo('ludoq','Ludo Schnell',true);ludo('ludo','Ludo Klassisch',false);
