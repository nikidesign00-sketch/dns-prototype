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
  const fit = window.measureCpuCooling(cooler, recommended);
  const currentPrice = findPart('case', state.build.case)?.price || 0;
  const fraction = Math.min(100, issue.partMm / issue.limitMm * 100);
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

function renderStatusDrawer(d) {
  const level = d.type;
  const issue = d.issue;
  const part = findPart(d.slot, d.partId || state.build[d.slot]);
  const slot = ALL_SLOTS.find(item => item.key === d.slot);
  const title = issue?.title || (level === 'ok' ? 'Деталь совместима по проверенным параметрам' : 'Деталь оставлена вручную');
  const adviceType = issue?.adviceType || d.adviceType;
  const paragraphs = {
    advice: {
      fans: 'Дополнительные вентиляторы улучшают продув корпуса. Температура и шум зависят от того, как установлены вентиляторы.',
      psu: 'Сверьте требования видеокарты к питанию и разъёмам перед обновлением сборки.',
      m2: 'Обычно используют один радиатор. Сверьте инструкцию платы и накопителя перед установкой.'
    }[adviceType],
    unknown: d.slot === 'ram' ? 'В карточке нет высоты модулей. Сверьте размеры на сайте производителя и допустимую высоту под кулером.' :
      'В карточке товара отсутствует характеристика для этой проверки. Сверьте руководство производителя.',
    check: 'Сверьте размеры и место установки с руководством корпуса.',
    ok: 'Для выбранной детали проверены доступные характеристики. Подробнее о конкретной паре можно узнать в списке комплектующих.',
    manual: 'Вы сохранили деталь без проверки. Чтобы подтвердить совместимость, сверьте размеры по спецификации или выберите другую модель.'
  }[level];
  const statuses = d.issues || [];
  const fans = adviceType === 'fans' && state.build.case && !state.build.fans;
  const fan = fans ? PARTS.fans.find(item => item.fanMm === 120 || item.specs.includes('120 мм')) : null;
  let primary = '';
  if (fan) {
    primary = `<button class="btn btn-primary" data-act="select_part" data-slot="fans" data-id="${fan.id}">Добавить вентилятор за ${fmt(fan.price)}</button>`;
  } else if (issue?.checkType === 'tight_cooler') {
    primary = `<button class="btn btn-primary" data-act="open_clearance" data-id="${d.slot === 'case' ? part.id : state.build.case}">Посмотреть зазор</button>`;
  } else if (['unknown', 'manual', 'check'].includes(level)) {
    primary = `<button class="btn btn-primary" data-act="filter_compat_slot" data-slot="${d.slot}">Показать совместимые</button>`;
  }
  return `<div class="drawer-scrim" data-act="close_drawer_scrim">
    <section class="drawer" data-status-panel role="dialog" aria-modal="true" aria-labelledby="status-drawer-title">
      <header class="drawer-hdr">
        <div><div class="drawer-status-label">${compatibilityTitle(level)}</div>
          <h2 id="status-drawer-title">${esc(title)}</h2>
        </div>
        <button class="icon-btn" data-act="close_drawer" aria-label="Закрыть">${uiSvg('close', 18)}</button>
      </header>
      <div class="drawer-body" data-study-scroll>
        ${part ? `<div class="scheme-box"><strong>${esc(slot.label)}</strong><p>${esc(part.name)}</p></div>` : ''}
        ${paragraphs ? `<p>${paragraphs}</p>` : ''}
        ${Number.isFinite(issue?.gapMm) ? `
          <div class="scheme-box"><h3>Размеры</h3><div>Деталь: ${issue.partMm} мм</div><div>Лимит: ${issue.limitMm} мм</div><div>Зазор: ${issue.gapMm} мм</div></div>` : ''}
        ${statuses.length ? `<div class="scheme-box"><h3>Ещё в этой строке</h3>${statuses.map(item => `<p>${esc(item.title)}</p>`).join('')}</div>` : ''}
        ${fan ? proposalRow(fan, 'fans', `Добавит вентилятор 120 мм. К сборке +${fmt(fan.price)}.`) : ''}
      </div>
      ${primary ? `<footer class="drawer-foot">
        ${level === 'unknown' && d.from === 'catalog' ? `<button class="btn" data-act="keep_without_check" data-slot="${d.slot}" data-id="${part.id}">Заменить без проверки</button>` : ''}
        ${primary}
      </footer>` : ''}
    </section>
  </div>`;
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
