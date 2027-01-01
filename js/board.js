'use strict';
const BR='Brett';
// ---------- Tic Tac Toe
const SYM=['✕','◯','△','□'];
function lineWin(b,w,h,i,k){const x=i%w,y=i/w|0;for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){const line=[i];for(const s of[1,-1])for(let j=1;;j++){const X=x+dx*j*s,Y=y+dy*j*s;if(X<0||Y<0||X>=w||Y>=h||b[Y*w+X]!==b[i])break;line.push(Y*w+X);}if(line.length>=k)return line;}return null;}
G({id:'ttt',n:'Tic-Tac-Toe',c:BR,i:'⭕',h:'Zu zweit: 3 in einer Reihe. Zu dritt oder viert ist das Feld größer und man braucht 4.',
  init:n=>{const w=n===2?3:n===3?6:7;return{turn:0,w,k:n===2?3:4,b:Array(w*w).fill(null)};},
  act(s,p,i){if(p!==s.turn||s.b[i]!=null||!(i>=0&&i<s.b.length))return;s.b[i]=p;const l=lineWin(s.b,s.w,s.w,i,s.k);
    if(l){s.line=l;s.end={w:[p]};}else if(s.b.every(v=>v!=null))s.end={w:[]};else nextP(s);},
  draw(r,s,me,act){r.replaceChildren(grid(s.w,s.b.map((v,i)=>cell(v==null?'':SYM[v],()=>act(i),`font-size:${Math.round(150/s.w)}px;`+(v==null?'':'color:'+col(v))+(s.line&&s.line.includes(i)?';background:#667':''))),s.w===3?360:null));}});
// ---------- 4 in einer Reihe
G({id:'c4',n:'4 in einer Reihe',c:BR,i:'🔴',h:'Wirf Scheiben ein. Wer zuerst 4 in einer Reihe hat (auch schräg), gewinnt.',
  init:n=>{const w=n===2?7:n===3?9:10,h=n===2?6:n===3?7:8;return{turn:0,w,h,b:Array(w*h).fill(null)};},
  act(s,p,x){if(p!==s.turn||!(x>=0&&x<s.w))return;let y=s.h-1;while(y>=0&&s.b[y*s.w+x]!=null)y--;if(y<0)return;const i=y*s.w+x;s.b[i]=p;s.last=i;
    const l=lineWin(s.b,s.w,s.h,i,4);if(l){s.line=l;s.end={w:[p]};}else if(s.b.every(v=>v!=null))s.end={w:[]};else nextP(s);},
  draw(r,s,me,act){r.replaceChildren(grid(s.w,s.b.map((v,i)=>cell(el('div',{class:'disc',style:'background:'+(v==null?'#1b1d2e':col(v))}),()=>act(i%s.w),(s.line&&s.line.includes(i))||(!s.end&&s.last===i)?'background:#99a':''))));}});
// ---------- Kaesekaestchen
G({id:'dots',n:'Käsekästchen',c:BR,i:'🔲',h:'Zieh abwechselnd Striche. Wer die vierte Seite schließt, bekommt das Kästchen und ist nochmal dran. Die meisten Kästchen gewinnen.',
  init:n=>{const w=n===2?4:5,h=n===2?5:6;return{turn:0,w,h,H:Array(w*(h+1)).fill(null),V:Array((w+1)*h).fill(null),B:Array(w*h).fill(null)};},
  score:(s,i)=>s.B.filter(v=>v===i).length,
  act(s,p,[d,i]){if(p!==s.turn)return;const L_=d==='H'?s.H:s.V;if(!(i>=0&&i<L_.length)||L_[i]!=null)return;L_[i]=p;s.last=d+i;let got=false;const{w,h}=s;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const b=y*w+x;if(s.B[b]==null&&s.H[b]!=null&&s.H[b+w]!=null&&s.V[y*(w+1)+x]!=null&&s.V[y*(w+1)+x+1]!=null){s.B[b]=p;got=true;}}
    if(s.B.every(v=>v!=null))winBest(s,range(s.n).map(k=>this.score(s,k)));else if(!got)nextP(s);},
  draw(r,s,me,act){const u=60,{w,h}=s,kids=[];
    s.B.forEach((v,i)=>{if(v!=null){const x=i%w*u+12,y=(i/w|0)*u+12;kids.push(svg('rect',{x,y,width:u,height:u,fill:col(v),opacity:.45}),svg('text',{x:x+u/2,y:y+u/2+7,'text-anchor':'middle',fill:'#fff','font-size':20,'font-weight':700},nm(v)[0].toUpperCase()));}});
    const edge=(d,i,x1,y1,x2,y2)=>{const v=(d==='H'?s.H:s.V)[i],click=()=>act([d,i]);
      kids.push(svg('line',{x1,y1,x2,y2,stroke:v==null?'#3a3e66':col(v),'stroke-width':v==null?4:s.last===d+i?10:7,'stroke-linecap':'round'}),
        svg('line',{x1:x1+(d==='H'?10:0),y1:y1+(d==='V'?10:0),x2:x2-(d==='H'?10:0),y2:y2-(d==='V'?10:0),stroke:'transparent','stroke-width':24,onclick:click}));};
    for(let y=0;y<=h;y++)for(let x=0;x<w;x++)edge('H',y*w+x,x*u+12,y*u+12,(x+1)*u+12,y*u+12);
    for(let y=0;y<h;y++)for(let x=0;x<=w;x++)edge('V',y*(w+1)+x,x*u+12,y*u+12,x*u+12,(y+1)*u+12);
    for(let y=0;y<=h;y++)for(let x=0;x<=w;x++)kids.push(svg('circle',{cx:x*u+12,cy:y*u+12,r:6,fill:'#eef'}));
    r.replaceChildren(svg('svg',{viewBox:`0 0 ${w*u+24} ${h*u+24}`},kids));}});
