import {reader,observe} from './dns-channel.js?v=241';
import {stage} from './dns-stage.js?v=241';
const byId=id=>document.getElementById(id);
const network=byId('network'), people=byId('people'), follow=byId('follow');
const sessions=new Map(), events=new Map(), seen=new Set();
const duration=300000, retention=7*86400000;
let cutoff=Number(localStorage.getItem('dns-cutoff')||0), db, refresh;
const labels={task_start:'Начало',view:'Открыт экран',click:'Клик',scroll_depth:'Прокрутка',quiz_open:'Открыт опрос',quiz_next:'Следующий шаг',quiz_back:'Назад',task_success:'Сборка выбрана',quiz_complete:'Опрос завершён',build_select:'Переход к сборке',catalog_search:'Поиск',catalog_filter:'Фильтр',status_open:'Проверка совместимости',replacement_select:'Замена',resume:'Возврат',task_stop:'Запись остановлена',configurator_open:'Открыт конфигуратор',catalog_open:'Открыт каталог',comparison_open:'Открыто сравнение'};
const groupOf=r=>[r.version,r.screen,r.surface,`${r.viewport_w}×${r.viewport_h}`].join(' / ');
function stateOf(s) {
  const age=Date.now()-s.at;
  return s.done||age>=duration?'Завершена':s.away||age>24000?'Ожидаем возврата':'На странице';
}
function render(){
  const selected=people.value;
  people.replaceChildren(new Option('Активный участник',''),...[...sessions.keys()].map(id=>new Option(id.slice(0,8),id)));
  people.value=sessions.has(selected)?selected:'';
  const all=[...events.values()].filter(r=>!people.value||r.session_id===people.value).sort((a,b)=>a.time.localeCompare(b.time));
  const recent=new Map();
  for(const row of all)recent.set(row.session_id,row);
  byId('presence').replaceChildren(...[...recent].reverse().map(([id,row])=>{
    const p=document.createElement('p'),s=sessions.get(id);
    p.textContent=[id.slice(0,8),stateOf(s),row.screen,row.surface,new Date(s.at).toLocaleTimeString()].join('   /   ');
    return p;
  }));
  message.textContent=all.length?`Событий: ${all.length}. Кликов: ${all.filter(r=>r.action==='click').length}.`:'Ожидаем первого участника';
  byId('feed').replaceChildren(...all.slice(-5).reverse().map(r=>{
    const p=document.createElement('div');
    p.textContent=[new Date(r.time).toLocaleTimeString(),r.session_id.slice(0,8),r.screen,r.surface,labels[r.action]||r.action,r.action==='click'?r.x+', '+r.y:r.action==='scroll_depth'?r.depth_pct+'%':''].join('   ');
    return p;
  }));
  byId('report').hidden=!all.length;
  if(!all.length)return;
  const before=groupPicker.value;
  groups=collect(all,groupOf);
  groupPicker.replaceChildren(...[...groups.keys()].map(k=>new Option(k,k)));
  groupPicker.value=follow.value==='yes'||!groups.has(before)?groupOf(all.at(-1)):before;
  reportTasks(all.filter(r=>stateOf(sessions.get(r.session_id))==='Завершена'||sessions.get(r.session_id).success));
  drawGroup();
}
function store(){return db.transaction('packets','readwrite').objectStore('packets')}
function valid(row,id){
  return row.session_id===id && /^[a-f0-9-]{36}$/.test(row.event_id) && ['dns-2.3.0','dns-2.3.1','dns-2.3.2','dns-2.3.3','dns-2.3.4','dns-2.3.5','dns-2.3.6','dns-2.3.7','dns-2.3.8','dns-2.3.9','dns-2.4.0','dns-2.4.1'].includes(row.version) && row.task_id==='DNS-01' &&
    [row.screen,row.action,row.surface,row.attempt_id,row.visit_id].every(v=>typeof v==='string' && /^[a-zA-Z0-9][a-zA-Z0-9_/-]{0,90}$/.test(v)) &&
    Number.isFinite(Date.parse(row.time)) && new Date(row.time).toISOString()===row.time &&
    numberNames.every(k=>row[k]==null||Number.isSafeInteger(row[k])&&row[k]>=0&&row[k]<1e10);
}
async function boot(){
  const rawHash=location.hash.slice(1)||sessionStorage.getItem('dns-view')||localStorage.getItem('dns-view')||'';
  const [d,since]=rawHash.split('.');
  cutoff=Math.max(cutoff,Number(since)||0);
  const authForm=byId('auth');
  if(!d){
    if(authForm)authForm.hidden=false;
    stage.setMissingKey('Откройте панель через личный файл DNS.html или вставьте ссылку с ключом');
    return;
  }
  if(authForm)authForm.hidden=true;
  stage.setMissingKey('');
  history.replaceState(null,'',location.pathname);
  const open=await reader(d);
  stage.preload();
  const savedView=d+'.'+cutoff;
  sessionStorage.setItem('dns-view',savedView);
  try{localStorage.setItem('dns-view',savedView)}catch{}
  network.textContent='Подключено… проверка канала';
  async function receive(packet,live=false,serverTime=0,cached=false){
    try{
      if(seen.has(packet))return;
      const {id,at,away,rows,mirror}=await open(packet);
      if(mirror){
        if(live && at>=cutoff && Math.abs(Date.now()-at)<300000 && /^[a-f0-9-]{36}$/.test(id))stage.receive(id,at,mirror);
        return;
      }
      if(!/^[a-f0-9-]{36}$/.test(id)||!Array.isArray(rows)||!Number.isFinite(at)||at<Math.max(Date.now()-retention,cutoff)||at>Date.now()+60000||!rows.every(r=>valid(r,id)))return;
      seen.add(packet);
      const s=sessions.get(id)||{at:0};
      const newer=at>s.at || (at===s.at && away) || !s.at;
      if(newer)Object.assign(s,{at,away});
      sessions.set(id,s);
      if(live&&newer&&(s.away||s.done))stage.away(id);
      let changed=false;
      for(const row of rows){
        if(events.has(row.event_id)||Date.parse(row.time)<cutoff)continue;
        if(row.action==='task_success')s.success=true;
        if(row.action==='task_stop')s.done=true;
        events.set(row.event_id,Object.fromEntries(names.map(k=>[k,row[k]??null])));
        changed=true;
      }
      if(!refresh)refresh=setTimeout(()=>{refresh=null;render()},160);
      if(db&&!cached&&(changed||newer)){
        const write=store().put({packet,at},packet.slice(80,106));
        write.onerror=()=>{byId('cache').textContent='Браузер не смог сохранить историю.'};
      }
    }catch{}
  }
  try{
    db=await new Promise((resolve,reject)=>{
      const req=indexedDB.open('dns-research-v1',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('packets');
      req.onerror=reject;req.onsuccess=()=>resolve(req.result);
    });
    const req=store().openCursor();
    req.onsuccess=()=>{
      const c=req.result;if(!c)return;
      if(c.value.at<Math.max(Date.now()-retention,cutoff))c.delete();
      else receive(c.value.packet,false,0,true);
      c.continue();
    };
  }catch{byId('cache').textContent='Локальное сохранение недоступно.'}
  const pull=observe(receive,ok=>network.textContent=ok?'Подключено. Идёт наблюдение':'Нет прямой связи. Переподключение…');
  stage.setSyncHandler(()=>pull.sync?.());
  async function recover(){
    try{await pull();if(db)byId('cache').textContent='История в этом браузере за 7 дней. Временный буфер проверен в '+new Date().toLocaleTimeString()}
    catch{byId('cache').textContent='Временный буфер недоступен. Повторим через минуту.'}
  }
  recover();render();setInterval(recover,60000);setInterval(render,5000);
}
people.onchange=()=>{render();stage.choose(people.value)};
follow.onchange=render;
groupPicker.addEventListener('change',()=>follow.value='no');
for(const format of ['csv','tsv'])byId(format).onclick=()=>{
  const sep=format==='csv'?',':'\t';
  const data=[names.join(sep),...[...events.values()].filter(r=>!people.value||r.session_id===people.value).sort((a,b)=>a.time.localeCompare(b.time)).map(r=>names.map(k=>r[k]??'').join(sep))];
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\uFEFF'+data.join('\n')],{type:'text/plain'}));
  a.download='dns-live.'+format;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
byId('clear').onclick=()=>{
  if(!confirm('Удалить историю наблюдения из этого браузера?'))return;
  cutoff=Date.now();localStorage.setItem('dns-cutoff',cutoff+'');
  if(db)store().clear();stage.clear();events.clear();sessions.clear();seen.clear();render();
};
byId('auth')?.addEventListener('submit',e=>{
  e.preventDefault();
  const val=(byId('auth-key')?.value||'').trim();
  const m=val.match(/#([A-Za-z0-9_-]+(?:\.\d+)?)/);
  const hash=m?m[1]:val.replace(/^#/,'');
  if(!hash)return;
  location.hash=hash;
  boot().catch(()=>{network.textContent='Не удалось открыть панель. Проверьте личную ссылку.';stage.setMissingKey('Неверный ключ. Откройте личный файл DNS.html')});
});
boot().catch(()=>{network.textContent='Не удалось открыть панель. Проверьте личную ссылку.';stage.setMissingKey('Неверный ключ. Откройте личный файл DNS.html')});
