'use strict';
const app=document.getElementById('app');
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(sessionStorage.getItem(k));sessionStorage.setItem(k,JSON.stringify(v));}catch(e){return null;}};
const newId=()=>Math.random().toString(36).slice(2,10);
const myId=store('zb-id')||newId();store('zb-id',myId);
let room,broker=0,isHost=false,net,online=false,L=null,me=null,mem={},seen={},joinName='',joinColor='',notice='',loop=null,inputs={};
const topic=d=>`zockerbude/v1/${room}/${d}`;

function home(){
  document.body.style.background='';app.replaceChildren(logo(),el('p',{class:'center'},'Minispiele für 2–4 Leute. Jeder spielt auf dem eigenen Handy.'),
    el('button',{class:'big',onclick:()=>{room=range(5).map(()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.random()*31|0]).join('');broker=0;isHost=true;history.replaceState(null,'',`#r=${room}&b=${broker}`);start();}},'Neuen Raum erstellen'),
    el('h3',null,'Oder beitreten'),el('input',{id:'code',placeholder:'Raumcode',maxlength:5,autocapitalize:'characters'}),
    el('button',{class:'big',onclick:()=>{const c=document.getElementById('code').value.trim().toUpperCase();if(c.length===5){history.replaceState(null,'',`#r=${c}&b=0`);boot();}}},'Beitreten'));
}
function boot(){
  const p=new URLSearchParams(location.hash.slice(1));
  if(!p.get('r'))return home();
  room=p.get('r').toUpperCase();broker=+p.get('b')||0;
  isHost=store('zb-host')===room;start();
}
function start(){
  app.replaceChildren(el('p',{class:'center'},'Verbinde …'));
  if(isHost){store('zb-host',room);L=store('zb-state-'+room)||{players:[],game:null,s:null,match:0,v:0};L.players.forEach(p=>seen[p.id]=Date.now());}
  net=connect(broker,topic(isHost?'up':'down'),isHost?hostMsg:clientMsg,ok=>{online=ok;
    if(ok){if(isHost)publish();else send({t:L&&seat()>=0?'ping':'peek'});}render();});
  if(!loop)loop=setInterval(heartbeat,2500);
}
function heartbeat(){
  if(!online)return;
  if(isHost){let ch=false;for(const p of L.players){const off=p.id!==myId&&Date.now()-seen[p.id]>9000;if(off!==!!p.off){p.off=off;ch=true;}}
    if(L.s)checkReady();if(!L.s)L.players=L.players.filter(p=>p.id===myId||Date.now()-seen[p.id]<30000);publish();}
  else send({t:!L?'peek':'ping'});
}
const send=m=>{m.id=myId;if(isHost)hostMsg(m);else net.send(topic('up'),m);};
const seat=()=>L?L.players.findIndex(p=>p.id===myId):-1;

