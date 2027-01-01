'use strict';
// Sport-Spiele: Bowling, Säckchen werfen, Tennis, Fußball-Golf, Basketball, Krabben-Volleyball, Carrom, Scheiben-Schleuder, Becherwurf, Flipper
// Gemeinsame Helfer (Präfix sp): Scheibenphysik, Bahn-Aufzeichnung, Zieh-Steuerung
const spC=(v,a,b)=>Math.max(a,Math.min(b,v)),spF=v=>typeof v==='number'&&isFinite(v);
const spTeam=(s)=>{const t=s.turn==null?1:1-team(s.turn),m=range(s.n).filter(p=>team(p)===t);s.ti=s.ti||[0,0];s.turn=m[s.ti[t]%m.length];s.ti[t]++;};
const spTIn=s=>{s.turn=0;s.ti=[1,0];};
document.head.append(el('style',null,`
.spt{width:100%;border-collapse:collapse;font-family:Lilita,sans-serif;font-size:14px;background:#fff;border:4px solid #14161f;margin-top:8px;color:#14161f}
.spt td,.spt th{border:2px solid #14161f22;height:30px;text-align:center;padding:0 2px;white-space:nowrap}
.spt th{font-weight:400;background:#eef2f7;font-size:12px}
.spt td:first-child{text-align:left;padding-left:8px;max-width:84px;overflow:hidden;text-overflow:ellipsis}
.spt tr.on td{background:#fff3c4}.spt td.sum{background:#dfe6ef;font-size:17px}
.spt i{display:inline-block;width:11px;height:11px;border-radius:50%;border:2px solid #14161f;margin-right:5px;vertical-align:-1px}
.spb{display:flex;gap:8px;margin-top:8px}.spb>*{flex:1;text-align:center;font-family:Lilita,sans-serif;font-size:17px;background:#fff;border:4px solid #14161f;border-radius:14px;padding:5px 4px;color:#14161f}
.spb b{font-weight:400;display:block;font-size:26px;line-height:1}.spb .on{background:#fff3c4}
`));
// Scheibenphysik: Körper {x,y,vx,vy,r,m,fix,f,q,g}; o {x0,y0,x1,y1,f,q,e,wr,holes:[{x,y,r,v}],step,T}. Liefert Bahn mit 20 Bildern/s
function spSim(B,o){const dt=1/120,fr=[],d=B.map(()=>-1),N=B.length;
  const rec=()=>{const a=[];for(const b of B)a.push(Math.round(b.x),Math.round(b.y));fr.push(a);};rec();
  for(let st=1;st<=(o.T||9)*120;st++){
    for(const b of B){if(b.dead||b.fix)continue;b.x+=b.vx*dt;b.y+=b.vy*dt;const v=Math.hypot(b.vx,b.vy);
      if(v>0){const f=b.f==null?o.f:b.f,q=b.q==null?o.q:b.q,nv=v-(f+q*v)*dt,k=nv<=4?0:nv/v;b.vx*=k;b.vy*=k;}
      if(b.g)continue;const wr=o.wr==null?.6:o.wr;
      if(b.x-b.r<o.x0){b.x=o.x0+b.r;b.vx=Math.abs(b.vx)*wr;}else if(b.x+b.r>o.x1){b.x=o.x1-b.r;b.vx=-Math.abs(b.vx)*wr;}
      if(b.y-b.r<o.y0){b.y=o.y0+b.r;b.vy=Math.abs(b.vy)*wr;}else if(b.y+b.r>o.y1){b.y=o.y1-b.r;b.vy=-Math.abs(b.vy)*wr;}}
    for(let i=0;i<N;i++){const a=B[i];if(a.dead||a.g)continue;for(let j=i+1;j<N;j++){const b=B[j];if(b.dead||b.g)continue;if(a.fix&&b.fix)continue;
      const dx=b.x-a.x,dy=b.y-a.y,R=a.r+b.r;if(dx*dx+dy*dy>=R*R)continue;const L=Math.hypot(dx,dy)||.01,nx=dx/L,ny=dy/L,ia=a.fix?0:1/a.m,ib=b.fix?0:1/b.m,ov=R-L;
      a.x-=nx*ov*ia/(ia+ib);a.y-=ny*ov*ia/(ia+ib);b.x+=nx*ov*ib/(ia+ib);b.y+=ny*ov*ib/(ia+ib);
      const vn=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(vn>=0)continue;const J=-(1+(o.e==null?.9:o.e))*vn/(ia+ib);
      a.vx-=J*ia*nx;a.vy-=J*ia*ny;b.vx+=J*ib*nx;b.vy+=J*ib*ny;}}
    if(o.holes)for(let i=0;i<N;i++){const b=B[i];if(b.dead||b.fix||b.g)continue;for(const h of o.holes)if(Math.hypot(b.x-h.x,b.y-h.y)<h.r&&Math.hypot(b.vx,b.vy)<(h.v||700)){b.dead=1;b.x=h.x;b.y=h.y;b.vx=b.vy=0;d[i]=fr.length;}}
    if(o.step)o.step(B,dt,st);
    if(st%6===0){rec();if(st>90&&B.every(b=>b.dead||b.fix||(!b.vx&&!b.vy)))break;}}
  const l=fr[fr.length-1];if(B.some((b,i)=>Math.round(b.x)!==l[i*2]||Math.round(b.y)!==l[i*2+1]))rec();
  return{fr,d};}
