const receiver = {"kty":"EC","x":"Tva-N31dbqxkRDf14Xdzj10n89DOl4GaVpfCpw0-MQU","y":"MsL_EDbAffdeZTTHRzl0Qw1980sjNUVwaqenKONLA1Q","crv":"P-256"};

const ec = {name:'ECDH',namedCurve:'P-256'};
const channel = 'dnsux'+receiver.x.replace(/\W/g,'').slice(0,30);
const buffer = 'https://ntfy.sh/'+channel;
const enc = new TextEncoder();
const encode = bytes => btoa(String.fromCharCode(...bytes));
const decode = s => Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const transform = async (input, stream) => new Uint8Array(await new Response(new Blob([input]).stream().pipeThrough(stream)).arrayBuffer());
async function keyFor(privateKey, pub, usage) {
  return crypto.subtle.deriveKey({name:'ECDH',public:pub},privateKey,{name:'AES-GCM',length:256},false,[usage]);
}
async function sender() {
  const keys=await crypto.subtle.generateKey(ec,true,['deriveKey']);
  const pub=new Uint8Array(await crypto.subtle.exportKey('raw',keys.publicKey));
  const key=await keyFor(keys.privateKey,await crypto.subtle.importKey('jwk',receiver,ec,false,[]),'encrypt');
  return async payload=>{
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const input=await transform(enc.encode(JSON.stringify(payload)),new CompressionStream('gzip'));
    const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,input);
    return encode([...pub,...iv,...new Uint8Array(bytes)]);
  };
}
export async function reader(d) {
  const secret=await crypto.subtle.importKey('jwk',{...receiver,d},ec,false,['deriveKey']);
  const keyCache=new Map();
  return async packet=>{
    if(typeof packet!=='string'||packet.length>16000) throw Error();
    const raw=decode(packet);
    let pubId='';
    for(let i=0;i<65;i++)pubId+=String.fromCharCode(raw[i]);
    let key=keyCache.get(pubId);
    if(!key){
      const pub=await crypto.subtle.importKey('raw',raw.slice(0,65),ec,false,[]);
      key=await keyFor(secret,pub,'decrypt');
      if(keyCache.size>64)keyCache.delete(keyCache.keys().next().value);
      keyCache.set(pubId,key);
    }
    const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(65,77)},key,raw.slice(77));
    return JSON.parse(new TextDecoder().decode(await transform(data,new DecompressionStream('gzip'))));
  };
}
function connect(online,offline) {
  const c=window.mqtt.connect('wss://broker.emqx.io:8084/mqtt',{reconnectPeriod:1500,connectTimeout:8000,queueQoSZero:false});
  c.on('error',offline);
  c.on('close',offline);
  c.on('connect',online);
  return c;
}
export function observe(receive,status) {
  const c=connect(()=>c.subscribe(channel+'/events',err=>{
    if(err)return status(false);
    status(true);
    c.publish(channel+'/sync','sync');
  }),()=>status(false));
  const watch=()=>{if(c.connected)c.publish(channel+'/watch','watch')};
  c.on('connect',watch);setInterval(watch,4000);
  c.on('message',(_,v)=>receive(v.toString(),true));
  const pull=async ()=>{
    const r=await fetch(buffer+'/json?poll=1&since=all',{cache:'no-store',referrerPolicy:'no-referrer'});
    if(!r.ok)throw Error();
    for(const line of (await r.text()).split('\n').filter(Boolean)) {
      const row=JSON.parse(line);
      if(row.event==='message')receive(row.message,false,row.time*1000);
    }
  };
  pull.sync=()=>{if(c.connected)c.publish(channel+'/sync','sync')};
  return pull;
}
const prefix='dns-ux-out-';
export async function stream(rows,id,stopped) {
  const seal=await sender();
  let sent=0, archived=0, lastSync=0, ready=[], generation=0, busy=false;
  let farewell=await seal({id,at:Date.now(),away:true,rows:[]});
  const publish=packet=>{if(c.connected)c.publish(channel+'/events',packet)};
  let departed=0;
  const payload=(items,away=false)=>({id,at:departed||Date.now(),away:away||!!departed,rows:items});
  async function sync() {
    if(busy||stopped())return;

    if(!c.connected)return;
    busy=true;
    try {
      do {
        const batch=rows.slice(sent,sent+24);
        publish(await seal(payload(batch,document.hidden)));
        sent+=batch.length;
      } while(sent<rows.length && c.connected);
    } finally {busy=false;if(!document.hidden)farewell=await seal(payload([],true))}
  }
  let watchUntil=Date.now()+15000, stopMirror, mirrorBusy=false, pendingMirror=null;
  async function sendMirror(mirror) {
    if(stopped()||!c.connected)return;
    if(mirrorBusy){
      if(pendingMirror){
        if(pendingMirror.click&&!mirror.click)mirror={...mirror,click:true};
        if(pendingMirror.ui&&!mirror.ui)mirror={...mirror,ui:pendingMirror.ui,uiVer:pendingMirror.uiVer};
      }
      pendingMirror=mirror;
      return;
    }
    mirrorBusy=true;
    try{
      let cur=mirror;
      while(cur&&!stopped()&&c.connected){
        const packet=await seal({id,at:Date.now(),mirror:cur});
        if(!stopped()&&c.connected&&packet.length<16000)publish(packet);
        cur=pendingMirror;
        pendingMirror=null;
      }
    }finally{mirrorBusy=false}
  }
  function ensureMirror(forceFull=false) {
    if(stopped()||!c.connected||Date.now()>watchUntil){
      stopMirror?.();stopMirror=null;pendingMirror=null;
    }else if(!stopMirror){
      stopMirror=window.startDNSMirror?.(sendMirror);
    }else if(forceFull){
      stopMirror.sync?.();
    }
  }
  const c=connect(()=>{sent=0;c.subscribe([channel+'/sync',channel+'/watch']);sync();ensureMirror(true)},()=>{});
  c.on('message',topic=>{
    watchUntil=Date.now()+20000;
    ensureMirror(topic.endsWith('/sync'));
    if(topic.endsWith('/sync') && Date.now()-lastSync>4000){lastSync=Date.now();sent=0;sync()}
  });
  const watching=setInterval(ensureMirror,500);
  const pending=new Map();
  function store(k,v) {
    pending.set(k,v);
    try{localStorage.setItem(k,v)}catch{}
  }
  async function post(k,v) {
    try {
      const r=await fetch(buffer,{method:'POST',body:v,keepalive:true,referrerPolicy:'no-referrer'});
      if(!r.ok)return;
      pending.delete(k);
      localStorage.removeItem(k);
    }catch{}
  }
  try{
    for(const k of Object.keys(localStorage).filter(k=>k.startsWith(prefix))) {
      if(Date.now()-Number(k.slice(prefix.length).split('-')[0])>43200000)localStorage.removeItem(k);
      else store(k,localStorage.getItem(k));
    }
  }catch{}
  function flush(exit=false) {
    generation++;
    for(const {packet,end} of ready) {
      store(prefix+Date.now()+'-'+crypto.randomUUID(),packet);
      archived=end;
    }
    ready=[];
    for(const [k,v] of pending)post(k,v);
    if(exit) {
      publish(farewell);
      const k=prefix+Date.now()+'-exit';
      store(k,farewell);post(k,farewell);
    }
  }
  async function prepare(){
    const token=++generation;
    const end=rows.length;
    const packets=[];
    for(let i=archived;i<end;i+=24) {
      const next=Math.min(i+24,end);
      const packet=await seal(payload(rows.slice(i,next),document.hidden));
      if(token!==generation)return;
      if(packet.length>4000)throw Error('Oversize event packet');
      packets.push({packet,end:next});
    }
    ready=packets;
    if(!archived && ready.length)flush();
  }
  let timer;
  function change(){
    clearTimeout(timer);
    timer=setTimeout(()=>{sync();prepare()},20);
  }
  const pulse=setInterval(()=>{if(!document.hidden)sync()},10000);
  let idle=0;
  const backup=setInterval(async ()=>{
    if(ready.length||pending.size){flush();idle=0}
    else if(!document.hidden && ++idle>=4){
      idle=0;
      const k=prefix+Date.now()+'-presence';
      const packet=await seal(payload([]));
      store(k,packet);post(k,packet);
    }
  },30000);
  let hidden=false;
  const hide=()=>{
    if(hidden)return;
    hidden=true;departed=Date.now();
    flush(true);
    prepare().then(()=>flush());
    // If the tab stays alive in the background, send the precise departure.
    seal(payload([],true)).then(p=>{publish(p);post(prefix+Date.now()+'-away',p)});
  };
  function visibility(){if(document.hidden)hide();else {hidden=false;departed=0;sync();prepare();ensureMirror()}}
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pagehide',hide);
  window.addEventListener('pageshow',visibility);
  change();
  return {change,async stop(){
    stopMirror?.();clearInterval(watching);clearInterval(pulse);clearInterval(backup);clearTimeout(timer);
    document.removeEventListener('visibilitychange',visibility);
    window.removeEventListener('pagehide',hide);
    window.removeEventListener('pageshow',visibility);
    await prepare();flush(true);setTimeout(()=>c.end(true),600);
  }};
}
