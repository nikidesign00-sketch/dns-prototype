// Only predefined prototype states cross the wire. Never forward HTML, input or URL.
(() => {
  const regions=['.catalog-items','.catalog-modal','.scrim .modal','.drawer','[data-study-scroll]','.catalog-filters','.modal-body','.performance-body','.popover','.catalog-list'];
  const coords=()=>regions.flatMap(selector=>[...document.querySelectorAll(selector)].map(e=>[e.scrollLeft,e.scrollTop]));
  const select=(obj,keys)=>Object.fromEntries(keys.split(' ').filter(k=>Object.hasOwn(obj,k)).map(k=>[k,obj[k]]));
  function brief(b){
    if(!b)return null;
    return {...select(b,'tasks gameRes d3Level caseSize priority dnsAssembly'),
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
    const ui=select(state,'screen quizOpen quizStep catalogMenuOpen catalogMenuTab homeFeedTab cfgViewMode pc3dSelected build openPopover perfTab performance manualParts acc updateNoticeVisible');
    ui.brief=brief(state.brief);
    ui.resultDraft=brief(state.resultDraft);
    ui.catalog=select(state.catalog,'slot aquarium groupBy onlyCompat statusFilter brandFilter compactOnly lowRamOnly inStockOnly sortBy formFilter colorFilter windowOnly fansOnly spacious similarTo own rated reliable review usbC game stock');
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
      const budget=Math.max(1,...b.affordable.map(k=>presetPrice(k)));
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
    mask.textContent='*{animation:none!important;transition:none!important;scroll-behavior:auto!important}input:not(:placeholder-shown):not([type=checkbox]):not([type=radio]),textarea,.quiz-budget-edit span,.result-control[data-pop=budget],.result-budget-alert strong,.result-match{filter:blur(5px)}';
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
        const key=JSON.stringify(latest.ui);
        if(key!==last){
          const ui=structuredClone(latest.ui);
          Object.assign(state,structuredClone(initial),ui);
          state.verifiedChecks=new Set(ui.verifiedChecks);
          state.brief=restore(ui.brief);state.resultDraft=restore(ui.resultDraft);
          state.catalog.search='';
          if(state.prevSnapshot)state.prevSnapshot.totalPrice=evaluateBuild(state.prevSnapshot.build).partsTotal;
          state.drawer=hydrate(ui.drawer);state.modal=hydrate(ui.modal);
          render();last=key;
          requestAnimationFrame(align);
          setTimeout(align,120);
        }
        align();
        parent.postMessage({token:e.data.token,painted:latest.seq},location.origin);
      }catch{parent.postMessage({token:e.data.token,mirrorError:true},location.origin)}
    });
    return;
  }
  if(new URLSearchParams(location.search).get('test')!=='1')return;
  window.startDNSMirror=send=>{
    let point=null, seq=0, previous='',last=0, ui, dirty=true, timer=0, lastSent=0;
    const update=()=>{dirty=true;schedule(16)};
    const mutation=new MutationObserver(update);
    mutation.observe(document.getElementById('app'),{childList:true});
    function frame(click=false){
      clearTimeout(timer);timer=0;
      if(document.hidden)return;
      if(dirty){ui=model();dirty=false}
      const data={w:innerWidth,h:innerHeight,x:scrollX,y:scrollY,scroll:coords(),point,ui,pose:pcViewer?.mirrorPose()||null};
      const key=JSON.stringify(data);
      const now=Date.now();
      if(!click&&previous===key&&now-last<3000)return;
      previous=key;last=now;lastSent=now;
      send({...data,seq:++seq,click});
    }
    function schedule(delay=40){
      if(timer||document.hidden)return;
      const wait=Math.max(0,Math.min(delay,lastSent+delay-Date.now()));
      timer=setTimeout(()=>frame(),wait);
    }
    function move(e){point=[e.clientX,e.clientY];schedule(40)}
    function onScroll(){schedule(40)}
    function press(e){if(e.isTrusted&&!e.target.closest('#dns-study-controls')){move(e);frame(true)}}
    frame();
    const keepalive=setInterval(()=>{if(!document.hidden&&Date.now()-last>=2500)frame()},500);
    document.addEventListener('pointermove',move,true);
    document.addEventListener('scroll',onScroll,true);
    document.addEventListener('wheel',onScroll,{capture:true,passive:true});
    document.addEventListener('click',press,true);
    return ()=>{clearTimeout(timer);clearInterval(keepalive);mutation.disconnect();document.removeEventListener('pointermove',move,true);document.removeEventListener('scroll',onScroll,true);document.removeEventListener('wheel',onScroll,true);document.removeEventListener('click',press,true)};
  };
})();
