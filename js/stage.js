'use strict';
// Gemeinsame Buehne fuer Echtzeit-Spiele: scharfe Leinwand, 60 Bilder/s, Joystick, weiche Bewegung
const TAU=Math.PI*2;
// opt: {w,h,stick,sprint,hint,down(x,y),move(x,y),up()}   paint(c,dt,t) zeichnet jedes Bild
function stage(r,mem,opt,input,paint){
  if(mem.cv&&mem.cv.isConnected)return;
  const d=Math.min(3,window.devicePixelRatio||1),cv=el('canvas',{class:'stage',width:opt.w*d,height:opt.h*d});cv.lw=opt.w;cv.lh=opt.h;mem.cv=cv;
  const c=cv.getContext('2d');r.replaceChildren(cv);mem.stick=[0,0];
  const pt=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)/b.width*opt.w,(e.clientY-b.top)/b.height*opt.h];};
  if(opt.stick){
    const knob=el('i'),pad=el('div',{class:'stick'},knob);let id=null,last=0,sprint=0,ox=0,oy=0;
    const out=f=>{if(!f&&Date.now()-last<50)return;last=Date.now();input([+mem.stick[0].toFixed(2),+mem.stick[1].toFixed(2),sprint]);};
    const put=(x,y)=>{const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}mem.stick=[x,y];knob.style.transform=`translate(${x*38}px,${y*38}px)`;};
    const bind=(t,center)=>{t.onpointerdown=e=>{id=e.pointerId;try{t.setPointerCapture(id);}catch(_){}if(center){const b=t.getBoundingClientRect();ox=b.left+b.width/2;oy=b.top+b.height/2;}else{ox=e.clientX;oy=e.clientY;}put((e.clientX-ox)/44,(e.clientY-oy)/44);out(true);};
      t.onpointermove=e=>{if(e.pointerId!==id)return;put((e.clientX-ox)/44,(e.clientY-oy)/44);out();};t.onpointerup=t.onpointercancel=e=>{if(e.pointerId!==id)return;id=null;put(0,0);out(true);};};
    bind(pad,true);bind(cv,false);
    const keep=setInterval(()=>{if(!cv.isConnected)return clearInterval(keep);if(id!=null)out(true);},200);
    r.append(el('div',{class:'ctrl'},pad,opt.sprint?el('button',{class:'round',onpointerdown:()=>{sprint=1;out(true);setTimeout(()=>{sprint=0;out(true);},160);}},opt.sprint):null));
  }else{if(opt.down)cv.onpointerdown=e=>{try{cv.setPointerCapture(e.pointerId);}catch(_){}opt.down(...pt(e));};if(opt.move)cv.onpointermove=e=>opt.move(...pt(e));if(opt.up)cv.onpointerup=cv.onpointercancel=()=>opt.up();}
  if(opt.hint)r.append(el('p',{class:'hint'},opt.hint));
  let prev=performance.now();
  const loop=()=>{if(!cv.isConnected)return;const now=performance.now(),dt=Math.min(.05,(now-prev)/1000);prev=now;c.setTransform(d,0,0,d,0,0);c.lineJoin=c.lineCap='round';paint(c,dt,now/1000);requestAnimationFrame(loop);};
  requestAnimationFrame(loop);
}
// Position weich nachziehen; liefert Laufrichtung und Schrittphase fuer die Animation
function glide(mem,key,tx,ty,dt){const all=mem.gl||(mem.gl={});let g=all[key];if(!g||Math.hypot(tx-g.x,ty-g.y)>140)g=all[key]={x:tx,y:ty,a:g?g.a:Math.PI/2,ph:0,mv:0};
  const k=1-Math.exp(-dt*12),nx=g.x+(tx-g.x)*k,ny=g.y+(ty-g.y)*k,v=Math.hypot(nx-g.x,ny-g.y)/Math.max(dt,.001);
  if(v>12){const want=Math.atan2(ny-g.y,nx-g.x);let da=want-g.a;da=Math.atan2(Math.sin(da),Math.cos(da));g.a+=da*(1-Math.exp(-dt*14));g.ph+=v*dt*.16;}
  g.mv+=((v>12?1:0)-g.mv)*Math.min(1,dt*12);g.x=nx;g.y=ny;return g;}