// ---------- Schiffe versenken
const SEA=8,FLEET=[4,3,3,2];
function fleet(R){for(;;){const used=new Set(),ships=[];let ok=true;for(const len of FLEET){let placed=false;for(let t=0;t<100&&!placed;t++){const h=R()<.5,x=R.int(h?SEA-len+1:SEA),y=R.int(h?SEA:SEA-len+1),cs=range(len).map(k=>(y+(h?0:k))*SEA+x+(h?k:0));
      if(cs.every(c=>!used.has(c))){cs.forEach(c=>{for(const dy of[-1,0,1])for(const dx of[-1,0,1]){const X=c%SEA+dx,Y=(c/SEA|0)+dy;if(X>=0&&Y>=0&&X<SEA&&Y<SEA)used.add(Y*SEA+X);}});ships.push(cs);placed=true;}}if(!placed){ok=false;break;}}if(ok)return ships;}}
const alive=(s,p)=>s.ships[p].some(sh=>sh.some(c=>!s.shots[p].includes(c)));
G({id:'ship',n:'Schiffe versenken',c:BR,i:'🚢',h:'Jeder hat eine Flotte. Wähle ein gegnerisches Meer und schieße. Bei einem Treffer darfst du nochmal. Wer als Letzter noch Schiffe hat, gewinnt.',
  init:(n,R)=>({turn:null,ready:Array(n).fill(false),ships:range(n).map(()=>fleet(R)),shots:range(n).map(()=>[]),note:'Stell deine Flotte auf'}),
  score:(s,i)=>'⛵'+s.ships[i].filter(sh=>sh.some(c=>!s.shots[i].includes(c))).length,
  act(s,p,a,R){if(s.turn==null){if(s.ready[p])return;if(a.k==='mix')s.ships[p]=fleet(R);if(a.k==='ok'){s.ready[p]=true;if(s.ready.every(Boolean)){s.turn=0;s.note='';}}return;}
    const{t,i}=a;if(p!==s.turn||t===p||!s.ships[t]||!alive(s,t)||!(i>=0&&i<SEA*SEA)||s.shots[t].includes(i))return;s.shots[t].push(i);
    const sh=s.ships[t].find(x=>x.includes(i));
    if(sh){s.note=nm(p)+(sh.every(c=>s.shots[t].includes(c))?' hat ein Schiff von '+nm(t)+' versenkt! 💥':' hat '+nm(t)+' getroffen!');
      const left=range(s.n).filter(k=>alive(s,k));if(left.length===1)s.end={w:left};}
    else{s.note=nm(p)+' hat ins Wasser geschossen.';nextP(s,k=>!alive(s,k));}},
  skip(s){nextP(s,k=>!alive(s,k));},
  draw(r,s,me,act,mem){
    const sea=(p,own,shoot)=>grid(SEA,range(SEA*SEA).map(i=>{const shot=s.shots[p].includes(i),sh=s.ships[p].find(x=>x.includes(i)),sunk=sh&&sh.every(c=>s.shots[p].includes(c));
      return cell(shot?(sh?'💥':'•'):'',shoot?()=>act({t:p,i}):null,`font-size:18px;background:${sunk?'#922':shot&&sh?'#a53':sh&&(own||s.end)?col(p):'#235a8c'}`);}),own&&s.turn!=null?210:null);
    if(s.turn==null){r.replaceChildren(sea(me,true),s.ready[me]?el('p',{class:'center'},'Warte auf die anderen …'):row(btn('🔀 Neu mischen',()=>act({k:'mix'})),btn('✔ Bereit',()=>act({k:'ok'}))));return;}
    const foes=range(s.n).filter(p=>p!==me);if(mem.t==null||!foes.includes(mem.t)||!alive(s,mem.t))mem.t=foes.find(p=>alive(s,p))??foes[0];
    const redraw=()=>this.draw(r,s,me,act,mem);
    r.replaceChildren(foes.length>1?row(foes.map(p=>btn(nm(p),()=>{mem.t=p;redraw();},false,`background:${col(p)};color:#000;opacity:${p===mem.t?1:.4}`))):el('p',{class:'center muted'},'Meer von '+nm(mem.t)),
      sea(mem.t,false,!s.end&&s.turn===me),el('p',{class:'center muted'},'Deine Flotte'),sea(me,true));}});