// ---- Gastgeber: einzige Stelle, die den Spielstand aendert
function hostMsg(m){
  if(!m||!m.id)return;seen[m.id]=Date.now();
  const i=L.players.findIndex(p=>p.id===m.id);
  if(m.t==='ping'){if(i>=0&&L.players[i].off){L.players[i].off=false;publish();}return;}
  if(m.t==='in'){inputs[i]=m.d;return;}
  if(m.t==='join'){
    const name=String(m.name||'').trim().slice(0,12),color=m.color;
    const no=text=>m.id===myId?(notice=text,render()):net.send(topic('down'),{t:'no',to:m.id,text});
    if(!name||!COLS.includes(color))return;
    if(L.players.some(p=>p.id!==m.id&&p.name.toLowerCase()===name.toLowerCase()))return no('Den Namen gibt es schon.');
    if(L.players.some(p=>p.id!==m.id&&p.color===color))return no('Die Farbe ist schon vergeben.');
    if(i>=0)Object.assign(L.players[i],{name,color});
    else if(L.s)return no('Gerade läuft ein Spiel. Warte, bis es vorbei ist.');
    else if(L.players.length>=4)return no('Der Raum ist voll (4 Spieler).');
    else{L.players.push({id:m.id,name,color,wins:0});L.known=[];}
    notice='';
  }
  else if(m.t==='pick'&&i>=0){startGame(m.g);}
  else if(m.t==='rand'&&i>=0){
    // match pruefen: tippen zwei gleichzeitig, wird nur einmal uebersprungen
    if(m.match!==L.match)return;
    if(m.skip&&L.game&&!(L.skipped=L.skipped||[]).includes(L.game))L.skipped.push(L.game);
    startGame(randomGame());
  }
  else if(m.t==='ready'&&i>=0&&L.ready){L.ready[i]=true;checkReady();}
  else if(m.t==='menu'&&i>=0){L.game=L.s=null;}
  else if(m.t==='kick'&&m.id===myId){L.players.splice(m.p,1);L.game=L.s=null;}
  else if(m.t==='act'&&i>=0&&L.s&&!L.ready&&m.match===L.match&&!L.s.end){
    const g=game();CTX.players=L.players;
    if(g.race)raceAct(L.s,i,m.a);else g.act(L.s,i,m.a,RNG(Math.random()*1e9));
    countWin();
  }
  else if(m.t==='skip'&&m.id===myId&&L.s&&!L.s.end&&L.s.turn!=null){const g=game();if(g.skip)g.skip(L.s);else nextP(L.s);}
  publish();
}
const game=()=>GAMES.find(g=>g.id===L.game);
function countWin(){const s=L.s;if(s.end&&!s.counted){s.counted=true;if(s.end.w.length<L.players.length)s.end.w.forEach(p=>L.players[p].wins++);}}
// Zufall: nichts Uebersprungenes, und erst wieder von vorn, wenn alle dran waren
function randomGame(){
  const ids=GAMES.filter(g=>g.bg).map(g=>g.id);L.skipped=L.skipped||[];L.seen=L.seen||[];
  let pool=ids.filter(x=>!L.skipped.includes(x)&&!L.seen.includes(x)&&x!==L.game);
  if(!pool.length){L.seen=[];pool=ids.filter(x=>!L.skipped.includes(x)&&x!==L.game);}
  if(!pool.length){L.skipped=[];pool=ids.filter(x=>x!==L.game);}
  return pool[Math.random()*pool.length|0];
}
// Erst loslegen, wenn alle die Regeln bestaetigt haben (spaetestens nach 30 s)
function checkReady(){if(L.ready&&(L.ready.every((r,i)=>r||L.players[i].off)||Date.now()-L.readyAt>30000)){L.ready=null;L.known.push(L.game);}}
function startGame(id){
  const g=GAMES.find(x=>x.id===id&&x.bg)||GAMES.find(x=>x.id===id),n=L.players.length;if(!g||n<2)return;
  CTX.players=L.players;const seed=Math.random()*1e9|0,R=RNG(seed);
  L.game=id;L.match++;inputs={};L.known=L.known||[];L.ready=L.known.includes(id)?null:Array(n).fill(false);L.readyAt=Date.now();L.seen=[...(L.seen||[]).filter(x=>x!==id),id];
  L.s=g.race?{n,seed,sc:Array(n).fill(0),done:Array(n).fill(false),t0:Date.now()}:g.init(n,R);
  L.s.n=n;
  clearInterval(L.tick);
  if(g.tick){const match=L.match;let last=Date.now(),acc=0;const timer=setInterval(()=>{
    if(L.match!==match||!L.s||L.s.end){clearInterval(timer);return;}
    const now=Date.now(),dt=Math.min(100,now-last);last=now;if(L.ready)return;g.tick(L.s,dt/1000,inputs,R);countWin();acc+=dt;
    if(acc>=70||L.s.end){acc=0;publish();}},25);}
}
function raceAct(s,p,a){
  const g=game();if(s.done[p])return;
  s.sc[p]=+a.sc||0;
  if(a.done){s.done[p]=true;if(a.win&&g.first){s.end={w:[p],t:nm(p)+' war zuerst fertig!'};return;}}
  if(s.done.every((d,i)=>d||L.players[i].off))winBest(s,s.sc);
}
function publish(){
  L.v++;store('zb-state-'+room,L);
  net.send(topic('down'),{t:'state',L});render();
}
// ---- Mitspieler
function clientMsg(m){
  if(m.t==='no'&&m.to===myId){notice=m.text;render();return;}
  if(m.t!=='state')return;
  const old=L;L=m.L;
  if(old&&old.v===L.v)return;
  render();
}

