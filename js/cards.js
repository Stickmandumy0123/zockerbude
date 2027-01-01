'use strict';
const CARD='Karten & Würfel';
// ---------- Farbkarten: eigenes Kartendesign mit Zeichen pro Farbe (auch ohne Farbensehen lesbar)
const UC=['#e8433c','#2fae62','#2f7fe0','#f5b017'];
const CW=64,CH=92;
document.head.append(el('style',null,`
.fc{position:relative;width:${CW}px;height:${CH}px;flex:none;cursor:pointer;transition:transform .18s cubic-bezier(.16,1,.3,1),opacity .2s;filter:drop-shadow(2px 4px 0 rgba(20,22,31,.3));-webkit-tap-highlight-color:transparent}
.fc svg{display:block;width:100%;height:100%;overflow:visible}
.fc.big{width:80px;height:115px}
.fc.up{transform:translateY(-14px)}.fc.up:active{transform:translateY(-8px)}
.fc.dim{cursor:default;filter:saturate(.35) brightness(.92) drop-shadow(2px 4px 0 rgba(20,22,31,.2))}
.fc.nop{cursor:default}
.fr{display:flex;justify-content:center;padding-top:16px;margin-bottom:2px}
.fr .fc+.fc{margin-left:var(--ov,6px)}
.ft{font-family:Lilita,sans-serif;paint-order:stroke;stroke:#14161f;stroke-linejoin:round}
.fpile{display:flex;align-items:center;justify-content:center;gap:20px;margin:14px 0 6px}
.fstack{position:relative;width:80px;height:115px;flex:none}
.fstack .fc{position:absolute;left:0;top:0}
.fdis .fc{position:absolute;left:0;top:0}
.fnew{animation:cdIn .34s cubic-bezier(.16,1,.3,1) backwards}
@keyframes cdIn{from{transform:translateY(70px) rotate(-25deg) scale(.7);opacity:0}}
.finfo{display:flex;flex-direction:column;align-items:center;gap:8px}
.fcol{width:56px;height:56px;border-radius:50%;border:4px solid var(--ink);display:grid;place-items:center;box-shadow:2px 4px 0 rgba(20,22,31,.3)}
.fcol svg{width:28px;height:28px}
.fdir svg{width:42px;height:42px}
.fcnt{position:absolute;right:-8px;bottom:-8px;min-width:34px;height:34px;border-radius:17px;background:#fff;border:3.5px solid var(--ink);display:grid;place-items:center;font:400 17px Lilita,sans-serif;z-index:3;pointer-events:none}
.fsw{display:flex;gap:12px;justify-content:center;align-items:center;margin:8px 0}
.fsw .sw{width:62px;height:62px;display:grid;place-items:center}.fsw .sw svg{width:30px;height:30px}
`));
Object.assign(ART,{
  fcSkip:c=>`<circle cx="50" cy="50" r="30" fill="none" stroke="${c}" stroke-width="13"/><path d="M29 71L71 29" stroke="${c}" stroke-width="13" stroke-linecap="round"/>`,
  fcRev:c=>`<path d="M14 34H64" stroke="${c}" stroke-width="12" stroke-linecap="round"/><path d="M60 15L88 34L60 53z" fill="${c}"/><path d="M86 68H36" stroke="${c}" stroke-width="12" stroke-linecap="round"/><path d="M40 49L12 68L40 87z" fill="${c}"/>`,
  fcWild:()=>`<rect x="10" y="10" width="38" height="38" rx="11" fill="${UC[0]}"/><rect x="52" y="10" width="38" height="38" rx="11" fill="${UC[1]}"/><rect x="10" y="52" width="38" height="38" rx="11" fill="${UC[2]}"/><rect x="52" y="52" width="38" height="38" rx="11" fill="${UC[3]}"/>`
});
const cdC={};
const cdInk=(name,c)=>cdC[name+c]||(cdC[name+c]=inked(name,c));
const cdIcon=(name,c,x,y,s)=>`<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="-6 -6 112 112">${cdInk(name,c)}</svg>`;
// Farbzeichen: rund, Dreieck, Quadrat, Raute (20x20)
const cdShape=(k,f)=>[`<circle cx="10" cy="10" r="8.5"`,`<path d="M10 1.5L19 18H1z"`,`<rect x="1.5" y="1.5" width="17" height="17" rx="3"`,`<path d="M10 0.5L19.5 10L10 19.5L0.5 10z"`][k]+` fill="${f}" stroke="${LINE}" stroke-width="2.6" stroke-linejoin="round"/>`;
const cdShapeAt=(k,x,y,s,f)=>`<g transform="translate(${x} ${y}) scale(${s/20})">${cdShape(k,f)}</g>`;
const cdTxt=(t,x,y,size,fill,sw)=>`<text class="ft" x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${fill}" stroke-width="${sw||4}">${t}</text>`;
// Kartenvorderseite als SVG (64x92)
function cdFace(c){const wild=c.c===4,body=wild?'#2b3050':UC[c.c],v=c.v,sym=v==='skip'?'fcSkip':v==='rev'?'fcRev':null;
  const corner=(wild?(v==='+4'?cdTxt('+4',17,21,17,'#fff',4.5):cdIcon('fcWild','#888',4,5,22)):sym?cdIcon(sym,'#fff',4,5,22):cdTxt(v,16,22,v.length>1?17:20,'#fff',4.5))+(wild?'':cdShapeAt(c.c,31,8,15,'#fff'));
  let mid;
  if(wild){mid=`<rect x="8" y="29" width="24" height="17" fill="${UC[0]}"/><rect x="32" y="29" width="24" height="17" fill="${UC[1]}"/><rect x="8" y="46" width="24" height="17" fill="${UC[2]}"/><rect x="32" y="46" width="24" height="17" fill="${UC[3]}"/>`
    +(v==='+4'?cdTxt('+4',32,55,26,'#fff',5):`<circle cx="32" cy="46" r="8" fill="#fffdf4" stroke="${LINE}" stroke-width="3"/>`);}
  else mid=sym?cdIcon(sym,body,14,29,36):cdTxt(v,32,v.length>1?55:57,v.length>1?26:32,body,5);
  return`<svg viewBox="0 0 ${CW} ${CH}"><rect x="2" y="2" width="60" height="88" rx="10" fill="${body}" stroke="${LINE}" stroke-width="3.5"/>`
    +`<path d="M9 12q0-6 6-6" stroke="#fff" stroke-opacity=".4" stroke-width="3" stroke-linecap="round" fill="none"/>`
    +`<g>${wild?'':`<rect x="8" y="29" width="48" height="34" rx="8" fill="#fffdf4" stroke="${LINE}" stroke-width="3"/>`}${wild?`<g style="clip-path:inset(0 round 8px)">${mid}</g><rect x="8" y="29" width="48" height="34" rx="8" fill="none" stroke="${LINE}" stroke-width="3"/>`:mid}</g>`
    +`<g>${corner}</g><g transform="rotate(180 32 46)">${corner}</g></svg>`;}