// ---------- Reversi
const DIR8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
function flips(s,p,i){if(s.b[i]!=null)return[];const w=s.w,out=[];for(const[dx,dy]of DIR8){let x=i%w+dx,y=(i/w|0)+dy;const run=[];while(x>=0&&y>=0&&x<w&&y<w){const v=s.b[y*w+x];if(v==null)break;if(v===p){out.push(...run);break;}run.push(y*w+x);x+=dx;y+=dy;}}return out;}
const canRev=(s,p)=>s.b.some((v,i)=>flips(s,p,i).length);
function revNext(s){for(let k=0;k<s.n;k++){nextP(s);if(canRev(s,s.turn))return;}winBest(s,range(s.n).map(p=>s.b.filter(v=>v===p).length));}
G({id:'rev',n:'Reversi',c:BR,i:'⚫',h:'Schließe fremde Steine zwischen deinen ein, dann werden sie deine. Am Ende gewinnen die meisten Steine. Gültige Felder sind markiert.',
  init:n=>{const w=n===2?8:10,b=Array(w*w).fill(null),m=w/2;
    if(n===2){b[(m-1)*w+m-1]=1;b[m*w+m]=1;b[(m-1)*w+m]=0;b[m*w+m-1]=0;}else range(16).forEach(k=>{const x=k%4,y=k/4|0;b[(m-2+y)*w+m-2+x]=(x+y)%n;});
    return{turn:0,w,b};},
  score:(s,i)=>s.b.filter(v=>v===i).length,
  act(s,p,i){if(p!==s.turn)return;const f=flips(s,p,i);if(!f.length)return;[i,...f].forEach(c=>s.b[c]=p);s.last=i;revNext(s);},
  skip:revNext,
  draw(r,s,me,act){r.replaceChildren(grid(s.w,s.b.map((v,i)=>cell(v==null?'':el('div',{class:'disc',style:'background:'+col(v)}),()=>act(i),'background:'+(s.last===i?'#3d7a55':'#25583b'),!s.end&&s.turn===me&&flips(s,me,i).length?'hint':''))));}});
// ---------- Memory
const EMO='🐶🐱🦊🐸🐵🦁🐷🐙🦄🐝🍕🍓🍩⚽🚀🎸🌈🔥'.match(/./gu);
G({id:'memo',n:'Memory',c:'Party',i:'🧠',h:'Decke 2 Karten auf. Bei einem Paar bekommst du den Punkt und bist nochmal dran.',
  init:(n,R)=>({turn:0,cards:R.shuffle([...EMO,...EMO]),open:[],got:Array(36).fill(null)}),
  score:(s,i)=>s.got.filter(v=>v===i).length/2,
  act(s,p,i){if(p!==s.turn||!(i>=0&&i<36)||s.got[i]!=null)return;if(s.open.length===2)s.open=[];if(s.open.includes(i))return;s.open.push(i);
    if(s.open.length===2){const[a,b]=s.open;if(s.cards[a]===s.cards[b]){s.got[a]=s.got[b]=p;s.open=[];if(s.got.every(v=>v!=null))winBest(s,range(s.n).map(k=>this.score(s,k)));}else nextP(s);}},
  draw(r,s,me,act){r.replaceChildren(grid(6,s.cards.map((c,i)=>{const o=s.open.includes(i),g=s.got[i];return cell(o||g!=null?c:'',()=>act(i),'font-size:30px;background:'+(g!=null?col(g):o?'#dde':'#5865f2'));})));}});
