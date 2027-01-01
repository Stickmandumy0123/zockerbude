'use strict';
// Mini-MQTT ueber WebSocket: ein oeffentlicher Vermittler leitet die Spielzuege weiter
const BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const enc=new TextEncoder(),dec=new TextDecoder();
function mqStr(s){const b=enc.encode(s);return[b.length>>8,b.length&255,...b];}
function mqPacket(type,body){const len=[];let n=body.length;do{let d=n%128;n=Math.floor(n/128);if(n)d|=128;len.push(d);}while(n);const out=new Uint8Array(1+len.length+body.length);out[0]=type;out.set(len,1);out.set(body,1+len.length);return out;}
function connect(broker,topic,onMsg,onState){
  let ws,ping,closed=false,buf=new Uint8Array(0);
  const open=()=>{
    ws=new WebSocket(BROKERS[broker],'mqtt');ws.binaryType='arraybuffer';buf=new Uint8Array(0);
    ws.onopen=()=>ws.send(mqPacket(0x10,[...mqStr('MQTT'),4,2,0,30,...mqStr('zb'+Math.random().toString(36).slice(2,12))]));
    ws.onmessage=e=>{const a=new Uint8Array(e.data),m=new Uint8Array(buf.length+a.length);m.set(buf);m.set(a,buf.length);buf=m;
      for(;;){let n=0,mul=1,i=1,d;do{if(i>=buf.length)return;d=buf[i++];n+=(d&127)*mul;mul*=128;}while(d&128);if(buf.length<i+n)return;
        const type=buf[0]>>4,body=buf.slice(i,i+n);buf=buf.slice(i+n);
        if(type===2)ws.send(mqPacket(0x82,[0,1,...mqStr(topic),0]));
        else if(type===9)onState(true);
        else if(type===3){const tl=body[0]<<8|body[1];try{onMsg(JSON.parse(dec.decode(body.slice(2+tl))));}catch(err){console.error(err);}}}};
    ws.onclose=()=>{clearInterval(ping);if(!closed){onState(false);setTimeout(open,1500);}};
    ping=setInterval(()=>ws.readyState===1&&ws.send(new Uint8Array([0xC0,0])),20000);
  };
  open();
  return{send(to,obj){if(ws.readyState!==1)return;const t=mqStr(to),p=enc.encode(JSON.stringify(obj)),b=new Uint8Array(t.length+p.length);b.set(t);b.set(p,t.length);ws.send(mqPacket(0x30,b));},
    close(){closed=true;ws.close();}};
}
