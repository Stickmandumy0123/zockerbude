'use strict';
// Weitere Spiele: Mühle, Mancala, Yatzy, Darts, Billard, Fußball
(()=>{
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const fin=v=>typeof v==='number'&&isFinite(v);
const members=(s,t)=>range(s.n).filter(p=>team(p)===t);
function giveTurn(s,t){const m=members(s,t);s.ti=s.ti||[0,0];s.turn=m[s.ti[t]%m.length];s.ti[t]++;}
const teamTurn=s=>giveTurn(s,1-team(s.turn));
const teamInit=s=>{s.turn=0;s.ti=[1,0];return s;};
const wa=(e,kf,ms,o)=>e&&e.animate?e.animate(kf,Object.assign({duration:ms,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'},o)):null;
const tn=t=>{const x=teamName(t);return x.length>18?x.slice(0,17)+'.':x;};
document.head.append(el('style',null,`
.yt{width:100%;border-collapse:collapse;font-family:Lilita,sans-serif;font-size:15px;background:#fff;border:4px solid #14161f}
.yt td,.yt th{border:2px solid #14161f2a;padding:0;height:34px;text-align:center}
.yt th{font-weight:400;font-size:13px;background:#eef2f7}
.yt td:first-child,.yt th:first-child{text-align:left;padding-left:8px;white-space:nowrap}
.yt button{width:100%;height:100%;min-height:34px;border:0;border-radius:0;background:#ffe9a0;font-size:16px;padding:0;color:#14161f}
.yt .pv{color:#8a93a8}.yt tr.sum td{background:#dfe6ef}.yt tr.bo td{background:#f3f6fa;font-size:13px}
.ydice{display:flex;justify-content:space-around;align-items:flex-end;margin:14px 0 6px;min-height:92px}
.yd{background:none;border:0;padding:0;width:18%;position:relative;transition:transform .25s cubic-bezier(.16,1,.3,1)}
.yd.on{transform:translateY(-14px)}.yd.on::after{content:'HALTEN';position:absolute;left:0;right:0;bottom:-20px;font-size:13px;color:#fff;paint-order:stroke;-webkit-text-stroke:3.5px #14161f}
.yd .pic{width:100%}.yd:disabled{opacity:1;filter:none}.yd.off{opacity:.35!important}
.pbtn{display:block;width:100%;margin:8px 0}
`));

// ---------- Zeichnungen
const dd=(x,y,n,c)=>`<circle cx="${x}" cy="${y}" r="${n}" fill="${c}"/>`;
Object.assign(ART,{
i_mill:()=>`<rect x="8" y="10" width="84" height="84" rx="12" fill="#f0cf8f"/><rect x="22" y="24" width="56" height="56" fill="none" stroke="#7a4a2b" stroke-width="5"/><rect x="36" y="38" width="28" height="28" fill="none" stroke="#7a4a2b" stroke-width="5"/><path d="M50 24v14M50 66v14M22 52h14M64 52h14" stroke="#7a4a2b" stroke-width="5" fill="none"/>${dd(22,24,9,'#f0483e')}${dd(50,24,9,'#f0483e')}${dd(78,24,9,'#f0483e')}${dd(22,80,9,'#2f9bf2')}${dd(64,52,9,'#2f9bf2')}${dd(50,66,9,'#f0483e')}`,
i_mancala:()=>`<rect x="5" y="26" width="90" height="50" rx="24" fill="#c9873f"/><rect x="11" y="32" width="14" height="38" rx="7" fill="#6b3f22"/><rect x="75" y="32" width="14" height="38" rx="7" fill="#6b3f22"/>${[0,1,2].map(i=>dd(38+i*12,43,5.5,'#6b3f22')+dd(38+i*12,59,5.5,'#6b3f22')).join('')}${dd(38,43,2.5,'#ffc629')}${dd(50,59,2.5,'#f0483e')}${dd(62,43,2.5,'#2f9bf2')}${dd(18,58,2.5,'#35b56a')}${dd(82,50,2.5,'#ffc629')}${dd(82,58,2.5,'#f0483e')}`,
i_yatzy:()=>`<g transform="rotate(-12 30 66)"><rect x="6" y="42" width="48" height="48" rx="11" fill="#fff"/>${dd(19,55,5,INK)}${dd(42,55,5,INK)}${dd(30,66,5,INK)}${dd(19,78,5,INK)}${dd(42,78,5,INK)}</g><g transform="rotate(11 68 34)"><rect x="44" y="10" width="48" height="48" rx="11" fill="#f0483e"/>${dd(57,23,5,'#fff')}${dd(80,23,5,'#fff')}${dd(57,34,5,'#fff')}${dd(80,34,5,'#fff')}${dd(57,46,5,'#fff')}${dd(80,46,5,'#fff')}</g>`,
i_darts:()=>`<circle cx="44" cy="56" r="38" fill="#2b2f45"/><circle cx="44" cy="56" r="31" fill="#35b56a"/><circle cx="44" cy="56" r="24" fill="#f4f6fa"/><circle cx="44" cy="56" r="17" fill="#f0483e"/><circle cx="44" cy="56" r="9" fill="#35b56a"/><circle cx="44" cy="56" r="4" fill="#f0483e"/><path d="M48 52L80 20" stroke="#c9d3e2" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M76 24l4-16 16 4-4 14z" fill="#ffc629"/>`,
i_pool:()=>`<rect x="5" y="22" width="90" height="58" rx="11" fill="#8a5430"/><rect x="13" y="30" width="74" height="42" rx="6" fill="#1f9d6a"/>${dd(15,32,6,'#20232f')}${dd(85,32,6,'#20232f')}${dd(15,70,6,'#20232f')}${dd(85,70,6,'#20232f')}${dd(32,52,7,'#fff')}${dd(60,45,7,'#20232f')}${dd(68,58,7,'#f0483e')}${dd(72,42,7,'#ffc629')}<path d="M8 86L26 64" stroke="#e9c17a" stroke-width="5" stroke-linecap="round" fill="none"/>`,
i_soccer:()=>`<rect x="6" y="14" width="88" height="72" rx="12" fill="#35b56a"/><path d="M50 14v72" stroke="#fff" stroke-width="4" fill="none"/><circle cx="50" cy="50" r="15" fill="none" stroke="#fff" stroke-width="4"/>${dd(28,62,13,'#f0483e')}${dd(28,62,6,'#ffb0a8')}${dd(68,40,14,'#fff')}<path d="M68 33l7 5-3 8h-8l-3-8z" fill="#20232f"/>`,
});

// ---------- gemeinsame Physik (Billard und Fussball): Koerper mit Masse, Reibung, Stoss
// B: [{x,y,vx,vy,r,m,on}], cf: {lin,exp,e,tmax,wall(b,i),cap(b,i),hit(i,j),post(B)->true=Schluss}
function phRun(B,cf){
  const dt=1/240,K=12,fr=[],snap=()=>fr.push(B.map(b=>[Math.round(b.x),Math.round(b.y)]));
  snap();let st=0;const N=B.length;
  while(st<240*cf.tmax){
    st++;
    for(const b of B){if(!b.on)continue;b.x+=b.vx*dt;b.y+=b.vy*dt;const v=Math.hypot(b.vx,b.vy);if(v>0){const nv=v-(cf.lin+cf.exp*v)*dt,f=nv<=5?0:nv/v;b.vx*=f;b.vy*=f;}}
    for(let i=0;i<N;i++){const a=B[i];if(!a.on)continue;for(let j=i+1;j<N;j++){const c=B[j];if(!c.on)continue;
      const dx=c.x-a.x,dy=c.y-a.y,rr=a.r+c.r;if(Math.abs(dx)>rr||Math.abs(dy)>rr)continue;const d=Math.hypot(dx,dy);if(d>=rr||d===0)continue;
      const nx=dx/d,ny=dy/d,ov=rr-d,im=1/a.m+1/c.m;a.x-=nx*ov*(1/a.m)/im;a.y-=ny*ov*(1/a.m)/im;c.x+=nx*ov*(1/c.m)/im;c.y+=ny*ov*(1/c.m)/im;
      const vn=(a.vx-c.vx)*nx+(a.vy-c.vy)*ny;if(vn>0){const J=(1+cf.e)*vn/im;a.vx-=J/a.m*nx;a.vy-=J/a.m*ny;c.vx+=J/c.m*nx;c.vy+=J/c.m*ny;}
      if(cf.hit)cf.hit(i,j);}}
    for(let i=0;i<N;i++){const b=B[i];if(!b.on)continue;if(cf.cap&&cf.cap(b,i)){b.on=false;b.vx=b.vy=0;continue;}cf.wall(b,i);}
    if(cf.post&&cf.post(B))for(const b of B)b.vx=b.vy=0;
    if(st%K===0){snap();if(B.every(b=>!b.on||(b.vx===0&&b.vy===0)))break;}
  }
  if(st%K!==0)snap();
  return fr;
}
function phEnc(fr,N){const tr=[];for(let i=0;i<N;i++){let s=-1,e=-1;for(let f=1;f<fr.length;f++)if(fr[f][i][0]!==fr[f-1][i][0]||fr[f][i][1]!==fr[f-1][i][1]){if(s<0)s=f-1;e=f;}
  if(s>=0){const t=[i,s,fr[s][i][0],fr[s][i][1]];for(let f=s+1;f<=e;f++)t.push(fr[f][i][0]-fr[f-1][i][0],fr[f][i][1]-fr[f-1][i][1]);tr.push(t);}}return tr;}
function phDec(tr){const m={};let T=0;for(const t of tr){const X=[t[2]],Y=[t[3]];for(let k=4;k+1<t.length;k+=2){X.push(X[X.length-1]+t[k]);Y.push(Y[Y.length-1]+t[k+1]);}m[t[0]]={s:t[1],e:t[1]+X.length-1,X,Y};T=Math.max(T,t[1]+X.length-1);}return{m,T:T/20};}
function phAt(d,i,t,fb){const o=d.m[i];if(!o)return fb;const f=t*20;if(f<=o.s)return[o.X[0],o.Y[0]];if(f>=o.e)return[o.X[o.X.length-1],o.Y[o.Y.length-1]];
  const k=Math.floor(f),u=f-k,q=k-o.s;return[o.X[q]+(o.X[q+1]-o.X[q])*u,o.Y[q]+(o.Y[q+1]-o.Y[q])*u];}
// Spielende Koerper: Bahn abspielen, sobald s.id neu ist
function phWatch(mem,s){if(mem.pid===undefined){mem.pid=s.id;return;}if(s.id!==mem.pid){mem.pid=s.id;const d=phDec(s.tr||[]);mem.play={d,t0:performance.now()/1000,T:d.T+.35};}}
// Zielhilfe: Strahl von (x,y) in Richtung (dx,dy); liefert Abstand bis zum ersten Treffer eines Kreises
function rayHit(x,y,dx,dy,circles,R){let best=1e9,who=-1;circles.forEach(([cx,cy,r],i)=>{const fx=x-cx,fy=y-cy,rr=R+r,b=fx*dx+fy*dy,c=fx*fx+fy*fy-rr*rr,h=b*b-c;if(h<0)return;const t=-b-Math.sqrt(h);if(t>0&&t<best){best=t;who=i;}});return[best,who];}

// ================= Mühle
const MP=[];for(let r=0;r<3;r++){const a=r,b=6-r,m=3;[[a,a],[m,a],[b,a],[b,m],[b,b],[m,b],[a,b],[a,m]].forEach(([x,y])=>MP.push([30+x*50,30+y*50]));}
const MM=[];for(let r=0;r<3;r++)for(let k=0;k<8;k+=2)MM.push([r*8+k,r*8+k+1,r*8+(k+2)%8]);for(let k=1;k<8;k+=2)MM.push([k,8+k,16+k]);
const MA=MP.map((_,i)=>{const r=i>>3,k=i&7,l=[r*8+(k+1)%8,r*8+(k+7)%8];if(k&1){if(r>0)l.push(i-8);if(r<2)l.push(i+8);}return l;});
const inMill=(b,i)=>MM.some(m=>m.includes(i)&&m.every(j=>b[j]===b[i]));
const mcnt=(s,t)=>s.b.filter(v=>v===t).length+s.h[t];
const mCanMove=(s,t)=>mcnt(s,t)===3||s.b.some((v,i)=>v===t&&MA[i].some(j=>s.b[j]==null));
function mNote(s){if(s.end)return'';const t=team(s.turn);return s.rm?'Mühle! Nimm einen Stein weg.':s.h[t]>0?'Setzen, noch '+s.h[t]+' Steine':mcnt(s,t)===3?'Nur noch 3 Steine: du darfst springen!':'Schiebe einen Stein';}
function mEnd(s){teamTurn(s);const t=team(s.turn);s.mode=0;
  if(s.idle>=40){s.end={w:[],t:'Remis, keine Mühle mehr'};return;}
  if(s.h[t]===0&&!mCanMove(s,t)){winTeam(s,1-t);s.end.t='Kein Zug mehr möglich';return;}s.note=mNote(s);}
function mAfter(s,t,i){if(inMill(s.b,i)&&s.b.some(v=>v===1-t)){s.rm=true;s.note=mNote(s);}else mEnd(s);}
G({id:'mill',n:'Mühle',c:'Brett',i:'i_mill',bg:'#9a5a2e',h:'Setze je 9 Steine, dann schiebst du sie auf Nachbarpunkte. Drei in einer Reihe sind eine Mühle: nimm einen gegnerischen Stein weg (nicht aus einer Mühle, außer es gibt nur solche). Wer nur noch 3 Steine hat, darf springen. Wer nur noch 2 hat oder nicht ziehen kann, verliert. Zu dritt oder viert spielen zwei Teams.',
  init:n=>{const s=teamInit({b:Array(24).fill(null),h:[9,9],rm:false,idle:0,mid:0,mv:null});s.note='Setzen, noch 9 Steine';return s;},
  skip:s=>{s.rm=false;teamTurn(s);s.note=mNote(s);},
  act(s,p,a){if(p!==s.turn||s.end||!Array.isArray(a))return;const t=team(p),o=1-t,b=s.b,[k,i,j]=a,ok=v=>Number.isInteger(v)&&v>=0&&v<24;
    if(s.rm){if(k!=='r'||!ok(i)||b[i]!==o)return;if(inMill(b,i)&&b.some((v,q)=>v===o&&!inMill(b,q)))return;b[i]=null;s.rm=false;s.idle=0;s.mid++;s.mv={k:'r',i,t:o};
      if(mcnt(s,o)<3){winTeam(s,t);s.end.t='Nur noch 2 Steine';return;}mEnd(s);return;}
    if(k==='p'){if(s.h[t]<=0||!ok(i)||b[i]!=null)return;b[i]=t;s.h[t]--;s.mid++;s.mv={k:'p',i,t};mAfter(s,t,i);}
    else if(k==='m'){if(s.h[t]>0||!ok(i)||!ok(j)||b[i]!==t||b[j]!=null)return;if(mcnt(s,t)>3&&!MA[i].includes(j))return;b[i]=null;b[j]=t;s.idle++;s.mid++;s.mv={k:'m',i,j,t};mAfter(s,t,j);}},
  draw(r,s,me,act,mem){
    const t=team(me);mem.s=s;
    if(mem.mid===undefined){mem.mid=s.mid;mem.fresh=null;}else if(s.mid!==mem.mid){mem.mid=s.mid;mem.fresh=s.mv;mem.sel=null;}
    const build=()=>{const S=mem.s,b=S.b,mine=S.turn===me&&!S.end,tt=team(S.turn),fl=S.h[t]===0&&mcnt(S,t)===3,fresh=mem.fresh;mem.fresh=null;
      const sel=mine&&!S.rm&&mem.sel!=null&&b[mem.sel]===t?mem.sel:null,g=svg('svg',{viewBox:'0 0 360 410',class:'board'});
      g.append(svg('rect',{x:10,y:14,width:344,height:344,rx:28,fill:'#0004'}),svg('rect',{x:6,y:6,width:348,height:348,rx:28,fill:'#f0cf8f',stroke:LINE,'stroke-width':5}));
      for(const q of[0,1,2])g.append(svg('rect',{x:30+q*50,y:30+q*50,width:300-q*100,height:300-q*100,fill:'none',stroke:'#8a5430','stroke-width':6,'stroke-linejoin':'round'}));
      g.append(svg('path',{d:'M180 30v100M180 230v100M30 180h100M230 180h100',stroke:'#8a5430','stroke-width':6,fill:'none'}));
      MP.forEach(([x,y])=>g.append(svg('circle',{cx:x,cy:y,r:6,fill:'#8a5430'})));
      for(const m of MM)if(b[m[0]]!=null&&m.every(j=>b[j]===b[m[0]])){const[x1,y1]=MP[m[0]],[x2,y2]=MP[m[2]];g.append(svg('path',{d:`M${x1} ${y1}L${x2} ${y2}`,stroke:teamCol(b[m[0]]),'stroke-width':14,'stroke-linecap':'round',opacity:.55}));}
      const stoneG=(x,y,tm)=>{const inner=svg('g',{style:'transform-box:fill-box;transform-origin:center'},svg('ellipse',{cx:3,cy:6,rx:17,ry:15,fill:'#0004'}),svg('circle',{r:17,fill:teamCol(tm),stroke:LINE,'stroke-width':4}),svg('circle',{r:10,fill:shade(teamCol(tm),-.16)}),svg('circle',{cx:-5,cy:-6,r:4,fill:'#fff','fill-opacity':.55}));
        return[svg('g',{transform:`translate(${x} ${y})`},inner),inner];};
      b.forEach((v,i)=>{if(v==null)return;const[x,y]=MP[i],[e,inner]=stoneG(x,y,v);g.append(e);
        if(fresh&&fresh.k==='p'&&fresh.i===i)wa(inner,[{transform:'translateY(-80px) scale(1.6)',opacity:0},{transform:'none',opacity:1}],420);
        if(fresh&&fresh.k==='m'&&fresh.j===i){const[x0,y0]=MP[fresh.i];wa(inner,[{transform:`translate(${x0-x}px,${y0-y}px)`},{transform:'none'}],360);}
        if(sel===i){const ring=svg('circle',{cx:x,cy:y,r:23,fill:'none',stroke:'#fff','stroke-width':4,'stroke-dasharray':'8 6'});g.append(ring);wa(ring,[{transform:'rotate(0)'},{transform:'rotate(90deg)'}],1400,{iterations:Infinity,easing:'linear',fill:'none'});ring.style.transformOrigin=`${x}px ${y}px`;}
        if(mine&&S.rm&&v===1-tt&&!(inMill(b,i)&&b.some((w,q)=>w===v&&!inMill(b,q)))){const ring=svg('circle',{cx:x,cy:y,r:23,fill:'none',stroke:'#fff','stroke-width':4});g.append(ring);wa(ring,[{opacity:1},{opacity:.2}],500,{iterations:Infinity,direction:'alternate',fill:'none'});}});
      if(fresh&&fresh.k==='r'){const[x,y]=MP[fresh.i],[e,inner]=stoneG(x,y,fresh.t);g.append(e);wa(inner,[{transform:'scale(1)',opacity:1},{transform:'scale(1.9)',opacity:0}],520,{fill:'both'});}
      const hit=(i,f,show)=>{if(show)g.append(svg('circle',{cx:MP[i][0],cy:MP[i][1],r:8,fill:'#fff',stroke:LINE,'stroke-width':3}));g.append(svg('circle',{cx:MP[i][0],cy:MP[i][1],r:25,fill:'transparent',onclick:f,style:'cursor:pointer'}));};
      if(mine){b.forEach((v,i)=>{
        if(S.rm){if(v===1-tt&&!(inMill(b,i)&&b.some((w,q)=>w===v&&!inMill(b,q))))hit(i,()=>act(['r',i]));}
        else if(S.h[t]>0){if(v==null)hit(i,()=>act(['p',i]));}
        else if(sel==null){if(v===t&&(fl||MA[i].some(j=>b[j]==null)))hit(i,()=>{mem.sel=i;build();});}
        else{if(v===t&&i!==sel)hit(i,()=>{mem.sel=i;build();});if(v==null&&(fl||MA[sel].includes(i)))hit(i,()=>{const f=sel;mem.sel=null;act(['m',f,i]);},true);}});}
      [0,1].forEach(q=>{const n=S.h[q];for(let k=0;k<n;k++){const x=q?338-k*17:22+k*17,e=svg('g',{transform:`translate(${x} 382)`},svg('circle',{r:7.5,fill:teamCol(q),stroke:LINE,'stroke-width':3}));g.append(e);}
        g.append(svg('text',{x:q?338:22,y:404,'text-anchor':q?'end':'start','font-size':14,'font-family':'Lilita','fill':'#fff',stroke:LINE,'stroke-width':4,'paint-order':'stroke'},(q===t?'Du: ':'')+tn(q)));});
      r.replaceChildren(g);};
    mem.rb=build;build();}});

// ================= Mancala
const SEED=['#f0483e','#ffc629','#2f9bf2','#35b56a','#9b5de5','#ff7f32'];
G({id:'mancala',n:'Mancala',c:'Brett',i:'i_mancala',bg:'#e59a2c',h:'Tippe eine deiner Mulden: Die Steine wandern gegen den Uhrzeigersinn, je einer pro Mulde (das gegnerische Lager wird übersprungen). Landet der letzte im eigenen Lager, bist du nochmal dran. Landet er in einer leeren eigenen Mulde, fängst du die gegenüberliegenden Steine. Wer zuerst eine Seite leer hat, beendet das Spiel; die meisten Steine im Lager gewinnen. Zu dritt oder viert spielen zwei Teams.',
  init:n=>{const s=teamInit({b:[4,4,4,4,4,4,0,4,4,4,4,4,4,0],mid:0,mv:null});return s;},
  score:(s,i)=>s.b[team(i)*7+6],
  skip:s=>teamTurn(s),
  act(s,p,a){const t=team(p);if(p!==s.turn||s.end||!Number.isInteger(a)||a<0||a>5)return;const b=s.b,i=t*7+a;if(b[i]<=0)return;
    const pre=b.slice(),path=[],own=t*7+6,opp=(1-t)*7+6;let n=b[i],k=i;b[i]=0;while(n>0){k=(k+1)%14;if(k===opp)continue;b[k]++;path.push(k);n--;}
    let cap=null,extra=false;if(k===own)extra=true;else if(k>=t*7&&k<t*7+6&&b[k]===1&&b[12-k]>0){const c=b[12-k]+1;b[own]+=c;cap={k,o:12-k,n:c};b[k]=0;b[12-k]=0;}
    s.mid++;s.mv={id:s.mid,i,path,cap,pre,extra};s.note=extra?'Nochmal!':cap?'Gefangen: '+cap.n+' Steine!':'';
    const e0=b.slice(0,6).every(v=>v===0),e1=b.slice(7,13).every(v=>v===0);
    if(e0||e1){for(let q=0;q<6;q++){b[6]+=b[q];b[q]=0;b[13]+=b[7+q];b[7+q]=0;}const t0=b[6],t1=b[13];s.end=t0===t1?{w:[],t:t0+' : '+t1}:(winTeam(s,t0>t1?0:1),s.end);s.end.t=t0+' : '+t1;return;}
    if(!extra)teamTurn(s);},
  draw(r,s,me,act,mem){
    const t=team(me);mem.s=s;
    const pos=i=>{const v=(i-7*t+14)%14;if(v<6)return[105,145+v*69];if(v===6)return[180,554];if(v<13)return[255,145+(12-v)*69];return[180,80];};
    const build=(disp,fl,hl)=>{const S=mem.s,b=disp||S.b,mine=S.turn===me&&!S.end,g=svg('svg',{viewBox:'0 0 360 632',class:'board',style:'max-width:420px;margin:0 auto'});
      g.append(svg('rect',{x:38,y:44,width:300,height:566,rx:56,fill:'#0004'}),svg('rect',{x:30,y:34,width:300,height:566,rx:56,fill:'#c9873f',stroke:LINE,'stroke-width':5}));
      g.append(svg('text',{x:180,y:22,'text-anchor':'middle','font-size':20,'font-family':'Lilita',fill:'#fff',stroke:LINE,'stroke-width':4.5,'paint-order':'stroke'},tn(1-t)),svg('text',{x:180,y:626,'text-anchor':'middle','font-size':20,'font-family':'Lilita',fill:'#fff',stroke:LINE,'stroke-width':4.5,'paint-order':'stroke'},'Du: '+tn(t)));
      for(let i=0;i<14;i++){const[x,y]=pos(i),store=i%7===6,n=b[i];
        if(store)g.append(svg('rect',{x:62,y:y-30,width:236,height:60,rx:30,fill:'#6b3f22',stroke:LINE,'stroke-width':4.5}),svg('rect',{x:70,y:y-22,width:220,height:46,rx:23,fill:'#8a5430'}));
        else g.append(svg('circle',{cx:x,cy:y,r:33,fill:'#6b3f22',stroke:LINE,'stroke-width':4.5}),svg('circle',{cx:x,cy:y+3,r:27,fill:'#8a5430'}));
        if(hl&&(hl[0]===i||hl[1]===i)){const q=store?svg('rect',{x:57,y:y-35,width:246,height:70,rx:35,fill:'none',stroke:'#fff','stroke-width':5}):svg('circle',{cx:x,cy:y,r:38,fill:'none',stroke:'#fff','stroke-width':5});g.append(q);wa(q,[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'scale(1)'}],300);q.style.transformOrigin=`${x}px ${y}px`;}
        for(let k=0;k<Math.min(n,store?48:16);k++){let sx,sy;if(store){sx=132+(k%12)*13.5;sy=y-17+(k/12|0)*11.5;}else{const a=k*2.4,rr=Math.min(19,8*Math.sqrt(k));sx=x+Math.cos(a)*rr;sy=y+3+Math.sin(a)*rr;}
          g.append(svg('circle',{cx:sx,cy:sy,r:store?5.2:6.5,fill:SEED[k%6],stroke:LINE,'stroke-width':1.6}));}
        g.append(svg('text',{x:store?98:x<180?52:308,y:(store?y+8:y+8),'text-anchor':'middle','font-size':store?26:22,'font-family':'Lilita',fill:'#fff',stroke:LINE,'stroke-width':4,'paint-order':'stroke'},n));
        if(mine&&!store&&S.b[i]>0&&Math.floor(i/7)===t)g.append(svg('circle',{cx:x,cy:y,r:37,fill:'transparent',onclick:()=>act(i-t*7),style:'cursor:pointer'}));}
      if(fl){const[x0,y0]=pos(fl[0]),[x1,y1]=pos(fl[1]),f=svg('circle',{cx:x0,cy:y0,r:9,fill:'#fff',stroke:LINE,'stroke-width':2.5});g.append(f);wa(f,[{transform:'translate(0,0) scale(1)'},{transform:`translate(${(x1-x0)/2}px,${(y1-y0)/2-14}px) scale(1.5)`},{transform:`translate(${x1-x0}px,${y1-y0}px) scale(1)`}],210,{easing:'ease-in-out',fill:'both'});}
      r.replaceChildren(g);};
    const mv=s.mv;
    if(mem.mid===undefined)mem.mid=mv?mv.id:0;
    else if(mv&&mv.id!==mem.mid){mem.mid=mv.id;clearTimeout(mem.tm);const d=mv.pre.slice();d[mv.i]=0;let k=0;
      const fin=()=>{mem.disp=null;build();};
      const step=()=>{if(k>=mv.path.length){if(mv.cap){build(d,null,[mv.cap.k,mv.cap.o]);mem.tm=setTimeout(fin,520);}else fin();return;}
        const to=mv.path[k],from=k?mv.path[k-1]:mv.i;mem.disp=d;build(d,[from,to]);mem.tm=setTimeout(()=>{d[to]++;k++;step();},215);};
      step();return;}
    build(mem.disp||null,null);}});

// ================= Yatzy
const YN=['Einser','Zweier','Dreier','Vierer','Fünfer','Sechser','Dreierpasch','Viererpasch','Full House','Kleine Straße','Große Straße','Yatzy','Chance'];
function yPot(d,c){const n=[0,0,0,0,0,0,0],sum=d.reduce((a,b)=>a+b,0);d.forEach(v=>n[v]++);const mx=Math.max(...n),run=(len)=>{let r=0,best=0;for(let v=1;v<=6;v++){r=n[v]?r+1:0;best=Math.max(best,r);}return best>=len;};
  if(c<6)return n[c+1]*(c+1);if(c===6)return mx>=3?sum:0;if(c===7)return mx>=4?sum:0;if(c===8)return n.includes(3)&&n.includes(2)?25:0;if(c===9)return run(4)?30:0;if(c===10)return run(5)?40:0;if(c===11)return mx===5?50:0;return sum;}
const yUp=a=>a.slice(0,6).reduce((x,v)=>x+(v||0),0),yTot=a=>a.reduce((x,v)=>x+(v||0),0)+(yUp(a)>=63?35:0);
G({id:'yatzy',n:'Yatzy',c:'Karten & Würfel',i:'i_yatzy',bg:'#1fa58d',h:'Würfle bis zu dreimal mit 5 Würfeln. Tippe Würfel an, um sie zu halten. Danach trägst du das Ergebnis in ein freies Feld des Zettels ein (13 Felder, jedes einmal). Einser bis Sechser zählen die Augen; mit 63 oder mehr oben gibt es 35 Bonus. Wer am Ende die meisten Punkte hat, gewinnt.',
  init:n=>({turn:0,d:[0,0,0,0,0],held:[0,0,0,0,0],rolls:0,rid:0,rolled:[0,0,0,0,0],sc:range(n).map(()=>Array(13).fill(null))}),
  score:(s,i)=>yTot(s.sc[i]),
  act(s,p,a,R){if(p!==s.turn||s.end||!Array.isArray(a))return;
    if(a[0]==='roll'){if(s.rolls>=3)return;s.rolled=s.d.map((_,i)=>s.rolls===0||!s.held[i]?1:0);if(s.rolls===0)s.held=[0,0,0,0,0];s.d=s.d.map((v,i)=>s.rolled[i]?1+R.int(6):v);s.rolls++;s.rid++;}
    else if(a[0]==='hold'){const i=a[1];if(!Number.isInteger(i)||i<0||i>4||s.rolls<1||s.rolls>=3)return;s.held[i]=s.held[i]?0:1;s.rolled=[0,0,0,0,0];}
    else if(a[0]==='pick'){const c=a[1];if(!Number.isInteger(c)||c<0||c>12||s.rolls<1||s.sc[p][c]!=null)return;s.sc[p][c]=yPot(s.d,c);s.rolls=0;s.held=[0,0,0,0,0];s.rolled=[0,0,0,0,0];
      if(s.sc.every(x=>x.every(v=>v!=null)))return winBest(s,s.sc.map(yTot));nextP(s);}},
  draw(r,s,me,act,mem){
    const mine=s.turn===me&&!s.end,dice=[];
    const faceSet=(i,n)=>{const e=mem.dEl&&mem.dEl[i];if(e)e.innerHTML=`<svg viewBox="0 0 100 100">${dieSvg(n,s.held[i]?'#f0483e':null)}</svg>`;};
    const dl=el('div',{class:'ydice'},s.d.map((v,i)=>{const b=el('button',{class:'yd'+(s.held[i]?' on':'')+(s.rolls===0?' off':''),disabled:!(mine&&s.rolls>=1&&s.rolls<3),onclick:()=>act(['hold',i])},die(v||1,s.held[i]?'#f0483e':null));dice.push(b.firstChild);return b;}));
    mem.dEl=dice;
    if(mem.rid===undefined)mem.rid=s.rid;else if(s.rid!==mem.rid){mem.rid=s.rid;const ids=range(5).filter(i=>s.rolled[i]);clearInterval(mem.rt);let k=0;ids.forEach(i=>wa(dice[i],[{transform:'translateY(-40px) rotate(-200deg) scale(1.2)'},{transform:'none'}],520));
      mem.rt=setInterval(()=>{k++;if(k>=7||!mem.dEl){clearInterval(mem.rt);range(5).forEach(i=>faceSet(i,s.d[i]));return;}ids.forEach(i=>faceSet(i,1+Math.floor(Math.random()*6)));},70);}
    const can=mine&&s.rolls>=1,pv=s.turn!=null&&s.rolls>=1?s.d:null;
    const btn0=mine?el('button',{class:'big pbtn',disabled:s.rolls>=3,onclick:()=>act(['roll'])},s.rolls===0?'Würfeln':s.rolls>=3?'Wähle ein Feld':'Nochmal würfeln (noch '+(3-s.rolls)+')'):el('p',{class:'hint'},nm(s.turn)+(s.rolls?' hat '+s.rolls+'x gewürfelt':' würfelt gleich'));
    const head=el('tr',null,el('th',null,''),range(s.n).map(q=>el('th',{style:q===s.turn?'background:#ffe9a0':''},el('span',{class:'dot',style:'display:inline-block;vertical-align:middle;width:12px;height:12px;border-width:2px;margin-right:3px;background:'+col(q)}),nm(q).slice(0,5))));
    const cellFor=(q,c)=>{const v=s.sc[q][c];if(v!=null)return el('td',null,v);if(pv&&q===s.turn)return el('td',null,q===me&&can?el('button',{onclick:()=>act(['pick',c])},yPot(pv,c)):el('span',{class:'pv'},yPot(pv,c)));return el('td',null,'');};
    const rows=[];YN.forEach((nme,c)=>{rows.push(el('tr',null,el('td',null,nme),range(s.n).map(q=>cellFor(q,c))));
      if(c===5)rows.push(el('tr',{class:'bo'},el('td',null,'Bonus 35 ab 63'),range(s.n).map(q=>el('td',null,yUp(s.sc[q])>=63?'+35':yUp(s.sc[q])+'/63'))));});
    rows.push(el('tr',{class:'sum'},el('td',null,'Summe'),range(s.n).map(q=>el('td',null,yTot(s.sc[q])))));
    r.replaceChildren(dl,btn0,el('table',{class:'yt'},head,rows));}});

// ================= Darts (301)
const DS=.88,DORD=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
function dHit(x,y){const r=Math.hypot(x,y);if(r>170)return{v:0,l:'Daneben'};if(r<=9)return{v:50,l:'Bullseye'};if(r<=19)return{v:25,l:'Bull'};
  const a=(Math.atan2(x,-y)*180/Math.PI+369)%360,n=DORD[Math.floor(a/18)%20];let m=1,pre='';if(r>=95&&r<=107){m=3;pre='T';}else if(r>=158){m=2;pre='D';}return{v:n*m,l:pre+n};}
let dBoard=null;
function dartBoard(){if(dBoard)return dBoard;const Q=2,cv=el('canvas',{width:800,height:800}),c=cv.getContext('2d');c.scale(Q,Q);c.lineJoin='round';
  ell(c,204,206,184,184,'rgba(0,0,0,.28)');ell(c,200,200,184,184,'#20232f',5);
  const wedge=(r0,r1,a0,a1,f)=>{c.beginPath();c.arc(200,200,r1*DS,a0,a1);c.arc(200,200,r0*DS,a1,a0,true);c.closePath();c.fillStyle=f;c.fill();};
  for(let i=0;i<20;i++){const a0=(i*18-99)*Math.PI/180,a1=a0+Math.PI/10,dk=i%2===0;
    wedge(19,95,a0,a1,dk?'#2b2f45':'#f3e6c0');wedge(95,107,a0,a1,dk?'#e2483c':'#2fa35c');wedge(107,158,a0,a1,dk?'#2b2f45':'#f3e6c0');wedge(158,170,a0,a1,dk?'#e2483c':'#2fa35c');
    const m=(a0+a1)/2,x=200+Math.cos(m)*166,y=200+Math.sin(m)*166;label(c,DORD[i],x,y+1,19,'#fff',0);}
  ell(c,200,200,19*DS,19*DS,'#2fa35c');ell(c,200,200,9*DS,9*DS,'#e2483c');
  c.strokeStyle='#b9c2d2';c.lineWidth=1.3;for(const r of[9,19,95,107,158,170]){c.beginPath();c.arc(200,200,r*DS,0,TAU);c.stroke();}
  for(let i=0;i<20;i++){const a=(i*18-99)*Math.PI/180;c.beginPath();c.moveTo(200+Math.cos(a)*19*DS,200+Math.sin(a)*19*DS);c.lineTo(200+Math.cos(a)*170*DS,200+Math.sin(a)*170*DS);c.stroke();}
  c.beginPath();c.arc(200,200,184,0,TAU);c.strokeStyle=LINE;c.lineWidth=5;c.stroke();
  return dBoard=cv;}
function dartPic(c,x,y,f,sz){c.save();c.translate(x+2*sz,y+3*sz);c.scale(sz,sz);c.globalAlpha=.3;ell(c,0,0,9,9,'#000');c.restore();
  c.save();c.translate(x,y);c.scale(sz,sz);for(let q=0;q<4;q++){c.save();c.rotate(q*Math.PI/2+.4);ell(c,0,-6.5,3.6,6.5,f,1.8);c.restore();}ell(c,0,0,2.6,2.6,'#e8edf4',1.6);c.restore();}
G({id:'darts',n:'Darts',c:'Action',i:'i_darts',bg:'#c23b3b',h:'301 Punkte, 3 Pfeile pro Runde. Tippe einmal, wenn die senkrechte Linie richtig steht, und nochmal für die waagerechte. Doppel zählt 2x, Dreifach 3x, Bull 25, Bullseye 50. Du musst genau auf 0 kommen; wer zu viel wirft, ist überworfen und die Runde zählt nicht.',
  init:n=>({turn:0,rem:Array(n).fill(301),st:301,dn:0,tid:0,pins:[],last:null}),
  score:(s,i)=>s.rem[i],skip(s){s.dn=0;nextP(s);s.st=s.rem[s.turn];},
  act(s,p,a){if(p!==s.turn||s.end||!Array.isArray(a)||!fin(a[0])||!fin(a[1]))return;const x=Math.round(cl(a[0],-300,300)),y=Math.round(cl(a[1],-300,300)),h=dHit(x,y);
    if(s.dn===0)s.pins=[];s.tid++;s.pins.push([x,y,p]);s.last={x,y,l:h.l,v:h.v,p};const left=s.rem[p]-h.v;s.note=h.l+(h.v?' = '+h.v:'');
    if(left<0){s.rem[p]=s.st;s.note=h.l+' = '+h.v+'. Überworfen! Zurück auf '+s.st;s.dn=0;nextP(s);s.st=s.rem[s.turn];}
    else if(left===0){s.rem[p]=0;s.end={w:[p],t:nm(p)+' trifft genau auf 0 ('+h.l+')'};}
    else{s.rem[p]=left;s.dn++;if(s.dn>=3){s.dn=0;nextP(s);s.st=s.rem[s.turn];}}},
  draw(r,s,me,act,mem){
    mem.s=s;mem.me=me;mem.act=act;
    const fresh=!(mem.cv&&mem.cv.isConnected);
    if(fresh){mem.tid=undefined;mem.fl=null;}
    const nw=()=>({ph:0,t0:performance.now()/1000,phi:Math.random()*TAU,x:0});
    const tap=()=>{const S=mem.s;if(S.end||S.turn!==mem.me||mem.lock)return;const a=mem.aim,t=performance.now()/1000,v=190*Math.sin(1.1*(t-a.t0)+a.phi);
      if(a.ph===0){a.x=v;a.ph=1;a.t0=t;a.phi=Math.random()*TAU;}else if(a.ph===1){a.ph=2;mem.act([Math.round(a.x),Math.round(v)]);}};
    if(mem.tid===undefined){mem.tid=s.tid;mem.aim=nw();}
    else if(s.tid!==mem.tid){mem.tid=s.tid;mem.aim=nw();mem.fl={t0:null,x:s.last.x,y:s.last.y,l:s.last.l,v:s.last.v,p:s.last.p,id:s.tid};}
    stage(r,mem,{w:400,h:400,down:tap},()=>{},(c,dt,t)=>{const S=mem.s,a=mem.aim;c.clearRect(0,0,400,400);c.drawImage(dartBoard(),0,0,400,400);
      const fl=mem.fl;if(fl&&fl.t0==null)fl.t0=t;const k=fl?(t-fl.t0)/.45:2,fly=fl&&k<1;
      S.pins.forEach(([x,y,p],i)=>{if(fly&&i===S.pins.length-1&&S.tid===fl.id)return;dartPic(c,200+x*DS,200+y*DS,col(p),1.9);});
      if(fly){const tx=200+fl.x*DS,ty=200+fl.y*DS,e=1-Math.pow(1-k,3),sx=200+(tx-200)*.4,sy=470;dartPic(c,sx+(tx-sx)*e,sy+(ty-sy)*e,col(fl.p),1.9+1.5*(1-e));}
      else if(fl&&t-fl.t0<1.3){const q=t-fl.t0-.45,tx=200+fl.x*DS,ty=200+fl.y*DS;if(q<.3){c.globalAlpha=1-q/.3;c.beginPath();c.arc(tx,ty,8+q*70,0,TAU);c.strokeStyle='#fff';c.lineWidth=3;c.stroke();c.globalAlpha=1;}
        c.globalAlpha=Math.min(1,(1.3-(t-fl.t0))*2);label(c,fl.l+(fl.v?' = '+fl.v:''),cl(tx,60,340),cl(ty-26-q*30,24,380),26,'#ffe14d');c.globalAlpha=1;}
      mem.lock=!!fly||!(S.turn===mem.me&&!S.end);
      if(!mem.lock&&a.ph<3){const v=190*Math.sin(1.1*(t-a.t0)+a.phi),ln=(x1,y1,x2,y2,f)=>{c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=LINE;c.lineWidth=7;c.stroke();c.strokeStyle=f;c.lineWidth=3.5;c.stroke();};
        if(a.ph===0)ln(200+v*DS,0,200+v*DS,400,'#ffe14d');else{ln(200+a.x*DS,0,200+a.x*DS,400,'#7dff9a');if(a.ph===1){ln(0,200+v*DS,400,200+v*DS,'#ffe14d');ell(c,200+a.x*DS,200+v*DS,8,8,null,3);}}}
      if(mem.info){const m=mem.lock?(S.end?'':S.turn===mem.me?'':nm(S.turn)+' wirft …'):a.ph===0?'Tippe: senkrechte Linie festhalten':'Tippe: waagerechte Linie festhalten';if(mem.info.textContent!==m)mem.info.textContent=m;}
      if(mem.sb){const m=S.rem.map((v,i)=>nm(i)+' '+v).join('  ·  ')+'  (Pfeil '+Math.min(3,S.dn+1)+'/3)';if(mem.sb.textContent!==m)mem.sb.textContent=m;}});
    if(fresh){mem.sb=el('p',{class:'hint'},'');mem.info=el('p',{class:'hint'},'');r.append(mem.sb,mem.info,el('button',{class:'big pbtn',onclick:tap},'Tippen'));}}});

// ================= Billard (8-Ball)
const PW=560,PH=280,PR=10,PK=360/560,PPK=[[0,0,18],[280,-3,16],[560,0,18],[0,280,18],[280,283,16],[560,280,18]];
const BCOL=['#ffc629','#2f6fe0','#f0483e','#9b5de5','#ff7f32','#35b56a','#a8362f'];
const pTyp=i=>i===8?'b':i<8?'s':'h';
function pRack(){const b=Array(16).fill(null);b[0]=[140,140];const rows=[[1],[9,2],[10,8,3],[4,11,12,5],[13,6,14,15,7]];rows.forEach((row,ri)=>row.forEach((id,k)=>{b[id]=[Math.round(390+ri*17.9),Math.round(140+(k-ri/2)*20.7)];}));return b;}
const pFree=(b,x,y)=>x>=PR&&x<=PW-PR&&y>=PR&&y<=PH-PR&&b.every((v,i)=>i===0||!v||Math.hypot(v[0]-x,v[1]-y)>=2*PR+1)&&PPK.every(([px,py,pr])=>Math.hypot(px-x,py-y)>pr+PR);
function pBall(c,i,x,y,rad){ell(c,x+1.3,y+2,rad,rad*.9,'rgba(0,0,0,.3)');
  if(i===0)ell(c,x,y,rad,rad,'#fff');else if(i===8)ell(c,x,y,rad,rad,'#20232f');else if(i<8)ell(c,x,y,rad,rad,BCOL[i-1]);
  else{ell(c,x,y,rad,rad,'#fff');c.save();c.beginPath();c.arc(x,y,rad,0,TAU);c.clip();c.fillStyle=BCOL[i-9];c.fillRect(x-rad,y-rad*.55,rad*2,rad*1.1);c.restore();}
  if(i===8)ell(c,x,y,rad*.42,rad*.42,'#fff');else if(i>0)ell(c,x,y,rad*.3,rad*.3,'rgba(255,255,255,.8)');
  ell(c,x,y,rad,rad,null,1.7);ell(c,x-rad*.35,y-rad*.4,rad*.22,rad*.2,'rgba(255,255,255,.75)');}
function pDraw(c,mem,S,me,t){ // Tisch + Kugeln
  box(c,4,4,392,212,18,'#8a5430',4);box(c,12,12,376,196,12,'#a8683a');c.fillStyle='#1f9d6a';c.fillRect(20,20,360,180);c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=3;c.strokeRect(20,20,360,180);
  c.setLineDash([4,5]);c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=1.5;c.beginPath();c.moveTo(20+140*PK,20);c.lineTo(20+140*PK,200);c.stroke();c.setLineDash([]);ell(c,20+390*PK,20+140*PK,2,2,'rgba(255,255,255,.4)');
  for(const[px,py,pr]of PPK)ell(c,20+px*PK,20+py*PK,pr*PK*1.05,pr*PK*1.05,'#14161f');
  for(const x of[100,200,300,450,500])for(const y of[0,280])ell(c,20+x*PK,y?211:9,1.6,1.6,'#e9c17a');
  const pl=mem.play&&t-mem.play.t0<mem.play.T?t-mem.play.t0:-1,rad=PR*PK;
  if(pl<0)mem.play=null;
  const pos=[];for(let i=0;i<16;i++){let p=S.b[i];
    if(pl>=0){const o=mem.play.d.m[i];if(o){const q=phAt(mem.play.d,i,pl,p);if(S.b[i]==null){if(pl*20>=o.e){const k=Math.min(1,(pl*20-o.e)/6);if(k>=1)continue;const pk=PPK.reduce((a,b)=>Math.hypot(b[0]-q[0],b[1]-q[1])<Math.hypot(a[0]-q[0],a[1]-q[1])?b:a);pos[i]=[q[0]+(pk[0]-q[0])*k,q[1]+(pk[1]-q[1])*k,1-k*.6];continue;}}p=q;}}
    if(p)pos[i]=[p[0],p[1],1];}
  for(let i=15;i>=0;i--)if(pos[i])pBall(c,i,20+pos[i][0]*PK,20+pos[i][1]*PK,rad*pos[i][2]);
  return pl>=0;}
G({id:'pool',n:'Billard',c:'Action',i:'i_pool',bg:'#2f5fb0',h:'8-Ball: Wer zuerst eine Kugel versenkt, spielt Volle (1-7) oder Halbe (9-15), das andere Team die übrigen. Ziehe mit dem Finger nach hinten: Die Linie zeigt die Richtung, der Balken die Kraft. Dann Stoßen. Wer seine Kugel versenkt, darf weiter. Erst alle eigenen, dann die Schwarze 8. Foul (Weiße versenkt, falsche oder keine Kugel getroffen): Der Gegner setzt die Weiße frei. Schwarze zu früh versenkt: verloren. Zu dritt oder viert spielen zwei Teams.',
  init:n=>{const s=teamInit({b:pRack(),grp:[null,null],cih:false,id:0,tr:[]});s.note='Anstoß!';return s;},
  skip:s=>{teamTurn(s);s.cih=true;s.b[0]=null;},
  act(s,p,a,R){if(p!==s.turn||s.end||!Array.isArray(a))return;const t=team(p);
    if(a[0]==='place'){if(!s.cih||!fin(a[1])||!fin(a[2]))return;const x=Math.round(a[1]),y=Math.round(a[2]);if(!pFree(s.b,x,y))return;s.b[0]=[x,y];s.cih=false;s.note='';return;}
    if(a[0]!=='shot'||s.cih||!s.b[0]||!fin(a[1])||!fin(a[2]))return;
    const ang=a[1]/10*Math.PI/180,pw=cl(a[2],5,100),pre=s.b.map(v=>v&&v.slice()),grp=s.grp[t];
    const B=s.b.map(v=>({x:v?v[0]:0,y:v?v[1]:0,vx:0,vy:0,r:PR,m:1,on:!!v}));B[0].vx=Math.cos(ang)*pw/100*1300;B[0].vy=Math.sin(ang)*pw/100*1300;
    let first=null,rail=false;const out=[];
    const fr=phRun(B,{lin:60,exp:.9,e:.96,tmax:12,hit:(i,j)=>{if(first==null&&i===0)first=j;},
      cap:(b,i)=>{for(const[px,py,pr]of PPK)if(Math.hypot(px-b.x,py-b.y)<pr){out.push(i);return true;}return false;},
      wall:b=>{let h=false;if(b.x<PR){b.x=PR;b.vx=Math.abs(b.vx)*.78;h=true;}if(b.x>PW-PR){b.x=PW-PR;b.vx=-Math.abs(b.vx)*.78;h=true;}if(b.y<PR){b.y=PR;b.vy=Math.abs(b.vy)*.78;h=true;}if(b.y>PH-PR){b.y=PH-PR;b.vy=-Math.abs(b.vy)*.78;h=true;}if(h&&first!=null)rail=true;}});
    const last=fr[fr.length-1];s.b=B.map((b,i)=>b.on?last[i]:null);s.tr=phEnc(fr,16);s.id++;
    const cueIn=out.includes(0),cleared=grp&&range(16).filter(i=>i>0&&pTyp(i)===grp).every(i=>pre[i]==null);let foul=false,why='';
    if(first==null){foul=true;why='Keine Kugel getroffen';}else if(grp){if(!(pTyp(first)===grp||(first===8&&cleared))){foul=true;why='Falsche Kugel zuerst';}}else if(first===8){foul=true;why='Schwarze zuerst getroffen';}
    if(cueIn){foul=true;why='Weiße versenkt';}
    if(out.includes(8)){const ok=!foul&&cleared;winTeam(s,ok?t:1-t);s.end.t=ok?'Schwarze sauber versenkt':'Schwarze zu früh oder mit Foul versenkt';s.note='';return;}
    if(!grp&&!foul){const f=out.find(i=>i!==0&&i!==8);if(f){s.grp[t]=pTyp(f);s.grp[1-t]=pTyp(f)==='s'?'h':'s';}}
    const cont=!foul&&out.some(i=>i>0&&pTyp(i)===s.grp[t]);
    if(cont)s.note='Weiter so!';else{teamTurn(s);if(foul){s.cih=true;s.b[0]=null;s.note='Foul: '+why+'. Weiße frei setzen!';}else s.note='';}},
  draw(r,s,me,act,mem){
    mem.s=s;mem.me=me;mem.act=act;const fresh=!(mem.cv&&mem.cv.isConnected);if(fresh){mem.pid=undefined;mem.play=null;mem.aim={a:Math.PI*0,p:.6};mem.cp=[140,140];}
    phWatch(mem,s);
    const mine=()=>mem.s.turn===mem.me&&!mem.s.end;
    const fire=()=>{const S=mem.s;if(!mine())return;if(S.cih){let[x,y]=mem.cp;if(!pFree(S.b,x,y)){outer:for(let q=0;q<PH;q+=14)for(let k=0;k<PW;k+=14)if(pFree(S.b,k+10,q+10)){x=k+10;y=q+10;break outer;}mem.cp=[x,y];}mem.act(['place',x,y]);}else mem.act(['shot',Math.round(((mem.aim.a*180/Math.PI)%360+360)%360*10)%3600,Math.round(mem.aim.p*100)]);};
    stage(r,mem,{w:236,h:404,
      down:(x0,y0)=>{const x=y0/.865,y=(213.2-x0)/.865;if(mem.lock)return;const S=mem.s;if(S.cih){const fx=(x-20)/PK,fy=(y-20)/PK;if(pFree(S.b,Math.round(fx),Math.round(fy)))mem.cp=[Math.round(fx),Math.round(fy)];mem.ds=1;}else mem.ds={x,y};},
      move:(x0,y0)=>{const x=y0/.865,y=(213.2-x0)/.865;if(!mem.ds||mem.lock)return;const S=mem.s;if(S.cih){const fx=Math.round((x-20)/PK),fy=Math.round((y-20)/PK);if(pFree(S.b,fx,fy))mem.cp=[fx,fy];return;}
        const vx=x-mem.ds.x,vy=y-mem.ds.y,l=Math.hypot(vx,vy);if(l>8){mem.aim.a=Math.atan2(-vy,-vx);mem.aim.p=cl(l/110,.05,1);}},
      up:()=>{mem.ds=null;}},()=>{},(c,dt,t)=>{const S=mem.s;c.clearRect(0,0,236,404);c.save();c.translate(213.2,0);c.rotate(Math.PI/2);c.scale(.865,.865);const playing=pDraw(c,mem,S,mem.me,t);
      mem.lock=playing||!mine();const cue=S.b[0];
      if(!mem.lock&&S.cih){const[x,y]=mem.cp;c.globalAlpha=.7;pBall(c,0,20+x*PK,20+y*PK,PR*PK);c.globalAlpha=1;ell(c,20+x*PK,20+y*PK,PR*PK+4,PR*PK+4,null,0);c.strokeStyle='#fff';c.lineWidth=2;c.setLineDash([3,3]);c.beginPath();c.arc(20+x*PK,20+y*PK,PR*PK+4,0,TAU);c.stroke();c.setLineDash([]);}
      if(!mem.lock&&!S.cih&&cue){const{a,p}=mem.aim,dx=Math.cos(a),dy=Math.sin(a),cx=20+cue[0]*PK,cy=20+cue[1]*PK,ci=[];for(let i=1;i<16;i++)if(S.b[i])ci.push([S.b[i][0],S.b[i][1],PR,i]);
        let[tb,who]=rayHit(cue[0],cue[1],dx,dy,ci,PR);const tw=Math.min(dx>0?(PW-PR-cue[0])/dx:dx<0?(PR-cue[0])/dx:1e9,dy>0?(PH-PR-cue[1])/dy:dy<0?(PR-cue[1])/dy:1e9);if(tw<tb){tb=tw;who=-1;}
        const gx=cue[0]+dx*tb,gy=cue[1]+dy*tb;c.setLineDash([6,5]);c.beginPath();c.moveTo(cx,cy);c.lineTo(20+gx*PK,20+gy*PK);c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=2;c.stroke();c.setLineDash([]);
        c.beginPath();c.arc(20+gx*PK,20+gy*PK,PR*PK,0,TAU);c.strokeStyle='#fff';c.lineWidth=2;c.stroke();
        if(who>=0){const[bx,by]=ci[who],ux=bx-gx,uy=by-gy,ul=Math.hypot(ux,uy)||1;c.beginPath();c.moveTo(20+bx*PK,20+by*PK);c.lineTo(20+(bx+ux/ul*60)*PK,20+(by+uy/ul*60)*PK);c.strokeStyle='#ffe14d';c.lineWidth=2.5;c.stroke();}
        const pull=6+p*34,sx=cx-dx*(PR*PK+pull),sy=cy-dy*(PR*PK+pull);c.beginPath();c.moveTo(sx,sy);c.lineTo(sx-dx*120,sy-dy*120);c.strokeStyle=LINE;c.lineWidth=7;c.stroke();c.strokeStyle='#e9c17a';c.lineWidth=3.5;c.stroke();}
      c.restore();
      // Kraftanzeige
      const p=mem.aim.p;box(c,14,346,208,14,7,'#0006',2.5);if(!mem.lock&&!S.cih){box(c,16,348,Math.max(10,204*p),10,5,p<.4?'#35b56a':p<.75?'#ffc629':'#f0483e');}
      label(c,S.cih&&!mem.lock?'Weiße ziehen':mem.lock?(S.end?'':playing?'':nm(S.turn)+' zielt'):'Kraft '+Math.round(p*100)+'%',118,353,11,'#fff',3);
      [0,1].forEach(q=>{const y=374+q*18;c.fillStyle=col(q);c.beginPath();c.arc(24,y,6,0,TAU);c.fill();c.strokeStyle=LINE;c.lineWidth=2.5;c.stroke();
        if(S.turn===q%2&&false)return;if(team(S.turn)===q&&!S.end){c.fillStyle='#fff';c.beginPath();c.moveTo(6,y-5);c.lineTo(14,y);c.lineTo(6,y+5);c.fill();}
        c.font='13px Lilita, sans-serif';c.textAlign='left';c.textBaseline='middle';c.strokeStyle=LINE;c.lineWidth=3.5;c.strokeText(tn(q),36,y+1);c.fillStyle='#fff';c.fillText(tn(q),36,y+1);
        const g=S.grp[q];if(!g){c.textAlign='right';c.strokeText('offen',226,y+1);c.fillText('offen',226,y+1);}
        else for(let k=0;k<7;k++){const id=(g==='s'?1:9)+k,x=220-k*15;if(S.b[id])pBall(c,id,x,y,5.6);else ell(c,x,y,4,4,'rgba(255,255,255,.3)');}});});
    if(fresh){mem.btn=el('button',{class:'big pbtn',onclick:fire},'Stoßen!');r.append(mem.btn);
      const sync=()=>{if(!mem.btn.isConnected)return;const S=mem.s,m=S.cih&&mine()?'Weiße hier setzen':'Stoßen!';if(mem.btn.textContent!==m)mem.btn.textContent=m;mem.btn.disabled=!!mem.lock;requestAnimationFrame(sync);};requestAnimationFrame(sync);}}});

// ================= Fussball (Schnips)
const SW=360,SH=560,XL=20,XR=340,YT=50,YB=510,GL=130,GR=230,GD=28,DR=17,BR2=10;
const sForm=()=>{const a=[[180,478],[95,420],[265,420],[130,345],[230,345]],b=a.map(([x,y])=>[x,SH-y]);return[...a,...b,[180,280]];};
let sBg=null;
function soccerBg(){if(sBg)return sBg;const Q=2,cv=el('canvas',{width:SW*Q,height:SH*Q}),c=cv.getContext('2d');c.scale(Q,Q);c.lineJoin=c.lineCap='round';
  c.fillStyle='#2c8a44';c.fillRect(0,0,SW,SH);
  for(let i=0;i<10;i++){c.fillStyle=i%2?'#3fae55':'#38a04d';c.fillRect(XL,YT+i*46,XR-XL,46);}
  for(const top of[1,0]){const y0=top?YT-GD:YB,y1=top?YT:YB+GD;c.fillStyle='#e8eef5';c.fillRect(GL,y0,GR-GL,GD);c.strokeStyle='rgba(20,22,31,.25)';c.lineWidth=1;for(let x=GL;x<=GR;x+=10){c.beginPath();c.moveTo(x,y0);c.lineTo(x,y0+GD);c.stroke();}for(let y=y0;y<=y0+GD;y+=9){c.beginPath();c.moveTo(GL,y);c.lineTo(GR,y);c.stroke();}
    c.strokeStyle=LINE;c.lineWidth=4;c.beginPath();c.moveTo(GL,y1);c.lineTo(GL,top?y0:y1+GD-GD);c.stroke();c.beginPath();if(top){c.moveTo(GL,YT);c.lineTo(GL,y0);c.lineTo(GR,y0);c.lineTo(GR,YT);}else{c.moveTo(GL,YB);c.lineTo(GL,y1);c.lineTo(GR,y1);c.lineTo(GR,YB);}c.stroke();}
  c.strokeStyle='rgba(255,255,255,.92)';c.lineWidth=3;c.strokeRect(XL,YT,XR-XL,YB-YT);c.beginPath();c.moveTo(XL,280);c.lineTo(XR,280);c.stroke();c.beginPath();c.arc(180,280,46,0,TAU);c.stroke();
  c.strokeRect(105,YT,150,64);c.strokeRect(105,YB-64,150,64);c.strokeRect(145,YT,70,26);c.strokeRect(145,YB-26,70,26);ell(c,180,280,3.5,3.5,'#fff');ell(c,180,YT+90,3,3,'#fff');ell(c,180,YB-90,3,3,'#fff');
  for(const[x,y]of[[XL,YT],[XR,YT],[XL,YB],[XR,YB]])ell(c,x,y,0,0,null);
  c.strokeStyle=LINE;c.lineWidth=5;c.strokeRect(XL-2,YT-2,XR-XL+4,YB-YT+4);
  for(const[x,y]of[[GL,YT],[GR,YT],[GL,YB],[GR,YB]])ell(c,x,y,5,5,'#fff',3);
  return sBg=cv;}
function sDisc(c,x,y,t,sel,glow){c.save();c.translate(x+3,y+5);c.globalAlpha*=.3;ell(c,0,0,DR,DR,'#000');c.restore();ell(c,x,y,DR,DR,col(t),3.5);ell(c,x,y,DR-6,DR-6,shade(col(t),.3),2);c.beginPath();for(let k=0;k<10;k++){const rr=k%2?4:9,an=-Math.PI/2+k*Math.PI/5;c.lineTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr);}c.closePath();c.fillStyle='#fff';c.fill();c.strokeStyle=LINE;c.lineWidth=1.6;c.stroke();
  if(glow){c.beginPath();c.arc(x,y,DR+5+Math.sin(glow*6)*1.5,0,TAU);c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=2.5;c.stroke();}
  if(sel){c.save();c.setLineDash([6,5]);c.beginPath();c.arc(x,y,DR+6,0,TAU);c.strokeStyle='#fff';c.lineWidth=3;c.stroke();c.restore();}}
function sBall(c,x,y){c.save();c.translate(x+2,y+4);c.globalAlpha*=.3;ell(c,0,0,BR2,BR2,'#000');c.restore();ell(c,x,y,BR2,BR2,'#fff',3);
  c.beginPath();for(let k=0;k<5;k++){const a=k*TAU/5-Math.PI/2;c[k?'lineTo':'moveTo'](x+Math.cos(a)*4.2,y+Math.sin(a)*4.2);}c.closePath();c.fillStyle='#20232f';c.fill();
  c.strokeStyle='#20232f';c.lineWidth=1.6;for(let k=0;k<5;k++){const a=k*TAU/5-Math.PI/2;c.beginPath();c.moveTo(x+Math.cos(a)*4.2,y+Math.sin(a)*4.2);c.lineTo(x+Math.cos(a)*8,y+Math.sin(a)*8);c.stroke();}}
G({id:'soccer',n:'Fußball',c:'Action',i:'i_soccer',bg:'#4cab4a',h:'Schnipsfußball: Jedes Team hat 5 Scheiben. Abwechselnd zieht ihr eine eigene Scheibe nach hinten und lasst sie los, sie schnipst in die Gegenrichtung. Schieß den Ball ins gegnerische Tor (oben). Wer zuerst 3 Tore hat, gewinnt. Zu dritt oder viert spielen zwei Teams.',
  init:n=>{const s=teamInit({b:sForm(),g:[0,0],id:0,tr:[],gl:null});return s;},
  score:(s,i)=>s.g[team(i)],skip:s=>teamTurn(s),
  act(s,p,a){if(p!==s.turn||s.end||!Array.isArray(a)||a[0]!=='f')return;const t=team(p),d=a[1];if(!Number.isInteger(d)||d<0||d>4||!fin(a[2])||!fin(a[3]))return;
    const ang=a[2]/10*Math.PI/180,pw=cl(a[3],5,100),id=t*5+d;
    const B=s.b.map((v,i)=>({x:v[0],y:v[1],vx:0,vy:0,r:i<10?DR:BR2,m:i<10?5:1,on:true}));B[id].vx=Math.cos(ang)*pw/100*900;B[id].vy=Math.sin(ang)*pw/100*900;
    let goal=null;const posts=[[GL,YT],[GR,YT],[GL,YB],[GR,YB]];
    const fr=phRun(B,{lin:70,exp:1.1,e:.9,tmax:10,
      wall:b=>{const r=b.r,e=.75;for(const[px,py]of posts){const dx=b.x-px,dy=b.y-py,dd=Math.hypot(dx,dy);if(dd<r+5&&dd>0){const nx=dx/dd,ny=dy/dd,vn=b.vx*nx+b.vy*ny;b.x=px+nx*(r+5);b.y=py+ny*(r+5);if(vn<0){b.vx-=(1+e)*vn*nx;b.vy-=(1+e)*vn*ny;}}}
        if(b.x<XL+r){b.x=XL+r;b.vx=Math.abs(b.vx)*e;}if(b.x>XR-r){b.x=XR-r;b.vx=-Math.abs(b.vx)*e;}
        const mouth=b.x>GL&&b.x<GR;
        if(b.y<YT+r){if(mouth){if(b.y<YT-GD+r){b.y=YT-GD+r;b.vy=Math.abs(b.vy)*e;}if(b.y<YT){if(b.x<GL+r){b.x=GL+r;b.vx=Math.abs(b.vx)*e;}if(b.x>GR-r){b.x=GR-r;b.vx=-Math.abs(b.vx)*e;}}}else{b.y=YT+r;b.vy=Math.abs(b.vy)*e;}}
        if(b.y>YB-r){if(mouth){if(b.y>YB+GD-r){b.y=YB+GD-r;b.vy=-Math.abs(b.vy)*e;}if(b.y>YB){if(b.x<GL+r){b.x=GL+r;b.vx=Math.abs(b.vx)*e;}if(b.x>GR-r){b.x=GR-r;b.vx=-Math.abs(b.vx)*e;}}}else{b.y=YB-r;b.vy=-Math.abs(b.vy)*e;}}},
      post:B=>{const k=B[10];if(k.y<YT-3)goal=0;else if(k.y>YB+3)goal=1;return goal!=null;}});
    s.tr=phEnc(fr,11);s.id++;s.gl=goal;const last=fr[fr.length-1];s.b=last.map(q=>q.slice());
    if(goal!=null){s.g[goal]++;s.note='TOR für '+tn(goal)+'!';if(s.g[goal]>=3){winTeam(s,goal);s.end.t=s.g[0]+' : '+s.g[1];s.b=last;return;}s.b=sForm();giveTurn(s,1-goal);}else{s.note='';teamTurn(s);}},
  draw(r,s,me,act,mem){
    mem.s=s;mem.me=me;mem.act=act;const t=team(me),flip=t===1,fresh=!(mem.cv&&mem.cv.isConnected);
    if(fresh){mem.pid=undefined;mem.play=null;mem.sel=2;mem.aim={a:flip?Math.PI/2:-Math.PI/2,p:.6};}
    phWatch(mem,s);
    const mine=()=>mem.s.turn===mem.me&&!mem.s.end,W=(x,y)=>flip?[SW-x,SH-y]:[x,y];
    const fire=()=>{if(!mine())return;mem.act(['f',mem.sel,Math.round(((mem.aim.a*180/Math.PI)%360+360)%360*10)%3600,Math.round(mem.aim.p*100)]);};
    stage(r,mem,{w:SW,h:SH,
      down:(x,y)=>{if(mem.lock)return;const[wx,wy]=W(x,y),S=mem.s;let best=-1,bd=44;for(let d=0;d<5;d++){const q=S.b[team(mem.me)*5+d],dd=Math.hypot(q[0]-wx,q[1]-wy);if(dd<bd){bd=dd;best=d;}}if(best>=0){mem.sel=best;mem.ds={x:wx,y:wy};mem.pulled=false;}},
      move:(x,y)=>{if(!mem.ds||mem.lock)return;const[wx,wy]=W(x,y),vx=wx-mem.ds.x,vy=wy-mem.ds.y,l=Math.hypot(vx,vy);if(l>10){mem.aim.a=Math.atan2(-vy,-vx);mem.aim.p=cl(l/110,.08,1);mem.pulled=true;}},
      up:()=>{const go=mem.ds&&mem.pulled&&!mem.lock;mem.ds=null;mem.pulled=false;if(go)fire();}},()=>{},(c,dt,tm)=>{const S=mem.s;c.clearRect(0,0,SW,SH);
      const pl=mem.play&&tm-mem.play.t0<mem.play.T?tm-mem.play.t0:-1;if(pl<0)mem.play=null;mem.lock=pl>=0||!mine();
      c.save();if(flip){c.translate(SW,SH);c.rotate(Math.PI);}c.drawImage(soccerBg(),0,0,SW,SH);
      const P=i=>pl>=0?phAt(mem.play.d,i,pl,S.b[i]):S.b[i];
      const mt=team(mem.me);
      for(let i=0;i<10;i++){const q=P(i),tt=i<5?0:1;sDisc(c,q[0],q[1],tt,!mem.lock&&tt===mt&&i-mt*5===mem.sel,!mem.lock&&tt===mt?tm:0);}
      if(!mem.lock){const q=S.b[mt*5+mem.sel],{a,p}=mem.aim,dx=Math.cos(a),dy=Math.sin(a),L=30+p*95;c.setLineDash([7,6]);c.beginPath();c.moveTo(q[0]+dx*DR,q[1]+dy*DR);c.lineTo(q[0]+dx*(DR+L+70),q[1]+dy*(DR+L+70));c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=2.5;c.stroke();c.setLineDash([]);
        const ex=q[0]+dx*(DR+L),ey=q[1]+dy*(DR+L),hd=(x,y)=>{c.beginPath();c.moveTo(q[0]+dx*DR,q[1]+dy*DR);c.lineTo(ex,ey);c.strokeStyle=LINE;c.lineWidth=9;c.stroke();c.strokeStyle=p<.4?'#35b56a':p<.75?'#ffc629':'#f0483e';c.lineWidth=5;c.stroke();};hd();
        c.beginPath();c.moveTo(ex+dx*13,ey+dy*13);c.lineTo(ex-dy*9,ey+dx*9);c.lineTo(ex+dy*9,ey-dx*9);c.closePath();c.fillStyle=p<.4?'#35b56a':p<.75?'#ffc629':'#f0483e';c.fill();c.lineWidth=3;c.strokeStyle=LINE;c.stroke();}
      const bq=P(10);sBall(c,bq[0],bq[1]);c.restore();
      if(S.gl!=null&&pl<0&&mem.goalT===undefined)mem.goalT=tm;if(pl>=0)mem.goalT=undefined;
      if(S.gl!=null&&pl<0&&mem.goalT!==undefined&&tm-mem.goalT<1.2&&mem.seenGoal!==S.id){c.save();c.translate(SW/2,SH/2);c.rotate(-.12);const z=1+Math.max(0,.4-(tm-mem.goalT))*1.5;c.scale(z,z);label(c,'TOR!',0,0,74,'#ffe14d',10);c.restore();}
      if(S.gl!=null&&pl<0&&tm-(mem.goalT||tm)>=1.2)mem.seenGoal=S.id;
      if(mem.info){const m=mem.lock?(S.end||pl>=0?'':nm(S.turn)+' ist am Zug'):'Scheibe antippen und nach hinten ziehen, loslassen schnipst';if(mem.info.textContent!==m)mem.info.textContent=m;}});
    if(fresh){mem.info=el('p',{class:'hint'},'');mem.btn=el('button',{class:'big pbtn',onclick:fire},'Schnipsen!');r.append(mem.info,mem.btn);
      const sync=()=>{if(!mem.btn.isConnected)return;mem.btn.disabled=!!mem.lock;requestAnimationFrame(sync);};requestAnimationFrame(sync);}}});
})();