// ---------- Wuerfelrennen (wie Mensch aerger dich nicht)
const TRACK=[[0,4],[1,4],[2,4],[3,4],[4,4],[4,3],[4,2],[4,1],[4,0],[5,0],[6,0],[6,1],[6,2],[6,3],[6,4],[7,4],[8,4],[9,4],[10,4],[10,5],[10,6],[9,6],[8,6],[7,6],[6,6],[6,7],[6,8],[6,9],[6,10],[5,10],[4,10],[4,9],[4,8],[4,7],[4,6],[3,6],[2,6],[1,6],[0,6],[0,5]];
const SEATPOS=[0,10,20,30];
const HOMES=[[[1,5],[2,5],[3,5],[4,5]],[[5,1],[5,2],[5,3],[5,4]],[[9,5],[8,5],[7,5],[6,5]],[[5,9],[5,8],[5,7],[5,6]]];
const BASES=[[[0,0],[1,0],[0,1],[1,1]],[[9,0],[10,0],[9,1],[10,1]],[[9,9],[10,9],[9,10],[10,10]],[[0,9],[1,9],[0,10],[1,10]]];
// zu zweit sitzen sich die Spieler gegenueber
const corner=(s,p)=>s.n===2?p*2:p;
function ludoMoves(s,p){const d=s.die,mine=s.pos[p];return range(4).filter(k=>{const v=mine[k];if(v<0)return d===6&&!mine.includes(0);const to=v+d;return to<=43&&!mine.some((o,j)=>j!==k&&o===to);});}
function ludo(id,n_,quick){G({id,n:n_,c:BR,i:quick?'🎲':'🏁',h:'Mit einer 6 kommst du raus (danach nochmal würfeln). Wer auf einem Gegner landet, schickt ihn zurück. '+(quick?'Die erste Figur im Ziel gewinnt.':'Alle 4 Figuren müssen ins Ziel.'),
  init:n=>({turn:0,pos:range(n).map(()=>[-1,-1,-1,-1]),die:0,roll:true,tries:0}),
  act(s,p,a,R){if(p!==s.turn)return;
    if(a==='roll'){if(!s.roll)return;s.die=1+R.int(6);s.shown=s.die;const m=ludoMoves(s,p);
      if(m.length){s.roll=false;s.note=nm(p)+' hat eine '+s.die;return;}
      const stuck=s.pos[p].every(v=>v<0||v>=40);s.note=nm(p)+' hat eine '+s.die+' und kann nicht ziehen';
      if(stuck&&s.die!==6&&++s.tries<3)return;if(s.die!==6){s.tries=0;nextP(s);}return;}
    if(s.roll||!ludoMoves(s,p).includes(a))return;const v=s.pos[p][a],to=v<0?0:v+s.die;s.pos[p][a]=to;
    if(to<40){const f=(SEATPOS[corner(s,p)]+to)%40;s.pos.forEach((ps,q)=>{if(q!==p)ps.forEach((o,k)=>{if(o>=0&&o<40&&(SEATPOS[corner(s,q)]+o)%40===f){ps[k]=-1;s.note=nm(p)+' hat '+nm(q)+' rausgeworfen! 😈';}});});}
    if(quick?to>=40:s.pos[p].every(x=>x>=40)){s.end={w:[p]};return;}
    s.roll=true;s.tries=0;if(s.die!==6)nextP(s);},
  skip(s){s.roll=true;s.tries=0;nextP(s);},
  draw(r,s,me,act){const board=Array(121).fill(null),at=([x,y])=>y*11+x;
    const put=(xy,style,content,click,cls)=>board[at(xy)]=el('div',{class:'c '+(cls||''),onclick:click,style},content);
    TRACK.forEach(t=>put(t,'border-radius:50%;background:#dde'));
    range(s.n).forEach(p=>{const c=corner(s,p);put(TRACK[SEATPOS[c]],'border-radius:50%;background:#dde;box-shadow:inset 0 0 0 4px '+col(p));HOMES[c].forEach(h=>put(h,`border-radius:50%;background:${col(p)}55`));BASES[c].forEach(b=>put(b,`border-radius:50%;background:${col(p)}33`));});
    const moves=!s.end&&s.turn===me&&!s.roll?ludoMoves(s,me):[];
    s.pos.forEach((ps,p)=>ps.forEach((v,k)=>{const c=corner(s,p),xy=v<0?BASES[c][k]:v>=40?HOMES[c][v-40]:TRACK[(SEATPOS[c]+v)%40],can=p===me&&moves.includes(k);
      put(xy,`border-radius:50%;background:${col(p)};border:2px solid ${can?'#000':'#fff'};font-size:13px`,can?'▲':'',can?()=>act(k):null);}));
    board[at([5,5])]=el('div',{class:'c',style:'background:#fff;color:#111;font-size:26px',onclick:()=>act('roll')},s.shown?'⚀⚁⚂⚃⚄⚅'[s.shown-1]:'🎲');
    r.replaceChildren(grid(11,board.map(c=>c||el('div'))),row(btn('🎲 Würfeln',()=>act('roll'),s.end||s.turn!==me||!s.roll)),!s.end&&s.turn===me&&!s.roll?el('p',{class:'center muted'},'Tippe eine Figur mit ▲ an'):'');}});}
ludo('ludoq','Ludo Schnell',true);ludo('ludo','Ludo Klassisch',false);
