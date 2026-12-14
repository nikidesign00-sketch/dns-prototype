function compatibilityTitle(level) {
  return { conflict: 'Конфликт', unknown: 'Нет данных', check: 'Проверить', manual: 'Оставлена вручную', advice: 'Совет', ok: 'Совместимо' }[level];
}

function compatibleCases(build, requireGap = false) {
  return PARTS.case.filter(part => part.id !== build.case).filter(part => {
    const ev = evaluateBuild({ ...build, case: part.id }, {}, new Set());
    return !ev.issues.some(issue => issue.slots.includes('case') &&
      (['conflict', 'unknown'].includes(issue.level) || (requireGap && issue.level === 'check')));
  });
}

function proposalRow(part, slot, description) {
  return `<div class="work-dialog-row">
    <span>${partImgHtml(slot, part, 52)}</span>
    <div><strong>${esc(part.name.replace(/^Корпус /, ''))}</strong><small>${esc(description)}</small></div>
    <b>${fmt(part.price)}</b>
  </div>`;
}

function workDialog(title, level, content) {
  const color = { ok: 'green', check: 'amber', conflict: 'red', unknown: 'muted', advice: 'blue' }[level] || 'muted';
  return `<div class="scrim" data-act="close_modal_scrim">
    <section class="modal work-dialog" role="dialog" aria-modal="true" aria-labelledby="compat-modal-title">
      <header class="work-dialog-head">
        <h2 id="compat-modal-title"><span class="dot-6 dot-${color}"></span> ${esc(title)}</h2>
        <button class="icon-btn" data-act="close_modal" aria-label="Закрыть">${uiSvg('close', 18)}</button>
      </header>
      <div class="work-dialog-body">${content}</div>
    </section>
  </div>`;
}

function renderCaseConflict(modal, part, issue) {
  const board = findPart('mb', state.build.mb);
  const cooler = findPart('cooler', state.build.cooler);
  const cases = compatibleCases(state.build);
  const samples = ['case_fv150_blk', 'case_rare_m6'].map(id => cases.find(item => item.id === id)).filter(Boolean);
  if (modal.from === 'configurator') {
    const format = esc(board.form.replace('Standard-', ''));
    const multiple = modal.issues.length > 1;
    const details = multiple ? modal.issues.map((item,index) => section(
      `${index+1}. ${item.id === 'mb_case_form' ? `Плата ${format} не поместится` : item.title}`,
      item.id === 'mb_case_form' ? `В корпусе нет креплений для платы формата ${format}.` :
      item.id === 'cooler_height' ? `Высота кулера — ${item.partMm} мм. Корпус рассчитан на кулер до ${item.limitMm} мм.` : ''
    )).join('') : `<p>В выбранном корпусе нет креплений для платы формата ${format}.</p>
      ${factRows([['Формат вашей платы',format],['Корпус',part.name.replace(/^Корпус /,'')]])}`;
    return statusPanel(modal, multiple ? 'Корпус не подходит для нескольких деталей' : `Плата ${format} не поместится в корпус`,
      details + section(multiple ? 'Как решить проблемы' : 'Как сохранить плату',
        `Выберите корпус с поддержкой ${format}${multiple && cooler?.heightMm ? ` и местом для кулера высотой ${cooler.heightMm} мм` : ''}. Текущий корпус останется в сборке, пока вы не выберете другой.`)
      + `<div class="work-dialog-section"><strong>Подходящие корпуса</strong><button class="btn-ghost-link" data-act="find_similar_case" data-id="${part.id}">Показать похожие</button></div>`
      + samples.map(item => proposalRow(item,'case',`${format}, ${fmtSigned(item.price-part.price)} к сборке`)).join(''),
      `<button class="btn btn-primary" data-act="filter_compat_slot" data-slot="case">${multiple?'Подобрать другой корпус':`Показать корпуса для ${format}`}</button>`);
  }
  return workDialog('Корпус не подходит к плате', 'conflict', `
    <h3>Плата ${esc(board.form.replace('Standard-', ''))} не помещается в ${esc(part.name.replace(/^Корпус /, ''))}.</h3>
    <p>Чтобы сохранить текущую плату, выберите корпус с поддержкой ${esc(board.form.replace('Standard-', ''))}.</p>
    ${modal.issues.filter(item => item.id !== issue.id).map(item => `<p>${esc(item.title)}</p>`).join('')}
    ${samples.length ? `
      <div class="work-dialog-section"><strong>Например, подойдут</strong>
        <button class="btn-ghost-link" data-act="find_similar_case" data-id="${part.id}">Показать похожие</button>
      </div>
      ${samples.map(item => {
        const fit = window.measureCpuCooling(cooler, item);
        return proposalRow(item, 'case', `ATX${Number.isFinite(fit?.gapMm) ? `, зазор над кулером ${fit.gapMm} мм` : ''}`);
      }).join('')}` : ''}
    <div class="modal-foot">
      <button class="btn btn-primary" data-act="filter_compat_slot" data-slot="case">Показать совместимые</button>
    </div>`);
}