// ---- Anzeige
let lastKey='';
function render(){
  if(!room)return;
  if(!L){app.replaceChildren(el('p',{class:'center'},online?'Suche den Raum '+room+' …':'Verbinde …'),el('p',{class:'center muted'},'Der Ersteller muss die Seite offen haben.'),btn('Zurück',leave));return;}
  CTX.players=L.players;me=seat();
  if(me<0)return joinScreen();
  if(L.s&&L.game)return gameScreen();
  lobby();
}
function leave(){history.replaceState(null,'',location.pathname);sessionStorage.removeItem('zb-host');location.reload();}
function chips(turn,extra){return row(L.players.map((p,i)=>el('div',{class:'pl'+(turn===i?' turn':'')+(p.off?' off':'')},el('span',{class:'dot',style:'background:'+p.color}),p.name+(i===me?' (du)':''),extra?el('b',null,' '+extra(i)):null)));}
function joinScreen(){
  const old=document.getElementById('name');if(old)joinName=old.value;
  const taken=L.players.map(p=>p.color);if(taken.includes(joinColor))joinColor='';
  const focus=old&&document.activeElement===old;
  const input=el('input',{id:'name',placeholder:'Dein Name',maxlength:12,value:joinName,oninput:e=>joinName=e.target.value});
  // Eingabefeld nicht bei jedem Update neu bauen, sonst klappt die Tastatur zu
  const colors=row(COLS.map(c=>el('button',{class:'sw'+(c===joinColor?' on':''),style:'background:'+c,disabled:taken.includes(c),onclick:()=>{joinColor=c;render();}})));
  const note=el('p',{class:'center',style:'color:#f77'},notice);
  const go=el('button',{class:'big',onclick:()=>{joinName=document.getElementById('name').value.trim();if(!joinName){notice='Gib einen Namen ein.';return render();}if(!joinColor){notice='Such dir eine Farbe aus.';return render();}send({t:'join',name:joinName,color:joinColor});}},'Mitspielen');
  const parts=[el('h3',null,'Deine Farbe'),colors,note,go,el('h3',null,'Schon da'),L.players.length?chips():el('p',{class:'muted center'},'Noch niemand')];
  const box=document.getElementById('joinbox');
  if(old&&box){box.replaceChildren(...parts);return;}
  app.replaceChildren(logo(),el('p',{class:'center code'},'Raum '+room),input,el('div',{id:'joinbox'},parts));if(focus)input.focus();
}
function lobby(){document.body.style.background='';
  const key='lobby'+JSON.stringify(L.players)+online;if(key===lastKey)return;lastKey=key;
  const link=location.href,y=window.scrollY;
  const ready=GAMES.filter(g=>g.bg),cats=[...new Set(ready.map(g=>g.c))];
  app.replaceChildren(logo(),el('p',{class:'center code'},'Raum '+room),
    el('button',{class:'big',onclick:e=>{if(navigator.share)navigator.share({title:'Zockerbude',url:link}).catch(()=>{});else navigator.clipboard.writeText(link).then(()=>e.target.textContent='Link kopiert');}},'Link an Freunde schicken'),
    chips(null,i=>L.players[i].wins+(L.players[i].wins===1?' Sieg':' Siege')),
    L.players.length<2?el('p',{class:'center muted'},'Warte auf mindestens einen Mitspieler …'):el('p',{class:'center muted'},'Wer mag, tippt ein Spiel an.'),
    el('button',{class:'big rnd',disabled:L.players.length<2,onclick:()=>send({t:'rand',match:L.match})},die(5,'#f0483e','width:38px'),'Zufälliges Spiel'),
    ...cats.flatMap(c=>[el('h3',null,c),el('div',{class:'games'},ready.filter(g=>g.c===c).map(g=>el('button',{disabled:L.players.length<2,style:'background:'+(g.bg||'#2f566e'),onclick:()=>send({t:'pick',g:g.id})},ART[g.i]?pic(g.i):null,el('b',null,g.n))))]),
    isHost&&L.players.length>1?el('div',null,el('h3',null,'Entfernen'),row(L.players.map((p,i)=>i===me?null:btn(p.name+' entfernen',()=>send({t:'kick',p:i}))))):null);
  window.scrollTo(0,y);
}
// Erklaerung: ein Satz pro Zeile, mit Bild des Spiels
const rules=g=>el('div',{class:'panel rules'},ART[g.i]?pic(g.i):null,el('h2',null,g.n),el('ul',null,g.h.split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ])/).map(t=>el('li',null,t))));
function showRules(g){const d=el('div',{class:'over',onclick:e=>{if(e.target===d)d.remove();}},el('div',null,rules(g),el('button',{class:'big',onclick:()=>d.remove()},'Weiterspielen')));d.match=L.match;document.body.append(d);}
function rulesScreen(g){
  document.body.style.background=g.bg||'#2f566e';const key='rules'+L.match+JSON.stringify(L.ready)+JSON.stringify(L.players);if(key===lastKey)return;lastKey=key;
  const ok=L.ready[me],wait=L.players.filter((p,i)=>!L.ready[i]&&!p.off).map(p=>p.name).join(', ');
  app.replaceChildren(rules(g),ok?el('p',{class:'msg'},'Warte auf '+wait+' …'):el('button',{class:'big',onclick:()=>send({t:'ready'})},'Verstanden, los!'),
    row(btn('Spiel überspringen',()=>send({t:'rand',skip:true,match:L.match})),btn('Menü',()=>send({t:'menu'}))));
  window.scrollTo(0,0);
}
function gameScreen(){
  document.querySelectorAll('.over').forEach(d=>{if(d.match!==L.match)d.remove();});
  if(L.ready)return rulesScreen(game());
  const g=game(),s=L.s;lastKey='';document.body.style.background=g.bg||'#2f566e';
  if(mem.match!==L.match||!document.getElementById('board')){
    mem={match:L.match};
    app.replaceChildren(el('div',{class:'top'},el('button',{'aria-label':'Zurück zum Menü',onclick:()=>{if(L.s.end||confirm('Spiel für alle abbrechen?'))send({t:'menu'});}},pic('back','#14161f')),el('h2',null,g.n),el('button',{'aria-label':'Spielregeln',onclick:()=>showRules(g)},'?')),
      el('div',{id:'chips'}),el('div',{id:'msg',class:'msg'}),el('div',{id:'board'}),el('div',{id:'foot'}),el('div',{id:'skip'}));
    window.scrollTo(0,0);
  }
  const $=id=>document.getElementById(id);
  const turn=s.end?null:s.turn;
  $('chips').replaceChildren(chips(turn,g.race?i=>s.sc[i]+(s.done[i]?' fertig':''):g.score?i=>g.score(s,i):null));
  let msg=s.end?(s.end.w.length===L.players.length||!s.end.w.length?'Unentschieden!':s.end.w.map(nm).join(' & ')+(s.end.w.length>1?' gewinnen!':' gewinnt!')):(turn!=null?(turn===me?'Du bist dran!':nm(turn)+' ist dran'):'');
  $('msg').replaceChildren(msg,s.end&&s.end.t?el('div',{class:'muted'},s.end.t):s.note?el('div',{class:'muted'},s.note):'');
  if(!!s.end!==mem.sk){mem.sk=!!s.end;const now=L.match;$('skip').replaceChildren(s.end?'':row(btn('Spiel überspringen',()=>send({t:'rand',skip:true,match:now}))));}
  const match=L.match,act=a=>send({t:'act',a,match});
  if(g.race){
    if(!mem.l){mem.q=g.make(RNG(s.seed),s.n);mem.l=g.start(mem.q);mem.report=(sc,done,win)=>{if(mem.sentDone)return;if(done)mem.sentDone=true;mem.sc=sc;act({sc,done,win});};
      mem.draw=()=>{if(mem.match===L.match)g.draw($('board'),mem.l,mem.draw,mem.report,mem);};mem.draw();}
    $('foot').replaceChildren(!s.end&&!s.done[me]?row(btn('Aufgeben / Fertig',()=>mem.report(mem.sc||0,true,false))):'');
  }else{const js=g.tick?0:JSON.stringify(s);if(g.tick||js!==mem.js){mem.js=js;g.draw($('board'),s,me,act,mem,d=>send({t:'in',d}));}}
  if(s.end)$('foot').replaceChildren(row(btn('Zufälliges Spiel',()=>send({t:'rand',match:L.match}),false,'background:#ffc629'),btn('Nochmal',()=>send({t:'pick',g:g.id})),btn('Anderes Spiel',()=>send({t:'menu'}))));
  else if(isHost&&turn!=null&&L.players[turn]&&L.players[turn].off)$('foot').replaceChildren(row(btn(nm(turn)+' überspringen',()=>send({t:'skip'}))));
}
window.addEventListener('hashchange',()=>location.reload());
boot();