function cdBack(){return`<svg viewBox="0 0 ${CW} ${CH}"><rect x="2" y="2" width="60" height="88" rx="10" fill="#3b4270" stroke="${LINE}" stroke-width="3.5"/><rect x="8" y="8" width="48" height="76" rx="6" fill="#4a5390" stroke="#8f9af0" stroke-width="2"/>`
    +[0,1,2,3].map(i=>`<path d="M32 ${16+i*16}l12 8-12 8-12-8z" fill="#5a67d8" stroke="#8f9af0" stroke-width="1.5"/>`).join('')
    +`<circle cx="32" cy="46" r="12" fill="#fffdf4" stroke="${LINE}" stroke-width="3"/><g transform="translate(24 38) scale(.16)">${ART.fcWild()}</g></svg>`;}
const cdEl=(html,cls,click,style)=>{const d=el('div',{class:'card fc '+(cls||''),onclick:click,style});d.innerHTML=html;return d;};
const uFits=(s,c)=>c.c===4||c.c===s.color||c.v===s.top.v;
function uDraw(s,p,k,R){for(let i=0;i<k;i++){if(!s.deck.length)s.deck=R.shuffle(uDeck());s.hands[p].push(s.deck.pop());}}
function uDeck(){const d=[];for(let c=0;c<4;c++){for(let v=0;v<10;v++){d.push({c,v:''+v});if(v)d.push({c,v:''+v});}for(const v of['skip','rev','+1'])d.push({c,v},{c,v});}for(let i=0;i<4;i++)d.push({c:4,v:'wild'},{c:4,v:'+4'});return d;}
const uNext=(s,steps)=>{s.turn=((s.turn+s.dir*steps)%s.n+s.n)%s.n;s.drawn=false;};
// leichte Drehung, die vom Zustand abhaengt (stabil beim Neuzeichnen)
const cdAng=(str,k)=>{let h=k*97;for(let i=0;i<str.length;i++)h=(h*31+str.charCodeAt(i))|0;return(Math.abs(h)%17)-8;};
G({id:'uno',n:'Farbkarten',c:CARD,i:'i_uno',bg:'#7a4d9e',h:'Leg eine Karte mit gleicher Farbe, gleichem Zeichen oder gleicher Zahl. Geht nichts, ziehst du. Sonderkarten: Aussetzen, Richtungswechsel, +1, +4 und Farbwahl. Wer zuerst keine Karten mehr hat, gewinnt.',
  init:(n,R)=>{const s={turn:0,dir:1,deck:R.shuffle(uDeck()),hands:range(n).map(()=>[]),n,drawn:false};range(n).forEach(p=>uDraw(s,p,7,R));let i=s.deck.findIndex(c=>c.c<4&&c.v.length===1);s.top=s.deck.splice(i,1)[0];s.color=s.top.c;return s;},
  score:(s,i)=>s.hands[i].length+(s.hands[i].length===1?' Karte':' Karten'),
  act(s,p,a,R){if(p!==s.turn)return;s.note='';
    if(a.k==='draw'){if(s.drawn)return;uDraw(s,p,1,R);if(uFits(s,s.hands[p].at(-1)))s.drawn=true;else uNext(s,1);return;}
    if(a.k==='pass'){if(s.drawn)uNext(s,1);return;}
    const c=s.hands[p][a.i];if(!c||!uFits(s,c)||(c.c===4&&!(a.color>=0&&a.color<4)))return;
    s.hands[p].splice(a.i,1);s.top=c;s.color=c.c===4?a.color:c.c;
    if(!s.hands[p].length){s.end={w:[p]};return;}
    if(s.hands[p].length===1)s.note=nm(p)+' hat nur noch 1 Karte!';
    if(c.v==='rev'){s.dir*=-1;uNext(s,s.n===2?2:1);return;}
    if(c.v==='skip'){uNext(s,2);return;}
    if(c.v==='+1'||c.v==='+4'){uNext(s,1);uDraw(s,s.turn,c.v==='+1'?1:4,R);s.note=nm(s.turn)+' zieht '+c.v.slice(1);uNext(s,1);return;}
    uNext(s,1);},
  skip(s){uNext(s,1);},
  draw(r,s,me,act,mem){const mine=!s.end&&s.turn===me,redraw=()=>this.draw(r,s,me,act,mem);if(!mine)mem.wild=null;
    const tot=s.hands.map(h=>h.length).join(),key=s.top.c+s.top.v+tot,fresh=mem.ut!==undefined&&mem.ut!==key;mem.ut=key;
    const hand=s.hands[me].map((c,i)=>[c,i]).sort((a,b)=>a[0].c-b[0].c||a[0].v.localeCompare(b[0].v));
    // Ablagestapel: zwei verdeckte Karten darunter, oben die aktuelle, alle leicht verdreht
    const dis=el('div',{class:'fstack fdis'},cdEl(cdBack(),'big nop','',`transform:rotate(${cdAng(tot,1)}deg) translate(-5px,3px)`),cdEl(cdBack(),'big nop','',`transform:rotate(${cdAng(tot,2)}deg) translate(4px,-2px)`),
      cdEl(cdFace(s.top),'big nop'+(fresh?' fnew':''),'',`transform:rotate(${cdAng(key,3)}deg)`));
    const canDraw=mine&&!s.drawn;
    const pile=el('div',{class:'fstack'},cdEl(cdBack(),'big nop','','transform:translate(6px,6px)'),cdEl(cdBack(),'big nop','','transform:translate(3px,3px)'),
      cdEl(cdBack(),'big'+(canDraw?' up':' nop'),canDraw?()=>act({k:'draw'}):null),el('div',{class:'fcnt'},s.deck.length));
    const info=el('div',{class:'finfo'});
    const cc=el('div',{class:'fcol',style:'background:'+UC[s.color]});cc.innerHTML=`<svg viewBox="0 0 20 20">${cdShape(s.color,'#fff')}</svg>`;
    const dr=el('div',{class:'fdir'});dr.innerHTML=`<svg viewBox="-6 -6 112 112" style="transform:scaleX(${s.dir})">${cdInk('fcRev','#fff')}</svg>`;
    info.append(cc,dr);
    // Hand: bei vielen Karten ueberlappend in mehreren Reihen, die Ecke bleibt lesbar
    const n=hand.length,W=Math.min(496,r.clientWidth||360)-4,strip=m=>m<2?CW+6:Math.min(CW+6,(W-CW)/(m-1));let rows=1;while(rows<6&&strip(Math.ceil(n/rows))<46)rows++;
    const per=Math.ceil(n/rows)||1,st=Math.min(CW+6,strip(per)),chunks=[];for(let i=0;i<n;i+=per)chunks.push(hand.slice(i,i+per));
    const card=([c,i])=>{const ok=mine&&uFits(s,c);return cdEl(cdFace(c),ok?'up':mine?'dim':'nop',ok?()=>{if(c.c===4){mem.wild=i;redraw();}else act({k:'play',i});}:null);};
    r.replaceChildren(el('div',{class:'fpile'},pile,dis,info),
      mem.wild!=null?el('div',{class:'fsw'},'Farbe wählen:',UC.map((c,k)=>{const b=el('button',{class:'sw',style:'background:'+c,onclick:()=>{act({k:'play',i:mem.wild,color:k});mem.wild=null;}});b.innerHTML=`<svg viewBox="0 0 20 20">${cdShape(k,'#fff')}</svg>`;return b;})):'',
      ...chunks.map(ch=>el('div',{class:'fr',style:`--ov:${st-CW}px`},ch.map(card))),
      mine?row(s.drawn?btn('Weiter (nicht legen)',()=>act({k:'pass'})):btn('Karte ziehen',()=>act({k:'draw'}))):'');}});
