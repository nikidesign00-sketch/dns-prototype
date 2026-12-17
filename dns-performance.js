const comparisonGames = [
  ['cyberpunk', 'Cyberpunk 2077'], ['bg3', 'Baldur’s Gate 3'], ['cs2', 'Counter-Strike 2'],
  ['alanwake', 'Alan Wake 2'], ['rdr2', 'Red Dead Redemption 2'], ['fortnite', 'Fortnite']
];
const comparisonScenes = [['classroom', 'Classroom'], ['junkshop', 'Junkshop'], ['monster', 'Monster']];
// Условная группировка сцен для выбора нагрузки в прототипе.
const sceneLevels = { monster: 'Простая сцена', classroom: 'Средняя сложность', junkshop: 'Сложная сцена' };
const comparisonGpu = { lowfit: 'RTX 3050', eco: 'RTX 5060', opt: 'RTX 5060 Ti', pro: 'RTX 5070' };
const comparisonResolutions = [['Full HD', 'Full HD (1920 × 1080)'], ['2K (1440p)', '2K (2560 × 1440)'], ['4K', '4K (3840 × 2160)']];
const comparisonSettings = [['medium', 'Средняя'], ['high', 'Высокая'], ['ultra', 'Ультра']];

// Согласованные тестовые значения 678:23515. Прежняя ветка RTX 3050 — 347:12245.
const comparisonFps = { lowfit: 32, eco: 60, opt: 71, pro: 97 };
// lowfit — демонстрационные числа. Остальные — Blender Open Data, снимок 12.12.2026, медианы по GPU и сценам.
const comparisonBlender = {
  classroom: { lowfit: 490, eco: 984, opt: 1133, pro: 1562 },
  junkshop: { lowfit: 470, eco: 963, opt: 1131, pro: 1696 },
  monster: { lowfit: 845, eco: 1725, opt: 2033, pro: 2895 }
};
const integerFormat = new Intl.NumberFormat('ru-RU');

function comparisonImage(id) {
  return `./home-assets/performance/${id}.${id === 'classroom' ? 'png' : 'jpg'}`;
}

function fpsMultipliers(game, resolution, quality = 'high') {
  const scene = { cyberpunk: 1, bg3: 1.32, cs2: 3.2, alanwake: .78, rdr2: 1.18, fortnite: 1.54 };
  const pixels = { 'Full HD': 1.45, '2K (1440p)': 1, '4K': .56 };
  const detail = { medium: 1.24, high: 1, ultra: .8 };
  return (scene[game] ?? 1) * (pixels[resolution] ?? 1) * (detail[quality] ?? 1);
}

function fpsForScenario(preset, game, resolution, quality = 'high') {
  // D-014. Коэффициенты для ЮТ, не результаты замеров.
  const value = comparisonFps[preset] * fpsMultipliers(game, resolution, quality);
  return Number.isFinite(value) ? Math.round(value) : null;
}

function exactPresetForGpu(gpu) {
  if (!gpu) return null;
  return Object.keys(PRESET_BUILDS).find(key => PRESET_BUILDS[key].parts.gpu === gpu.id) || null;
}

function gpuScenarioFps(gpu, presetFallback, game, resolution, quality = 'high') {
  const exact = exactPresetForGpu(gpu);
  if (exact) return fpsForScenario(exact, game, resolution, quality);
  if (gpu && Number.isFinite(gpu.fps2k) && gpu.fps2k > 0) {
    const base2k = comparisonFps.eco * (gpu.fps2k / 76);
    return Math.round(base2k * fpsMultipliers(game, resolution, quality));
  }
  return fpsForScenario(presetFallback, game, resolution, quality);
}

function gpuSceneBlender(gpu, presetFallback, scene) {
  const exact = exactPresetForGpu(gpu);
  if (exact) return comparisonBlender[scene]?.[exact] ?? null;
  if (gpu && Number.isFinite(gpu.blender) && gpu.blender > 0 && comparisonBlender[scene]?.eco) {
    return Math.round(comparisonBlender[scene].eco * (gpu.blender / 2350));
  }
  return comparisonBlender[scene]?.[presetFallback] ?? null;
}

function defaultPerformance() {
  return { game: 'cyberpunk', scene: 'classroom', resolution: state.brief.gameRes, quality: 'high' };
}

function setPerformanceOption(field, value) {
  state.modal[field] = value;
  if (state.modal.inBuild) state.performance[field] = value;
}