function renderClearanceDialog(modal) {
  const { issue } = modal;
  const cooler = findPart('cooler', state.build.cooler);
  const current = findPart('case', modal.caseId);
  const list = compatibleCases({ ...state.build, case: current.id }, true);
  const recommended = list.find(part => part.id === 'case_fv150_blk') || list[0];
  const fit = recommended && window.measureCpuCooling(cooler, recommended);
  const currentPrice = findPart('case', state.build.case)?.price || 0;
  const fraction = Math.min(100, issue.partMm / issue.limitMm * 100);
  if (modal.from === 'configurator') {
    const { gapMm, partMm, limitMm } = issue;
    return statusPanel(modal, `До стенки корпуса останется ${gapMm} мм`,
      sizeDetails(issue, 'Высота кулера', 'Максимальная высота в корпусе') +
      section(`На что хватит ${gapMm} мм`, `По размерам кулер помещается. Если из-за высоких планок памяти придётся поднять вентилятор больше чем на ${gapMm} мм, он может упереться в стенку.`) +
      section('Что измерить', `Измерьте высоту кулера с вентилятором в рабочем положении. Если она больше ${limitMm} мм, боковая стенка корпуса может не закрыться.`) +
      (recommended ? `<div class="work-dialog-section"><strong>Если нужен больший зазор</strong><button class="btn-ghost-link" data-act="find_spacious_case">Показать похожие</button></div>
        ${proposalRow(recommended, 'case', `Зазор ${fit.gapMm} мм, ${fmtSigned(recommended.price-currentPrice)} к сборке`)}` : ''),
      recommended ? `<button class="btn btn-primary" data-act="select_part" data-slot="case" data-id="${recommended.id}">Заменить корпус</button>` :
        '<button class="btn btn-primary" data-act="filter_compat_slot" data-slot="case">Показать совместимые</button>');
  }
  return workDialog(`Зазор над кулером: ${issue.gapMm} мм`, 'check', `
    <h3>${esc(current.name.replace(/^Корпус /, ''))} + ${esc(cooler.name.replace(/^Кулер для процессора /, 'кулер '))}</h3>
    <div class="clearance-data">
      <div>Высота кулера<strong>${issue.partMm} мм</strong></div>
      <div>Лимит корпуса<strong>${issue.limitMm} мм</strong></div>
    </div>
    <div class="clearance-track" aria-hidden="true"><span style="width:${fraction}%"></span></div>
    <p>Если концы трубок кулера упрутся в боковое стекло, оно может не закрыться или дребезжать при работе вентилятора.</p>
    <div class="work-dialog-section"><strong>Если нужен больший зазор</strong>
      ${recommended ? '<button class="btn-ghost-link" data-act="find_spacious_case">Показать похожие</button>' : ''}
    </div>
    ${recommended ? proposalRow(recommended, 'case',
      `До ${fit.limitMm} мм, зазор ${fit.gapMm} мм, ${fmtSigned(recommended.price - currentPrice)} к сборке`) :
      '<p>В тестовом каталоге нет подходящей замены с известными размерами.</p>'}
    <div class="modal-foot">
      <button class="btn" data-act="close_modal">Оставить текущий корпус</button>
      ${recommended ? `<button class="btn btn-primary" data-act="select_part" data-slot="case" data-id="${recommended.id}">Заменить на ${recommended.id === 'case_fv150_blk' ? 'Cougar FV150' : 'этот корпус'}</button>`
        : '<button class="btn btn-primary" data-act="filter_compat_slot" data-slot="case">Открыть каталог</button>'}
    </div>`);
}