function spEnc(fr,d,ex){const f=[],p=[];for(const a of fr)a.forEach((v,j)=>{f.push(v-(p[j]||0));p[j]=v;});return Object.assign({f,w:fr[0].length,d},ex);}
function spDec(tr){const F=[],p=Array(tr.w).fill(0);for(let k=0;k<tr.f.length;k+=tr.w){const a=[];for(let j=0;j<tr.w;j++)a.push(p[j]+=tr.f[k+j]);F.push(a);}return{F,d:tr.d,T:(F.length-1)/20,x:tr};}
function spAt(D,t){const n=D.F.length-1,f=spC(t*20,0,n),k=Math.floor(f),u=f-k,A=D.F[k],B=D.F[Math.min(n,k+1)];return A.map((v,j)=>v+(B[j]-v)*u);}
// neue Bahn erkennen und abspielen
function spWatch(mem,s){const t=performance.now()/1000;if(mem.pid===undefined){mem.pid=s.id;return;}if(s.id!==mem.pid){mem.pid=s.id;if(s.tr){const D=spDec(s.tr);mem.play={D,t0:t,lead:s.tr.lead||0,T:D.T+(s.tr.lead||0)+(s.tr.tail||.4)};}}}
function spPlay(mem,t){const p=mem.play;if(!p)return null;const tt=t-p.t0;if(tt>=p.T){mem.play=null;return null;}return{tt,p,lead:p.lead,ft:spC(tt/(p.lead||1),0,1),pos:spAt(p.D,spC(tt-p.lead,0,p.D.T))};}
// Ziehen und loslassen: Steuerung fürs Schleudern. can() erlaubt Eingabe, fire(aim) gibt die Tat
const spAim=(mem,can,fire,min)=>({down:(x,y)=>{if(can())mem.aim={x0:x,y0:y,x,y};},move:(x,y)=>{if(mem.aim){mem.aim.x=x;mem.aim.y=y;}},
  up:()=>{const a=mem.aim;mem.aim=null;if(a&&Math.hypot(a.x-a.x0,a.y-a.y0)>(min||14))fire(a);}});
const spMine=mem=>mem.s&&!mem.s.end&&mem.s.turn===mem.me&&!mem.play;
function spDash(c,x0,y0,x1,y1,col,w){c.save();c.setLineDash([2,9]);c.lineCap='round';c.lineWidth=w||5;c.strokeStyle=col||'#fff';c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();c.restore();}
function spTable(r,mem,build){if(!mem.tb){mem.tb=el('div');r.append(mem.tb);}mem.tb.replaceChildren(build());}
const spBlob=(c,x,y,rx,ry,a)=>zxShadow(c,x,y,rx,ry,a||.22);
function spBall(c,x,y,rad,color,rot){c.save();c.translate(x,y);zxShadow(c,rad*.25,rad*.35,rad,rad*.9,.25);ell(c,0,0,rad,rad,color,3.5);ell(c,-rad*.25,-rad*.28,rad*.4,rad*.3,shade(color,.35));c.rotate(rot||0);for(const[a,b]of[[-.25,-.2],[.2,-.3],[0,.25]])ell(c,a*rad*1.3,b*rad*1.3,rad*.13,rad*.13,LINE);c.restore();}
const spPan=(t,a,b)=>spC((t-a)/(b-a),0,1);
function spBanner(c,mem,t,w,y){const b=mem.ban;if(!b)return;const k=t-b.t;if(k>1.6){mem.ban=null;return;}const u=zxOut(k*4),o=1-spPan(k,1.2,1.6);c.save();c.globalAlpha=o;label(c,b.t2,w/2,y-(1-u)*-20,b.sz||50,b.col||'#ffc629');c.restore();}
const spSay=(mem,text,col,sz)=>{mem.ban={t2:text,col,sz,t:performance.now()/1000};};