function renderPerformanceDialog(modal) {
  const { preset, keys, tab, game, scene, resolution, quality, offset } = modal;
  const games = tab === 'games';
  const cards = games ? comparisonGames.slice(offset, offset + 5) : comparisonScenes;
  const activeCard = games ? game : scene;
  const rows = keys.map(key => ({
    key, label: comparisonGpu[key], price: evaluateBuild(PRESET_BUILDS[key].parts, null, new Set()).totalWithService,
    value: games ? fpsForScenario(key, game, resolution, quality) : comparisonBlender[scene][key] ?? null,
    isCurrentBuild: false
  }));
  let customGpuUsed = false;
  if (modal.inBuild) {
    const current = rows.find(row => row.key === preset);
    const build = evaluateBuild(state.build);
    if (current) {
      current.price = build.totalWithService;
      current.isCurrentBuild = true;
      current.label = build.gpu?.name.match(/(?:RTX|GTX|RX)\s*\d+(?:\s*(?:Ti|XT|SUPER))?/i)?.[0] || 'Ваша сборка';
      if (build.gpu && !exactPresetForGpu(build.gpu)) {
        customGpuUsed = true;
        current.value = games
          ? gpuScenarioFps(build.gpu, preset, game, resolution, quality)
          : gpuSceneBlender(build.gpu, preset, scene);
      }
    }
  }
  const max = Math.max(1, ...rows.map(row => row.value ?? 0));
  const index = rows.findIndex(row => row.key === preset);
  const selected = rows[index];
  const neighbor = rows[index === 0 ? 1 : index - 1];
  let comparison = 'Для этой пары сборок нет сопоставимых данных.';
  if (selected.value !== null && neighbor.value !== null) {
    const difference = selected.value - neighbor.value;
    const relative = Math.round(difference / neighbor.value * 100);
    comparison = games
      ? `У ${selected.label} на ${Math.abs(difference)} FPS ${difference >= 0 ? 'больше' : 'меньше'}, чем у ${neighbor.label}.`
      : `У ${selected.label} скорость рендера на ${Math.abs(relative)}% ${relative >= 0 ? 'выше' : 'ниже'}, чем у ${neighbor.label}.`;
  }
  const priceDelta = selected.price - neighbor.price;
  const priceSubject = modal.inBuild ? 'Ваша сборка' : 'Сборка';
  const priceCompare = priceDelta === 0
    ? 'Цена одинаковая'
    : `${priceSubject} ${priceDelta > 0 ? 'дороже' : 'дешевле'} на ${fmt(Math.abs(priceDelta))}`;
  const hasRtx3050 = rows.some(row => row.label === 'RTX 3050');
  const options = (values, active) => values.map(([key, title]) =>
    `<option value="${key}" ${key === active ? 'selected' : ''}>${title}</option>`).join('');

  return `
    <div class="scrim perf-scrim" data-act="close_modal_scrim">
      <section class="modal performance-modal" role="dialog" aria-modal="true" aria-labelledby="performance-title">
        <header class="perf-dialog-head">
          <h2 id="performance-title">Производительность сборок</h2>
          <button class="icon-btn" data-act="close_modal" aria-label="Закрыть">${uiSvg('close', 18)}</button>
        </header>
        <div class="perf-dialog-body">
          <div class="perf-tabs" role="tablist" aria-label="Режим проверки">
            <button type="button" role="tab" id="perf-games-tab" aria-controls="perf-tab-content" aria-selected="${games}" data-act="comparison_tab" data-id="games">Игры</button>
            <button type="button" role="tab" id="perf-blender-tab" aria-controls="perf-tab-content" aria-selected="${!games}" data-act="comparison_tab" data-id="blender">Рендер в Blender</button>
          </div>
          <div id="perf-tab-content" role="tabpanel" aria-labelledby="perf-${tab}-tab">
            <div class="perf-picks ${games ? 'perf-picks-games' : ''}">
              ${cards.map(([id, title]) => `<button class="perf-pick" data-act="comparison_pick" data-id="${id}" aria-pressed="${id === activeCard}">
                <span class="perf-pick-art"><img src="${comparisonImage(id)}" alt=""></span><span>${title}${!games && modal.inBuild ? `<small class="scene-level">${sceneLevels[id]}</small>` : ''}</span>
              </button>`).join('')}
              ${games ? `<button class="perf-carousel" data-act="comparison_carousel" aria-label="${offset ? 'Предыдущая игра' : 'Следующая игра'}">${uiSvg(offset ? 'left' : 'right', 20)}</button>` : ''}
            </div>
            <div class="perf-settings">
              ${games ? `<label>Разрешение: <select id="comparison-resolution">${options(comparisonResolutions, resolution)}</select></label>
                <label>Графика: <select id="comparison-quality">${options(comparisonSettings, quality)}</select></label>`
                : '<span>Blender 4.5.0, Cycles, OptiX, Windows</span>'}
            </div>
            <div class="perf-results-head"><h3>${games ? 'Средний FPS' : 'Скорость рендера'}</h3>
              <span>${games ? comparisonGames.find(([id]) => id === game)[1] : 'Сэмплов в минуту'}</span>
            </div>
            <ul class="perf-bars" aria-label="${games ? 'Сравнение FPS' : 'Сравнение скорости рендера'}">
              ${rows.map(row => `<li class="perf-bar-row ${row.key === preset ? 'is-selected' : ''}" ${row.key === preset ? 'aria-current="true"' : ''}>
                <span><strong>${row.label}${row.isCurrentBuild ? '<em class="perf-own-badge">Ваша сборка</em>' : ''}</strong><small>${fmt(row.price)}</small></span>
                <span class="perf-track" aria-hidden="true">${row.value !== null ? `<span style="width:${row.value / max * 100}%"></span>` : ''}</span>
                <strong class="perf-value">${row.value === null ? '<small>Нет данных</small>' : games ? `≈ ${row.value} FPS` : integerFormat.format(row.value)}</strong>
              </li>`).join('')}
            </ul>
            <div class="perf-explainer"><strong>${comparison}</strong><span>${priceCompare}</span></div>
            ${games ? '' : `<div class="perf-method">${customGpuUsed
              ? 'Для выбранной видеокарты показан расчётный ориентир. Чем больше сэмплов в минуту, тем быстрее рендер.'
              : hasRtx3050
                ? 'Для RTX 3050 показан условный результат. Чем больше сэмплов в минуту, тем быстрее рендер.'
                : 'Медиана по каждой видеокарте. Чем больше сэмплов в минуту, тем быстрее рендер. <a href="https://opendata.blender.org/" target="_blank" rel="noopener noreferrer">Blender Open Data</a>'}</div>`}
          </div>
        </div>
      </section>
    </div>`;
}
