'use strict';

const names = ['event_id', 'time', 'elapsed_ms', 'session_id', 'task_id', 'attempt_id', 'version', 'screen', 'surface',
  'visit_id', 'action', 'viewport_w', 'viewport_h', 'region_w', 'region_h', 'x', 'y', 'content_h', 'depth_pct'];
const numberNames = ['elapsed_ms', 'viewport_w', 'viewport_h', 'region_w', 'region_h', 'x', 'y', 'content_h', 'depth_pct'];
const files = document.getElementById('files');
const groupPicker = document.getElementById('group');
const taskPicker = document.getElementById('task');
const message = document.getElementById('message');
let groups = new Map();

function parse(text) {
  const clean = text.replace(/^\uFEFF/, '');
  const lines = clean.replace(/(?:\r?\n)+$/, '').split(/\r?\n/);
  const delimiter = lines[0].includes('\t') ? '\t' : ',';
  const columns = lines.shift().split(delimiter);
  if (columns.join(',') !== names.join(',')) throw new Error('В файле нет столбцов журнала DNS.');
  return lines.filter(Boolean).flatMap(line => {
    // Собственный экспорт записывает только перечисления, время, UUID и числа.
    const values = line.split(delimiter).map(value => value.replace(/^"(.*)"$/, '$1'));
    if (values.length !== names.length) return [];
    const row = Object.fromEntries(columns.map((name, i) => [name, values[i]]));
    const validKeys = ['event_id', 'session_id', 'attempt_id', 'visit_id'].every(key => !row[key] || /^[a-f0-9-]{36}$/i.test(row[key]));
    if (!row.event_id || !validKeys || !/^DNS-0[1-3]$/.test(row.task_id) || !Number.isFinite(Date.parse(row.time))) return [];
    for (const k of numberNames) row[k] = /^\d+$/.test(row[k]) ? Number(row[k]) : null;
    return [row];
  });
}