// ---------- Zeichnungen
Object.assign(ART,{
i_spbowl:c=>`<circle cx="32" cy="64" r="26" fill="${c}"/><circle cx="24" cy="56" r="9" fill="#fff" opacity=".3"/><g fill="#14161f"><circle cx="30" cy="54" r="3.500"/><circle cx="40" cy="58" r="3.500"/><circle cx="32" cy="65" r="3.500"/></g><path d="M72 8c8 0 11 10 7 18-2 4 4 8 5 18 1 12-4 22-12 22s-13-10-12-22c1-10 7-14 5-18-4-8-1-18 7-18z" fill="#fff"/><path d="M62 32h20v7H62z" fill="#f0483e"/><path d="M61 44h22" stroke="#f0483e" stroke-width="5"/>`,
i_spcorn:c=>`<rect x="10" y="18" width="80" height="66" rx="8" fill="#e9b36a"/><rect x="10" y="18" width="80" height="14" fill="#35b0a3"/><circle cx="62" cy="52" r="13" fill="#7a4a2b"/><path d="M14 58l22-14 14 22-22 14z" fill="${c}"/><path d="M26 30l16 6-4 16-16-6z" fill="#2f9bf2"/>`,
i_sptennis:c=>`<ellipse cx="38" cy="38" rx="22" ry="28" transform="rotate(-30 38 38)" fill="#fff"/><ellipse cx="38" cy="38" rx="15" ry="21" transform="rotate(-30 38 38)" fill="#35b56a"/><path d="M52 58l22 30" stroke="#8a5a2b" stroke-width="10" stroke-linecap="round"/><circle cx="78" cy="24" r="14" fill="#e2ec3a"/><path d="M68 20c6 6 6 12 2 18" stroke="#fff" stroke-width="3.500" fill="none"/>`,
i_spgolf:c=>`<path d="M4 64h58v-14h34v44H4z" fill="#b5653f"/><path d="M4 64h58v-14h34v8H66v8H4z" fill="#59b84a"/><rect x="68" y="14" width="5" height="38" fill="#fff"/><path d="M73 14l20 8-20 8z" fill="${c}"/><circle cx="30" cy="38" r="20" fill="#fff"/><path d="M30 28l9 7-3 11H24l-3-11z" fill="#14161f"/>`,
i_spbask:c=>`<rect x="56" y="8" width="38" height="30" rx="4" fill="#fff"/><rect x="65" y="20" width="20" height="13" fill="none" stroke="#f0483e" stroke-width="5"/><path d="M62 44h26l-4 20H66z" fill="none" stroke="#fff" stroke-width="4"/><ellipse cx="75" cy="44" rx="15" ry="5" fill="#f0483e"/><circle cx="32" cy="70" r="22" fill="#ee8a2a"/><path d="M10 70h44M32 48v44M17 55c8 8 8 22 0 30M47 55c-8 8-8 22 0 30" stroke="#8a4510" stroke-width="3.500" fill="none"/>`,
i_spcrab:c=>`<rect x="0" y="66" width="100" height="34" fill="#f2cf82"/><circle cx="66" cy="24" r="17" fill="#fff"/><path d="M66 7a17 17 0 0 1 14 27z" fill="${c}"/><ellipse cx="38" cy="66" rx="24" ry="17" fill="#f0483e"/><path d="M24 58c-12-2-14-18-4-20l4 10zM52 58c12-2 14-18 4-20l-4 10z" fill="#f0483e"/><circle cx="30" cy="52" r="4.500" fill="#fff"/><circle cx="46" cy="52" r="4.500" fill="#fff"/><g fill="#14161f"><circle cx="30" cy="52" r="2"/><circle cx="46" cy="52" r="2"/></g>`,
i_spcarrom:c=>`<rect x="6" y="6" width="88" height="88" rx="10" fill="#f0a868"/><circle cx="16" cy="16" r="10" fill="#14161f"/><circle cx="84" cy="84" r="10" fill="#14161f"/><circle cx="60" cy="38" r="9" fill="${c}"/><circle cx="36" cy="58" r="9" fill="#2f9bf2"/><circle cx="66" cy="68" r="9" fill="#fff"/><circle cx="66" cy="68" r="4" fill="#f0483e"/>`,
i_spsling:c=>`<rect x="2" y="2" width="96" height="96" rx="14" fill="#bfe3fb"/><rect x="4" y="44" width="38" height="12" rx="3" fill="#ffb81f"/><rect x="60" y="44" width="38" height="12" rx="3" fill="#ffb81f"/><circle cx="30" cy="22" r="14" fill="#1ab5f0"/><circle cx="70" cy="24" r="14" fill="#1ab5f0"/><circle cx="50" cy="78" r="15" fill="${c}"/>`,
i_spcup:c=>`<rect x="0" y="0" width="100" height="100" fill="#1c8f78"/><path d="M14 16h30l-4 34H18zM50 16h30l-4 34H54z" fill="#f0483e"/><path d="M32 52h30l-4 34H36z" fill="#f0483e"/><ellipse cx="29" cy="16" rx="15" ry="4.500" fill="#fff"/><ellipse cx="65" cy="16" rx="15" ry="4.500" fill="#fff"/><ellipse cx="47" cy="52" rx="15" ry="4.500" fill="#fff"/><circle cx="78" cy="78" r="9" fill="#fff"/>`,
i_sppin:c=>`<rect x="14" y="4" width="72" height="92" rx="20" fill="#2a4a68"/><circle cx="50" cy="28" r="11" fill="#ffc629"/><circle cx="28" cy="48" r="6" fill="#f0483e"/><circle cx="72" cy="48" r="6" fill="#f0483e"/><path d="M20 72l26 8-2 8-24-8z" fill="${c}"/><path d="M80 72l-26 8 2 8 24-8z" fill="${c}"/><circle cx="50" cy="62" r="6" fill="#fff"/>`,
});