function ell(c,x,y,rx,ry,f,lw){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);if(f){c.fillStyle=f;c.fill();}if(lw){c.strokeStyle=LINE;c.lineWidth=lw;c.stroke();}}
function box(c,x,y,w,h,r,f,lw){c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill();}if(lw){c.strokeStyle=LINE;c.lineWidth=lw;c.stroke();}}
function label(c,t,x,y,size,f,lw){c.font=`${size}px Lilita, sans-serif`;c.textAlign='center';c.textBaseline='middle';if(lw!==0){c.strokeStyle=LINE;c.lineWidth=lw||size*.28;c.lineJoin='round';c.strokeText(t,x,y);}c.fillStyle=f||'#fff';c.fillText(t,x,y);}
// Figur von oben. o: {color, hat:'cop'|'rob'|'cap'|'sumo', bag, lamp, stun}
function walker(c,g,o,t){const s=o.size||1,sw=Math.sin(g.ph)*g.mv;
  c.save();c.translate(g.x+4*s,g.y+6*s);c.globalAlpha*=.25;ell(c,0,0,19*s,17*s,'#000');c.restore();
  c.save();c.translate(g.x,g.y);c.scale(s,s);c.rotate(g.a);
  for(const k of[-1,1])box(c,-5+sw*k*11,k*7-5,15,10,5,'#2b2f45',3);                       // Schuhe
  if(o.bag){box(c,-27,-10,19,20,9,'#d9a55b',3.5);c.save();c.translate(-17,0);c.rotate(Math.PI/2);label(c,'$',0,0,13,'#fff',0);c.restore();}
  for(const k of[-1,1]){const reach=o.lamp&&k===1?15:8-sw*k*9;c.beginPath();c.moveTo(-1,k*13);c.lineTo(reach,k*17);c.strokeStyle=LINE;c.lineWidth=12;c.stroke();c.strokeStyle=shade(o.color,-.15);c.lineWidth=6.5;c.stroke();ell(c,reach+2,k*17,5,5,'#ffd0a0',3);}
  if(o.lamp)box(c,15,13,13,8,2,'#4a5068',3);
  box(c,-10,-16,19,32,10,o.color,3.5);                                                      // Schultern
  ell(c,1,0,12,12,'#ffd0a0',3.5);
  if(o.hat==='cop'){ell(c,-1,0,13,13,'#3b4a9a',3.5);c.beginPath();c.arc(-1,0,13,-1,1);c.lineTo(15,6);c.quadraticCurveTo(19,0,15,-6);c.closePath();c.fillStyle='#20264f';c.fill();c.lineWidth=3;c.strokeStyle=LINE;c.stroke();ell(c,-3,0,4,4,'#ffc629',2);}
  else if(o.hat==='rob'){ell(c,-2,0,12,12,'#3a3f52',3.5);c.strokeStyle='#5d6478';c.lineWidth=2.5;for(const q of[0,1,2,3,4,5]){c.beginPath();c.moveTo(-2+4*Math.cos(q*TAU/6),4*Math.sin(q*TAU/6));c.lineTo(-2+9*Math.cos(q*TAU/6),9*Math.sin(q*TAU/6));c.stroke();}ell(c,-2,0,3.5,3.5,'#5d6478');}
  else if(o.hat==='cap'){ell(c,-1,0,12.5,12.5,shade(o.color,.25),3.5);box(c,9,-7,7,14,3,shade(o.color,-.2),3);}
  else if(o.hat==='sumo'){ell(c,-3,0,9,9,'#20232f');ell(c,-9,0,5,5,'#20232f',2);}
  c.restore();
  if(o.stun)for(const q of[0,1,2])stamp(c,'star',g.x+Math.cos(t*5+q*TAU/3)*17,g.y-20+Math.sin(t*5+q*TAU/3)*6,13);
}
