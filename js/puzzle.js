'use strict';
// ---------- Raetsel & Knobeleien: Sudoku, 2048, Minenfeld, Wasser sortieren, Fruechte stapeln, Holzbloecke, Galgenmaennchen, Klanggedaechtnis
const RZ='Rätsel';
document.head.append(el('style',null,`
.pzp{background:#fff;border:4px solid var(--ink);border-radius:18px;box-shadow:0 7px 0 rgba(20,22,31,.28);padding:8px;margin:10px 0}
.pzbar{display:flex;gap:8px;margin:12px 0 0}
.pzbar button{flex:1;min-height:50px;font-size:18px;box-shadow:0 4px 0 rgba(20,22,31,.35);padding:6px 4px;display:flex;align-items:center;justify-content:center;gap:6px;min-width:0}
.pzbar button.on{background:#ffc629}.pzbar button:active{transform:translateY(2px);box-shadow:0 2px 0 rgba(20,22,31,.35)}
.pzbar button .pic{width:26px}
.pzsay{text-align:center;min-height:30px;font:22px Lilita,sans-serif;color:#fff;paint-order:stroke;-webkit-text-stroke:4.5px var(--ink);margin:10px 0 0}
.pzpop{animation:pzPop .32s cubic-bezier(.16,1,.3,1) backwards}
@keyframes pzPop{0%{transform:scale(.25);opacity:0}60%{transform:scale(1.2);opacity:1}100%{transform:scale(1)}}
@keyframes pzWave{0%,100%{transform:scale(1)}40%{transform:scale(1.22);background:#ffe27a}}
/* Sudoku */
.sdg{display:grid;grid-template-columns:repeat(9,1fr);border:4px solid var(--ink);border-radius:12px;overflow:hidden;background:#fff;box-shadow:0 7px 0 rgba(20,22,31,.28);touch-action:manipulation}
.sd{border-radius:0;aspect-ratio:1;background:#fff;font-size:clamp(20px,6.6vw,33px);color:#2f6fd4;cursor:pointer;border-right:1.5px solid #c5cee0;border-bottom:1.5px solid #c5cee0;transition:background .12s}
.sd.fx{color:var(--ink);background:#eef1f8}.sd.br{border-right:3.5px solid var(--ink)}.sd.bb{border-bottom:3.5px solid var(--ink)}
.sd.rel{background:#fff3c4}.sd.fx.rel{background:#f3e9bf}.sd.eq{background:#cfe3ff}.sd.sel{background:#ffd34d}
.sd.bad{background:#ffc9c3;color:#d2352c}.sd.wv{animation:pzWave .5s ease-in-out backwards}
.sd i{font-style:normal;position:absolute;inset:0;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);font-size:clamp(8px,2.5vw,12px);color:#59627f;place-items:center}
.sdk{display:grid;grid-template-columns:repeat(9,1fr);gap:5px;margin-top:12px}
.sdk button{padding:0;aspect-ratio:.8;font-size:clamp(22px,6.5vw,30px);display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;box-shadow:0 4px 0 rgba(20,22,31,.35);border-radius:12px;min-width:0}
.sdk button small{font:13px Lilita,sans-serif;opacity:.55;margin-top:2px}.sdk button:disabled{opacity:.25}
/* 2048 */
.n48{position:relative;aspect-ratio:1;background:#4a3b66;border:4px solid var(--ink);border-radius:18px;box-shadow:0 7px 0 rgba(20,22,31,.3);touch-action:none;overflow:hidden}
.n48 .bg,.n48 .tl{position:absolute;width:25%;height:25%}.n48 .bg i,.n48 .tl i{position:absolute;inset:4%;border-radius:14%}.n48 .bg i{background:#5f4f80}
.n48 .tl{transition:left .13s ease-out,top .13s ease-out}
.n48 .tl i{display:grid;place-items:center;border:3.5px solid var(--ink);font:clamp(22px,8vw,40px) Lilita,sans-serif;color:#fff;-webkit-text-stroke:0;text-shadow:0 2px 0 rgba(20,22,31,.5)}
.n48 .tl.nw i{animation:pzPop .26s .1s cubic-bezier(.16,1,.3,1) backwards}.n48 .tl.mg i{animation:n48Mg .26s .12s cubic-bezier(.16,1,.3,1) backwards}
@keyframes n48Mg{0%{transform:scale(.7)}55%{transform:scale(1.3)}100%{transform:scale(1)}}
.n48 .ov{position:absolute;inset:0;display:grid;place-items:center;background:rgba(20,22,31,.55);color:#fff;font:38px Lilita,sans-serif;text-align:center;animation:pzPop .4s backwards}
.pzbr{height:14px;border:3px solid var(--ink);border-radius:9px;background:#fff;overflow:hidden;margin:2px 0 10px}.pzbr b{display:block;height:100%;background:#35b56a;transition:width .3s linear}
.pzpad{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px}.pzpad button{min-height:46px;padding:0;display:grid;place-items:center;box-shadow:0 4px 0 rgba(20,22,31,.35)}.pzpad svg{width:30px;height:30px}
`));
// Zeichen-Helfer fuer Ziffern und Symbole (selbst gezeichnet)
Object.assign(ART,{
  pzflag:c=>`<rect x="26" y="12" width="9" height="80" rx="4" fill="#7a4a2b"/><path d="M35 14l50 20-50 22z" fill="${c||'#f0483e'}"/><path d="M35 44l50-10-50 22z" fill="${shade(c||'#f0483e',-.22)}"/><rect x="12" y="84" width="38" height="10" rx="5" fill="#59627f"/>`,
  pzmine:()=>`<path d="M50 6v88M6 50h88M19 19l62 62M81 19L19 81" stroke="#2b2f45" stroke-width="9" stroke-linecap="round"/><circle cx="50" cy="50" r="30" fill="#39415f"/><path d="M70 30a30 30 0 0 1-40 40 30 30 0 0 0 40-40z" fill="#262c45"/>${HL('M34 40c3-6 7-9 12-10',6)}`,
  i_sudoku:()=>`<rect x="8" y="12" width="84" height="82" rx="10" fill="#c5cee0"/><rect x="8" y="6" width="84" height="82" rx="10" fill="#fff"/><path d="M36 10v74M64 10v74M12 33h76M12 61h76" stroke="#2f3650" stroke-width="5"/><rect x="38" y="35" width="24" height="24" fill="#ffd34d"/><path d="M15 16h13l-8 13M70 16h14l-3 5c6 1 6 10-2 10-3 0-5-1-7-3M42 40h9v12M66 66h14v9l-11 0 11 0v10H66" fill="none" stroke="#2f6fd4" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
  i_2048:()=>`<rect x="6" y="14" width="88" height="80" rx="14" fill="#2f2550"/><rect x="6" y="8" width="88" height="80" rx="14" fill="#4a3b66"/><rect x="13" y="16" width="34" height="34" rx="9" fill="#ffd56b"/><rect x="53" y="16" width="34" height="34" rx="9" fill="#ff7f32"/><rect x="33" y="52" width="34" height="32" rx="9" fill="#f0483e"/><path d="M22 26h14l-14 16h16M62 42V26l-4 8h16M42 60v14M50 60v14M46 60l-4 8" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  i_mines:()=>`<rect x="6" y="14" width="88" height="80" rx="12" fill="#1f7a45"/><rect x="6" y="8" width="88" height="80" rx="12" fill="#5fd28a"/><rect x="12" y="14" width="36" height="34" rx="6" fill="#9be8b4"/><rect x="52" y="14" width="36" height="34" rx="6" fill="#fff6df"/><rect x="12" y="52" width="36" height="30" rx="6" fill="#fff6df"/><path d="M62 22v22M70 22v22" stroke="#2f6fd4" stroke-width="6" stroke-linecap="round"/><g transform="translate(55 48) scale(.38)"><path d="M50 6v88M6 50h88M19 19l62 62M81 19L19 81" stroke="#2b2f45" stroke-width="12" stroke-linecap="round"/><circle cx="50" cy="50" r="30" fill="#39415f"/></g><path d="M26 22v22" stroke="#7a4a2b" stroke-width="5" stroke-linecap="round"/><path d="M27 22l14 6-14 8z" fill="#f0483e"/>`,
  i_water:()=>[[8,'#2f9bf2','#ff7f32','#35b56a'],[37,'#ff7f32','#ff7f32','#2f9bf2'],[66,'#35b56a','#ffc629','#ffc629']].map(([x,a,b,c],i)=>`<g transform="rotate(${[-8,0,8][i]} ${x+13} 60)"><path d="M${x} 10h26v60c0 14-6 22-13 22S${x} 84 ${x} 70z" fill="#e3eef8"/><path d="M${x+2} 42h22v28c0 12-5 20-11 20s-11-8-11-20z" fill="${a}"/><path d="M${x+2} 42h22v8H${x+2}z" fill="${b}"/><path d="M${x+2} 56h22v8H${x+2}z" fill="${c}"/>${HL(`M${x+6} 18v44`,4)}</g>`).join(''),
  i_fruitmerge:()=>`<path d="M14 28v50c0 10 8 16 18 16h36c10 0 18-6 18-16V28" fill="#d8ecf8"/>${sub('melon',30,24,44)}${sub('orange',10,56,34)}${sub('apple',44,58,34)}${sub('cherry',62,56,30)}<path d="M14 28v50c0 10 8 16 18 16h36c10 0 18-6 18-16V28" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>${sub('lemon',48,6,30)}`,
  i_blocks:()=>`<rect x="6" y="12" width="88" height="82" rx="10" fill="#8a5a34"/><rect x="6" y="6" width="88" height="82" rx="10" fill="#f4e3c3"/>${[[12,12,'#e8a35a'],[34,12,'#e8a35a'],[34,34,'#e8a35a'],[56,56,'#d9773c'],[78-4,56,'#d9773c'],[12,56,'#c9583a'],[12,34,'#c9583a'],[56,12,'#f0c26a']].map(([x,y,c])=>`<rect x="${x}" y="${y}" width="20" height="20" rx="5" fill="${c}"/><path d="M${x+5} ${y+7}h10M${x+5} ${y+13}h7" stroke="#fff" stroke-opacity=".45" stroke-width="2.5" stroke-linecap="round"/>`).join('')}`,
  i_hangman:()=>`<rect x="8" y="86" width="60" height="8" rx="4" fill="#a8714a"/><rect x="20" y="10" width="9" height="78" rx="3" fill="#c58a5a"/><rect x="20" y="8" width="52" height="9" rx="3" fill="#c58a5a"/><path d="M26 34l16-17" stroke="#a8714a" stroke-width="6" stroke-linecap="round"/><path d="M66 17v14" stroke="#e8d6b0" stroke-width="5" stroke-linecap="round"/><circle cx="66" cy="40" r="11" fill="#ffd3a8"/><path d="M66 51v22M66 58l-12 10M66 58l12 10M66 73l-10 14M66 73l10 14" stroke="#7d41c9" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="62" cy="38" r="2" fill="#2f3650"/><circle cx="70" cy="38" r="2" fill="#2f3650"/>`,
  i_sound:()=>`<rect x="6" y="6" width="42" height="42" rx="12" fill="#f0483e"/><rect x="52" y="6" width="42" height="42" rx="12" fill="#2f9bf2"/><rect x="6" y="52" width="42" height="42" rx="12" fill="#ffc629"/><rect x="52" y="52" width="42" height="42" rx="12" fill="#35b56a"/><path d="M70 64v22a6 6 0 1 1-3-5V68l14-4v14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${HL('M14 20c2-6 6-9 12-10',5)}${HL('M14 66c2-6 6-9 12-10',5)}`
});
const pzWa=(e,kf,ms,o)=>e&&e.animate?e.animate(kf,Object.assign({duration:ms,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'},o)):null;
const pzWait=ms=>new Promise(r=>setTimeout(r,ms));
// ================= Sudoku
function sdCount(g,lim,R){
  const rw=Array(9).fill(0),cl2=Array(9).fill(0),bx=Array(9).fill(0),a=g.slice();let n=0,sol=null;
  for(let i=0;i<81;i++)if(a[i]){const b=1<<a[i],r=i/9|0,c=i%9;rw[r]|=b;cl2[c]|=b;bx[(r/3|0)*3+(c/3|0)]|=b;}
  const go=()=>{let bi=-1,bm=0,bc=10;
    for(let i=0;i<81;i++)if(!a[i]){const r=i/9|0,c=i%9,m=~(rw[r]|cl2[c]|bx[(r/3|0)*3+(c/3|0)])&0x3fe;let k=0;for(let t=m;t;t&=t-1)k++;if(k<bc){bc=k;bi=i;bm=m;if(k<=1)break;}}
    if(bi<0){n++;if(!sol)sol=a.slice();return n>=lim;}
    if(!bc)return false;
    const r=bi/9|0,c=bi%9,b=(r/3|0)*3+(c/3|0),vs=[];for(let v=1;v<=9;v++)if(bm>>v&1)vs.push(v);if(R)R.shuffle(vs);
    for(const v of vs){a[bi]=v;rw[r]|=1<<v;cl2[c]|=1<<v;bx[b]|=1<<v;const stop=go();a[bi]=0;rw[r]&=~(1<<v);cl2[c]&=~(1<<v);bx[b]&=~(1<<v);if(stop)return true;}
    return false;};
  go();return{n,sol};}
const sdBox=i=>((i/9|0)/3|0)*3+((i%9)/3|0);
const sdPeer=(i,j)=>i!==j&&((i/9|0)===(j/9|0)||i%9===j%9||sdBox(i)===sdBox(j));
RACE({id:'sudoku',n:'Sudoku',c:RZ,i:'i_sudoku',bg:'#3b82f0',first:true,
  h:'Alle lösen dasselbe Sudoku. Jede Zeile, Spalte und jedes 3x3-Feld braucht die Ziffern 1 bis 9 genau einmal. Tippe ein Feld und dann eine Ziffer. Falsche Ziffern werden rot. Mit Notizen merkst du dir Kandidaten. Wer zuerst fertig ist, gewinnt.',
  make(R){const f=sdCount(Array(81).fill(0),1,R).sol,p=f.slice();let left=81;
    for(const i of R.shuffle(range(81))){if(left<=38)break;const v=p[i];p[i]=0;if(sdCount(p,2).n===1)left--;else p[i]=v;}
    return{p,s:f};},
  start(q){return{g:q.p.slice(),fx:q.p.map(v=>v>0),s:q.s,sel:-1,nt:Array(81).fill(0),note:false,done:false};},
  draw(r,l,redraw,report,mem){
    const sel=l.sel,sv=sel>=0?l.g[sel]:0,ok=()=>l.g.filter((v,i)=>!l.fx[i]&&v===l.s[i]).length;
    const put=v=>{if(l.done||sel<0||l.fx[sel])return;
      if(l.note&&v){if(l.g[sel])return;l.nt[sel]^=1<<v;}
      else{l.g[sel]=v;l.nt[sel]=0;if(v)for(let j=0;j<81;j++)if(sdPeer(sel,j))l.nt[j]&=~(1<<v);mem.pop=sel;}
      const win=l.g.every((x,i)=>x===l.s[i]);if(win){l.done=true;mem.win=true;}
      report(ok(),win,win);redraw();};
    const pk=mem.pop;mem.pop=-1;
    const cells=range(81).map(i=>{const v=l.g[i],bad=v&&!l.fx[i]&&v!==l.s[i],rr=i/9|0,cc=i%9;
      const cls=['c','sd',l.fx[i]?'fx':'',bad?'bad':'',i===sel?'sel':sel>=0&&sdPeer(sel,i)?'rel':'',sv&&v===sv&&i!==sel?'eq':'',cc%3===2&&cc<8?'br':'',rr%3===2&&rr<8?'bb':''].join(' ');
      const e=el('div',{class:cls,onclick:()=>{if(!l.done){l.sel=i;redraw();}},style:mem.win?`animation-delay:${(rr+cc)*45}ms`:null},v?String(v):l.nt[i]?el('i',null,range(9).map(k=>el('span',null,l.nt[i]>>(k+1)&1?String(k+1):''))):null);
      if(mem.win)e.classList.add('wv');else if(i===pk&&v)pzWa(e,[{transform:'scale(.4)'},{transform:'scale(1.18)'},{transform:'scale(1)'}],260);
      if(l.nt[i]&&!v)e.style.position='relative';return e;});
    const cnt=n=>9-l.g.filter((v,i)=>v===n&&v===l.s[i]).length;
    r.replaceChildren(el('div',{class:'sdg'},cells),
      el('div',{class:'sdk'},range(9).map(k=>el('button',{onclick:()=>put(k+1),disabled:l.done||cnt(k+1)<=0},String(k+1),el('small',null,String(cnt(k+1)))))),
      el('div',{class:'pzbar'},btn('Löschen',()=>put(0),l.done),el('button',{class:l.note?'on':'',onclick:()=>{l.note=!l.note;redraw();}},'Notizen '+(l.note?'an':'aus'))),
      el('div',{class:'pzsay'},l.done?'Geschafft!':''));
  }});
// ================= 2048
const N48C=['#ffe9a8','#ffd56b','#ffab4a','#ff7f32','#f0483e','#e0314a','#ff6fae','#b565e0','#7d5be5','#2f9bf2','#12b5b0','#35b56a'];
const n48Col=v=>N48C[Math.min(N48C.length-1,Math.log2(v)-1)];
function n48Move(l,d){ // 0 links, 1 hoch, 2 rechts, 3 runter
  const h=d%2===0,s=d<2?1:-1;let moved=false,gain=0;const slide=[],dead=[],born=[],keep=[];
  for(let ln=0;ln<4;ln++){
    const ts=l.b.filter(t=>(h?t.y:t.x)===ln).sort((a,b)=>s*((h?a.x:a.y)-(h?b.x:b.y)));let k=0,prev=null;
    for(const t of ts){
      if(prev&&prev.v===t.v&&!prev.m){prev.m=true;dead.push(prev,t);slide.push([t.id,prev.tx,prev.ty]);slide.push([prev.id,prev.tx,prev.ty]);
        gain+=t.v*2;born.push({id:++l.nid,v:t.v*2,x:prev.tx,y:prev.ty,mg:true});moved=true;prev.mg=born[born.length-1];continue;}
      const p=s>0?k:3-k;k++;t.tx=h?p:ln;t.ty=h?ln:p;if(t.tx!==t.x||t.ty!==t.y)moved=true;slide.push([t.id,t.tx,t.ty]);prev=t;}
  }
  if(!moved)return false;
  const gone=new Set(dead.map(t=>t.id));
  l.b=[...l.b.filter(t=>!gone.has(t.id)).map(t=>({id:t.id,v:t.v,x:t.tx,y:t.ty})),...born.map(t=>({id:t.id,v:t.v,x:t.x,y:t.y,mg:1}))];
  l.sc+=gain;l.slide=slide;l.dead=[...gone];return true;}
function n48Spawn(l,q){const fr=[];for(let x=0;x<4;x++)for(let y=0;y<4;y++)if(!l.b.some(t=>t.x===x&&t.y===y))fr.push([x,y]);
  if(!fr.length)return;const a=q.rs[l.k++%q.rs.length],b=q.rs[l.k++%q.rs.length],p=fr[Math.floor(a*fr.length)];l.b.push({id:++l.nid,v:b<.88?2:4,x:p[0],y:p[1],nw:1});}
const n48Dead=l=>{if(l.b.length<16)return false;for(const t of l.b)for(const u of l.b)if(Math.abs(t.x-u.x)+Math.abs(t.y-u.y)===1&&t.v===u.v)return false;return true;};
RACE({id:'n2048',n:'2048',c:RZ,i:'i_2048',bg:'#f2a81d',
  h:'Alle spielen 3 Minuten lang dasselbe Brett. Wische über das Feld, alle Kacheln rutschen mit. Gleiche Zahlen verschmelzen zur doppelten Zahl. Jede Verschmelzung bringt Punkte. Es gewinnt, wer nach der Zeit die meisten Punkte hat.',
  make(R){return{rs:range(500).map(()=>R())};},
  start(q){const l={b:[],nid:0,sc:0,k:0,t0:0,over:false,q};n48Spawn(l,q);n48Spawn(l,q);l.b.forEach(t=>t.nw=0);return l;},
  draw(r,l,redraw,report,mem){
    const B=el('div',{class:'n48'},range(16).map(i=>el('div',{class:'bg',style:`left:${i%4*25}%;top:${(i/4|0)*25}%`},el('i')))),tl=mem.tl||(mem.tl={});
    const place=(e,x,y)=>{e.style.left=x*25+'%';e.style.top=y*25+'%';};
    const mk=t=>{const e=el('div',{class:'tl'+(t.nw?' nw':'')+(t.mg?' mg':''),style:`left:${t.x*25}%;top:${t.y*25}%`},el('i',{style:`background:${n48Col(t.v)};${t.v<8?'color:#3b2a52;text-shadow:none':''}`},String(t.v)));B.append(e);return e;};
    for(const t of l.b){tl[t.id]=mk(t);t.nw=0;t.mg=0;}
    const fin=over=>{if(l.over)return;l.over=true;l.why=over;report(l.sc,true,false);redraw();};
    const secs=()=>Math.max(0,180-Math.floor((Date.now()-(l.t0||Date.now()))/1000));
    const bar=el('b',{style:'width:100%'}),tx=el('span',null,'3:00');
    const go=d=>{if(!l.t0)l.t0=Date.now();if(l.over||Date.now()-l.t0>180000)return;
      const old=new Map(l.b.map(t=>[t.id,tl[t.id]]));
      if(!n48Move(l,d))return;n48Spawn(l,l.q);
      // Kacheln gleiten, verschmolzene verschwinden unter der neuen
      for(const[id,x,y]of l.slide){const e=old.get(id);if(e)place(e,x,y);}
      const dead=l.dead.map(id=>old.get(id));setTimeout(()=>dead.forEach(e=>e&&e.remove()),150);
      for(const t of l.b){if(!old.has(t.id)){tl[t.id]=mk(t);t.nw=0;t.mg=0;}}
      report(l.sc,false,false);sc.textContent=l.sc;if(n48Dead(l))setTimeout(()=>fin('Kein Zug mehr!'),500);};
    let sx=0,sy=0,dn=false;
    B.onpointerdown=e=>{sx=e.clientX;sy=e.clientY;dn=true;try{B.setPointerCapture(e.pointerId);}catch(_){}};
    const fu=e=>{if(!dn)return;dn=false;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<22)return;go(Math.abs(dx)>Math.abs(dy)?(dx<0?0:2):(dy<0?1:3));};
    B.onpointerup=fu;B.onpointercancel=()=>dn=false;
    const sc=el('b',null,String(l.sc));
    const arrow=d=>{const b=el('button',{'aria-label':['Links','Hoch','Rechts','Runter'][d],onclick:()=>go(d)});b.innerHTML=`<svg viewBox="0 0 30 30" style="transform:rotate(${[180,270,0,90][d]}deg)"><path d="M6 15h17M16 7l8 8-8 8" fill="none" stroke="#14161f" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;return b;};
    if(l.over)B.append(el('div',{class:'ov'},l.why||'Zeit ist um!',el('br'),String(l.sc)+' Punkte'));
    r.replaceChildren(el('div',{class:'pzsay'},'Punkte ',sc),el('div',{class:'pzbr'},bar),B,el('div',{class:'pzpad'},[0,1,3,2].map(arrow)),el('div',{class:'pzsay'},'Wische über das Feld'));
    clearInterval(mem.iv);if(!l.over)mem.iv=setInterval(()=>{if(!B.isConnected||l.over){clearInterval(mem.iv);return;}
      if(!l.t0){bar.style.width='100%';return;}const s=secs();bar.style.width=s/1.8+'%';bar.style.background=s<30?'#f0483e':'#35b56a';if(s<=0)fin('Zeit ist um!');},250);
  }});
document.head.append(el('style',null,`
/* Minenfeld */
.mng{display:grid;grid-template-columns:repeat(9,1fr);gap:3px;background:#1d6b3e;border:4px solid var(--ink);border-radius:16px;padding:5px;box-shadow:0 7px 0 rgba(20,22,31,.3);touch-action:manipulation}
.mn{aspect-ratio:1;border-radius:9px;font-size:clamp(20px,6.4vw,30px);cursor:pointer;position:relative;background:#7be09c;border:3px solid var(--ink);box-shadow:inset 0 -5px 0 rgba(20,22,31,.22),inset 0 3px 0 rgba(255,255,255,.5);overflow:visible}
.mn.o{background:#fff3d6;border-color:#e3d3aa;box-shadow:none;cursor:default}.mn.o.z{border-color:transparent}
.mn.rv{animation:mnRv .28s cubic-bezier(.16,1,.3,1) backwards}@keyframes mnRv{0%{transform:scale(.5);opacity:.3}60%{transform:scale(1.14)}100%{transform:scale(1)}}
.mn .pic{width:88%}.mn.bm{background:#ff8f86}.mn.bm.hit{background:#f0483e;animation:mnBoom .5s cubic-bezier(.16,1,.3,1) backwards}
@keyframes mnBoom{0%{transform:scale(.4)}50%{transform:scale(1.5)}100%{transform:scale(1)}}.mn.bx .pic{animation:pzPop .3s backwards}
.mn.wr{background:#ffc9c3}
.mn1{color:#2f6fd4}.mn2{color:#2f9b5b}.mn3{color:#e0314a}.mn4{color:#7d41c9}.mn5{color:#ff7f32}.mn6{color:#12b5b0}.mn7{color:#14161f}.mn8{color:#59627f}
/* Wasser sortieren */
.wtb{display:flex;flex-wrap:wrap;justify-content:center;gap:40px 3.5%;padding:42px 1% 10px;position:relative}
.tube{position:relative;width:15.5%;aspect-ratio:11/33;border:4px solid var(--ink);border-top:0;border-radius:0 0 40px 40px;background:rgba(255,255,255,.5);cursor:pointer;transition:transform .16s cubic-bezier(.16,1,.3,1);box-shadow:0 7px 0 rgba(20,22,31,.25)}
.tube::before{content:'';position:absolute;left:-13%;right:-13%;top:-8px;height:12px;border:4px solid var(--ink);border-radius:7px;background:#fff}
.tube.sel{transform:translateY(-24px)}.tube.bad{animation:wtBad .3s}.tube.up{z-index:5;transition:none}
@keyframes wtBad{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
.wtl{position:absolute;left:0;right:0;bottom:0;top:0;display:flex;flex-direction:column-reverse;border-radius:0 0 34px 34px;overflow:hidden}
.wtc{flex:0 0 25%;border-top:2.5px solid rgba(20,22,31,.5);box-shadow:inset 7px 0 0 rgba(255,255,255,.3)}.wtc:first-child{border-top:0}
.tube.fin{box-shadow:0 0 0 5px #ffe27a,0 7px 0 rgba(20,22,31,.25)}.tube.fin .star{position:absolute;left:18%;right:18%;top:-46px;animation:pzPop .4s backwards}.star .pic{width:100%}
.wtst{position:absolute;width:9px;border-radius:0 0 4px 4px;z-index:1;pointer-events:none}
`));
// ================= Minenfeld
const MNN=Array.from({length:81},(_,i)=>{const r=i/9|0,c=i%9,o=[];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const y=r+a,x=c+b;if((a||b)&&y>=0&&y<9&&x>=0&&x<9)o.push(y*9+x);}return o;});
function mnSolve(m,cnt,st){
  const S=Array(81).fill(0),open=i=>{const q=[i];while(q.length){const j=q.pop();if(S[j])continue;S[j]=1;if(!cnt[j])for(const k of MNN[j])if(!S[k])q.push(k);}};
  open(st);
  for(let ch=1;ch;){ch=0;const fr=[];
    for(let i=0;i<81;i++)if(S[i]===1&&cnt[i]){const U=MNN[i].filter(k=>S[k]!==1&&S[k]!==2);if(U.length)fr.push({U,n:cnt[i]-MNN[i].filter(k=>S[k]===2).length});}
    for(const f of fr){if(f.n===0)f.U.forEach(k=>{if(!S[k]){open(k);ch=1;}});else if(f.n===f.U.length)f.U.forEach(k=>{if(!S[k]){S[k]=2;ch=1;}});}
    if(ch)continue;
    for(const a of fr)for(const b of fr){if(a.U.length>=b.U.length||!a.U.every(k=>b.U.includes(k)))continue;const d=b.U.filter(k=>!a.U.includes(k)),dn=b.n-a.n;
      if(dn===0)d.forEach(k=>{if(!S[k]){open(k);ch=1;}});else if(dn===d.length)d.forEach(k=>{if(!S[k]){S[k]=2;ch=1;}});}}
  return m.every((x,i)=>x||S[i]===1)&&!m.some((x,i)=>x&&S[i]===1);}
RACE({id:'mines',n:'Minenfeld',c:RZ,i:'i_mines',bg:'#2fae66',first:true,
  h:'Alle haben dasselbe Feld mit 10 Minen, ein Stück ist schon offen. Eine Zahl zeigt, wie viele Minen an dem Feld grenzen. Tippe zum Aufdecken, im Flaggen-Modus oder mit langem Drücken setzt du eine Flagge. Der erste Tipp ist immer sicher. Wer zuerst alles Sichere aufdeckt, gewinnt. Wer eine Mine trifft, ist raus und zählt seine aufgedeckten Felder.',
  make(R){let m,cnt;
    for(let t=0;t<600;t++){const pool=R.shuffle(range(81).filter(i=>i!==40&&!MNN[40].includes(i)));m=Array(81).fill(false);pool.slice(0,10).forEach(i=>m[i]=true);
      cnt=m.map((x,i)=>MNN[i].filter(k=>m[k]).length);if(mnSolve(m,cnt,40))break;}
    return{m,cnt,st:40};},
  start(q){const l={m:q.m,cnt:q.cnt,S:Array(81).fill(0),mode:0,over:false,win:false,boom:-1,ord:{},ns:0};mnOpen(l,q.st);return l;},
  draw(r,l,redraw,report,mem){
    const opened=()=>l.S.filter((v,i)=>v===1).length,fl=l.S.filter(v=>v===2).length;
    const end=(win,boom)=>{l.over=true;l.win=win;l.boom=boom;mem.endAt=Date.now();report(opened(),true,win);};
    const flag=i=>{if(l.over||l.S[i]===1)return;l.S[i]=l.S[i]?0:2;mem.fl=i;redraw();};
    const dig=i=>{if(l.over||l.S[i]===2)return;
      if(l.S[i]===1){ // Zahl antippen: Nachbarn aufdecken, wenn genug Flaggen stehen
        if(!l.cnt[i]||MNN[i].filter(k=>l.S[k]===2).length!==l.cnt[i])return;l.ord={};let hit=-1;
        MNN[i].forEach(k=>{if(l.S[k]===0){if(l.m[k])hit=k;else mnOpen(l,k,true);}});
        if(hit>=0)return end(false,hit),redraw();}
      else if(l.m[i])return end(false,i),redraw();
      else{l.ord={};mnOpen(l,i);}
      const n=opened();if(n>=71)end(true,-1);else report(n,false,false);redraw();};
    const prev=mem.prev||l.S.slice(),pf=mem.fl;mem.fl=-1;mem.prev=l.S.slice();
    const cells=range(81).map(i=>{const v=l.S[i],n=l.cnt[i];let cls='c mn',k=null,st=null;
      if(v===1){cls+=' o'+(n?' mn'+n:' z');k=n?String(n):null;if(prev[i]!==1&&l.ord[i]!=null){cls+=' rv';st=`animation-delay:${l.ord[i]*34}ms`;}}
      else if(l.over&&l.m[i]&&v!==2){cls+=' bm bx'+(i===l.boom?' hit':'');k=pic('pzmine');st=i===l.boom?null:`animation-delay:${200+(i*53%9)*55}ms`;}
      else if(v===2){k=pic('pzflag','#f0483e');if(l.over&&!l.m[i])cls+=' wr';if(i===pf)cls+=' rv';}
      let t=0;const e=el('div',{class:cls,style:st,oncontextmenu:ev=>ev.preventDefault(),
        onpointerdown:()=>{if(l.over||v===1)return;clearTimeout(t);t=setTimeout(()=>{t=-1;mem.lp=Date.now();if(navigator.vibrate)try{navigator.vibrate(25);}catch(_){}flag(i);},380);},
        onpointerup:()=>clearTimeout(t),onpointerleave:()=>clearTimeout(t),onpointercancel:()=>clearTimeout(t),
        onclick:()=>{if(Date.now()-(mem.lp||0)<600)return;if(l.mode&&v!==1)flag(i);else dig(i);}},k);return e;});
    const msg=l.over?(l.win?'Alles gefunden!':'Bumm! Du bist raus. '+opened()+' Felder offen'):'';
    r.replaceChildren(el('div',{class:'pzsay'},'Minen übrig: '+(10-fl)),el('div',{class:'mng'},cells),
      el('div',{class:'pzbar'},el('button',{class:l.mode?'':'on',onclick:()=>{l.mode=0;redraw();}},'Aufdecken'),el('button',{class:l.mode?'on':'',onclick:()=>{l.mode=1;redraw();}},pic('pzflag','#f0483e'),'Flagge')),
      el('div',{class:'pzsay'},msg||'Lange drücken setzt eine Flagge'));
  }});
function mnOpen(l,i,add){const q=[[i,0]],seen=new Set();while(q.length){const[j,d]=q.shift();if(seen.has(j)||l.S[j]===1||l.S[j]===2)continue;seen.add(j);l.S[j]=1;l.ord[j]=d;if(!l.cnt[j])for(const k of MNN[j])q.push([k,d+1]);}}
// ================= Wasser sortieren
const WTC=['#f0483e','#2f9bf2','#35b56a','#ffc629','#9b5de5','#ff7f32','#ff6fae'];
function wtPour(T,a,b){const A=T[a],B=T[b];if(a===b||!A.length||B.length>=4)return 0;const c=A[A.length-1];if(B.length&&B[B.length-1]!==c)return 0;let k=0;while(k<A.length&&A[A.length-1-k]===c)k++;return Math.min(k,4-B.length);}
const wtUni=t=>t.length>0&&t.every(c=>c===t[0]);
const wtSolved=T=>T.every(t=>!t.length||(t.length===4&&wtUni(t)));
function wtSolve(T0,limit){const seen=new Set();let nodes=0;
  const go=T=>{if(wtSolved(T))return true;if(++nodes>limit)return false;
    const key=T.map(t=>t.join('')).sort().join('|');if(seen.has(key))return false;seen.add(key);
    for(let a=0;a<T.length;a++)for(let b=0;b<T.length;b++){const k=wtPour(T,a,b);if(!k)continue;if(wtUni(T[a])&&!T[b].length)continue;
      const N=T.map(t=>t.slice()),c=N[a][N[a].length-1];for(let i=0;i<k;i++){N[a].pop();N[b].push(c);}if(go(N))return true;if(nodes>limit)return false;}
    return false;};
  return go(T0);}
RACE({id:'water',n:'Wasser sortieren',c:RZ,i:'i_water',bg:'#12b5b0',first:true,
  h:'Alle haben dieselben Gläser. Tippe ein Glas und dann ein zweites, um das Wasser hinüberzugießen. Gießen geht nur auf dieselbe Farbe oder in ein leeres Glas. Jedes Glas soll am Ende nur eine Farbe haben. Mit Rückgängig nimmst du Züge zurück. Wer zuerst fertig ist, gewinnt.',
  make(R){for(let t=0;t<300;t++){const u=R.shuffle(range(28).map(i=>i%7)),T=range(7).map(i=>u.slice(i*4,i*4+4));if(T.some(wtUni))continue;T.push([],[]);
      if(wtSolve(T,30000))return{T};}
    return{T:[[0,1,2,3],[3,2,1,0],[4,5,6,0],[1,2,3,4],[5,6,0,1],[2,3,4,5],[6,4,5,6],[],[]]};},
  start(q){return{T:q.T.map(t=>t.slice()),q,hist:[],sel:-1,moves:0,done:false};},
  draw(r,l,redraw,report,mem){
    const fin=T=>T.filter(t=>t.length===4&&wtUni(t)).length,can=document.body.animate!==undefined&&Element.prototype.animate;
    const nf=fin(l.T),pf=mem.pf==null?nf:mem.pf;mem.pf=nf;
    const bd=el('div',{class:'wtb'});
    const tubes=l.T.map((t,i)=>{const f=t.length===4&&wtUni(t),e=el('div',{class:'tube'+(l.sel===i?' sel':'')+(f?' fin':''),onclick:()=>tap(i)},el('div',{class:'wtl'},t.map(c=>el('div',{class:'wtc',style:'background:'+WTC[c]}))),f?el('div',{class:'star'},pic('star')):null);
      return e;});
    bd.append(...tubes);
    const stuck=!l.done&&!l.T.some((A,a)=>l.T.some((B,b)=>wtPour(l.T,a,b)));
    const tap=async i=>{if(mem.busy||l.done)return;
      if(l.sel<0){if(l.T[i].length){l.sel=i;redraw();}return;}
      if(l.sel===i){l.sel=-1;redraw();return;}
      const a=l.sel,k=wtPour(l.T,a,i);
      if(!k){if(l.T[i].length){l.sel=i;}else l.sel=-1;redraw();if(can)pzWa(r.querySelectorAll('.tube')[i],[{transform:'translateX(0)'},{transform:'translateX(-7px)'},{transform:'translateX(7px)'},{transform:'translateX(0)'}],260);return;}
      mem.busy=true;l.hist.push(l.T.map(t=>t.slice()));
      const c=l.T[a][l.T[a].length-1];
      if(can){ // Glas kippt ueber das Ziel, Strahl fliesst, Schichten wandern
        const A=tubes[a],B=tubes[i],ra=A.getBoundingClientRect(),rb=B.getBoundingClientRect(),cb=bd.getBoundingClientRect(),sg=rb.left>=ra.left?1:-1,th=sg*64*Math.PI/180;
        const mx=rb.left+rb.width/2-sg*rb.width*.32,my=rb.top-10,tx=mx-(ra.left+ra.width/2)-ra.height/2*Math.sin(th),ty=my-(ra.top+ra.height/2)+ra.height/2*Math.cos(th);
        A.classList.add('up');A.classList.remove('sel');const base='translateY(-24px)';
        await pzWa(A,[{transform:base},{transform:`translate(${tx}px,${ty}px) rotate(${th}rad)`}],280,{fill:'forwards'}).finished.catch(()=>0);
        const surf=rb.bottom-6-(l.T[i].length+k)/4*(rb.height-8),st=el('div',{class:'wtst',style:`left:${mx-cb.left-4}px;top:${my-cb.top}px;height:${Math.max(10,surf-my)}px;background:${WTC[c]}`});bd.append(st);
        pzWa(st,[{transform:'scaleY(0)',transformOrigin:'top'},{transform:'scaleY(1)',transformOrigin:'top'}],160);
        const la=A.querySelectorAll('.wtc'),lb=B.querySelector('.wtl');
        for(let j=0;j<k;j++){pzWa(la[la.length-1-j],[{flexBasis:'25%'},{flexBasis:'0%'}],330,{fill:'forwards',delay:j*40});
          const n=el('div',{class:'wtc',style:'background:'+WTC[c]});lb.append(n);pzWa(n,[{flexBasis:'0%'},{flexBasis:'25%'}],330,{delay:j*40});}
        await pzWait(380+k*40);
        pzWa(st,[{transform:'scaleY(1)',transformOrigin:'bottom'},{transform:'scaleY(0)',transformOrigin:'bottom'}],140,{fill:'forwards'});await pzWait(130);st.remove();
        await pzWa(A,[{transform:`translate(${tx}px,${ty}px) rotate(${th}rad)`},{transform:'none'}],240,{fill:'forwards'}).finished.catch(()=>0);}
      for(let j=0;j<k;j++){l.T[a].pop();l.T[i].push(c);}l.sel=-1;l.moves++;
      const win=wtSolved(l.T);if(win)l.done=true;mem.busy=false;report(fin(l.T)*10,win,win);redraw();};
    const undo=()=>{if(mem.busy||l.done||!l.hist.length)return;l.T=l.hist.pop();l.sel=-1;l.moves++;report(fin(l.T)*10,false,false);redraw();};
    const again=()=>{if(mem.busy||l.done)return;l.T=l.q.T.map(t=>t.slice());l.hist=[];l.sel=-1;report(0,false,false);redraw();};
    r.replaceChildren(el('div',{class:'pzsay'},l.done?'Sortiert in '+l.moves+' Zügen!':stuck?'Kein Zug mehr. Mach einen rückgängig.':'Züge: '+l.moves),bd,
      el('div',{class:'pzbar'},btn('Rückgängig',undo,!l.hist.length||l.done),btn('Neustart',again,l.done)));
    if(nf>pf)tubes.forEach((e,i)=>{if(e.classList.contains('fin')&&e.querySelector('.star'))pzWa(e,[{transform:'translateY(0)'},{transform:'translateY(-14px) scale(1.06)'},{transform:'translateY(0)'}],420);});
  }});
// ================= Fruechte stapeln
const FMF=[['cherry',14,1],['berry',18,3],['kiwi',22,6],['lemon',27,10],['orange',32,15],['apple',38,21],['peach',44,28],['pear',51,36],['pine',58,45],['melon',66,55]];
const FMX0=22,FMX1=338,FMFL=478,FMTOP=118,FMTIME=180;
function fmStep(l,dt){
  const H=dt/5;
  for(let s=0;s<5;s++){const f=l.f;
    for(const a of f){a.vy+=1500*H;a.x+=a.vx*H;a.y+=a.vy*H;a.ag+=a.w*H;a.w*=1-.6*H;const r=FMF[a.lv][1];
      if(a.x-r<FMX0){a.x=FMX0+r;a.vx=Math.abs(a.vx)*.2;}if(a.x+r>FMX1){a.x=FMX1-r;a.vx=-Math.abs(a.vx)*.2;}
      if(a.y+r>FMFL){a.y=FMFL-r;a.vy=-Math.abs(a.vy)*.12;a.vx*=1-8*H;a.w+=a.vx/r*.5*H*8;}}
    const mg=[];
    for(let i=0;i<f.length;i++)for(let j=i+1;j<f.length;j++){const a=f[i],b=f[j],ra=FMF[a.lv][1],rb=FMF[b.lv][1];let dx=b.x-a.x,dy=b.y-a.y;const d2=dx*dx+dy*dy,rr=ra+rb;if(d2>=rr*rr)continue;
      if(a.lv===b.lv&&!a.mg&&!b.mg&&a.age>.08&&b.age>.08){a.mg=b.mg=1;mg.push([a,b]);continue;}
      const d=Math.sqrt(d2)||.01;dx/=d;dy/=d;const ma=ra*ra,mb=rb*rb,ov=rr-d,ka=mb/(ma+mb),kb=ma/(ma+mb);
      a.x-=dx*ov*ka;a.y-=dy*ov*ka;b.x+=dx*ov*kb;b.y+=dy*ov*kb;
      const vn=(b.vx-a.vx)*dx+(b.vy-a.vy)*dy;if(vn<0){const im=-(1.1)*vn/(1/ma+1/mb);a.vx-=im*dx/ma;a.vy-=im*dy/ma;b.vx+=im*dx/mb;b.vy+=im*dy/mb;}
      const tv=(b.vx-a.vx)*-dy+(b.vy-a.vy)*dx;a.w+=tv/ra*.04;b.w+=tv/rb*.04;}
    for(const[a,b]of mg){const ra=FMF[a.lv][1],rb=FMF[b.lv][1],x=(a.x*rb+b.x*ra)/(ra+rb),y=(a.y*rb+b.y*ra)/(ra+rb);
      l.f=l.f.filter(o=>o!==a&&o!==b);l.ev.push({t:'m',x,y,lv:a.lv});
      if(a.lv<FMF.length-1){const n=a.lv+1;l.f.push({x,y,vx:(a.vx+b.vx)/2,vy:(a.vy+b.vy)/2-40,w:0,ag:0,lv:n,age:0,pop:1,mg:0});l.sc+=FMF[n][2];l.ev.push({t:'s',x,y,v:FMF[n][2]});}
      else{l.sc+=100;l.ev.push({t:'s',x,y,v:100});}}
  }
  for(const a of l.f){a.age+=dt;a.pop*=Math.pow(.004,dt);}
  // Glas voll: Fruechte bleiben ueber der Linie liegen
  const hot=l.f.some(a=>a.age>1.3&&a.y-FMF[a.lv][1]<FMTOP&&Math.hypot(a.vx,a.vy)<70);l.danger=hot?l.danger+dt:Math.max(0,l.danger-dt*2);
  if(l.danger>2.2)l.over=1;
}
function fmDrop(l,x){if(l.over||l.cd>0)return false;const r=FMF[l.cur][1];if(!l.t0)l.t0=Date.now();
  l.f.push({x:Math.max(FMX0+r,Math.min(FMX1-r,x)),y:74,vx:0,vy:0,w:0,ag:0,lv:l.cur,age:0,pop:0,mg:0});l.cur=l.nxt;l.nxt=l.q.seq[l.k++%l.q.seq.length];l.cd=.45;return true;}
RACE({id:'fruitmerge',n:'Früchte stapeln',c:RZ,i:'i_fruitmerge',bg:'#ff6fae',
  h:'Alle bekommen dieselben Früchte in derselben Reihenfolge. Zieh die Frucht oben hin und lass los, dann fällt sie ins Glas. Zwei gleiche Früchte verschmelzen zur nächsten Sorte und bringen Punkte. Nach 3 Minuten oder wenn das Glas voll ist, zählt dein Stand. Es gewinnt, wer die meisten Punkte hat.',
  make(R){const w=[0,0,0,0,0,1,1,1,1,2,2,2,3,3];return{seq:range(500).map(()=>R.pick(w))};},
  start(q){const l={f:[],sc:0,cd:0,k:2,cur:q.seq[0],nxt:q.seq[1],ax:180,over:0,danger:0,t0:0,q,ev:[],why:''};
    if(typeof Q!=='undefined'&&Q.get('pre')){const R=RNG(9);for(let i=0;i<+Q.get('pre');i++){fmDrop(l,FMX0+20+R()*280);for(let t=0;t<30;t++)fmStep(l,.02);l.cd=0;}l.ev=[];}
    return l;},
  draw(r,l,redraw,report,mem){
    mem.l=l;if(mem.cv&&mem.cv.isConnected)return;let last=0;
    const end=why=>{if(l.over&&l.why)return;l.over=1;l.why=why;report(l.sc,true,false);};
    stage(r,mem,{w:360,h:520,down:(x)=>{mem.l.ax=x;mem.hold=1;},move:x=>{mem.l.ax=x;},up:()=>{const L=mem.l;if(mem.hold&&fmDrop(L,L.ax)){last=0;}mem.hold=0;}},()=>{},(c,dt,t)=>{
      const L=mem.l;c.clearRect(0,0,360,520);
      if(!L.over){L.cd-=dt;fmStep(L,dt);if(L.t0&&Date.now()-L.t0>FMTIME*1000)end('Zeit ist um!');else if(L.over)end('Das Glas ist voll!');}
      if(L.sc!==last){last=L.sc;report(L.sc,false,false);}
      for(const e of L.ev.splice(0)){const fr=FMF[Math.min(e.lv||0,9)];
        if(e.t==='m'){zxBurst(mem,e.x,e.y,9,['#fff','#ffe27a',ffc(e.lv)],230,{life:.5,r:5});}else zxText(mem,'+'+e.v,e.x,e.y-8,'#fff',22);}
      // Hintergrund und Glas
      c.fillStyle='#ffe3ef';c.fillRect(0,0,360,520);
      c.fillStyle='#ffc9de';for(let i=0;i<6;i++)ell(c,30+i*62,84+(i%2)*14,5,5,'#ffc9de',0);
      const jar=()=>{c.beginPath();c.moveTo(FMX0-6,104);c.lineTo(FMX0-6,FMFL-18);c.quadraticCurveTo(FMX0-6,FMFL+6,FMX0+18,FMFL+6);c.lineTo(FMX1-18,FMFL+6);c.quadraticCurveTo(FMX1+6,FMFL+6,FMX1+6,FMFL-18);c.lineTo(FMX1+6,104);};
      c.save();c.translate(5,7);jar();c.strokeStyle='rgba(20,22,31,.25)';c.lineWidth=10;c.stroke();c.restore();
      jar();c.closePath();c.fillStyle='#fff8fb';c.fill();
      // Gefahrenlinie
      const dg=Math.min(1,L.danger/2.2),blink=dg>0?.5+.5*Math.sin(t*14):0;
      c.setLineDash([9,8]);c.strokeStyle=dg>0?`rgba(240,72,62,${.55+.45*blink})`:'rgba(240,72,62,.45)';c.lineWidth=3;c.beginPath();c.moveTo(FMX0-4,FMTOP);c.lineTo(FMX1+4,FMTOP);c.stroke();c.setLineDash([]);
      // Zielhilfe
      if(!L.over){const r0=FMF[L.cur][1],ax=Math.max(FMX0+r0,Math.min(FMX1-r0,L.ax));mem.sx=mem.sx==null?ax:mem.sx+(ax-mem.sx)*Math.min(1,dt*22);
        c.setLineDash([3,9]);c.strokeStyle='rgba(20,22,31,.3)';c.lineWidth=3;c.beginPath();c.moveTo(mem.sx,74+r0);c.lineTo(mem.sx,FMFL);c.stroke();c.setLineDash([]);
        const sp=Math.max(0,1-Math.max(0,L.cd)/.45);if(sp>0){c.save();c.globalAlpha=Math.min(1,sp*1.5);stamp(c,FMF[L.cur][0],mem.sx,74-(1-sp)*20,r0*2.95*(.6+.4*sp));c.restore();}}
      // Fruechte
      for(const a of L.f){const fr=FMF[a.lv],s=fr[1]*2.95*(1+a.pop*.3);c.save();c.globalAlpha=.22;ell(c,a.x+3,a.y+5,fr[1]*.92,fr[1]*.85,'#000',0);c.restore();stamp(c,fr[0],a.x,a.y,s,a.ag);if(a.lv>=1){const q=fr[1]/30;c.save();c.translate(a.x,a.y+fr[1]*.08);c.rotate(a.ag||0);c.scale(q,q);for(const k of[-1,1])ell(c,k*9,-3,3,3.6,'#14161f');c.beginPath();c.arc(0,2,7,.2,Math.PI-.2);c.strokeStyle='#14161f';c.lineWidth=2.4;c.stroke();c.restore();}}
      // Glasrand vorn
      jar();c.strokeStyle=LINE;c.lineWidth=6;c.stroke();c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=4;c.beginPath();c.moveTo(FMX0+8,150);c.lineTo(FMX0+8,FMFL-40);c.stroke();
      zxDraw(c,mem,dt);
      // Kopfzeile
      const left=L.t0?Math.max(0,FMTIME-(Date.now()-L.t0)/1000):FMTIME;
      label(c,String(L.sc),180,24,32,'#fff');label(c,Math.floor(left/60)+':'+String(Math.floor(left%60)).padStart(2,'0'),46,24,26,left<30?'#ffe27a':'#fff');
      label(c,'Nächste',316,16,14,'#fff');stamp(c,FMF[L.nxt][0],316,48,FMF[L.nxt][1]*2.4);
      if(L.over){c.fillStyle='rgba(20,22,31,.55)';c.fillRect(0,0,360,520);label(c,L.why||'Aus!',180,220,38,'#fff');label(c,L.sc+' Punkte',180,268,32,'#ffc629');}
    });
  }});
const ffc=lv=>['#f0483e','#ff6fae','#9b7443','#ffdb3a','#ff9a2e','#f0483e','#ffab78','#b9d94a','#ffc629','#55b94c'][lv]||'#fff';
// ================= Holzbloecke
const BKS=['X','XX','X/X','XXX','X/X/X','XXXX','X/X/X/X','XXXXX','X/X/X/X/X','XX/XX','XXX/XXX/XXX','XXX/XXX','XX/XX/XX','X./XX','.X/XX','XX/X.','XX/.X','X../X../XXX','..X/..X/XXX','XXX/X../X..','XXX/..X/..X','XXX/.X.','.XX/XX.','XX./.XX'].map(s=>{const rows=s.split('/'),c=[];rows.forEach((r,y)=>[...r].forEach((ch,x)=>ch==='X'&&c.push([x,y])));return{c,w:Math.max(...c.map(p=>p[0]))+1,h:rows.length};});
const BKW=[3,4,4,4,4,2,2,1,1,4,1,2,2,3,3,3,3,2,2,2,2,2,2,2],BKC=['#e8a35a','#d9773c','#c9583a','#f0c26a','#c79a62','#e58f6a'];
const BKX=18,BKY=44,BKS_=36;
const bkFit=(g,p,x,y)=>p.c.every(([a,b])=>{const X=x+a,Y=y+b;return X>=0&&X<9&&Y>=0&&Y<9&&!g[Y*9+X];});
const bkAny=(g,p)=>{for(let y=0;y<9;y++)for(let x=0;x<9;x++)if(bkFit(g,p,x,y))return true;return false;};
function bkCell(c,x,y,s,col,a){c.save();c.globalAlpha*=a==null?1:a;const i=s*.05;box(c,x+i,y+i,s-2*i,s-2*i,s*.2,col,Math.max(2,s*.085));
  c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.roundRect(x+s*.16,y+s*.14,s*.68,s*.13,s*.06);c.fill();
  c.strokeStyle='rgba(20,22,31,.22)';c.lineWidth=Math.max(1.2,s*.05);c.beginPath();c.moveTo(x+s*.25,y+s*.52);c.bezierCurveTo(x+s*.4,y+s*.44,x+s*.55,y+s*.6,x+s*.75,y+s*.5);c.moveTo(x+s*.3,y+s*.72);c.lineTo(x+s*.62,y+s*.7);c.stroke();c.restore();}
function bkPlace(l,i,gx,gy){const p=BKS[l.tray[i]],col=l.tray[i]%6+1;p.c.forEach(([a,b])=>l.g[(gy+b)*9+gx+a]=col);l.tray[i]=null;
  const full=[];for(let y=0;y<9;y++)if(range(9).every(x=>l.g[y*9+x]))full.push(range(9).map(x=>y*9+x));
  for(let x=0;x<9;x++)if(range(9).every(y=>l.g[y*9+x]))full.push(range(9).map(y=>y*9+x));
  for(let b=0;b<9;b++){const cs=[];for(let k=0;k<9;k++)cs.push(((b/3|0)*3+(k/3|0))*9+(b%3)*3+k%3);if(cs.every(j=>l.g[j]))full.push(cs);}
  const clr=new Set(full.flat()),n=full.length;let pts=p.c.length;
  const cells=[...clr].map(j=>({j,c:l.g[j]}));cells.forEach(o=>l.g[o.j]=0);
  if(n){l.streak++;pts+=5*n*(n+1)+5*(l.streak-1);}else l.streak=0;l.sc+=pts;
  if(l.tray.every(t=>t==null)){l.tray=[0,1,2].map(k=>l.q.seq[l.k*3+k]);l.k++;l.fresh=1;}
  if(!l.tray.some(t=>t!=null&&bkAny(l.g,BKS[t])))l.over=1;
  l.ev.push({cells,n,pts,gx,gy,cp:p.c.map(([a,b])=>(gy+b)*9+gx+a)});return pts;}
RACE({id:'blocks',n:'Holzblöcke',c:RZ,i:'i_blocks',bg:'#a8714a',
  h:'Alle bekommen dieselben Teile in derselben Reihenfolge. Zieh ein Teil aus der Ablage aufs Feld und lass es los. Volle Reihen, Spalten und 3x3-Felder verschwinden und geben Punkte. Mehrere auf einmal geben mehr. Gedreht wird nicht. Das Spiel endet, wenn kein Teil mehr passt. Es gewinnt, wer die meisten Punkte hat.',
  make(R){const w=BKW.flatMap((k,i)=>Array(k).fill(i));return{seq:range(400).map(()=>R.pick(w))};},
  start(q){const l={g:Array(81).fill(0),tray:[q.seq[0],q.seq[1],q.seq[2]],k:1,sc:0,streak:0,over:0,q,ev:[],fresh:1};
    if(typeof Q!=='undefined'&&Q.get('pre')){const R=RNG(3);for(let n=0;n<+Q.get('pre')&&!l.over;n++){const i=l.tray.findIndex(t=>t!=null),p=BKS[l.tray[i]],o=[];for(let y=0;y<9;y++)for(let x=0;x<9;x++)if(bkFit(l.g,p,x,y))o.push([x,y]);const[x,y]=R.pick(o);bkPlace(l,i,x,y);}l.ev=[];l.fresh=0;}
    return l;},
  draw(r,l,redraw,report,mem){
    mem.l=l;if(mem.cv&&mem.cv.isConnected)return;const slot=i=>[BKX+54+i*108,470];
    const snap=d=>{const p=BKS[mem.l.tray[d.i]],gx=Math.round((d.x-p.w*BKS_/2-BKX)/BKS_),gy=Math.round((d.y-64-p.h*BKS_/2-BKY)/BKS_);return[gx,gy,bkFit(mem.l.g,p,gx,gy)];};
    stage(r,mem,{w:360,h:580,
      down:(x,y)=>{const L=mem.l;if(L.over||y<384||mem.dr)return;const i=Math.floor((x-BKX)/108);if(i<0||i>2||L.tray[i]==null)return;mem.dr={i,x,y};},
      move:(x,y)=>{if(mem.dr){mem.dr.x=x;mem.dr.y=y;}},
      up:()=>{const d=mem.dr;mem.dr=null;if(!d)return;const L=mem.l;if(L.tray[d.i]==null)return;const[gx,gy,ok]=snap(d);
        if(ok){bkPlace(L,d.i,gx,gy);report(L.sc,!!L.over,false);}}},()=>{},(c,dt,t)=>{
      const L=mem.l;c.clearRect(0,0,360,580);mem.pos=mem.pos||[];mem.cl=mem.cl||[];mem.pp=mem.pp||[];
      c.fillStyle='#ffe9c4';c.fillRect(0,0,360,580);c.fillStyle='#f4d49e';for(let y=0;y<16;y++)c.fillRect(0,y*38+(y%2)*8,360,3);
      for(const e of L.ev.splice(0)){
        for(const j of e.cp)mem.pp.push({j,t:0});
        e.cells.forEach(o=>{const x=j2x(o.j),y=j2y(o.j);mem.cl.push({x,y,c:o.c,t:-(Math.hypot(x-(e.gx+1),y-(e.gy+1))*.035)});zxBurst(mem,BKX+x*BKS_+18,BKY+y*BKS_+18,3,[BKC[o.c-1],'#fff'],150,{life:.5,r:5,g:300});});
        if(e.n){const lab=['','','Doppelt!','Dreifach!','Vierfach!','Mega!'][Math.min(5,e.n)]||'';zxText(mem,'+'+e.pts,BKX+162,BKY+150,'#fff',e.n>1?38:30);if(lab)zxText(mem,lab,BKX+162,BKY+104,'#ffc629',30);}}
      // Brett
      c.save();c.translate(5,7);c.globalAlpha=.25;box(c,BKX-8,BKY-8,BKS_*9+16,BKS_*9+16,16,'#000');c.restore();
      box(c,BKX-8,BKY-8,BKS_*9+16,BKS_*9+16,16,'#8a5a34',5);
      for(let y=0;y<9;y++)for(let x=0;x<9;x++){const b=((y/3|0)+(x/3|0))%2;box(c,BKX+x*BKS_+1,BKY+y*BKS_+1,BKS_-2,BKS_-2,5,b?'#ecd2a0':'#f8e8c8');}
      const d=mem.dr,sn=d&&L.tray[d.i]!=null?snap(d):null;
      if(sn&&sn[2]){const p=BKS[L.tray[d.i]];// Vorschau und gleich verschwindende Reihen
        const g2=L.g.slice();p.c.forEach(([a,b])=>g2[(sn[1]+b)*9+sn[0]+a]=1);const hot=new Set();
        for(let y=0;y<9;y++)if(range(9).every(x=>g2[y*9+x]))range(9).forEach(x=>hot.add(y*9+x));for(let x=0;x<9;x++)if(range(9).every(y=>g2[y*9+x]))range(9).forEach(y=>hot.add(y*9+x));
        for(let b=0;b<9;b++){const cs=[];for(let k=0;k<9;k++)cs.push(((b/3|0)*3+(k/3|0))*9+(b%3)*3+k%3);if(cs.every(j=>g2[j]))cs.forEach(j=>hot.add(j));}
        hot.forEach(j=>box(c,BKX+j2x(j)*BKS_+1,BKY+j2y(j)*BKS_+1,BKS_-2,BKS_-2,5,'rgba(255,198,41,.55)'));
        p.c.forEach(([a,b])=>bkCell(c,BKX+(sn[0]+a)*BKS_,BKY+(sn[1]+b)*BKS_,BKS_,BKC[L.tray[d.i]%6],.5));}
      mem.pp=mem.pp.filter(o=>(o.t+=dt)<.3);
      for(let j=0;j<81;j++)if(L.g[j]){const o=mem.pp.find(q=>q.j===j),k=o?1+.22*Math.sin(o.t/.3*Math.PI):1,s=BKS_*k;bkCell(c,BKX+j2x(j)*BKS_+BKS_/2-s/2,BKY+j2y(j)*BKS_+BKS_/2-s/2,s,BKC[L.g[j]-1]);}
      mem.cl=mem.cl.filter(o=>(o.t+=dt)<.34);
      for(const o of mem.cl){if(o.t<0){bkCell(c,BKX+o.x*BKS_,BKY+o.y*BKS_,BKS_,BKC[o.c-1]);continue;}const k=1-o.t/.34,s=BKS_*(o.t<.08?1.15:k);bkCell(c,BKX+o.x*BKS_+BKS_/2-s/2,BKY+o.y*BKS_+BKS_/2-s/2,s,o.t<.1?'#fff':BKC[o.c-1],k);}
      // Ablage
      box(c,BKX-8,396,BKS_*9+16,148,18,'#d9b27a',4);
      for(let i=0;i<3;i++){const ti=L.tray[i];if(ti==null){mem.pos[i]=null;continue;}const p=BKS[ti],[sx,sy]=slot(i);
        let q=mem.pos[i];if(!q||q.ti!==ti||L.fresh){q=mem.pos[i]={x:sx+300+i*60,y:sy,s:.3,ti};}
        const drag=d&&d.i===i,tx=drag?d.x:sx,ty=drag?d.y-64:sy,ts=drag?1:Math.min(.66,100/(p.w*BKS_),118/(p.h*BKS_));
        const k=1-Math.exp(-dt*(drag?26:16));q.x+=(tx-q.x)*k;q.y+=(ty-q.y)*k;q.s+=(ts-q.s)*k;
        const cs=BKS_*q.s;if(!drag)ell(c,q.x+3,q.y+p.h*cs/2+8,p.w*cs/2,5,'rgba(20,22,31,.18)',0);
        p.c.forEach(([a,b])=>bkCell(c,q.x-p.w*cs/2+a*cs,q.y-p.h*cs/2+b*cs,cs,BKC[ti%6],1));}
      L.fresh=0;zxDraw(c,mem,dt);
      label(c,String(L.sc),180,22,32,'#8a5a34',0);label(c,String(L.sc),180,22,32,'#fff');
      if(L.over){c.fillStyle='rgba(20,22,31,.6)';c.fillRect(0,0,360,580);label(c,'Kein Platz mehr!',180,250,38,'#fff');label(c,L.sc+' Punkte',180,300,32,'#ffc629');}
    });
  }});
const j2x=j=>j%9,j2y=j=>j/9|0;
document.head.append(el('style',null,`
/* Galgenmaennchen */
.hmf{display:block;width:100%;max-width:215px;margin:0 auto;height:auto;overflow:visible}
.hmst{stroke-dasharray:1;stroke-dashoffset:0}.hmst.nw{animation:hmDr .4s ease-out backwards}@keyframes hmDr{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.hmhd{transform-box:fill-box;transform-origin:center}.hmhd.nw{animation:pzPop .4s backwards}
.hmw{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;margin:10px 0 4px}
.hml{width:32px;height:44px;border:3.5px solid var(--ink);border-radius:9px;background:#fff;display:grid;place-items:center;font:28px Lilita,sans-serif;color:var(--ink);box-shadow:0 4px 0 rgba(20,22,31,.3)}
.hml.e{background:#ece6f7}.hml.nw{animation:pzPop .32s backwards}.hml.lost{color:#d2352c;background:#ffe3df}
.hmk{display:grid;grid-template-columns:repeat(9,1fr);gap:4px;margin-top:8px}
.hmk button{padding:0;min-width:0;height:48px;font-size:23px;border-radius:11px;box-shadow:0 4px 0 rgba(20,22,31,.35)}
.hmk button.ok{background:#7be09c}.hmk button.no{background:#ffa59e}.hmk button.used:disabled{opacity:.8}
.hmk button.um{grid-column:span 3;background:#e7dcff}
.hmi{display:flex;justify-content:space-between;font:20px Lilita,sans-serif;margin:0 4px 2px}.hmi i{font-style:normal;color:#d2352c}
/* Klanggedaechtnis */
.snw{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:12px 0}
.snp{aspect-ratio:1;border-radius:28px;border:4px solid var(--ink);box-shadow:0 9px 0 rgba(20,22,31,.35);padding:0;position:relative;transition:transform .08s,filter .08s,box-shadow .08s;display:grid;place-items:center}
.snp::after{content:'';position:absolute;left:12%;top:9%;width:42%;height:11%;border-radius:8px;background:rgba(255,255,255,.4)}
.snp svg{width:38%;opacity:.35}.snp.lit{filter:brightness(1.35) saturate(1.2);transform:translateY(5px) scale(1.04);box-shadow:0 3px 0 rgba(20,22,31,.35),0 0 0 8px rgba(255,255,255,.75)}
.snp.off{pointer-events:none;filter:saturate(.9) brightness(.96)}.snp.lit.off{filter:brightness(1.35) saturate(1.2)}
.snb{width:100%;margin:0 0 8px;font-size:20px;background:#ffc629}
`));
// ================= Galgenmaennchen
const HMW=`ELEFANT GIRAFFE KROKODIL NASHORN PINGUIN EICHHÖRNCHEN IGEL HASE FUCHS WOLF BÄR KÄNGURU DELFIN HAMSTER PAPAGEI SCHILDKRÖTE FLEDERMAUS KATZE PFERD ESEL ZIEGE SCHAF SPINNE BIENE MÜCKE KÄFER FROSCH KRABBE QUALLE
KÄSE BRÖTCHEN NUDELN KARTOFFEL TOMATE GURKE PAPRIKA ZWIEBEL KNOBLAUCH ERDBEERE BANANE KIRSCHE TRAUBE APFELSAFT SCHOKOLADE MARMELADE SUPPE PFANNKUCHEN BRATWURST KUCHEN MÜSLI JOGHURT SALAT BUTTER
FAHRRAD LAMPE TISCH STUHL FENSTER SCHRANK SPIEGEL KÜHLSCHRANK TELEFON COMPUTER TASTATUR RUCKSACK REGENSCHIRM SCHLÜSSEL BRILLE GLÜHBIRNE STAUBSAUGER ZAHNBÜRSTE HANDTUCH KISSEN DECKE TEPPICH SCHERE HAMMER LEITER BÜRSTE KALENDER
BERG WALD WIESE STRAND INSEL VULKAN GEWITTER REGENBOGEN SONNE MOND STERN WOLKE SCHNEE NEBEL FRÜHLING SOMMER HERBST WINTER STADT DORF BRÜCKE TURM SCHLOSS KIRCHE HAFEN
BÄCKER LEHRER FEUERWEHR KÖNIG PRINZESSIN PIRAT ZAUBERER RITTER GÄRTNER KAPITÄN MUSIKER MALER SÄNGER TÄNZER
GEBURTSTAG FUSSBALL SCHWIMMBAD ZIRKUS KARNEVAL ABENTEUER GEHEIMNIS MÄRCHEN GESPENST SCHATZKISTE`.split(/\s+/);
const HMK=['ABCDEFGHI','JKLMNOPQR','STUVWXYZ','ÄÖÜ'];
const HMS=['M20 188H128','M52 188V22','M48 22H140','M128 22V48','','M128 80V130','M128 94L104 116','M128 94L152 116','M128 130L108 164','M128 130L148 164'];
G({id:'hangman',n:'Galgenmännchen',c:'Party',i:'i_hangman',bg:'#7b5be5',
  h:'Es gibt 3 Wörter, alle raten abwechselnd dasselbe Wort. Wer dran ist, tippt einen Buchstaben, Ä, Ö und Ü sind eigene Tasten. Jeder richtige Buchstabe gibt 10 Punkte pro Treffer. Wer das Wort mit seinem Buchstaben löst, bekommt 25 Punkte Bonus. Jeder falsche Buchstabe zeichnet einen Strich, nach 10 Strichen ist das Wort verloren. Die meisten Punkte gewinnen.',
  init(n,R){return{n,turn:R.int(n),words:R.shuffle(HMW.slice()).slice(0,3),wi:0,g:'',wr:0,sc:Array(n).fill(0),last:null,ln:0,lc:''};},
  score:(s,i)=>s.sc[i],
  act(s,p,a,R){if(s.end||p!==s.turn||!a||typeof a.l!=='string')return;const L=a.l;if(!HMK.join('').includes(L)||L.length!==1||s.g.includes(L))return;
    const w=s.words[s.wi];s.g+=L;s.ln++;s.lc=L;let done=false;
    if(w.includes(L)){const hits=[...w].filter(x=>x===L).length;s.sc[p]+=10*hits;
      if([...w].every(x=>s.g.includes(x))){s.sc[p]+=25;s.last={w,ok:1,p};done=true;}}
    else if(++s.wr>=10){s.last={w,ok:0,p};done=true;}
    if(done){s.wi++;s.g='';s.wr=0;s.lc='';if(s.wi>=3){winBest(s,s.sc);return;}}
    s.note=s.last?(s.last.ok?nm(s.last.p)+' hat das Wort gelöst!':'Das Wort war '+s.last.w):'';nextP(s);},
  draw(root,s,me,act,mem){
    const w=s.words[Math.min(s.wi,2)],mine=s.turn===me&&!s.end,same=mem.wi===s.wi,pg=same?mem.g||'':'',pw=same?mem.wr:0;
    mem.wi=s.wi;mem.g=s.g;mem.wr=s.wr;
    const fig=`<svg class="hmf" viewBox="0 0 200 200">`+HMS.map((d,i)=>{if(i>=s.wr)return'';const nw=same&&i===s.wr-1&&pw<s.wr;
      if(i===4)return`<circle class="hmhd${nw?' nw':''}" cx="128" cy="64" r="16" fill="#ffd3a8" stroke="${LINE}" stroke-width="5"/><circle cx="122" cy="62" r="2.4" fill="${LINE}"/><circle cx="134" cy="62" r="2.4" fill="${LINE}"/><path d="M121 72q7 ${s.wr>=10?-5:5} 14 0" stroke="${LINE}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
      const wood=i<4;return`<path class="hmst${nw?' nw':''}" pathLength="1" d="${d}" fill="none" stroke="${wood?'#a8714a':'#2f3650'}" stroke-width="${wood?10:7}" stroke-linecap="round" stroke-linejoin="round"/>`;}).join('')+`</svg>`;
    const ws=el('div',{class:'hmw'},[...w].map(ch=>{const sh=s.g.includes(ch),was=pg.includes(ch),lost=!sh&&s.last&&false;return el('div',{class:'hml'+(sh?'':' e')+(sh&&!was&&same?' nw':'')},sh?ch:'');}));
    const L=s.last,info=L?el('div',{class:'hmi'},el('span',null,(L.ok?'Gelöst von '+nm(L.p)+': ':'Nicht gelöst: ')+L.w),null):null;
    const keys=el('div',{class:'hmk'},HMK.map((row,ri)=>[...[...row].map(ch=>{const used=s.g.includes(ch),hit=used&&w.includes(ch);
      return el('button',{class:(ri===3?'um ':'')+(used?'used '+(hit?'ok':'no'):''),disabled:used||!mine,onclick:()=>act({l:ch})},ch);})]));
    const box=el('div',{class:'pzp'});box.innerHTML=fig;box.append(ws);
    root.replaceChildren(...[el('div',{class:'hmi'},el('span',null,'Striche '+s.wr+' von 10'),el('span',null,'Wort '+Math.min(s.wi+1,3)+' von 3')),box,info,keys].filter(Boolean));
  }});
// ================= Klanggedaechtnis
let pzAC=null;
function pzAudio(){if(!pzAC){const C=window.AudioContext||window.webkitAudioContext;if(C)try{pzAC=new C();}catch(e){pzAC=null;}}if(pzAC&&pzAC.state==='suspended')try{pzAC.resume();}catch(e){}return pzAC;}
const SNF=[262,330,392,523],SNC=['#f0483e','#2f9bf2','#35b56a','#ffc629'];
function pzTone(i){if(!pzAC||pzAC.state!=='running')return;try{const o=pzAC.createOscillator(),g=pzAC.createGain(),t=pzAC.currentTime;o.type='triangle';o.frequency.value=SNF[i];
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.42);o.connect(g);g.connect(pzAC.destination);o.start(t);o.stop(t+.45);}catch(e){}}
const SNSH=['<circle cx="50" cy="50" r="34" fill="#14161f"/>','<rect x="18" y="18" width="64" height="64" rx="8" fill="#14161f"/>','<path d="M50 14L88 82H12z" fill="#14161f" stroke="#14161f" stroke-width="6" stroke-linejoin="round"/>','<path d="M50 8l12 28 30 2-23 20 8 30-27-16-27 16 8-30L8 38l30-2z" fill="#14161f"/>'];
G({id:'sound',n:'Klanggedächtnis',c:'Party',i:'i_sound',bg:'#e0314a',
  h:'Vier Farbfelder spielen eine Folge. Wer dran ist, wiederholt die ganze Folge und hängt dann ein neues Feld an. Wer sich vertippt, ist raus. Der Letzte, der noch dabei ist, gewinnt. Den Ton schaltest du mit einer Berührung selbst ein, ohne Ton zählen die Farben und Formen.',
  init(n,R){return{n,turn:R.int(n),seq:[R.int(4)],pos:0,ph:0,tid:1,out:Array(n).fill(false),ln:0,lc:0,lp:-1,note:''};},
  score:(s,i)=>s.out[i]?'raus':'',
  act(s,p,a){if(s.end||p!==s.turn||s.out[p]||!a||!Number.isInteger(a.c)||a.c<0||a.c>3)return;const c=a.c;s.ln++;s.lc=c;s.lp=p;
    const alive=()=>range(s.n).filter(i=>!s.out[i]);
    if(s.ph===0){
      if(c!==s.seq[s.pos]){s.out[p]=true;const al=alive();if(al.length<=1){s.end={w:al.length?al:[p],t:'Folge: '+s.seq.length+' Felder'};return;}
        s.note=nm(p)+' ist raus';s.pos=0;nextP(s,t=>s.out[t]);s.tid++;return;}
      if(++s.pos>=s.seq.length){s.ph=1;}return;}
    s.seq.push(c);s.pos=0;s.ph=0;s.tid++;nextP(s,t=>s.out[t]);
    if(s.seq.length>=30)s.end={w:alive(),t:'Geschafft: 30 Felder'};},
  draw(root,s,me,act,mem){
    const real=!!Element.prototype.animate;mem.s=s;
    if(!mem.ui||mem.ui.root!==root||!mem.ui.st.isConnected){
      const pads=SNC.map((c,i)=>{const b=el('button',{class:'snp off','aria-label':'Feld '+(i+1),style:`background:${c}`,onclick:()=>{pzAudio();const S=mem.s;if(!(S.turn===me&&!S.end&&!S.out[me])||Date.now()<mem.busy)return;mem.flash(i);act({c:i});}});
        b.innerHTML=`<svg viewBox="0 0 100 100">${SNSH[i]}</svg>`;return b;});
      const snd=el('button',{class:'snb',onclick:()=>{pzAudio();pzTone(0);mem.ui.snd.remove();}},'Ton einschalten');
      const st=el('div',{class:'pzsay'});
      mem.flash=i=>{pads[i].classList.add('lit');pzTone(i);setTimeout(()=>pads[i].classList.remove('lit'),270);};
      mem.ui={root,pads,snd,st};mem.busy=0;mem.tid=0;mem.ln=s.ln;
      root.replaceChildren(st,el('div',{class:'snw'},pads),pzAC?'':snd);}
    const u=mem.ui;
    if(s.tid!==mem.tid&&!s.end){mem.tid=s.tid;const seq=s.seq.slice();mem.busy=real?Date.now()+seq.length*560+500:0;
      seq.forEach((c,k)=>setTimeout(()=>{if(mem.tid===s.tid)mem.flash(c);},400+k*560));
      setTimeout(()=>draw2(),mem.busy-Date.now()+30);}
    if(s.ln!==mem.ln){mem.ln=s.ln;if(s.lp!==me&&Date.now()>=mem.busy)mem.flash(s.lc);}
    const draw2=()=>{const S=mem.s,go=S.turn===me&&!S.end&&!S.out[me]&&Date.now()>=mem.busy;
      u.pads.forEach(p=>p.classList.toggle('off',!go));
      u.st.textContent=S.end?'Folge: '+S.seq.length+' Felder':S.out[me]?'Du bist raus':Date.now()<mem.busy?'Schau und hör zu …':S.turn!==me?'Folge: '+S.seq.length+(S.seq.length>1?' Felder':' Feld'):S.ph===0?'Wiederhole: '+(S.pos+1)+' von '+S.seq.length:'Häng ein neues Feld an!';};
    draw2();
  }});
