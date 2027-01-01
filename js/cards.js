'use strict';
const CARD='Karten & Würfel';
// ---------- Farbkarten
const UC=['#d33','#2a7','#36c','#d90'];
const uText=c=>c.v==='skip'?'⊘':c.v==='rev'?'⇄':c.v==='wild'?'★':c.v;
const uFits=(s,c)=>c.c===4||c.c===s.color||c.v===s.top.v;
function uDraw(s,p,k,R){for(let i=0;i<k;i++){if(!s.deck.length)s.deck=R.shuffle(uDeck());s.hands[p].push(s.deck.pop());}}
function uDeck(){const d=[];for(let c=0;c<4;c++){for(let v=0;v<10;v++){d.push({c,v:''+v});if(v)d.push({c,v:''+v});}for(const v of['skip','rev','+1'])d.push({c,v},{c,v});}for(let i=0;i<4;i++)d.push({c:4,v:'wild'},{c:4,v:'+4'});return d;}
const uNext=(s,steps)=>{s.turn=((s.turn+s.dir*steps)%s.n+s.n)%s.n;s.drawn=false;};
G({id:'uno',n:'Farbkarten',c:CARD,i:'🃏',h:'Leg eine Karte mit gleicher Farbe oder Zahl. Geht nichts, ziehst du. ⊘ Aussetzen, ⇄ Richtungswechsel, +1, +4 und ★ Farbwahl. Wer zuerst keine Karten mehr hat, gewinnt.',
  init:(n,R)=>{const s={turn:0,dir:1,deck:R.shuffle(uDeck()),hands:range(n).map(()=>[]),n,drawn:false};range(n).forEach(p=>uDraw(s,p,7,R));let i=s.deck.findIndex(c=>c.c<4&&c.v.length===1);s.top=s.deck.splice(i,1)[0];s.color=s.top.c;return s;},
  score:(s,i)=>'🂠'+s.hands[i].length,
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
  draw(r,s,me,act,mem){const face=(c,click,dim)=>el('div',{class:'card'+(dim?' dim':''),style:`background:${c.c===4?'#222':UC[c.c]};color:#fff;font-size:20px`,onclick:click},uText(c));
    const mine=!s.end&&s.turn===me,redraw=()=>this.draw(r,s,me,act,mem);if(!mine)mem.wild=null;
    const hand=s.hands[me].map((c,i)=>[c,i]).sort((a,b)=>a[0].c-b[0].c||a[0].v.localeCompare(b[0].v));
    r.replaceChildren(row(face(s.top),el('div',{style:`width:34px;height:34px;border-radius:50%;background:${UC[s.color]}`}),el('div',{class:'card back',onclick:()=>act({k:'draw'})})),
      mem.wild!=null?row('Farbe wählen:',UC.map((c,k)=>el('button',{class:'sw',style:'background:'+c,onclick:()=>{act({k:'play',i:mem.wild,color:k});mem.wild=null;}}))):'',
      row(hand.map(([c,i])=>face(c,()=>{if(!mine||!uFits(s,c))return;if(c.c===4){mem.wild=i;redraw();}else act({k:'play',i});},!mine||!uFits(s,c)))),
      mine?row(s.drawn?btn('Weiter (nicht legen)',()=>act({k:'pass'})):btn('Karte ziehen',()=>act({k:'draw'}))):'');}});