function renderConflictDialog(modal) {
  const slot = modal.slot;
  const part = findPart(slot, modal.partId || state.build[slot]);
  if (!part) return '';
  const trial = { ...state.build, [slot]: part.id };
  const relevant = evaluateBuild(trial, {}, new Set()).issues.filter(issue => issue.level === 'conflict' && issue.slots.includes(slot));
  const issue = relevant.find(item => item.id === modal.issueId) || relevant[0];
  if (!issue) return '';
  if (slot === 'case' && issue.id === 'mb_case_form') return renderCaseConflict({ ...modal, issues: relevant }, part, issue);

  const otherSlot = issue.slots.find(key => key !== slot);
  const currentPrice = evaluateBuild(state.build).partsTotal;
  const alreadyInstalled = state.build[slot] === part.id;
  const replacementFor = key => (PARTS[key] || [])
    .filter(candidate => candidate.id !== trial[key] && candidate.id !== state.build[key])
    .sort((a,b) => a.price - b.price)
    .map(candidate => ({
      candidate, key,
      evaluated: evaluateBuild({ ...trial, [key]: candidate.id }, {}, new Set())
    })).find(({ evaluated }) => !evaluated.issues.some(item => ['conflict','unknown'].includes(item.level)));
  const pair = replacementFor(otherSlot) || replacementFor(slot);
  const twoChanges = pair && !alreadyInstalled && pair.key !== slot;
  const similarSlot = alreadyInstalled && pair ? pair.key : slot;
  const referenceId = similarSlot === slot ? part.id : state.build[similarSlot];
  const similarButton = `<button class="btn-ghost-link" data-act="find_similar_part" data-slot="${similarSlot}" data-id="${referenceId}">Показать похожие</button>`;
  if (modal.from === 'configurator') {
    const related = relevant.filter(item => item !== issue).map(item=>section(item.title)).join('');
    const next = `<button class="btn${pair ? '' : ' btn-primary'}" data-act="filter_compat_slot" data-slot="${similarSlot}">${pair?'Другие варианты':'Показать совместимые'}</button>`;
    return statusPanel(modal, issue.title, related +
      `<div class="work-dialog-section"><strong>${pair?'Подходящая замена':'Другие модели'}</strong>${similarButton}</div>` +
      (pair ? proposalRow(pair.candidate, pair.key, `${fmtSigned(pair.evaluated.partsTotal-currentPrice)} к сборке`) :
        '<p>Проверьте совместимость остальных деталей после замены.</p>'),
      next + (pair ? `<button class="btn btn-primary" data-act="select_part" data-slot="${pair.key}" data-id="${pair.candidate.id}">${state.build[pair.key]?'Заменить':'Добавить'}</button>` : ''));
  }
  return workDialog('Конфликт комплектующих', 'conflict', `
    <h3>${esc(issue.title)}</h3>
    ${relevant.filter(item => item !== issue).map(item => `<p>${esc(item.title)}</p>`).join('')}
    ${pair ? `
      <div class="work-dialog-section"><strong>${twoChanges ? 'Совместимая пара' : 'Подходящая замена'}</strong>${similarButton}</div>
      ${!twoChanges ? '' : proposalRow(part, slot, 'Выбранная модель')}
      ${proposalRow(pair.candidate, pair.key, `Устраняет конфликт. Изменение стоимости сборки: ${fmtSigned(pair.evaluated.partsTotal - currentPrice)}.`)}
      <div class="modal-foot">
        <button class="btn" data-act="filter_compat_slot" data-slot="${similarSlot}">Другие варианты</button>
        ${!twoChanges
          ? `<button class="btn btn-primary" data-act="select_part" data-slot="${pair.key}" data-id="${pair.candidate.id}">${state.build[pair.key] ? 'Заменить' : 'Добавить'}</button>`
          : `<button class="btn btn-primary" data-act="apply_universal_fix" data-s1="${slot}" data-id1="${part.id}" data-s2="${otherSlot}" data-id2="${pair.candidate.id}">Заменить две детали</button>`}
      </div>` : `
      <div class="work-dialog-section"><strong>Другие модели</strong>${similarButton}</div>
      <p>Одной заменой устранить все конфликты не получится. Проверьте совместимость остальных деталей.</p>
      <div class="modal-foot"><button class="btn btn-primary" data-act="filter_compat_slot" data-slot="${slot}">Показать совместимые</button></div>`}
  `);
}

function renderCatalogOk({slot, partId}) {
  const part = findPart(slot, partId);
  const current = state.build[slot] === partId;
  return workDialog('Деталь совместима', 'ok', `
    <p>По проверенным характеристикам конфликтов с выбранными комплектующими нет.</p>
    ${proposalRow(part, slot, part.specs)}
    <div class="modal-foot">
      <button class="btn" data-act="close_modal">Вернуться в каталог</button>
      ${current ? '' : `<button class="btn btn-primary" data-act="select_part" data-slot="${slot}" data-id="${partId}">${state.build[slot] ? 'Заменить' : 'Добавить'}</button>`}
    </div>`);
}