// ---------- Bowling
const SPB={lx0:92,lx1:308,gx0:70,gx1:330,by:440};
const SPB_PINS=(()=>{const a=[];for(let j=0;j<4;j++)for(let i=0;i<=j;i++)a.push([200+(i-j/2)*27,146-j*23]);return a;})();
function spBwl(r){let i=0;for(let f=0;f<4;f++){if(i>=r.length)return{fr:f,fresh:1,done:0};if(r[i]===10){i++;continue;}if(i+1>=r.length)return{fr:f,fresh:0,done:0};i+=2;}
  const a=r[i],b=r[i+1],c=r[i+2];if(a===undefined)return{fr:4,fresh:1,done:0};if(b===undefined)return{fr:4,fresh:a===10,done:0};
  if((a===10||a+b===10)&&c===undefined)return{fr:4,fresh:b===10||a+b===10,done:0};return{fr:5,fresh:1,done:1};}
function spBwlSc(r){let t=0,i=0;for(let f=0;f<4&&i<r.length;f++){if(r[i]===10){t+=10+(r[i+1]||0)+(r[i+2]||0);i++;}else{const a=r[i],b=r[i+1]||0;t+=a+b+(a+b===10&&r[i+1]!==undefined?(r[i+2]||0):0);i+=2;}}for(;i<r.length;i++)t+=r[i];return t;}
function spBwlCells(r){const o=[];let i=0;
  for(let f=0;f<4;f++){if(i>=r.length){o.push('');continue;}const a=r[i];if(a===10){o.push('X');i++;continue;}const b=r[i+1];o.push((a||'-')+' '+(b===undefined?'':a+b===10?'/':(b||'-')));i+=2;}
  const x=r.slice(i);o.push(x.map((v,k)=>v===10?'X':k>0&&x[k-1]!==10&&x[k-1]+v===10?'/':v||'-').join(' '));return o;}
