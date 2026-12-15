const get=id=>document.getElementById(id);
const box=get('stage'), glass=get('glass'), cursor=get('cursor'), frame=glass.querySelector('iframe');
const streams=new Map();
let selected='',active='',ready=false,shown,freeze=0,painted='',delay,noKeyMsg='';
function layout(){
  if(!shown)return;
  const {w,h,point}=shown;
  const scale=Math.min(box.clientWidth/w,box.clientHeight/h);
  Object.assign(glass.style,{width:w*scale+'px',height:h*scale+'px'});
  Object.assign(frame.style,{width:w+'px',height:h+'px',transform:'scale('+scale+')'});
  cursor.toggleAttribute('hidden',!point);
  if(point){
    cursor.style.transition=shown.click?"none":"";
    cursor.style.left=point[0]*scale-3+'px';
    cursor.style.top=point[1]*scale-2+'px';
  }
}
function flash(){
  const ring=document.createElement('span');
  ring.className='tap';
  ring.style.left=shown.point[0]/shown.w*100+'%';
  ring.style.top=shown.point[1]/shown.h*100+'%';
  glass.append(ring);
  setTimeout(()=>ring.remove(),800);
}
function display(){
  const now=Date.now();
  for(const [id,s] of streams)if(now-s.received>30000)streams.delete(id);
  const target=selected||((now-(streams.get(active)?.received||0)<7000)?active:[...streams].sort((a,b)=>b[1].received-a[1].received)[0]?.[0]);
  const current=streams.get(target);
  if(!current||now-current.received>11000){
    get('waiting').hidden=false;
    get('waiting').textContent=noKeyMsg||(selected?'Участник сейчас не на странице':'Ожидаем участника');
    glass.style.visibility='hidden';get('live').hidden=true;active='';painted='';
    return;
  }
  if(active!==target){
    active=target;freeze=0;painted='';
    glass.style.visibility='hidden';
    glass.querySelectorAll('.tap').forEach(el=>el.remove());
  }
  if(!ready){
    get('waiting').hidden=false;
    get('waiting').textContent='Загружаем экран участника…';
    return;
  }
  const data=current.data;
  if(now<freeze&&!data.click){
    clearTimeout(delay);delay=setTimeout(display,freeze-now+5);return;
  }
  if(painted===active+':'+current.at+':'+data.seq)return;
  painted=active+':'+current.at+':'+data.seq;
  shown=data;
  layout();
  frame.contentWindow.postMessage({mirror:data,token:painted},'*');
  if(data.click&&data.point&&now-current.received<1000){
    freeze=now+240;flash();
  }
}
window.addEventListener('message',e=>{
  if(e.source!==frame.contentWindow||!e.data||e.data.token!==painted)return;
  get('waiting').hidden=!e.data.mirrorError;
  if(e.data.mirrorError)get('waiting').textContent='Ждём обновления экрана';
  glass.style.visibility=e.data.mirrorError?'hidden':'visible';
  get('live').hidden=false;
  get('live').textContent='В эфире   /   '+active.slice(0,8);
});
frame.onload=()=>{ready=true;display()};
new ResizeObserver(layout).observe(box);
get('enlarge').onclick=()=>box.requestFullscreen();
setInterval(display,1000);
display();
export const stage={
  preload(){if(!frame.hasAttribute('src'))frame.src='./?mirror'},
  setMissingKey(msg){noKeyMsg=msg||'';display()},
  receive(id,at,data){
    if(!(data.w>0&&data.w<=10000&&data.h>0&&data.h<=10000&&Array.isArray(data.scroll)&&data.ui))return;
    if(/[<>"'`\\]/.test(JSON.stringify(data.ui).replace(/(?<!\\)"/g,'')))return;
    const prev=streams.get(id);
    if(prev&&(at<prev.at||at===prev.at&&data.seq<=prev.data.seq))return;
    streams.set(id,{at,data,received:Date.now()});
    if(!frame.hasAttribute('src'))frame.src='./?mirror';
    display();
  },
  away(id){streams.delete(id);display()},
  choose(id){selected=id;display()},
  clear(){streams.clear();selected='';display()}
};
