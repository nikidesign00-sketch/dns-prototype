function compatibilityTitle(level) {
  return { conflict: 'Конфликт', unknown: 'Нет данных', check: 'Проверить', manual: 'Оставлена вручную', advice: 'Совет', ok: 'Совместимо' }[level];
}

const SLOT_GENITIVE = {
  cpu: 'процессора',
  mb: 'материнской платы',
  case: 'корпуса',
  gpu: 'видеокарты',
  ram: 'памяти',
  cooler: 'охлаждения',
  ssd: 'накопителя',
  psu: 'блока питания',
  ssd2: 'накопителя',
  fans: 'вентиляторов'
};

const SLOT_ACCUSATIVE = {
  cpu: 'процессор',
  mb: 'материнскую плату',
  case: 'корпус',
  gpu: 'видеокарту',
  ram: 'память',
  cooler: 'охлаждение',
  ssd: 'накопитель',
  psu: 'блок питания',
  ssd2: 'дополнительный накопитель',
  fans: 'вентиляторы'
};

function nbspMm(value) {
  return `${value}\u00A0мм`;
}

function keepUnits(text) {
  return String(text || '')
    .replace(/(\d+(?:[.,]\d+)?)\s+(мм|Вт|ГБ|ТБ|МГц|₽|шт\.?)/g, '$1\u00A0$2')
    .replace(/(^|[\s(])(до|от|на|из)\s+(\d)/gi, '$1$2\u00A0$3');
}

function shortPartName(part) {
  if (!part?.name) return 'деталь';
  return part.name
    .replace(/^(Корпус|Процессор|Материнская плата|Видеокарта|Оперативная память|Кулер для процессора|Система жидкостного охлаждения|Блок питания|Комплект вентиляторов|Вентилятор)\s+/i, '');
}

function compatibleCases(build, requireGap = false) {
  return PARTS.case.filter(part => part.id !== build.case).filter(part => {
    const ev = evaluateBuild({ ...build, case: part.id }, {}, new Set());
    return !ev.issues.some(issue => issue.slots.includes('case') &&
      (['conflict', 'unknown'].includes(issue.level) || (requireGap && issue.level === 'check')));
  });
}

function proposalRow(part, slot, description, action = undefined) {
  const title = part.name.replace(/^Корпус /, '');
  const desc = keepUnits(description);
  const inner = `<span>${partImgHtml(slot, part, 52)}</span>
    <span class="work-dialog-copy"><strong>${esc(title)}</strong><small>${esc(desc)}</small></span>
    <b>${fmt(part.price)}</b>`;
  if (action === null) {
    return `<div class="work-dialog-row">${inner}</div>`;
  }
  if (action && action.act === 'apply_universal_fix') {
    const aria = action.label || `Заменить пару и выбрать ${title}, ${fmt(part.price)}`;
    return `<button type="button" class="work-dialog-row" data-act="apply_universal_fix" data-s1="${esc(action.s1)}" data-id1="${esc(action.id1)}" data-s2="${esc(action.s2)}" data-id2="${esc(action.id2)}" aria-label="${esc(aria)}">${inner}</button>`;
  }
  const verb = state.build[slot] ? 'Заменить на' : 'Добавить';
  const aria = `${verb} ${title}, ${fmt(part.price)}`;
  return `<button type="button" class="work-dialog-row" data-act="select_part" data-slot="${esc(slot)}" data-id="${esc(part.id)}" aria-label="${esc(aria)}">${inner}</button>`;
}

function workDialog(title, level, content) {
  const color = { ok: 'green', check: 'amber', conflict: 'red', unknown: 'muted', advice: 'blue' }[level] || 'muted';
  return `<div class="scrim" data-act="close_modal_scrim">
    <section class="modal work-dialog" role="dialog" aria-modal="true" aria-labelledby="compat-modal-title">
      <header class="work-dialog-head">
        <h2 id="compat-modal-title"><span class="dot-6 dot-${color}"></span> ${esc(keepUnits(title))}</h2>
        <button class="icon-btn" data-act="close_modal" aria-label="Закрыть">${uiSvg('close', 18)}</button>
      </header>
      <div class="work-dialog-body">${content}</div>
    </section>
  </div>`;
}

function renderCaseConflict(modal, part, issue) {
  const board = findPart('mb', state.build.mb);
  const cooler = findPart('cooler', state.build.cooler);
  const gpu = findPart('gpu', state.build.gpu);
  const cases = compatibleCases(state.build);
  const samples = ['case_fv150_blk', 'case_rare_m6'].map(id => cases.find(item => item.id === id)).filter(Boolean);
  const format = board.form.replace(/^Standard-/, '');
  if (modal.from === 'configurator') {
    const count = modal.issues.length;
    const multiple = count > 1;
    const hasCoolerConflict = modal.issues.some(item => item.id === 'cooler_height');
    const hasGpuConflict = modal.issues.some(item => item.id === 'case_gpu_conflict');
    const details = multiple ? modal.issues.map((item, index) => {
      if (item.id === 'mb_case_form') {
        return section(
          `${index + 1}. Плата ${format} не поместится`,
          `В выбранном корпусе нет креплений для платы формата ${format}.`
        );
      }
      if (item.id === 'cooler_height') {
        return section(
          `${index + 1}. Кулер выше лимита на ${nbspMm(Math.abs(item.gapMm))}`,
          `Высота кулера — ${nbspMm(item.partMm)}. Корпус рассчитан на кулер до ${nbspMm(item.limitMm)}. Боковая стенка не закроется.`
        );
      }
      if (item.id === 'case_gpu_conflict') {
        return section(
          `${index + 1}. Видеокарта длиннее лимита на ${nbspMm(Math.abs(item.gapMm))}`,
          `Длина видеокарты — ${nbspMm(item.partMm)}. В корпус поместится карта до ${nbspMm(item.limitMm)}.`
        );
      }
      return section(`${index + 1}. ${item.title}`);
    }).join('') : factRows([['Формат вашей платы', format], ['Корпус', shortPartName(part)]]);
    const lead = multiple ? '' : `В выбранном корпусе нет креплений для платы формата ${format}.`;
    const solveTitle = count === 2 ? 'Как решить обе проблемы' : multiple ? 'Как решить проблемы' : 'Как сохранить плату';
    const solveText = count === 2 && hasCoolerConflict && cooler?.heightMm
      ? `Нужен корпус с поддержкой ${format} и местом для кулера высотой ${nbspMm(cooler.heightMm)}. Если заменить только кулер, плата по-прежнему не поместится.`
      : `Выберите корпус с поддержкой ${format}${hasCoolerConflict && cooler?.heightMm ? ` и местом для кулера высотой ${nbspMm(cooler.heightMm)}` : ''}${hasGpuConflict && gpu?.lenMm ? ` и видеокарты длиной ${nbspMm(gpu.lenMm)}` : ''}. Текущий корпус останется в сборке, пока вы не выберете другой.`;
    return statusPanel(
      modal,
      count === 2 ? 'Корпус не подходит для двух деталей' : multiple ? 'Корпус не подходит для нескольких деталей' : `Плата ${format} не поместится в корпус`,
      details + section(solveTitle, solveText)
      + `<div class="work-dialog-section"><strong>Подходящие корпуса</strong><button type="button" class="btn-ghost-link" data-act="find_similar_case" data-id="${part.id}">Показать похожие</button></div>`
      + samples.map(item => proposalRow(item, 'case', `${format}, ${fmtSigned(item.price - part.price)} к сборке`)).join(''),
      `<button class="btn btn-primary" data-act="filter_compat_slot" data-slot="case">${multiple ? 'Подобрать другой корпус' : `Показать корпуса для ${format}`}</button>`,
      lead
    );
  }
  return workDialog('Корпус не подходит к плате', 'conflict', `
    <h3>Плата ${esc(format)} не помещается в ${esc(part.name.replace(/^Корпус /, ''))}.</h3>
    <p>Чтобы сохранить текущую плату, выберите корпус с поддержкой ${esc(format)}.</p>
    ${modal.issues.filter(item => item.id !== issue.id).map(item => `<p>${esc(keepUnits(
      item.id === 'cooler_height'
        ? `Кулер выше лимита на ${nbspMm(Math.abs(item.gapMm))} (${item.partMm} из ${nbspMm(item.limitMm)}).`
        : item.title
    ))}</p>`).join('')}
    ${samples.length ? `
      <div class="work-dialog-section"><strong>Например, подойдут</strong>
        <button type="button" class="btn-ghost-link" data-act="find_similar_case" data-id="${part.id}">Показать похожие</button>
      </div>
      ${samples.map(item => {
        const fit = window.measureCpuCooling(cooler, item);
        return proposalRow(item, 'case', `${format}${Number.isFinite(fit?.gapMm) ? `, зазор над кулером ${nbspMm(fit.gapMm)}` : ''}`);
      }).join('')}` : ''}
    <div class="modal-foot">
      <button class="btn btn-primary" data-act="filter_compat_slot" data-slot="case">Показать совместимые</button>
    </div>`);
}

function compatibleCoolers(build, requireGap = false) {
  return (PARTS.cooler || []).filter(part => part.id !== build.cooler && !part.radiator).filter(part => {
    const ev = evaluateBuild({ ...build, cooler: part.id }, {}, new Set());
    return !ev.issues.some(issue => issue.slots.includes('cooler') &&
      (['conflict', 'unknown'].includes(issue.level) || (requireGap && issue.level === 'check')));
  });
}

function renderClearanceDialog(modal) {
  const { issue } = modal;
  const cooler = findPart('cooler', state.build.cooler);
  const current = findPart('case', modal.caseId);
  const ram = findPart('ram', state.build.ram);
  const lowRam = Number.isFinite(ram?.heightMm) && ram.heightMm <= 36;
  const list = compatibleCases({ ...state.build, case: current.id }, true);
  const recommended = list.find(part => part.id === 'case_fv150_blk') || list[0];
  const fit = recommended && window.measureCpuCooling(cooler, recommended);
  const coolerList = compatibleCoolers({ ...state.build, case: current.id }, true)
    .sort((a, b) => Math.abs((b.tdpMax || 0) - (cooler?.tdpMax || 0)) - Math.abs((a.tdpMax || 0) - (cooler?.tdpMax || 0)) || Math.abs(a.price - (cooler?.price || 0)) - Math.abs(b.price - (cooler?.price || 0)));
  // Prefer high-TDP air cooler close to current cooler's class
  const altCooler = coolerList.find(p => (p.tdpMax || 0) >= Math.min(cooler?.tdpMax || 200, 220)) || coolerList[0];
  const altCoolerFit = altCooler && window.measureCpuCooling(altCooler, current);
  const currentPrice = findPart('case', state.build.case)?.price || 0;
  const currentCoolerPrice = cooler?.price || 0;
  const fromCooler = modal.slot === 'cooler';
  const fraction = Math.min(100, issue.partMm / issue.limitMm * 100);
  if (modal.from === 'configurator') {
    const { gapMm } = issue;
    const gapExplain = lowRam
      ? `По характеристикам кулер помещается, а выбранная память имеет низкий профиль (${nbspMm(ram.heightMm)}), поэтому поднимать вентилятор обычно не требуется. Небольшой запас (${nbspMm(gapMm)}) остаётся на допуски установки и крышку корпуса.`
      : `По характеристикам кулер помещается, но запас ${nbspMm(gapMm)} небольшой. Если передний вентилятор придётся приподнять над высокими планками памяти, боковая стенка корпуса может не закрыться.`;
    const checkBefore = 'Сверьте в характеристиках кулера, перекрывает ли он слоты оперативной памяти. Если нужен гарантированный запас без риска, выберите более низкий кулер или более просторный корпус.';
    const coolerRow = altCooler
      ? proposalRow(altCooler, 'cooler', `Высота ${nbspMm(altCooler.heightMm)}, зазор ${nbspMm(altCoolerFit.gapMm)}, ${fmtSigned(altCooler.price - currentCoolerPrice)} к сборке`)
      : '';
    const caseRow = recommended
      ? proposalRow(recommended, 'case', `Зазор ${nbspMm(fit.gapMm)}, ${fmtSigned(recommended.price - currentPrice)} к сборке`)
      : '';
    const proposalsHtml = fromCooler
      ? `${altCooler ? `<div class="work-dialog-section"><strong>Заменить кулер на более низкий</strong><button type="button" class="btn-ghost-link" data-act="filter_compat_slot" data-slot="cooler">Другие кулеры</button></div>${coolerRow}` : ''}
         ${recommended ? `<div class="work-dialog-section"><strong>Или заменить корпус</strong><button type="button" class="btn-ghost-link" data-act="find_spacious_case">Показать похожие</button></div>${caseRow}` : ''}`
      : `${recommended ? `<div class="work-dialog-section"><strong>Заменить корпус</strong><button type="button" class="btn-ghost-link" data-act="find_spacious_case">Показать похожие</button></div>${caseRow}` : ''}
         ${altCooler ? `<div class="work-dialog-section"><strong>Или выбрать более низкий кулер</strong><button type="button" class="btn-ghost-link" data-act="filter_compat_slot" data-slot="cooler">Другие кулеры</button></div>${coolerRow}` : ''}`;
    const primaryAction = fromCooler && altCooler
      ? `<button class="btn btn-primary" data-act="select_part" data-slot="cooler" data-id="${altCooler.id}">Заменить кулер</button>`
      : recommended
        ? `<button class="btn btn-primary" data-act="select_part" data-slot="case" data-id="${recommended.id}">Заменить корпус</button>`
        : `<button class="btn btn-primary" data-act="filter_compat_slot" data-slot="${fromCooler ? 'cooler' : 'case'}">Показать совместимые</button>`;
    return statusPanel(modal, `До стенки корпуса останется ${nbspMm(gapMm)}`,
      sizeDetails(issue, 'Высота кулера', 'Максимальная высота в корпусе') +
      section(`На что хватит ${nbspMm(gapMm)}`, gapExplain) +
      section('Что проверить до покупки', checkBefore) +
      proposalsHtml,
      primaryAction);
  }
  return workDialog(`Зазор над кулером: ${nbspMm(issue.gapMm)}`, 'check', `
    <h3>${esc(current.name.replace(/^Корпус /, ''))} + ${esc(cooler.name.replace(/^Кулер для процессора /, 'кулер '))}</h3>
    <div class="clearance-data">
      <div>Высота кулера<strong>${esc(nbspMm(issue.partMm))}</strong></div>
      <div>Лимит корпуса<strong>${esc(nbspMm(issue.limitMm))}</strong></div>
    </div>
    <div class="clearance-track" aria-hidden="true"><span style="width:${fraction}%"></span></div>
    <p>Если концы трубок кулера упрутся в боковое стекло, оно может не закрыться или дребезжать при работе вентилятора.</p>
    <div class="work-dialog-section"><strong>Если нужен больший зазор</strong>
      ${recommended ? '<button type="button" class="btn-ghost-link" data-act="find_spacious_case">Показать похожие</button>' : ''}
    </div>
    ${recommended ? proposalRow(recommended, 'case',
      `До ${nbspMm(fit.limitMm)}, зазор ${nbspMm(fit.gapMm)}, ${fmtSigned(recommended.price - currentPrice)} к сборке`) :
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
    .sort((a, b) => a.price - b.price)
    .map(candidate => ({
      candidate, key,
      evaluated: evaluateBuild({ ...trial, [key]: candidate.id }, {}, new Set())
    })).find(({ evaluated }) => !evaluated.issues.some(item => ['conflict', 'unknown'].includes(item.level)));
  const pair = replacementFor(otherSlot) || replacementFor(slot);
  const twoChanges = pair && !alreadyInstalled && pair.key !== slot;
  const similarSlot = alreadyInstalled && pair ? pair.key : slot;
  const referenceId = similarSlot === slot ? part.id : state.build[similarSlot];
  const similarButton = `<button type="button" class="btn-ghost-link" data-act="find_similar_part" data-slot="${similarSlot}" data-id="${referenceId}">Показать похожие</button>`;

  let heading = keepUnits(issue.title);
  let lead = '';
  if (issue.id === 'cooler_height') {
    heading = `Кулер выше лимита на ${nbspMm(Math.abs(issue.gapMm))}`;
    lead = `Высота кулера — ${nbspMm(issue.partMm)}. Корпус рассчитан на кулер до ${nbspMm(issue.limitMm)}. Боковая стенка не закроется.`;
  } else if (issue.id === 'case_gpu_conflict') {
    heading = `Видеокарта длиннее лимита на ${nbspMm(Math.abs(issue.gapMm))}`;
    lead = `Длина видеокарты — ${nbspMm(issue.partMm)}. В корпус поместится карта до ${nbspMm(issue.limitMm)}.`;
  }

  if (modal.from === 'configurator') {
    const related = relevant.filter(item => item !== issue).map(item => section(item.title)).join('');
    const next = `<button class="btn${pair ? '' : ' btn-primary'}" data-act="filter_compat_slot" data-slot="${similarSlot}">${pair ? 'Другие варианты' : 'Показать совместимые'}</button>`;
    return statusPanel(modal, heading, related +
      `<div class="work-dialog-section"><strong>${pair ? 'Подходящая замена' : 'Другие модели'}</strong>${similarButton}</div>` +
      (pair ? proposalRow(pair.candidate, pair.key, `${fmtSigned(pair.evaluated.partsTotal - currentPrice)} к сборке`) :
        '<p>Проверьте совместимость остальных деталей после замены.</p>'),
      next + (pair ? `<button class="btn btn-primary" data-act="select_part" data-slot="${pair.key}" data-id="${pair.candidate.id}">${state.build[pair.key] ? 'Заменить' : 'Добавить'}</button>` : ''),
      lead);
  }
  const pairAction = twoChanges ? {
    act: 'apply_universal_fix',
    s1: slot,
    id1: part.id,
    s2: otherSlot,
    id2: pair.candidate.id,
    label: `Заменить две детали и выбрать ${shortPartName(part)} вместе с ${shortPartName(pair.candidate)}`
  } : undefined;
  return workDialog('Конфликт комплектующих', 'conflict', `
    <h3>${esc(heading)}</h3>
    ${lead ? `<p>${esc(keepUnits(lead))}</p>` : ''}
    ${relevant.filter(item => item !== issue).map(item => `<p>${esc(keepUnits(item.title))}</p>`).join('')}
    ${pair ? `
      <div class="work-dialog-section"><strong>${twoChanges ? 'Совместимая пара' : 'Подходящая замена'}</strong>${similarButton}</div>
      ${!twoChanges ? '' : proposalRow(part, slot, 'Выбранная модель', null)}
      ${proposalRow(pair.candidate, pair.key, `Устраняет конфликт. Изменение стоимости сборки: ${fmtSigned(pair.evaluated.partsTotal - currentPrice)}.`, pairAction)}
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

function renderCatalogOk({ slot, partId }) {
  const part = findPart(slot, partId);
  if (!part) return '';
  const trial = { ...state.build, [slot]: partId };
  const ev = evaluateBuild(trial, {}, new Set());
  const cpu = findPart('cpu', trial.cpu);
  const mb = findPart('mb', trial.mb);
  const cs = findPart('case', trial.case);
  const gpu = findPart('gpu', trial.gpu);
  const ram = findPart('ram', trial.ram);
  const cooler = findPart('cooler', trial.cooler);
  const psu = findPart('psu', trial.psu);
  const checks = [];
  let title = 'Деталь совместима';

  if (slot === 'case') {
    const matched = [];
    if (mb) {
      matched.push('плата');
      const format = mb.form.replace(/^Standard-/, '');
      checks.push(section(`${shortPartName(part)} поддерживает вашу плату ${format}`));
    }
    const gpuFit = window.measureGpuFit(gpu, part);
    if (gpu && gpuFit.length) {
      matched.push('видеокарта');
      checks.push(section(
        `Видеокарта помещается с запасом ${nbspMm(gpuFit.length.gapMm)}`,
        `Длина видеокарты: ${nbspMm(gpuFit.length.partMm)}. В корпус поместится карта до ${nbspMm(gpuFit.length.limitMm)}.`
      ));
    }
    if (gpu && gpuFit.thickness) {
      checks.push(section(
        `Запас по толщине видеокарты: ${nbspMm(gpuFit.thickness.gapMm)}`,
        `Толщина видеокарты: ${nbspMm(gpuFit.thickness.partMm)}. В корпус поместится карта до ${nbspMm(gpuFit.thickness.limitMm)}.`
      ));
    }
    const coolFit = window.measureCpuCooling(cooler, part);
    if (cooler && coolFit?.kind === 'air_height') {
      matched.push('кулер');
      checks.push(section(
        `Над кулером остаётся ${nbspMm(coolFit.gapMm)}`,
        `Высота кулера: ${nbspMm(coolFit.partMm)}. В корпус поместится кулер до ${nbspMm(coolFit.limitMm)}.`
      ));
    } else if (cooler && coolFit?.kind === 'radiator_thickness') {
      matched.push('охлаждение');
      checks.push(section(
        `Под радиатором остаётся ${nbspMm(coolFit.gapMm)}`,
        `Толщина радиатора с вентиляторами: ${nbspMm(coolFit.partMm)}. Лимит корпуса: ${nbspMm(coolFit.limitMm)}.`
      ));
    }
    if (psu && Number.isFinite(psu.psuDepthMm)) {
      if (Number.isFinite(part.maxPsuMm)) {
        checks.push(section(
          `Блок питания помещается с запасом ${nbspMm(part.maxPsuMm - psu.psuDepthMm)}`,
          `Глубина блока питания: ${nbspMm(psu.psuDepthMm)}. В корпус поместится БП до ${nbspMm(part.maxPsuMm)}.`
        ));
      } else {
        checks.push(section(
          `Глубина блока питания в сборке: ${nbspMm(psu.psuDepthMm)}`,
          `Типоразмер корпуса: ${part.formFactor}. Точный лимит длины БП в характеристиках корпуса не указан.`
        ));
      }
    }
    if (matched.length === 1) {
      title = `${matched[0][0].toUpperCase() + matched[0].slice(1)} подходит к корпусу`;
    } else if (matched.length > 1) {
      const joined = `${matched.slice(0, -1).join(', ')} и ${matched.at(-1)}`;
      title = `${joined[0].toUpperCase() + joined.slice(1)} подходят к корпусу`;
    }
  } else if (slot === 'gpu') {
    title = 'Видеокарта подходит к сборке';
    const gpuFit = window.measureGpuFit(part, cs);
    if (cs && gpuFit.length) {
      checks.push(section(
        `Видеокарта помещается с запасом ${nbspMm(gpuFit.length.gapMm)}`,
        `Длина видеокарты: ${nbspMm(gpuFit.length.partMm)}. В корпус ${shortPartName(cs)} поместится карта до ${nbspMm(gpuFit.length.limitMm)}.`
      ));
    }
    if (cs && gpuFit.thickness) {
      checks.push(section(
        `Запас по толщине: ${nbspMm(gpuFit.thickness.gapMm)}`,
        `Толщина видеокарты: ${nbspMm(gpuFit.thickness.partMm)}. Лимит корпуса: ${nbspMm(gpuFit.thickness.limitMm)}.`
      ));
    }
    if (psu) {
      checks.push(section(
        'Мощности блока питания хватает',
        `Расчётная нагрузка сборки: ~${ev.estWatts}\u00A0Вт. Выбранный БП рассчитан на ${psu.watt}\u00A0Вт.`
      ));
    }
  } else if (slot === 'cooler') {
    title = 'Охлаждение подходит к сборке';
    if (cpu) {
      checks.push(section(
        `Крепление подходит к сокету ${cpu.socket}`,
        `Процессор в сборке: ${shortPartName(cpu)}.`
      ));
    }
    const coolFit = window.measureCpuCooling(part, cs);
    if (cs && coolFit?.kind === 'air_height') {
      checks.push(section(
        `Над кулером остаётся ${nbspMm(coolFit.gapMm)}`,
        `Высота кулера: ${nbspMm(coolFit.partMm)}. В корпус ${shortPartName(cs)} поместится кулер до ${nbspMm(coolFit.limitMm)}.`
      ));
    } else if (cs && coolFit?.kind === 'radiator_thickness') {
      checks.push(section(
        `Под радиатором остаётся ${nbspMm(coolFit.gapMm)}`,
        `Толщина радиатора с вентиляторами: ${nbspMm(coolFit.partMm)}. Лимит корпуса: ${nbspMm(coolFit.limitMm)}.`
      ));
    }
    if (ram && Number.isFinite(ram.heightMm)) {
      checks.push(section(
        `Высота памяти в сборке: ${nbspMm(ram.heightMm)}`,
        `Память ${ram.ramType} подтверждена по характеристикам каталога.`
      ));
    }
  } else if (slot === 'mb') {
    title = 'Материнская плата подходит к сборке';
    if (cpu) checks.push(section(`Сокет ${part.socket} совпадает с процессором`, `Процессор: ${shortPartName(cpu)}.`));
    if (ram) checks.push(section(`Поддерживает память ${part.ramType}`, `В сборке выбрана память ${ram.ramType} объёмом ${ram.gb}\u00A0ГБ.`));
    if (cs) {
      const format = part.form.replace(/^Standard-/, '');
      checks.push(section(`Формат ${format} подходит к корпусу`, `Корпус ${shortPartName(cs)} поддерживает платы ${format}.`));
    }
  } else if (slot === 'cpu') {
    title = 'Процессор подходит к сборке';
    if (mb) checks.push(section(`Сокет ${part.socket} совпадает с материнской платой`, `Плата: ${shortPartName(mb)}.`));
    if (cooler) checks.push(section(`Кулер поддерживает сокет ${part.socket}`, `Кулер: ${shortPartName(cooler)}.`));
    if (psu) checks.push(section('Мощности блока питания хватает', `Расчётная нагрузка сборки: ~${ev.estWatts}\u00A0Вт при мощности БП ${psu.watt}\u00A0Вт.`));
  } else if (slot === 'ram') {
    title = 'Память подходит к сборке';
    if (mb) checks.push(section(`Тип памяти ${part.ramType} подходит к плате`, `Материнская плата: ${shortPartName(mb)}.`));
    if (Number.isFinite(part.heightMm)) {
      checks.push(section(
        `Высота модулей памяти: ${nbspMm(part.heightMm)}`,
        cooler && Number.isFinite(cooler.heightMm) ? `В сборке установлен кулер высотой ${nbspMm(cooler.heightMm)}.` : 'Размер подтверждён по характеристикам каталога.'
      ));
    }
  } else if (slot === 'psu') {
    title = 'Блок питания подходит к сборке';
    const reserveW = part.watt - ev.estWatts;
    const reservePct = ev.estWatts > 0 ? Math.round((part.watt - ev.estWatts) / ev.estWatts * 100) : 0;
    const reserveLine = ev.estWatts > 0 && reserveW > 0
      ? ` Запас мощности: +${reserveW}\u00A0Вт (+${reservePct}%).`
      : '';
    checks.push(section(
      `Мощности ${part.watt}\u00A0Вт хватает для сборки`,
      `Расчётная нагрузка выбранных комплектующих: ~${ev.estWatts}\u00A0Вт.${reserveLine}`
    ));
    if (Number.isFinite(part.psuDepthMm)) {
      checks.push(section(
        `Глубина блока питания: ${nbspMm(part.psuDepthMm)}`,
        cs ? `Корпус в сборке: ${shortPartName(cs)} (${cs.formFactor}).` : 'Стандартный формат ATX.'
      ));
    }
  } else if (slot === 'ssd' || slot === 'ssd2') {
    title = 'Накопитель подходит к сборке';
    if (mb) {
      checks.push(section(
        'Разъём совместим с материнской платой',
        `На плате ${shortPartName(mb)} предусмотрено слотов M.2: ${mb.m2Slots || 2}.`
      ));
    }
  }

  if (!checks.length) {
    if (ev.okChecks.length) {
      ev.okChecks.slice(0, 3).forEach(line => checks.push(section(line)));
    } else {
      checks.push(section(shortPartName(part), part.specs || 'По проверенным характеристикам конфликтов нет.'));
    }
  }

  return workDialog(title, 'ok', `
    <div class="catalog-status-content">${checks.join('')}</div>
    <div class="modal-foot">
      <button class="btn btn-primary" data-act="close_modal">Вернуться в каталог</button>
    </div>`);
}

// 672:23281. One source of status content, two presentation contexts.
function section(title, text = '') {
  return `<section><h3>${esc(keepUnits(title))}</h3>${text ? `<p>${esc(keepUnits(text))}</p>` : ''}</section>`;
}
function factRows(rows) {
  return `<dl class="status-facts">${rows.map(([name, value]) => `<div><dt>${esc(keepUnits(name))}</dt><dd>${esc(keepUnits(value))}</dd></div>`).join('')}</dl>`;
}
function sizeDetails(issue, name, limit) {
  return `<div><div class="status-meter"><span style="width:${Math.max(0, Math.min(100, issue.partMm / issue.limitMm * 100))}%"></span></div>${factRows([
    [name, nbspMm(issue.partMm)], [limit, nbspMm(issue.limitMm)], ['Запас', nbspMm(issue.gapMm)]
  ])}</div>`;
}
function statusPanel(d, title, body, actions = '', lead = '') {
  const [label] = slotLabels[d.type];
  const intro = `<div class="status-intro"><h3 id="status-subject">${esc(keepUnits(title))}</h3>${lead ? `<p>${esc(keepUnits(lead))}</p>` : ''}</div>`;
  if (d.from === 'catalog') return workDialog(label, d.type,
    `<div class="catalog-status-content">${intro}${body}</div>${actions ? `<div class="modal-foot">${actions}</div>` : ''}`);
  const dot = { conflict:'./home-assets/figma/e704f9c29dd9b71d.svg', manual:'./home-assets/figma/bb134ed362420597.svg', advice:'./home-assets/figma/ab9b96f099c49ff2.svg',
    check:'./home-assets/figma/2dfbceaea721b3f4.svg', unknown:'./home-assets/figma/2dfbceaea721b3f4.svg', ok:'./home-assets/figma/e90731f43b3c243f.svg' }[d.type];
  return `<div class="drawer-scrim" data-act="close_drawer_scrim">
    <section class="drawer" data-status-panel role="dialog" aria-modal="true" aria-labelledby="status-drawer-title status-subject">
      <header class="drawer-hdr">
        <h2 id="status-drawer-title"><img src="${dot}" alt="">${label}</h2>
        <button class="icon-btn" data-act="close_drawer" aria-label="Закрыть"><img src="./home-assets/figma/e9a511e94dff227c.svg" alt=""></button>
      </header>
      <div class="drawer-body" data-study-scroll>${intro}${body}</div>
      ${actions ? `<footer class="drawer-foot">${actions}</footer>` : ''}
    </section>
  </div>`;
}
function renderStatusDrawer(d) {
  const { type, issue, slot, partId } = d;
  if (type === 'conflict') return renderConflictDialog(d);
  if (issue?.checkType === 'tight_cooler' && slot === 'cooler' && d.from === 'catalog') {
    return statusPanel(d, `До стенки корпуса останется ${nbspMm(issue.gapMm)}`,
      sizeDetails(issue, 'Высота кулера', 'Максимальная высота в корпусе') +
      section('Что проверить', 'Если из-за высоких планок памяти придётся поднять вентилятор, проверьте высоту кулера вместе с вентилятором.'),
      `<button class="btn btn-primary" data-act="filter_compat_slot" data-slot="cooler">Показать совместимые</button>`);
  }
  if (issue?.checkType === 'tight_cooler') {
    return renderClearanceDialog({ ...d, caseId: slot === 'case' ? partId : state.build.case });
  }
  const slotGen = SLOT_GENITIVE[slot] || 'детали';
  const slotAcc = SLOT_ACCUSATIVE[slot] || 'деталь';
  const related = (d.issues || []).map(item => section(item.title || item.short)).join('');
  const compatible = `<button class="btn btn-primary" data-act="filter_compat_slot" data-slot="${slot}">Показать совместимые</button>`;
  if (issue?.checkType === 'tight') {
    const gap = issue.gapMm;
    return statusPanel(d, `До стенки корпуса останется ${nbspMm(gap)}`,
      sizeDetails(issue, 'Длина видеокарты', 'Максимальная длина в корпусе') +
      section('Что проверить', 'Передние вентиляторы и радиатор могут занимать место в корпусе. Измерьте расстояние от задней стенки до ближайшего препятствия.') +
      section('Сколько места нужно', `Для этой видеокарты нужно не меньше ${nbspMm(issue.partMm)} свободного места.`) + related, compatible);
  }
  if (issue?.checkType === 'radiator_clearance' && type === 'check') {
    const cooler = findPart('cooler', slot === 'cooler' ? (partId || state.build.cooler) : state.build.cooler);
    const fmtMm = cooler?.radiator?.formatMm || 240;
    return statusPanel(
      d,
      'Крепление радиатора только спереди',
      section('Что проверить', 'При установке радиатора спереди уменьшается свободная длина для видеокарты. Сверьте итоговый зазор с учётом толщины радиатора и вентиляторов.') + related,
      d.from === 'catalog'
        ? `<button class="btn btn-primary" data-act="close_modal">Вернуться к выбору ${slotGen}</button>`
        : `<button class="btn btn-primary" data-act="filter_compat_slot" data-slot="${slot}">Вернуться к выбору ${slotGen}</button>`,
      `Сверху в корпусе нет посадочных мест для радиатора ${nbspMm(fmtMm)}, но производитель указывает крепление спереди.`
    );
  }
  if (type === 'unknown') {
    const part = findPart(slot, partId || state.build[slot]);
    const mb = findPart('mb', state.build.mb);
    const cpu = findPart('cpu', state.build.cpu);
    const cooler = findPart('cooler', slot === 'cooler' ? (partId || state.build.cooler) : state.build.cooler);
    const ram = findPart('ram', slot === 'ram' ? (partId || state.build.ram) : state.build.ram);
    const isRam = slot === 'ram' || issue?.id === 'ram_height_null';
    const isRadClearance = issue?.id === 'radiator_clearance_unknown';
    const isRadMount = issue?.id === 'radiator_mount_unknown';

    const title = isRam
      ? 'Поместится ли память под кулером?'
      : (isRadClearance || isRadMount)
        ? 'Поместится ли радиатор СЖО в корпус?'
        : (issue?.title || 'Недостаточно данных для проверки');

    const checkedText = isRam
      ? (mb && ram
        ? `Тип памяти ${ram.ramType} совпадает с материнской платой${cooler && Number.isFinite(cooler.heightMm) ? `, высота выбранного кулера — ${nbspMm(cooler.heightMm)}` : ''}.`
        : cooler && Number.isFinite(cooler.heightMm)
          ? `Высота выбранного воздушного кулера по характеристикам — ${nbspMm(cooler.heightMm)}.`
          : 'Тип памяти совпадает с выбранной платформой.')
      : isRadClearance
        ? `Корпус поддерживает крепление радиатора ${nbspMm(cooler?.radiator?.formatMm || 240)}. Толщина радиатора с вентиляторами — ${nbspMm(issue.partMm)}.`
        : isRadMount
          ? `${cpu ? `Крепление СЖО подходит к сокету ${cpu.socket}. ` : ''}Формат радиатора — ${nbspMm(cooler?.radiator?.formatMm || 240)}${cooler?.radiator ? `, толщина с вентиляторами — ${nbspMm(cooler.radiator.thicknessMm + cooler.radiator.fanThicknessMm)}` : ''}.`
          : 'Основные параметры совместимости совпадают.';

    const unknownText = isRam
      ? `В карточке DNS не указана высота модулей памяти${ram ? ` (${shortPartName(ram)})` : ''}. Поэтому мы не знаем, поместятся ли планки под вентилятором кулера.`
      : isRadClearance
        ? 'В характеристиках корпуса не указан допустимый зазор под крышей для радиатора с вентиляторами. Поэтому мы не можем подтвердить, хватит ли места над платой и памятью.'
        : isRadMount
          ? `В характеристиках корпуса нет данных о поддержке радиатора ${nbspMm(cooler?.radiator?.formatMm || 240)} сверху. Поэтому мы не знаем, подойдут ли посадочные места.`
          : `${issue?.title || 'В характеристиках детали отсутствует один из габаритов.'} Поэтому совместимость по размерам не подтверждена.`;

    const whereText = isRam
      ? 'На сайте производителя памяти найдите высоту модулей в миллиметрах и сверьте её с допустимой высотой под вентилятором кулера.'
      : isRadClearance
        ? `В инструкции к корпусу найдите максимальную толщину СЖО сверху: для этой модели нужно не меньше ${nbspMm(issue.partMm)}.`
        : isRadMount
          ? `В инструкции к корпусу проверьте поддерживаемые форматы СЖО сверху или спереди (нужно крепление ${nbspMm(cooler?.radiator?.formatMm || 240)}).`
          : 'Сверьте размеры детали и свободное место в корпусе по инструкции производителя.';

    const keepId = partId || part?.id;
    const keep = keepId
      ? `<button class="btn" data-act="keep_without_check" data-slot="${slot}" data-id="${keepId}">${d.from === 'catalog' ? (state.build[slot] ? 'Заменить' : 'Добавить') : 'Оставить'} без проверки</button>`
      : '';
    const backBtn = d.from === 'catalog'
      ? `<button class="btn btn-primary" data-act="close_modal">Вернуться к выбору ${slotGen}</button>`
      : `<button class="btn btn-primary" data-act="filter_compat_slot" data-slot="${slot}">Вернуться к выбору ${slotGen}</button>`;

    return statusPanel(
      d,
      title,
      section('Что проверили', checkedText) +
      section('Что пока неизвестно', unknownText) +
      section('Где найти размер', whereText) + related,
      keep + backBtn
    );
  }
  if (type === 'manual') {
    const part = findPart(slot, partId || state.build[slot]);
    const cooler = findPart('cooler', state.build.cooler);
    const isRam = slot === 'ram' || (d.issues || []).some(item => item.id === 'ram_height_null');
    const radIssue = (d.issues || []).find(item => item.id === 'radiator_clearance_unknown' || item.id === 'radiator_mount_unknown');
    const partLabel = part ? shortPartName(part) : slotAcc;
    const lead = isRam
      ? `Вы решили оставить ${partLabel} вручную без полной проверки размеров: высота модулей памяти не указана в карточке DNS.`
      : radIssue
        ? `Вы решили оставить ${partLabel} вручную без полной проверки габаритов: допустимый зазор для радиатора в этом корпусе не указан.`
        : `Вы решили оставить ${partLabel} вручную без полной проверки габаритов по каталогу.`;
    const checkText = isRam
      ? `Найдите в характеристиках производителя высоту модулей памяти и сверьте её с зазором под вентилятором кулера${cooler?.heightMm ? ` (высота выбранного кулера — ${nbspMm(cooler.heightMm)})` : ''}.`
      : radIssue && part?.radiator
        ? `Проверьте по инструкции к корпусу поддержку радиатора ${nbspMm(part.radiator.formatMm)} и свободное место для толщины ${nbspMm(part.radiator.thicknessMm + part.radiator.fanThicknessMm)}.`
        : 'Сверьте размеры детали и свободное место в корпусе по инструкции производителя.';
    const extraRelated = (d.issues || [])
      .filter(item => item.level !== 'unknown' && item.level !== 'manual')
      .map(item => section(item.title || item.short)).join('');
    return statusPanel(
      d,
      `Вы оставили ${slotAcc} в сборке`,
      section('Что осталось проверить', checkText) +
      section('Что изменилось', 'Пока действует ваш ручной выбор, услуга «Сборка ПК DNS» недоступна. Комплектующие можно купить по отдельности.') +
      extraRelated,
      `<button class="btn btn-primary" data-act="filter_compat_slot" data-slot="${slot}">Вернуться к выбору ${slotGen}</button>`,
      lead
    );
  }

  const advice = issue?.adviceType || d.adviceType;
  if (advice === 'm2') {
    const mb = findPart('mb', state.build.mb);
    const ssd = findPart('ssd', slot === 'ssd' ? (partId || state.build.ssd) : state.build.ssd);
    const altSsd = ssd && d.from !== 'catalog' && (PARTS.ssd || [])
      .filter(item => item.id !== ssd.id && !item.hasHeatsink && item.gb >= (ssd.gb || 0) - 50)
      .sort((a, b) => Math.abs(a.gb - (ssd.gb || 1000)) - Math.abs(b.gb - (ssd.gb || 1000)) || a.price - b.price)[0];
    const lead = `На материнской плате${mb ? ` (${shortPartName(mb)})` : ''} и на выбранном накопителе уже есть собственные радиаторы. Сборка запустится, менять детали не обязательно.`;
    const body = section('Что изменится', 'Обычно используют один радиатор: штатный от материнской платы или комплектный на SSD. Если выбрать накопитель без собственного радиатора, штатную крышку слота M.2 не придётся снимать.') +
      section('Что можно сделать', 'Сверьте инструкцию материнской платы и накопителя перед установкой, либо выберите похожий SSD без радиатора.') +
      (altSsd ? (
        factRows([
          ['Текущий накопитель', fmt(ssd.price)],
          ['Ближайший SSD без радиатора', fmt(altSsd.price)],
          ['Разница для сборки', fmtSigned(altSsd.price - ssd.price)]
        ]) +
        `<div class="work-dialog-section"><strong>Вариант без радиатора</strong><button type="button" class="btn-ghost-link" data-act="find_similar_part" data-slot="ssd" data-id="${ssd.id}">Показать похожие SSD</button></div>` +
        proposalRow(altSsd, 'ssd', `${altSsd.gb}\u00A0ГБ, без радиатора, ${fmtSigned(altSsd.price - ssd.price)} к сборке`)
      ) : `<button type="button" class="btn-ghost-link drawer-inline-link" data-act="filter_compat_slot" data-slot="ssd">Посмотреть другие SSD в каталоге</button>`) + related;
    return statusPanel(
      d,
      'Два радиатора M.2',
      body,
      d.from === 'catalog' ? '<button class="btn btn-primary" data-act="close_modal">Вернуться в каталог</button>' : '',
      lead
    );
  }
  if (advice === 'fans') {
    const cs = findPart('case', slot === 'case' ? (partId || state.build.case) : state.build.case);
    const fan = state.build.case && !state.build.fans && d.from !== 'catalog' &&
      (PARTS.fans || []).find(item => item.fanMm === 120 || item.specs.includes('120 мм'));
    const lead = `Сборка запустится и без дополнительных вентиляторов, но ${cs?.fans === 0 ? 'в комплекте с этим корпусом вентиляторов нет' : 'одного комплектного вентилятора может не хватать для активного продува'} под нагрузкой.`;
    const body = section('Что изменится', 'Дополнительные вентиляторы улучшают циркуляцию воздуха в корпусе. Итоговая температура и уровень шума зависят от расположения и скорости вращения вентиляторов.') +
      (fan
        ? `<div class="work-dialog-section"><strong>Подходящий вариант</strong><button type="button" class="btn-ghost-link" data-act="filter_compat_slot" data-slot="fans">Все вентиляторы</button></div>` +
          proposalRow(fan, 'fans', `${fan.count ? `${fan.count}\u00A0шт., ` : ''}120\u00A0мм, +${fmt(fan.price)} к сборке`)
        : d.from === 'catalog'
          ? section('Что можно сделать', 'После сборки проверьте температуру процессора и видеокарты под нагрузкой и при необходимости добавьте корпусные вентиляторы.')
          : `<button type="button" class="btn-ghost-link drawer-inline-link" data-act="filter_compat_slot" data-slot="fans">Посмотреть вентиляторы в каталоге</button>`) + related;
    const actions = fan
      ? `<button class="btn btn-primary" data-act="select_part" data-slot="fans" data-id="${fan.id}">${fan.count > 1 ? 'Добавить вентиляторы' : 'Добавить вентилятор'}</button>`
      : d.from === 'catalog'
        ? '<button class="btn btn-primary" data-act="close_modal">Вернуться в каталог</button>'
        : '';
    return statusPanel(d, issue?.title || 'Совет по охлаждению корпуса', body, actions, lead);
  }
  if (advice === 'psu') {
    const psu = findPart('psu', slot === 'psu' ? (partId || state.build.psu) : state.build.psu);
    const ev = evaluateBuild({ ...state.build, ...(psu ? { psu: psu.id } : {}) }, {}, new Set());
    const altPsu = psu && d.from !== 'catalog' && (PARTS.psu || [])
      .filter(item => item.id !== psu.id && item.watt >= ev.estWatts + 120)
      .sort((a, b) => a.price - b.price)[0];
    const lead = 'Сборка запустится, но расчётная нагрузка системы близка к мощности выбранного блока питания.';
    const body = (psu ? factRows([
      ['Расчётная нагрузка сборки', `~${ev.estWatts}\u00A0Вт`],
      ['Мощность выбранного БП', `${psu.watt}\u00A0Вт`]
    ]) : '') +
      section('Что изменится', 'Блок питания с большим запасом мощности оставит резерв под пиковые скачки потребления и обновление видеокарты. На скорость работы в играх и программах запас мощности не влияет.') +
      (altPsu
        ? `<div class="work-dialog-section"><strong>Вариант с большим запасом</strong><button type="button" class="btn-ghost-link" data-act="filter_compat_slot" data-slot="psu">Показать другие БП</button></div>` +
          proposalRow(altPsu, 'psu', `${altPsu.watt}\u00A0Вт, ${fmtSigned(altPsu.price - psu.price)} к сборке`)
        : `<button type="button" class="btn-ghost-link drawer-inline-link" data-act="filter_compat_slot" data-slot="psu">Посмотреть другие блоки питания</button>`) + related;
    return statusPanel(
      d,
      issue?.title || 'Блок питания работает близко к пределу нагрузки',
      body,
      d.from === 'catalog' ? '<button class="btn btn-primary" data-act="close_modal">Вернуться в каталог</button>' : '',
      lead
    );
  }

  return statusPanel(
    d,
    issue?.title || 'Совет по сборке',
    section('Что можно сделать', 'Сверьте размеры, разъёмы и место установки с руководством комплектующих.') + related,
    d.from === 'catalog' ? '<button class="btn btn-primary" data-act="close_modal">Вернуться в каталог</button>' : type === 'check' ? compatible : '',
    'Сборка совместима, менять детали не обязательно.'
  );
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
                  <select class="input" aria-label="Бренд" id="all-filter-brand">${options([['all', 'Все бренды'], ...brands.map(brand => [brand, brand])], Array.isArray(c.brandFilter) ? (c.brandFilter.length === 1 ? c.brandFilter[0] : 'all') : (c.brandFilter || 'all'))}</select>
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
              ['all', 'Все модели'], ['ok_only', 'Совместимые'],
              ['issues_only', 'С замечаниями и конфликтами']
            ], c.onlyCompat ? 'ok_only' : (c.statusFilter === 'no_conflict' ? 'ok_only' : c.statusFilter))}</select></label>`)}
            ${isCase ? fieldset('cooling', `<label class="catalog-filter-check"><input id="all-filter-fans" type="checkbox" ${c.fansOnly ? 'checked' : ''}> Вентиляторы в комплекте</label>`) : ''}
            ${isCase ? fieldset('ports', check('usbC','Порты USB Type-C')) : ''}
          </form>
          <p class="all-filters-empty" hidden>Подходящих фильтров нет.</p>
        </div>
      </div>
    </section>
  </div>`;
}