G({id:'bowling',n:'Bowling',c:ACT,i:'i_spbowl',bg:'#ffbd33',h:'Wische von der Stelle, an der die Kugel starten soll, nach oben. Die Richtung bestimmt den Wurf, die Länge des Wischens die Kraft. Jede Runde hast du zwei Würfe, bei einem Strike (alle zehn auf einmal) nur einen. Strike und Spare (Rest mit dem zweiten Wurf) bringen Bonuspunkte. Fünf Runden, jeder spielt für sich: Wer die meisten Punkte hat, gewinnt.',
  init(n){return{n,id:0,turn:0,r:range(n).map(()=>[]),pn:Array(10).fill(1),ev:0};},
  score:(s,i)=>spBwlSc(s.r[i]),
  bot:(s,p,R)=>({x:150+R.int(100),dx:R.int(30)-15,dy:-120,w:120+R.int(80)}),
  act(s,p,a,R){if(s.end||p!==s.turn||!a||!spF(+a.x)||!spF(+a.dx)||!spF(+a.dy)||!spF(+a.w)||+a.dy>=0)return;
    const x=spC(+a.x,SPB.lx0+16,SPB.lx1-16),ang=spC(Math.atan2(+a.dx,-(+a.dy)),-.6,.6),v=420+spC(+a.w,0,220)*1.35;
    const ids=[];s.pn.forEach((u,i)=>{if(u)ids.push(i);});
    const B=[{x,y:SPB.by,vx:Math.sin(ang)*v,vy:-Math.cos(ang)*v,r:14,m:12,f:0,q:0},...ids.map(i=>({x:SPB_PINS[i][0],y:SPB_PINS[i][1],vx:0,vy:0,r:8.5,m:1,f:170,q:.5}))];
    const sim=spSim(B,{x0:SPB.gx0,x1:SPB.gx1,y0:24,y1:520,e:.7,wr:.35,T:7,
      step(B){const b=B[0];if(!b.g&&(b.x<SPB.lx0+3||b.x>SPB.lx1-3)){b.g=1;b.vx=0;b.x=b.x<200?81:319;}if(b.y<42&&!b.fix){b.vx=b.vy=0;b.fix=1;}}});
    const last=sim.fr[sim.fr.length-1];let hit=0;
    ids.forEach((pi,k)=>{if(Math.hypot(last[2+k*2]-SPB_PINS[pi][0],last[3+k*2]-SPB_PINS[pi][1])>5){s.pn[pi]=0;hit++;}});
    const was=spBwl(s.r[p]);s.r[p].push(hit);const now=spBwl(s.r[p]);
    s.id++;s.tr=spEnc(sim.fr,sim.d,{ps:ids,c:p,tail:.9});s.k=hit;s.last=p;s.ev=hit===10&&ids.length===10?1:hit===ids.length&&hit>0?2:0;
    if(now.fresh)s.pn=Array(10).fill(1);
    if(now.fr!==was.fr||now.done){const live=range(s.n).filter(q=>!spBwl(s.r[q]).done);if(!live.length){winBest(s,range(s.n).map(q=>spBwlSc(s.r[q])));s.note='';return;}
      let t=p;for(let i=0;i<s.n;i++){t=(t+1)%s.n;if(live.includes(t))break;}s.turn=t;s.pn=Array(10).fill(1);}
    s.note=nm(s.turn)+': Runde '+Math.min(5,spBwl(s.r[s.turn]).fr+1)+' von 5';},
  draw(r,s,me,act,mem){mem.s=s;mem.me=me;spWatch(mem,s);
    stage(r,mem,Object.assign({w:400,h:500},spAim(mem,()=>spMine(mem),a=>{act({x:a.x0,dx:a.x-a.x0,dy:a.y-a.y0,w:Math.hypot(a.x-a.x0,a.y-a.y0)});})),()=>{},(c,dt,t)=>{
      const s=mem.s;c.clearRect(0,0,400,500);
      for(let i=0;i<12;i++){c.fillStyle=i%2?'#ffc84d':'#ffbd33';c.fillRect(0,i*42,400,42);}
      c.fillStyle='rgba(0,0,0,.18)';c.fillRect(SPB.gx0+7,16,SPB.gx1-SPB.gx0,500);
      c.fillStyle='#46536a';c.fillRect(SPB.gx0,10,SPB.gx1-SPB.gx0,500);
      c.fillStyle='#f1c27d';c.fillRect(SPB.lx0,10,SPB.lx1-SPB.lx0,500);
      c.strokeStyle='#dba863';c.lineWidth=2;for(let x=SPB.lx0+27;x<SPB.lx1;x+=27){c.beginPath();c.moveTo(x,10);c.lineTo(x,500);c.stroke();}
      c.fillStyle='#262b3d';c.fillRect(SPB.gx0,10,SPB.gx1-SPB.gx0,38);
      c.fillStyle='#f0483e';c.fillRect(SPB.lx0,394,SPB.lx1-SPB.lx0,5);
      c.fillStyle='#d49a55';for(let i=0;i<7;i++){const x=SPB.lx0+18+i*30,y=325+Math.abs(i-3)*12;c.beginPath();c.moveTo(x,y);c.lineTo(x+7,y+20);c.lineTo(x-7,y+20);c.closePath();c.fill();}
      c.strokeStyle=LINE;c.lineWidth=4;c.strokeRect(SPB.gx0,10,SPB.gx1-SPB.gx0,520);c.beginPath();c.moveTo(SPB.lx0,48);c.lineTo(SPB.lx0,520);c.moveTo(SPB.lx1,48);c.lineTo(SPB.lx1,520);c.stroke();
      const pin=(x,y,a,lying,al)=>{c.save();c.globalAlpha=al==null?1:al;c.translate(x,y);if(lying){c.rotate(a);box(c,-13,-7,26,14,7,'#fff',3.5);c.fillStyle='#f0483e';c.fillRect(-3,-6,6,12);}else{zxShadow(c,3,4,9,9,.25);ell(c,0,0,9,9,'#fff',3.5);ell(c,0,0,5.5,5.5,'#f0483e',0);ell(c,0,0,2.5,2.5,'#fff',0);}c.restore();};
      const pl=spPlay(mem,t),mine=spMine(mem),a=mem.aim;
      if(pl){const P=pl.pos,ps=pl.p.D.x.ps,T=pl.p.T;
        ps.forEach((pi,k)=>{const x=P[2+k*2],y=P[3+k*2],h=SPB_PINS[pi],mv=Math.hypot(x-h[0],y-h[1])>5;pin(x,y,Math.atan2(y-h[1],x-h[0]),mv,mv?1-spPan(pl.tt,T-.7,T-.1):1);});
        spBall(c,P[0],P[1],14,col(pl.p.D.x.c),P[1]*-.06);
      }else{
        for(let i=0;i<10;i++)if(s.pn[i])pin(SPB_PINS[i][0],SPB_PINS[i][1]);
        const bx=a&&mine?spC(a.x0,SPB.lx0+16,SPB.lx1-16):200,by=SPB.by;
        if(!s.end)spBall(c,bx,by,14,col(s.turn),0);
        if(a&&mine){const dx=a.x-a.x0,dy=a.y-a.y0;if(dy<-10){const L=Math.hypot(dx,dy),ang=spC(Math.atan2(dx,-dy),-.6,.6);spDash(c,bx,by-16,bx+Math.sin(ang)*380,by-16-Math.cos(ang)*380,'#fff',5);label(c,Math.round(spC(L,0,220)/2.2)+'%',bx,by+36,20,'#fff');}}
        else if(!s.end&&s.turn===mem.me)label(c,'Wische nach oben',200,by+38,20,'#fff');
        else if(!s.end)label(c,nm(s.turn)+' ist dran',200,by+38,20,'#fff');}
      if(!pl&&mem.kd!==s.id){mem.kd=s.id;if(s.ev===1)spSay(mem,'STRIKE!','#ffc629',64);else if(s.ev===2)spSay(mem,'SPARE!','#ffc629',64);else if(s.tr&&s.k===0)spSay(mem,'Daneben','#fff',40);}
      spBanner(c,mem,t,400,250);
    });
    spTable(r,mem,()=>el('table',{class:'spt'},el('tr',null,el('th'),[1,2,3,4,5].map(i=>el('th',null,i)),el('th',null,'Σ')),
      range(s.n).map(p=>el('tr',{class:p===s.turn&&!s.end?'on':''},el('td',null,el('i',{style:'background:'+col(p)}),p===me?'Du':nm(p)),spBwlCells(s.r[p]).map(x=>el('td',null,x)),el('td',{class:'sum'},spBwlSc(s.r[p]))))));
  }});

