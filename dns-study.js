(() => {
  'use strict';
  const version = 'dns-2.3.9';
  const mode = new URLSearchParams(location.search).get('test');
  const live = mode === '1';
  if (!live && mode !== 'manual') {
    window.dnsStudy = { view() {}, action() {} };
    return;
  }

  const storageKey = live ? 'dns-auto-v1' : 'dns-ux-test-v1';
  const tasks = { 'DNS-01': 'Подбор сборки', 'DNS-02': 'Сравнение производительности', 'DNS-03': 'Замена комплектующего' };
  const columns = ['event_id', 'time', 'elapsed_ms', 'session_id', 'task_id', 'attempt_id', 'version', 'screen', 'surface',
    'visit_id', 'action', 'viewport_w', 'viewport_h', 'region_w', 'region_h', 'x', 'y', 'content_h', 'depth_pct'];
  const actions = Object.freeze({
    enter_configurator: 'configurator_open', enter_configurator_slot: 'catalog_open',
    quiz_next: 'quiz_next', quiz_prev: 'quiz_back', quiz_finish: 'quiz_complete',
    open_quiz: 'quiz_open', close_quiz: 'quiz_cancel', close_quiz_scrim: 'quiz_cancel',
    quiz_task: 'quiz_answer', toggle_task: 'quiz_answer', set_res: 'quiz_answer', set_d3: 'quiz_answer',
    set_pref: 'quiz_answer', set_budget: 'budget_change', set_budget_and_close: 'budget_change',
    apply_budget_inp: 'budget_change', load_preset: 'build_select', open_comparison: 'comparison_open',
    comparison_tab: 'comparison_tab', comparison_pick: 'comparison_pick', comparison_carousel: 'comparison_carousel',
    open_catalog: 'catalog_open', back_to_cfg: 'catalog_back', clear_cat_search: 'catalog_search',
    set_brand_filter: 'catalog_filter', reset_cat_filters: 'catalog_filter', toggle_compact: 'catalog_filter',
    toggle_low_ram: 'catalog_filter', filter_compat_slot: 'catalog_filter', find_spacious_case: 'catalog_filter',
    find_similar_part: 'catalog_filter', find_similar_case: 'catalog_filter', find_low_ram: 'catalog_filter', apply_all_filters: 'catalog_filter', open_all_filters: 'catalog_filters_open',
    open_issue: 'status_open', open_issue_by_id: 'status_open', preview_issue: 'status_open',
    open_preset_advice: 'status_open', open_conflict: 'status_open', open_clearance: 'status_open', confirm_unknown: 'status_open', select_part: 'replacement_select',
    apply_universal_fix: 'replacement_select', apply_manual_conflict: 'replacement_select',
    keep_without_check: 'replacement_select', revert_snapshot: 'replacement_undo',
    close_modal: 'overlay_close', close_modal_scrim: 'overlay_close', close_drawer: 'overlay_close',
    close_drawer_scrim: 'overlay_close', open_cart: 'cart_open', open_pop: 'answers_open',
    apply_result_answers: 'answers_apply', set_cfg_view: 'configurator_view',
    remove_catalog_filter: 'catalog_filter', toggle_price_band: 'catalog_filter', apply_catalog_price: 'catalog_filter',
    catalog_scrim: 'catalog_back', reset_all_draft: 'catalog_filter', clear_all_filter_compat: 'catalog_filter'
  });
  const controlActions = new Set(['catalog_filter', 'catalog_search', 'budget_change', 'comparison_setting',
    'assembly_change', 'overlay_close', 'quiz_cancel', 'catalog_open']);
  const picker = document.createElement('aside');
  picker.id = 'dns-study-controls';
  picker.setAttribute('aria-label', 'Юзабилити-тест');
  document.body.append(picker);

  let data = { session: '', active: null, rows: [] };
  let storageAvailable = true;
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
    if (saved && Array.isArray(saved.rows)) data = saved;
  } catch {
    storageAvailable = false;
  }
  let view = null;
  let scrollFrame = 0;
  let scrollVisit = '';
  let lastDepth = -1;
  let searchTimer = 0;
  let searchView = null;
  let minimized = Boolean(data.active);

  let transport, stopped=false, left=0, mqttReady=null;
  if(live){
    mqttReady=new Promise(resolve=>{
      const script=document.createElement('script');
      script.src='./vendor/mqtt.min.js';
      script.onload=async()=>{
        try{resolve(await import('./dns-channel.js?v=239'))}catch{resolve(null)}
      };
      script.onerror=()=>resolve(null);
      document.head.append(script);
    });
  }
  const lastKey='dns-auto-last';
  function touch(away=false) {
    if(!live||stopped||!data.active||(left && Date.now()-left>=300000))return;
    try{localStorage.setItem(lastKey,JSON.stringify({session:data.session,active:data.active,at:Date.now(),away}))}catch{}
  }
  function save() {
    if(live){touch(document.hidden);transport?.change();return}
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(data));
    } catch {
      storageAvailable = false;
    }
  }

  function record(action, context = view, measurements = {}) {
    if (!data.active || !context) return;
    if (data.rows.length >= 15000 && !action.startsWith('task_')) return;
    const now = Date.now();
    data.rows.push({
      event_id: crypto.randomUUID(), time: new Date(now).toISOString(),
      elapsed_ms: Math.max(0, now - data.active.started),
      session_id: data.session,
      task_id: data.active.task,
      attempt_id: data.active.id,
      version, screen: context.screen, surface: context.surface, visit_id: context.visit,
      action, viewport_w: innerWidth, viewport_h: innerHeight, ...measurements
    });
    save();
  }

  function regionMetrics(context) {
    const root = context.selector && document.querySelector(context.selector);
    if (!root) {
      const element = document.scrollingElement;
      return { left: 0, top: 0, scrollTop: element.scrollTop, region_w: document.documentElement.clientWidth,
        region_h: document.documentElement.clientHeight, content_h: element.scrollHeight };
    }
    const bounds = root.getBoundingClientRect();
    const scrollBody = root.querySelector('[data-study-scroll]');
    const body = scrollBody?.getBoundingClientRect();
    const clickOffset = body ? scrollBody.scrollTop : root.scrollTop;
    const contentHeight = body ? bounds.height + scrollBody.scrollHeight - scrollBody.clientHeight : Math.max(root.scrollHeight, bounds.height);
    return { left: bounds.left, top: bounds.top, scrollTop: clickOffset,
      region_w: Math.round(bounds.width), region_h: Math.round(bounds.height), content_h: Math.round(contentHeight), body };
  }

  function depth() {
    if (!data.active || !view || scrollVisit !== view.visit) return;
    const { scrollTop, region_w, region_h, content_h } = regionMetrics(view);
    if (!content_h) return;
    const percent = Math.floor(Math.min(100, (scrollTop + region_h) / content_h * 100));
    if (percent <= lastDepth) return;
    lastDepth = percent;
    record('scroll_depth', view, { region_w, region_h, content_h, depth_pct: percent });
  }

  function startVisit() {
    if (!data.active || !view) return;
    view.visit = crypto.randomUUID();
    scrollVisit = view.visit;
    lastDepth = -1;
    record('view');
    depth();
  }

  function flushSearch() {
    if (!searchView) return;
    clearTimeout(searchTimer);
    const context = searchView;
    searchView = null;
    record('catalog_search', context);
  }

  function action(name) {
    if (!controlActions.has(name)) return;
    if (name === 'catalog_search') {
      if (!data.active) return;
      clearTimeout(searchTimer);
      searchView = view;
      searchTimer = setTimeout(flushSearch, 350);
      return;
    }
    record(name);
  }

  function setView(next) {
    if (!view || next.screen !== view.screen || next.surface !== view.surface) {
      flushSearch();
      view = { ...next };
      if(live && !data.active && !stopped) {
        let last;
        try{last=JSON.parse(localStorage.getItem(lastKey))}catch{}
        const resume=last && Date.now()-last.at<300000 && last.active;
        data.session=resume?last.session:crypto.randomUUID();
        data.active=resume?last.active:{task:'DNS-01',started:Date.now(),id:crypto.randomUUID()};
        view.visit=crypto.randomUUID();
        record(resume?'resume':'task_start');
        mqttReady?.then(async mod=>{
          if(!mod||stopped)return;
          transport=await mod.stream(data.rows,data.session,()=>stopped);
          if(stopped)transport.stop();
        });
      }
      startVisit();
    } else {
      view.selector = next.selector;
    }
  }

  function handleClick(event) {
    if (!data.active || !view || !event.isTrusted || picker.contains(event.target)) return;
    const control = event.target.closest('[data-act]');
    const backdrop = control?.matches('.scrim, .drawer-scrim');
    const id = backdrop && event.target !== control ? undefined : control?.dataset.act;
    if (searchView && id) flushSearch();
    if (scrollFrame) {
      cancelAnimationFrame(scrollFrame);
      scrollFrame = 0;
      depth();
    }
    if (event.detail > 0) {
      const { left, top, scrollTop, body, region_w, region_h, content_h } = regionMetrics(view);
      const inside = event.clientX >= left && event.clientX < left + region_w &&
        event.clientY >= top && event.clientY < top + region_h;
      const offset = !body || (event.clientY >= body.top && event.clientY < body.bottom) ? scrollTop :
        event.clientY >= body.bottom ? content_h - region_h : 0;
      const context = inside ? view : { ...view, surface: `${view.surface}/backdrop` };
      record('click', context, inside
        ? { region_w, region_h, content_h, x: Math.round(event.clientX - left), y: Math.round(event.clientY - top + offset) }
        : { region_w: innerWidth, region_h: innerHeight, content_h: innerHeight, x: event.clientX, y: event.clientY });
    }
    if (Object.hasOwn(actions, id)) record(actions[id]);
    if(live && id==='load_preset' && !data.active.success){
      data.active.success=true;
      record('task_success');
    }
  }

  function handleScroll(event) {
    if (!data.active || !view) return;
    const main = !view.selector && event.target === document;
    const overlay = view.selector && event.target instanceof Element &&
      event.target.matches(`${view.selector}, ${view.selector} [data-study-scroll]`);
    if (!(main || overlay)) return;
    if (scrollFrame) cancelAnimationFrame(scrollFrame);
    scrollFrame = requestAnimationFrame(() => { scrollFrame = 0; depth(); });
  }

  function download(extension) {
    const separator = extension === 'csv' ? ',' : '\t';
    const encode = (value) => extension === 'csv' ? `"${String(value ?? '').replaceAll('"', '""')}"` : String(value ?? '');
    const lines = [columns.join(separator), ...data.rows.map(row => columns.map(column => encode(row[column])).join(separator))];
    const url = URL.createObjectURL(new Blob(['\uFEFF', lines.join('\r\n')], { type: 'text/plain;charset=utf-8' }));
    const anchor = Object.assign(document.createElement('a'), { href: url, download: `dns-study-${version}.${extension}` });
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function drawControls() {
    if(live){
      picker.innerHTML=stopped?'':'<button data-study-control="leave">Исследователь видит прототип и клики. Остановить</button>';
      return;
    }
    const active = Boolean(data.active);
    picker.innerHTML = minimized
      ? '<button data-study-control="expand">UX-тест: запись идёт</button>'
      : `<div class="study-controls-content">
          <strong>Юзабилити-тест DNS</strong>
          ${active
            ? `<p>Запись идёт. ${tasks[data.active.task]}.</p>
              <button data-study-control="success">Задание выполнено</button>
              <button data-study-control="assisted">Выполнено с подсказкой</button>
              <button data-study-control="stop">Задание прервано</button>
              <button data-study-control="collapse">Свернуть</button>`
            : `<p>Если вы согласны, запишем действия, координаты кликов и глубину прокрутки. Журнал остаётся в этой вкладке.</p>
              <label>Задание <select aria-label="Задание">${Object.entries(tasks).map(([id, name]) =>
                `<option value="${id}">${id}. ${name}</option>`).join('')}</select></label>
              <button data-study-control="start">Согласен, начать задание</button>`}
          ${data.rows.length ? '<div><button data-study-control="csv">Скачать CSV</button> <button data-study-control="tsv">Скачать TSV</button></div>' : ''}
          ${storageAvailable ? '' : '<p>Хранилище вкладки недоступно. Скачайте журнал до обновления страницы.</p>'}
        </div>`;
  }

  picker.addEventListener('click', event => {
    const command = event.target.closest('[data-study-control]')?.dataset.studyControl;
    if (!command) return;
    if(live){
      if(command==='leave'){
        flushSearch();depth();record('task_stop');
        stopped=true;data.active=null;
        try{localStorage.removeItem(lastKey)}catch{}
        transport?.stop();
        drawControls();
        history.replaceState(null,'',location.pathname+location.hash);
      }
      return;
    }
    if (command === 'expand' || command === 'collapse') minimized = command === 'collapse';
    if (command === 'start') {
      const task = picker.querySelector('select').value;
      if (!Object.hasOwn(tasks, task)) return;
      data.session ||= crypto.randomUUID();
      data.active = { task, id: crypto.randomUUID(), started: Date.now() };
      record('task_start');
      startVisit();
      minimized = true;
    }
    if (['success', 'assisted', 'stop'].includes(command)) {
      flushSearch();
      depth();
      record({ success: 'task_success', assisted: 'task_assisted', stop: 'task_stop' }[command]);
      data.active = null;
      save();
    }
    if (command === 'csv' || command === 'tsv') download(command);
    drawControls();
  });

  if(live){

    setInterval(()=>{if(!document.hidden)touch()},10000);
    function visibility(){
      if(document.hidden){left ||= Date.now();touch(true)}
      else if(left && Date.now()-left>=300000 && !stopped){
        stopped=true;
        data.active=null;
        location.reload();
      }
      else {left=0;touch()}
    }
    document.addEventListener('visibilitychange',visibility);
    window.addEventListener('pagehide',()=>touch(true));
    window.addEventListener('pageshow',visibility);
  }
  window.dnsStudy = { view: setView, action };
  document.addEventListener('click', handleClick, { capture: true });
  document.addEventListener('scroll', handleScroll, { capture: true, passive: true });
  window.addEventListener('resize', () => { lastDepth = -1; depth(); }, { passive: true });
  window.addEventListener('pagehide', () => { flushSearch(); depth(); save(); });
  drawControls();
})();
