'use strict';
const GAMES=[];
const G=g=>GAMES.push(g);
// DOM helper
function el(tag,at,...kids){const e=document.createElement(tag);for(const k in at||{}){const v=at[k];if(v==null||v===false)continue;if(k.startsWith('on'))e[k]=v;else if(k==='style')e.style.cssText=v;else if(k==='class')e.className=v;else e.setAttribute(k,v===true?'':v);}
  for(const c of kids.flat(9))if(c!=null&&c!==false)e.append(c.nodeType?c:String(c));return e;}
function svg(tag,at,...kids){const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in at||{}){if(at[k]==null)continue;if(k==='onclick')e.onclick=at[k];else e.setAttribute(k,at[k]);}for(const c of kids.flat(9))if(c!=null)e.append(c.nodeType?c:String(c));return e;}
const grid=(cols,cells,max)=>el('div',{class:'grid',style:`grid-template-columns:repeat(${cols},1fr)`+(max?`;max-width:${max}px`:'')},cells);
const cell=(content,onclick,style,cls)=>el('div',{class:'c '+(cls||''),onclick,style},content);
const btn=(t,onclick,dis,style)=>el('button',{onclick,disabled:!!dis,style},t);
const row=(...k)=>el('div',{class:'row'},k);
// Zufall mit Startwert, damit alle dasselbe Raetsel bekommen
function RNG(seed){let a=seed>>>0;const f=()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};
  f.int=n=>Math.floor(f()*n);f.pick=l=>l[f.int(l.length)];f.shuffle=l=>{for(let i=l.length-1;i>0;i--){const j=f.int(i+1);[l[i],l[j]]=[l[j],l[i]];}return l;};return f;}
const range=n=>Array.from({length:n},(_,i)=>i);
// Spielerinfo, vom App-Code gesetzt
const CTX={players:[]};
const col=i=>CTX.players[i]?CTX.players[i].color:'#888';
const nm=i=>CTX.players[i]?CTX.players[i].name:'?';
// Teamspiele: Sitz 0+2 gegen 1+3
const team=p=>p%2;
const teamName=t=>range(CTX.players.length).filter(p=>team(p)===t).map(nm).join(' & ');
const teamCol=t=>col(t);
const nextP=(s,skip)=>{const n=s.n;let t=s.turn;for(let i=0;i<n;i++){t=(t+1)%n;if(!skip||!skip(t))break;}s.turn=t;return t;};
function winTeam(s,t){s.end={w:range(s.n).filter(p=>team(p)===t)};}
function winBest(s,sc,low){const b=(low?Math.min:Math.max)(...sc);s.end={w:range(s.n).filter(p=>sc[p]===b),t:sc.map((v,i)=>nm(i)+': '+v).join(' · ')};}
const COLS=['#f0483e','#2f9bf2','#35b56a','#ffc629','#9b5de5','#ff7f32','#ff6fae','#12b5b0','#a8714a','#f4f6fa'];
// Wettlauf-Spiele: jeder spielt fuer sich am gleichen Raetsel
function RACE(g){g.race=true;G(g);}