// ---------- Säckchen werfen (Cornhole)
const SPH={x0:98,x1:302,y0:22,y1:300,hx:200,hy:90,hr:20,sx:200,sy:474,per:6};
const spNorm=R=>(R()+R()+R()-1.5)*2;
const spHash=i=>((i*2654435761)>>>0)%628/100;
function spBag(c,x,y,o,col1,ang,sc,al){c.save();c.globalAlpha=al==null?1:al;c.translate(x,y);c.rotate(ang);c.scale(sc,sc);box(c,-14,-14,28,28,7,col1,3.5);c.strokeStyle=shade(col1,-.3);c.lineWidth=2;c.beginPath();c.moveTo(-9,-6);c.lineTo(9,-6);c.moveTo(-9,6);c.lineTo(9,6);c.stroke();c.restore();}
const spHLand=(a)=>{const dx=a.x-a.x0,dy=a.y-a.y0,len=Math.hypot(dx,dy),ang=spC(Math.atan2(dx,-dy),-.5,.5),dist=160+spC(len-20,0,180)*1.6;return{ang,dist,x:SPH.sx+Math.sin(ang)*dist,y:SPH.sy-Math.cos(ang)*dist};};
const spHScore=(s,t)=>s.hole[t]*3+s.bags.filter(b=>team(b.o)===t).length;
function spHBoard(c){ // Brett von oben
  c.fillStyle='rgba(60,30,0,.16)';c.beginPath();c.moveTo(SPH.x0-4,SPH.y1+8);c.lineTo(SPH.x1+26,SPH.y1+8);c.lineTo(SPH.x1+18,SPH.y0+30);c.lineTo(SPH.x0+14,SPH.y0+30);c.fill();
  box(c,SPH.x0-8,SPH.y0-8,SPH.x1-SPH.x0+16,SPH.y1-SPH.y0+16,14,'#ffb81f',5);box(c,SPH.x0,SPH.y0,SPH.x1-SPH.x0,SPH.y1-SPH.y0,6,'#4fd0b0',3);
  c.fillStyle='#2d5878';c.fillRect(SPH.x0+1.5,SPH.y0+1.5,SPH.x1-SPH.x0-3,26);c.fillRect(SPH.x0+1.5,SPH.y1-28,SPH.x1-SPH.x0-3,26);
  ell(c,SPH.hx,SPH.hy,SPH.hr+3,SPH.hr+3,'#ffb81f',3.5);ell(c,SPH.hx,SPH.hy,SPH.hr,SPH.hr,'#4a2b1a',0);ell(c,SPH.hx,SPH.hy+3,SPH.hr-2,SPH.hr-5,'#2c170d',0);}
