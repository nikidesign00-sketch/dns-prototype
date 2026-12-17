// Prototype live mirror (2.3.8): active-tab arbitration, lightweight pointer/scroll deltas, no blur.
(() => {
  const regions=['.catalog-items','.catalog-modal','.scrim .modal','.drawer','[data-study-scroll]','.catalog-filters','.modal-body','.performance-body','.popover','.catalog-list'];
  const coords=()=>regions.flatMap(selector=>[...document.querySelectorAll(selector)].map(e=>[e.scrollLeft,e.scrollTop]));
  const select=(obj,keys)=>Object.fromEntries(keys.split(' ').filter(k=>Object.hasOwn(obj,k)).map(k=>[k,obj[k]]));
  function brief(b){
    if(!b)return null;
    return {...select(b,'tasks gameRes d3Level caseSize priority dnsAssembly budget'),
      affordable:['lowfit','eco','opt','pro'].filter(k=>presetPrice(k)<=b.budget)};
  }
  function panel(d){
    if(!d)return null;
    const out=select(d,'type slot partId caseId preset keys inBuild game scene resolution quality tab offset from adviceType');
    if(d.issue)out.issueId=d.issue.id;
    if(d.status)out.status=panel(d.status);
    return out;
  }
  function model(){
    const ui=select(state,'screen quizOpen quizStep quizCompleted loadedPresetName catalogMenuOpen catalogMenuTab homeFeedTab cfgViewMode pc3dSelected build openPopover perfTab performance manualParts acc updateNoticeVisible');
    ui.brief=brief(state.brief);
    ui.resultDraft=brief(state.resultDraft);
    ui.catalog=select(state.catalog,'slot aquarium groupBy onlyCompat statusFilter brandFilter compactOnly lowRamOnly inStockOnly sortBy formFilter colorFilter windowOnly fansOnly spacious similarTo own rated reliable review usbC game stock minPrice maxPrice');
    ui.catalog.search=typeof state.catalog.search==='string'?state.catalog.search.slice(0,80):'';
    ui.catalog.visibleIds=state.screen==='catalog'?window.catalogMirrorIds:null;
    ui.drawer=panel(state.drawer);
    ui.modal=panel(state.modal);
    ui.verifiedChecks=[...state.verifiedChecks];
    ui.prevSnapshot=state.prevSnapshot?{build:state.prevSnapshot.build}:null;
    return ui;
  }
  if(location.search==='?mirror' && parent!==window){
    const initial=structuredClone(state);
    const restore=b=>{
      if(!b)return null;
      const budget=Number.isFinite(b.budget)&&b.budget>0?b.budget:Math.max(1,...(b.affordable||[]).map(k=>presetPrice(k)));
      return {...b,budget};
    };
    function hydrate(d){
      if(!d)return null;
      if(d.status)d.status=hydrate(d.status);
      if(d.issueId){
        const build={...state.build};
        if(d.slot&&d.partId)build[d.slot]=d.partId;
        if(d.caseId)build.case=d.caseId;
        const issues=evaluateBuild(build).issues;
        d.issue=issues.find(x=>x.id===d.issueId);
        d.issues=issues.filter(x=>x!==d.issue&&x.slots.includes(d.slot));
      }
      if(d.type==='share')d.url='';
      if(d.type==='parts_list')d.text='';
      return d;
    }
    const mask=document.createElement('style');
    mask.textContent='*{animation:none!important;transition:none!important;scroll-behavior:auto!important}';
    document.head.append(mask);
    let last='', latest;
    function align(){
      if(!latest)return;
      const {x,y,scroll,pose}=latest;
      window.scrollTo(x,y);
      let i=0;
      for(const selector of regions)for(const e of document.querySelectorAll(selector)){
        const pair=scroll[i++];
        if(pair)e.scrollTo(...pair);
      }
      if(pose&&pcViewer)pcViewer.mirrorPose(pose);
    }
    window.addEventListener('message',e=>{
      if(e.source!==parent||e.origin!==location.origin||!e.data?.mirror)return;
      latest=e.data.mirror;
      try{
        if(latest.ui){
          const key=JSON.stringify(latest.ui);
          if(key!==last){
            const ui=structuredClone(latest.ui);
            Object.assign(state,structuredClone(initial),ui);
            state.verifiedChecks=new Set(ui.verifiedChecks||[]);
            state.brief=restore(ui.brief);state.resultDraft=restore(ui.resultDraft);
            if(state.catalog&&typeof state.catalog.search!=='string')state.catalog.search='';
            if(state.prevSnapshot)state.prevSnapshot.totalPrice=evaluateBuild(state.prevSnapshot.build).partsTotal;
            state.drawer=hydrate(ui.drawer);state.modal=hydrate(ui.modal);
            render();last=key;
            requestAnimationFrame(align);
          }
        }
        align();
        parent.postMessage({token:e.data.token,painted:latest.seq},location.origin);
      }catch{parent.postMessage({token:e.data.token,mirrorError:true},location.origin)}
    });
    return;
  }
  if(new URLSearchParams(location.search).get('test')!=='1')return;
  window.startDNSMirror=send=>{
    const tabId=crypto.randomUUID();
    const ownerKey='dns-mirror-owner-v1';
    let point=null, seq=0, previous='', last=0, ui=null, uiVer=0, lastUiKey='', lastFull=0;
    let dirty=true, timer=0, lastSent=0, ownerTab=tabId, ownerAt=0, lastActive=0;
    let bc=null;
    try{
      bc=new BroadcastChannel('dns-mirror-owner-v1');
      bc.onmessage=e=>{
        if(e.data?.tabId&&e.data.at>=ownerAt){ownerTab=e.data.tabId;ownerAt=e.data.at}
      };
    }catch{}
    function readOwner(){
      try{
        const raw=JSON.parse(localStorage.getItem(ownerKey)||'null');
        if(raw?.tabId&&raw.at>ownerAt){ownerTab=raw.tabId;ownerAt=raw.at}
      }catch{}
    }
    function claim(now=Date.now()){
      lastActive=now;ownerTab=tabId;ownerAt=now;
      try{localStorage.setItem(ownerKey,JSON.stringify({tabId,at:now}))}catch{}
      try{bc?.postMessage({tabId,at:now})}catch{}
    }
    function isOwner(){
      readOwner();
      return !ownerAt||ownerTab===tabId||Date.now()-ownerAt>15000;
    }
    readOwner();
    if(document.hasFocus()||!ownerAt||Date.now()-ownerAt>15000)claim();
    else lastActive=Math.max(1,ownerAt-1000);

    const update=()=>{dirty=true;if(isOwner())schedule(16)};
    const mutation=new MutationObserver(update);
    mutation.observe(document.getElementById('app'),{childList:true});
    function frame(click=false,forceFull=false){
      clearTimeout(timer);timer=0;
      if(document.hidden)return;
      if(!click&&!isOwner())return;
      const now=Date.now();
      if(dirty||!ui){
        ui=model();dirty=false;
        const uiKey=JSON.stringify(ui);
        if(uiKey!==lastUiKey){uiVer++;lastUiKey=uiKey;forceFull=true}
      }
      if(!lastFull||now-lastFull>=4500)forceFull=true;
      const base={tabId,lastActive,focused:document.hasFocus(),w:innerWidth,h:innerHeight,x:scrollX,y:scrollY,scroll:coords(),point,pose:pcViewer?.mirrorPose()||null,uiVer};
      const data=forceFull?{...base,ui}:base;
      const key=JSON.stringify(base)+(forceFull?'|F'+uiVer:'');
      if(!click&&!forceFull&&previous===key&&now-last<3500)return;
      previous=key;last=now;lastSent=now;
      if(forceFull)lastFull=now;
      send({...data,seq:++seq,click});
    }
    function schedule(delay=80){
      if(timer||document.hidden)return;
      const wait=Math.max(0,Math.min(delay,lastSent+delay-Date.now()));
      timer=setTimeout(()=>frame(),wait);
    }
    function move(e){point=[e.clientX,e.clientY];claim();schedule(80)}
    function onScroll(){if(document.hasFocus()||isOwner()){if(document.hasFocus())claim();schedule(80)}}
    function onInteract(){claim();dirty=true;schedule(40)}
    function onFocus(){claim();dirty=true;frame(false,true)}
    function press(e){
      if(!e.isTrusted||e.target.closest('#dns-study-controls'))return;
      point=[e.clientX,e.clientY];claim();
      frame(true,false);
      setTimeout(()=>{dirty=true;frame(false,false)},24);
    }
    if(isOwner())frame(false,true);
    const keepalive=setInterval(()=>{
      if(!document.hidden&&isOwner()&&Date.now()-last>=3500)frame(false,true);
    },1000);
    document.addEventListener('pointermove',move,true);
    document.addEventListener('scroll',onScroll,true);
    document.addEventListener('wheel',onInteract,{capture:true,passive:true});
    document.addEventListener('keydown',onInteract,true);
    document.addEventListener('input',onInteract,true);
    document.addEventListener('change',onInteract,true);
    document.addEventListener('click',press,true);
    window.addEventListener('focus',onFocus);
    const stop=()=>{
      clearTimeout(timer);clearInterval(keepalive);mutation.disconnect();
      bc?.close();
      document.removeEventListener('pointermove',move,true);
      document.removeEventListener('scroll',onScroll,true);
      document.removeEventListener('wheel',onInteract,true);
      document.removeEventListener('keydown',onInteract,true);
      document.removeEventListener('input',onInteract,true);
      document.removeEventListener('change',onInteract,true);
      document.removeEventListener('click',press,true);
      window.removeEventListener('focus',onFocus);
    };
    stop.sync=()=>{if(!document.hidden&&isOwner()){dirty=true;frame(false,true)}};
    return stop;
  };
})();