function collect(items, toKey) {
  const groups = new Map();
  for (const item of items) {
    const key = toKey(item);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  return groups;
}

function tableRow(values, header = false) {
  const row = document.createElement('tr');
  for (const [index, value] of values.entries()) {
    const cell = document.createElement(index === 0 && header ? 'th' : 'td');
    cell.textContent = value;
    row.append(cell);
  }
  return row;
}

const integer = new Intl.NumberFormat('ru-RU');
const decimal = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function reportTasks(rows) {
  const body = document.getElementById('metrics');
  const results = [];
  for (const group of collect(rows, row => [row.version, row.task_id].join(' ')).values()) {
    const attempts = [...collect(group, row => row.attempt_id).values()].filter(items => items.some(row => row.action === 'task_start'));
    const successes = attempts.map(items => items.find(row => row.action === 'task_success')).filter(Boolean);
    const assisted = attempts.filter(items => items.some(row => row.action === 'task_assisted')).length;
    const stops = new Map();
    for (const attempt of attempts) {
      if (attempt.some(row => row.action === 'task_success' || row.action === 'task_assisted')) continue;
      const last = attempt.find(row => row.action === 'task_stop') ||
        attempt.filter(row => row.action !== 'task_start' && row.action !== 'scroll_depth').at(-1) || attempt.at(-1);
      const position = `${last.screen} / ${last.surface}`;
      stops.set(position, (stops.get(position) || 0) + 1);
    }
    const backs = group.filter(row => row.action === 'quiz_back').length;
    const rate = attempts.length ? `${decimal.format(successes.length / attempts.length * 100)}% (${successes.length}/${attempts.length})` : '—';
    const duration = successes.length ? `${decimal.format(median(successes.map(row => row.elapsed_ms)) / 1000)} с` : '—';
    results.push(tableRow([group[0].version, group[0].task_id, rate, assisted, duration, backs,
      [...stops.entries()].sort((a, b) => b[1] - a[1]).map(([place, count]) => `${place}: ${count}`).join(', ') || '—']));
  }
  body.replaceChildren(...results);
}

function drawClicks(rows) {
  const points = rows.filter(row => row.action === 'click' && row.x !== null && row.y !== null && row.region_w > 0);
  const regionW = Math.min(8000, Math.max(1, ...rows.map(row => row.region_w || 0)));
  const contentH = Math.min(100000, Math.max(1, ...rows.map(row => row.content_h || 0)));
  const canvas = document.getElementById('clicks');
  const scale = Math.min(500 / regionW, 6000 / contentH);
  canvas.width = Math.max(1, Math.round(regionW * scale));
  canvas.height = Math.max(140, Math.round(contentH * scale));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#eaf0f6';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#ccd8e5';
  ctx.lineWidth = 1;
  for (let y = 0; y < canvas.height; y += Math.max(32, 200 * scale)) {
    ctx.beginPath();
    ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    ctx.fillStyle = '#435870';
    ctx.fillText(`${Math.round(y / scale)} px`, 5, y + 12);
  }
  const bins = collect(points, row => `${Math.round(row.x / 16)}/${Math.round(row.y / 16)}`);
  for (const bin of bins.values()) {
    const count = bin.length;
    const { x, y } = bin[0];
    const radius = Math.max(8, Math.min(36, 8 + Math.sqrt(count) * 4));
    const gradient = ctx.createRadialGradient(x * scale, y * scale, 0, x * scale, y * scale, radius);
    gradient.addColorStop(0, `rgba(205, 43, 35, ${Math.min(0.9, 0.53 + count / 12)})`);
    gradient.addColorStop(0.45, 'rgba(248, 103, 26, 0.45)');
    gradient.addColorStop(1, 'rgba(255, 188, 60, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(x * scale - radius, y * scale - radius, radius * 2, radius * 2);
    ctx.fillStyle = '#732e34';
    ctx.beginPath(); ctx.arc(x * scale, y * scale, 2, 0, Math.PI * 2); ctx.fill();
  }
  document.getElementById('click-caption').textContent = points.length
    ? `Кликов: ${integer.format(points.length)}. Координаты отсчитаны от начала области. Цвет усиливается в местах повторных кликов.`
    : 'В этой области пока нет кликов.';
}

function drawDepth(rows) {
  const visits = collect(rows.filter(row => row.action === 'scroll_depth' && row.depth_pct !== null), row => row.visit_id);
  const maximums = [...visits.values()].map(samples => Math.max(...samples.map(row => row.depth_pct)));
  const canvas = document.getElementById('depth');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = '14px system-ui';
  const counts = [25, 50, 75, 100].map(level => [level, maximums.filter(depth => depth >= level).length]);
  for (const [index, [level, count]] of counts.entries()) {
    const y = 20 + index * 54;
    const ratio = maximums.length ? count / maximums.length : 0;
    ctx.fillStyle = '#233447';
    ctx.fillText(`${level}%`, 8, y + 18);
    ctx.fillStyle = '#d6dfe8';
    ctx.fillRect(56, y + 4, 246, 20);
    ctx.fillStyle = '#0d61af';
    ctx.fillRect(56, y + 4, ratio * 246, 20);
    ctx.fillStyle = '#233447';
    ctx.fillText(maximums.length ? `${decimal.format(ratio * 100)}%` : '—', 314, y + 18);
  }
  document.getElementById('depth-summary').replaceChildren(...(maximums.length
    ? counts.map(([level, count]) => tableRow([`Дошли до ${level}%`, `${count} из ${maximums.length}`], true)) : []));
  document.getElementById('depth-caption').textContent = maximums.length
    ? `${maximums.length} посещений. Учтена самая глубокая видимая точка на каждом посещении, включая первый экран без прокрутки.`
    : 'Для этой области глубина прокрутки не записана.';
}

function drawGroup() {
  const rows = (groups.get(groupPicker.value) || []).filter(row => !taskPicker.value || row.task_id === taskPicker.value);
  drawClicks(rows);
  drawDepth(rows);
  const journal = rows.filter(row => row.action !== 'scroll_depth');
  document.getElementById('journal').replaceChildren(...journal.slice(-300).map(row =>
    tableRow([row.time, row.screen, row.surface, row.action, row.task_id, row.x === null ? '—' : `${row.x}, ${row.y}`])));
  document.getElementById('journal-count').textContent =
    `Показано ${Math.min(300, journal.length)} из ${journal.length} строк выбранной области. Полный журнал сохранён в выгрузке.`;
}

files.addEventListener('change', async () => {
  const parsed = await Promise.allSettled([...files.files].map(async file => parse(await file.text())));
  const failed = parsed.filter(result => result.status === 'rejected').length;
  const rows = [...new Map(parsed.flatMap(result => (result.value || []).map(row => [row.event_id, row]))).values()];
  rows.sort((a, b) => a.time.localeCompare(b.time));
  document.getElementById('report').hidden = rows.length === 0;
  message.textContent = `Событий: ${integer.format(rows.length)}. Сессий: ${new Set(rows.map(row => row.session_id)).size}.${failed ? ` Ошибка формата в файлах: ${failed}.` : ''}`;
  if (!rows.length) return;
  groups = collect(rows, row => [row.version, row.screen, row.surface, `${row.viewport_w}×${row.viewport_h}`].join(' / '));
  groupPicker.replaceChildren(...[...groups.keys()].sort().map(key => new Option(key, key)));
  taskPicker.replaceChildren(new Option('Все задания', ''), ...[...new Set(rows.map(row => row.task_id))].sort().map(id => new Option(id, id)));
  reportTasks(rows);
  drawGroup();
});
groupPicker.addEventListener('change', drawGroup);
taskPicker.addEventListener('change', drawGroup);