// 672:23281. One source of status content, two presentation contexts.
function section(title, text = '') {
  return `<section><h3>${esc(title)}</h3>${text ? `<p>${esc(text)}</p>` : ''}</section>`;
}
function factRows(rows) {
  return `<dl class="status-facts">${rows.map(([name,value])=>`<div><dt>${esc(name)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;
}
function sizeDetails(issue, name, limit) {
  return `<div><div class="status-meter"><span style="width:${Math.max(0,Math.min(100,issue.partMm/issue.limitMm*100))}%"></span></div>${factRows([
    [name,`${issue.partMm} мм`],[limit,`${issue.limitMm} мм`],['Запас',`${issue.gapMm} мм`]
  ])}</div>`;
}
function statusPanel(d, title, body, actions = '') {
  const [label] = slotLabels[d.type];
  if (d.from === 'catalog') return workDialog(label,d.type,
    `<div class="catalog-status-content"><h3>${esc(title)}</h3>${body}</div>${actions ? `<div class="modal-foot">${actions}</div>` : ''}`);
  const dot = { conflict:'./home-assets/figma/e704f9c29dd9b71d.svg', manual:'./home-assets/figma/bb134ed362420597.svg', advice:'./home-assets/figma/ab9b96f099c49ff2.svg',
    check:'./home-assets/figma/2dfbceaea721b3f4.svg', unknown:'./home-assets/figma/2dfbceaea721b3f4.svg', ok:'./home-assets/figma/e90731f43b3c243f.svg' }[d.type];
  return `<div class="drawer-scrim" data-act="close_drawer_scrim">
    <section class="drawer" data-status-panel role="dialog" aria-modal="true" aria-labelledby="status-drawer-title status-subject">
      <header class="drawer-hdr">
        <h2 id="status-drawer-title"><img src="${dot}" alt="">${label}</h2>
        <button class="icon-btn" data-act="close_drawer" aria-label="Закрыть"><img src="./home-assets/figma/e9a511e94dff227c.svg" alt=""></button>
      </header>
      <div class="drawer-body" data-study-scroll><h3 id="status-subject">${esc(title)}</h3>${body}</div>
      ${actions ? `<footer class="drawer-foot">${actions}</footer>` : ''}
    </section>
  </div>`;
}
function renderStatusDrawer(d) {
  const {type,issue,slot,partId} = d;
  if (type === 'conflict') return renderConflictDialog(d);
  if (issue?.checkType === 'tight_cooler' && slot === 'cooler' && d.from === 'catalog') {
    return statusPanel(d, `До стенки корпуса останется ${issue.gapMm} мм`,
      sizeDetails(issue, 'Высота кулера', 'Максимальная высота в корпусе') +
      section('Что проверить', 'Если из-за высоких планок памяти придётся поднять вентилятор, проверьте высоту кулера вместе с вентилятором.'),
      `<button class="btn btn-primary" data-act="filter_compat_slot" data-slot="cooler">Показать совместимые</button>`);
  }
  if (issue?.checkType === 'tight_cooler') {
    return renderClearanceDialog({...d,caseId:slot==='case'?partId:state.build.case});
  }
  const related = (d.issues || []).map(item=>section(item.title || item.short)).join('');
  const compatible = `<button class="btn btn-primary" data-act="filter_compat_slot" data-slot="${slot}">Показать совместимые</button>`;
  if (issue?.checkType === 'tight') {
    const gap = issue.gapMm;
    return statusPanel(d, `До стенки корпуса останется ${gap} мм`,
      sizeDetails(issue,'Длина видеокарты','Максимальная длина в корпусе') +
      section('Что проверить', 'Передние вентиляторы и радиатор могут занимать место в корпусе. Измерьте расстояние от задней стенки до ближайшего препятствия.') +
      section('Сколько места нужно', `Для этой видеокарты нужно не меньше ${issue.partMm} мм свободного места.`) + related, compatible);
  }
  if (type === 'manual' || type === 'unknown') {
    const manual = type === 'manual';
    const ram = slot === 'ram' || issue?.id === 'ram_height_null';
    const title = manual ? 'Вы оставили деталь в сборке' : issue.title;
    const text = ram ? 'Сверьте высоту модулей памяти с допустимой высотой под вентилятором кулера.' :
      'Сверьте размеры детали и свободное место в корпусе по инструкции производителя.';
    const keep = !manual && d.from === 'catalog' ? `<button class="btn" data-act="keep_without_check" data-slot="${slot}" data-id="${partId}">${state.build[slot]?'Заменить':'Добавить'} без проверки</button>` : '';
    return statusPanel(d,title,section(manual?'Что осталось проверить':'Где найти размер',text) +
      (manual ? section('Что изменилось','Пока действует ваш ручной выбор, услуга сборки DNS недоступна.') : '') + related,keep+compatible);
  }
  const advice = issue?.adviceType || d.adviceType;
  const tip = {
    fans: 'Дополнительные вентиляторы улучшают продув корпуса. Температура и шум зависят от того, как установлены вентиляторы.',
    psu: 'Сверьте требования видеокарты к питанию и разъёмам перед обновлением сборки.',
    m2: 'Обычно используют один радиатор. Сверьте инструкцию платы и накопителя перед установкой.'
  }[advice];
  const fan = advice === 'fans' && state.build.case && !state.build.fans && d.from !== 'catalog' &&
    PARTS.fans.find(item => item.fanMm === 120 || item.specs.includes('120 мм'));
  return statusPanel(d,issue?.title || 'Совет по сборке',
    `<p>${esc(tip || 'Сверьте размеры и место установки с руководством корпуса.')}</p>` + related +
    (fan ? proposalRow(fan,'fans',`Вентилятор 120 мм, +${fmt(fan.price)} к сборке`) : ''),
    fan ? `<button class="btn btn-primary" data-act="select_part" data-slot="fans" data-id="${fan.id}">Добавить вентилятор</button>` : type==='check' ? compatible : '');
}

function renderCatalogFilters() {
  const c = state.catalog;
  const options = (values, active) => values.map(([key, name]) =>
    `<option value="${esc(key)}" ${key === active ? 'selected' : ''}>${esc(name)}</option>`).join('');
  const products = PARTS[c.slot] || [];
  const brands = Array.from(new Set(products.map(item => extractBrand(item.name))));
  const formats = Array.from(new Set(products.map(item => item.formFactor).filter(Boolean)));
  const isCase = c.slot === 'case';
  const canSize = isCase || c.slot === 'ram';
  const groups = [['main', 'Основные'], ...(isCase ? [['rating','Рейтинг и обзоры'],['general','Общие параметры']] : []),
    ...(canSize ? [['size', 'Форм-фактор и габариты']] : []),
    ...(isCase ? [['appearance', 'Внешний вид']] : []), ['compatibility', 'Совместимость'],
    ...(isCase ? [['cooling', 'Охлаждение'],['ports','Разъемы и интерфейсы лицевой панели']] : [])];
  const checked = c.onlyCompat || c.statusFilter === 'ok_only';
  const compatTotal = products.filter(part => catalogCompatible(c.slot,previewPartStatus(c.slot,part,state.build).st)).length;
  const check = (key,label) => `<label class="catalog-filter-check"><input type="checkbox" data-draft-filter="${key}" ${c[key]?'checked':''}>${label}</label>`;
  const missing = label => `<label class="catalog-filter-check" title="Нет данных"><input type="checkbox" disabled>${label}</label>`;
  const stock = c.stock || ['available','today','tomorrow','later'];
  const fieldset = (id, fields) => `<fieldset id="all-filters-${id}" class="all-filters-group">
    <legend>${groups.find(([key]) => key === id)[1]}</legend>${fields}</fieldset>`;
  return `<div class="scrim" data-act="close_modal_scrim">
    <section class="modal all-filters-dialog" role="dialog" aria-modal="true" aria-labelledby="all-filters-title">
      <header class="work-dialog-head">
        <h2 id="all-filters-title">Все фильтры</h2>
        <button class="icon-btn" data-act="close_modal" aria-label="Закрыть">${uiSvg('close', 18)}</button>
      </header>
      <div class="all-filters-active">
        <button class="dns-chip all-filters-chip" data-act="clear_all_filter_compat" ${c.onlyCompat || c.statusFilter === 'ok_only' ? '' : 'hidden'}>Совместимые товары <span aria-hidden="true">×</span></button>
      </div>
      <div class="all-filters-layout">
        <aside class="all-filters-aside">
          <nav aria-label="Группы фильтров">
            ${groups.map(([id, label], index) => `<button aria-current="${index === 0}" data-act="go_filter_group" data-id="${id}">${label}${id === "main" ? ` <span id="main-count">${checked ? 1 : ""}</span>` : ""}</button>`).join('')}
          </nav>
          <div class="all-filters-actions">
            <button class="btn btn-primary" data-act="apply_all_filters">Применить</button>
            <button class="btn btn-soft" data-act="reset_all_draft">Сбросить всё</button>
          </div>
        </aside>
        <div class="all-filters-content" data-study-scroll>
          <label class="all-filters-query"><span class="a11y-hidden">Поиск по фильтрам</span>${uiSvg('search', 16)}<input class="input" id="all-filters-query" type="search" placeholder="Поиск по фильтрам"></label>
          <form class="catalog-filter-form" id="catalog-filter-form">
            ${fieldset('main', `
              <div>
                <details><summary>Наличие в магазинах</summary>
                  ${[['available','В наличии'],['today','Под заказ: сегодня'],['tomorrow','Под заказ: завтра'],['later','Под заказ: позже'],['missing','Отсутствующие в продаже']].map(([key,label])=>`<label class="catalog-filter-check">
                  <input type="checkbox" data-stock-draft="${key}" ${stock.includes(key)?'checked':''}>${label}</label>`).join('')}
                </details>
                <label class="catalog-filter-check"><input type="checkbox" id="all-filter-compat" ${checked?'checked':''}>Совместимые товары (${compatTotal})</label>
                <details><summary>Цена</summary>
                  <div class="catalog-price-filter">
                    <label>От, ₽<input class="input" id="all-filter-min" type="number" min="0" step="1" value="${c.minPrice ?? ''}"></label>
                    <label>До, ₽<input class="input" id="all-filter-max" type="number" min="0" step="1" value="${c.maxPrice ?? ''}"></label>
                  </div>
                </details>
              </div>
              <div>
                ${isCase ? check('own','Создано DNS') : ''}
                <details><summary>Бренд</summary>
                  <select class="input" aria-label="Бренд" id="all-filter-brand">${options([['all', 'Все бренды'], ...brands.map(brand => [brand, brand])], c.brandFilter)}</select>
                </details>
                <div class="unavailable-filter" title="Нет данных">Гарантия</div>
              </div>`)}
            ${isCase ? fieldset('rating', `
              <div>${check('rated','Рейтинг 4.5 и выше')}${missing('Хит продаж')}
                ${check('reliable','<span>Надёжные модели<small>минимум обращений в сервис</small></span><img src="./home-assets/figma/52d348cbc817d027.svg" alt="">')}
              </div>
              <div>${check('review','Есть отзывы')}${missing('Бонусы за отзыв')}</div>`) : ''}
            ${isCase ? fieldset('general', check('game','Для игрового компьютера')) : ''}
            ${canSize ? fieldset('size', `
              ${isCase ? `<label>Типоразмер<select class="input" id="all-filter-format">${options([['all','Все'], ...formats.map(name => [name,name])], c.formFilter || 'all')}</select></label>` : ''}
              <label class="catalog-filter-check"><input id="all-filter-size" type="checkbox" ${c.compactOnly || c.lowRamOnly ? 'checked' : ''}> ${isCase ? 'Компактные корпуса до 380 мм' : 'Память до 40 мм'}</label>`) : ''}
            ${isCase ? fieldset('appearance', `
              ${check('aquarium','Корпус-аквариум')}
              <label>Цвет корпуса<select class="input" id="all-filter-color">${options([['all','Все'],['black','Чёрный'],['white','Белый']], c.colorFilter || 'all')}</select></label>
              <label class="catalog-filter-check"><input id="all-filter-window" type="checkbox" ${c.windowOnly ? 'checked' : ''}> Стеклянная панель</label>`) : ''}
            ${fieldset('compatibility', `<label>Статус совместимости<select class="input" id="all-filter-status">${options([
              ['all', 'Все модели'], ['no_conflict', 'Без конфликтов'], ['ok_only', 'Только совместимые'],
              ['issues_only', 'С замечаниями']
            ], c.onlyCompat ? 'ok_only' : c.statusFilter)}</select></label>`)}
            ${isCase ? fieldset('cooling', `<label class="catalog-filter-check"><input id="all-filter-fans" type="checkbox" ${c.fansOnly ? 'checked' : ''}> Вентиляторы в комплекте</label>`) : ''}
            ${isCase ? fieldset('ports', check('usbC','Порты USB Type-C')) : ''}
          </form>
          <p class="all-filters-empty" hidden>Подходящих фильтров нет.</p>
        </div>
      </div>
    </section>
  </div>`;
}
