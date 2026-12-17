const get=id=>document.getElementById(id);
const box=get('stage'), glass=get('glass'), cursor=get('cursor'), frame=glass.querySelector('iframe');
const streams=new Map();
let selected='',active='',ready=false,shown,painted='',sentUi='',noKeyMsg='',onNeedSync=null,lastSyncReq=0;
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
  const target=selected||((now-(streams.get(active)?.received||0)<7000)?active:[...streams].sort((a,b)=>(b[1].lastActive||b[1].received)-(a[1].lastActive||a[1].received))[0]?.[0]);
  const current=streams.get(target);
  if(!current||now-current.received>14000){
    get('waiting').hidden=false;
    get('waiting').textContent=noKeyMsg||(selected?'Участник сейчас не на странице':'Ожидаем участника');
    glass.style.visibility='hidden';get('live').hidden=true;active='';painted='';sentUi='';
    return;
  }
  if(active!==target){
    active=target;painted='';sentUi='';
    glass.style.visibility='hidden';
    glass.querySelectorAll('.tap').forEach(el=>el.remove());
  }
  if(!ready){
    get('waiting').hidden=false;
    get('waiting').textContent='Загружаем экран участника…';
    return;
  }
  if(!current.ui){
    if(onNeedSync&&now-lastSyncReq>1500){lastSyncReq=now;onNeedSync()}
    return;
  }
  const data=current.data;
  const token=active+':'+(current.tabId||'')+':'+current.at+':'+data.seq;
  if(painted===token)return;
  painted=token;
  shown=data;
  layout();
  const uiSig=active+':'+(current.tabId||'')+':'+(current.uiVer??'');
  const includeUi=Boolean(data.ui)||sentUi!==uiSig;
  if(includeUi)sentUi=uiSig;
  const payload=includeUi?{...data,ui:current.ui}:data;
  frame.contentWindow.postMessage({mirror:payload,token:painted},'*');
  if(data.click&&data.point&&now-current.received<1200)flash();
}
window.addEventListener('message',e=>{
  if(e.source!==frame.contentWindow||!e.data||e.data.token!==painted)return;
  get('waiting').hidden=!e.data.mirrorError;
  if(e.data.mirrorError)get('waiting').textContent='Ждём обновления экрана';
  glass.style.visibility=e.data.mirrorError?'hidden':'visible';
  get('live').hidden=false;
  get('live').textContent='В эфире   /   '+active.slice(0,8);
});
frame.onload=()=>{ready=true;sentUi='';painted='';display()};
new ResizeObserver(layout).observe(box);
get('enlarge').onclick=()=>box.requestFullscreen();
setInterval(display,1000);
display();
export const stage={
  preload(){if(!frame.hasAttribute('src'))frame.src='./?mirror'},
  setMissingKey(msg){noKeyMsg=msg||'';display()},
  setSyncHandler(fn){onNeedSync=fn},
  receive(id,at,data){
    if(!(data.w>0&&data.w<=10000&&data.h>0&&data.h<=10000&&Array.isArray(data.scroll)))return;
    if(data.ui&&typeof data.ui!=='object')return;
    const prev=streams.get(id);
    const tabId=data.tabId||'legacy';
    const lastActive=Number.isFinite(data.lastActive)?data.lastActive:at;
    if(prev){
      if(prev.tabId&&prev.tabId!==tabId){
        // Ignore background/older tabs of the same session
        if(lastActive<prev.lastActive)return;
        if(lastActive===prev.lastActive&&!data.focused&&prev.data.focused)return;
      }else if(at<prev.at||(at===prev.at&&data.seq<=prev.data.seq)){
        return;
      }
    }
    const sameTab=prev&&prev.tabId===tabId;
    const ui=data.ui||(sameTab?prev.ui:null);
    const uiVer=data.ui?data.uiVer:(sameTab?prev.uiVer:null);
    if(!data.ui&&sameTab&&data.uiVer!=null&&prev.uiVer!=null&&data.uiVer!==prev.uiVer){
      if(onNeedSync&&Date.now()-lastSyncReq>1500){lastSyncReq=Date.now();onNeedSync()}
    }
    streams.set(id,{at,tabId,lastActive,ui,uiVer,data,received:Date.now()});
    if(!frame.hasAttribute('src'))frame.src='./?mirror';
    display();
  },
  away(id){streams.delete(id);display()},
  choose(id){selected=id;display()},
  clear(){streams.clear();selected='';display()}
};