G({id:'cornhole',n:'Säckchen werfen',c:ACT,i:'i_spcorn',bg:'#ffd9a8',h:'Wische nach oben, um ein Säckchen zu werfen. Die Richtung bestimmt den Wurf, je länger du wischst, desto weiter fliegt es. Ein Säckchen auf dem Brett zählt 1 Punkt, im Loch 3 Punkte. Andere Säckchen kannst du vom Brett schieben. Jedes Team wirft 6 Säckchen, zu dritt und viert im Wechsel. Am Ende gewinnt das Team mit den meisten Punkten.',
  init(n){const s={n,id:0,bags:[],hole:[0,0],k:[0,0],ev:0};spTIn(s);return s;},
  score:(s,i)=>spHScore(s,team(i)),
  bot:(s,p,R)=>({x:200,y:474,dx:R.int(30)-15,dy:-(90+R.int(60)),w:100+R.int(50)}),
  act(s,p,a,R){if(s.end||p!==s.turn||!a||!spF(+a.dx)||!spF(+a.dy)||+a.dy>=0)return;const t=team(p);if(s.k[t]>=SPH.per)return;
    const L=spHLand({x0:0,y0:0,x:+a.dx,y:+a.dy}),sd=3+L.dist*.02;
    const lx=L.x+spNorm(R)*sd*1.4,ly=L.y+spNorm(R)*sd*1.4;
    const B=[...s.bags.map(b=>({x:b.x,y:b.y,vx:0,vy:0,r:13,m:1,f:300,q:1})),{x:lx,y:ly,vx:Math.sin(L.ang)*150,vy:-Math.cos(L.ang)*150,r:13,m:1,f:300,q:1}];
    const own=[...s.bags.map(b=>b.o),p];
    const sim=spSim(B,{x0:10,x1:390,y0:10,y1:500,e:.35,wr:.3,T:5,holes:[{x:SPH.hx,y:SPH.hy,r:SPH.hr-4,v:420}]});
    const last=sim.fr[sim.fr.length-1],nb=[];let hole=0,off=0,mine='';
    B.forEach((b,i)=>{const x=last[i*2],y=last[i*2+1];if(sim.d[i]>=0){s.hole[team(own[i])]++;if(i===B.length-1)hole=1;}
      else if(x>SPH.x0&&x<SPH.x1&&y>SPH.y0&&y<SPH.y1)nb.push({x,y,o:own[i],a:s.bags[i]?s.bags[i].a:Math.round(spHash(s.id+7)*100)});else if(i===B.length-1)off=1;});
    s.bags=nb;s.k[t]++;s.id++;s.tr=spEnc(sim.fr,sim.d,{o:own,lead:.6,tail:.6,sx:SPH.sx,sy:SPH.sy,a:s.bags.length});s.ev=hole?3:off?0:1;s.last=p;
    if(s.k[0]>=SPH.per&&s.k[1]>=SPH.per){winBest(s,[spHScore(s,0),spHScore(s,1)]);s.end.w=range(s.n).filter(q=>{const a=spHScore(s,0),b=spHScore(s,1);return a===b||(team(q)===0?a>b:b>a);});s.end.t=teamName(0)+': '+spHScore(s,0)+' · '+teamName(1)+': '+spHScore(s,1);s.note='';return;}
    spTeam(s);if(s.k[team(s.turn)]>=SPH.per)spTeam(s);s.note=nm(s.turn)+' wirft';},
  draw(r,s,me,act,mem){mem.s=s;mem.me=me;spWatch(mem,s);
    stage(r,mem,Object.assign({w:400,h:520},spAim(mem,()=>spMine(mem),a=>{act({dx:a.x-a.x0,dy:a.y-a.y0});})),()=>{},(c,dt,t)=>{
      const s=mem.s;c.clearRect(0,0,400,520);c.fillStyle='#ffd9a8';c.fillRect(0,0,400,520);c.fillStyle='#ffcf95';for(let i=0;i<8;i++)c.fillRect(0,i*70,400,35);
      spHBoard(c);
      const pl=spPlay(mem,t),mine=spMine(mem),a=mem.aim;
      if(pl&&pl.tt<pl.lead){const D=pl.p.D,n=D.F[0].length/2,lx=D.F[0][n*2-2],ly=D.F[0][n*2-1],u=pl.ft,x=SPH.sx+(lx-SPH.sx)*u,y=SPH.sy+(ly-SPH.sy)*u,z=4*u*(1-u);
        // vorhandene Säckchen (vor dem Wurf) in Ruhe
        const P=D.F[0];for(let i=0;i<n-1;i++)spBag(c,P[i*2],P[i*2+1],0,col(D.x.o[i]),spHash(i*13+1),1);
        zxShadow(c,x+3,y+6,13,11,.25);spBag(c,x,y-z*110,0,col(D.x.o[n-1]),u*9,1+z*.9);
      }else if(pl){const P=pl.pos,n=P.length/2,D=pl.p.D;
        for(let i=0;i<n;i++){const d=D.d[i],f=(pl.tt-pl.lead)*20,sunk=d>=0&&f>=d,k=sunk?1-spPan(f-d,0,5):1;if(k<=0)continue;
          spBag(c,P[i*2],P[i*2+1],0,col(D.x.o[i]),spHash(i*13+1)+(i===n-1?9:0),k,sunk?k:1);}
      }else{for(const b of s.bags)spBag(c,b.x,b.y,0,col(b.o),b.a/100*6.28,1);}
      if(!pl&&mem.kd!==s.id){mem.kd=s.id;if(s.ev===3)spSay(mem,'Im Loch! +3','#ffc629',46);else if(s.ev===0&&s.tr)spSay(mem,'Daneben','#fff',38);}
      if(!pl&&!s.end){const who=s.turn;spBag(c,SPH.sx,SPH.sy,0,col(who),0,1.15);
        if(a&&mine){const L=spHLand({x0:a.x0,y0:a.y0,x:a.x,y:a.y});if(a.y<a.y0-10){spDash(c,SPH.sx,SPH.sy-20,L.x,L.y,'#14161f',5);ell(c,L.x,L.y,15,15,null,4);ell(c,L.x,L.y,3,3,LINE);}}
        else label(c,s.turn===mem.me?'Wische nach oben':nm(s.turn)+' ist dran',200,SPH.sy+36,20,'#fff');}
      spBanner(c,mem,t,400,330);
    });
    spTable(r,mem,()=>el('div',{class:'spb'},[0,1].map(tm=>el('div',{class:tm===team(s.turn==null?0:s.turn)&&!s.end?'on':''},el('div',{style:'font-size:14px'},el('i',{style:'display:inline-block;width:11px;height:11px;border-radius:50%;border:2px solid #14161f;margin-right:5px;background:'+teamCol(tm)}),teamName(tm)),el('b',null,spHScore(s,tm)),el('div',{style:'font-size:13px'},(SPH.per-s.k[tm])+' Säckchen übrig')))));
  }});
