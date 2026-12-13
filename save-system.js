'use strict';

const SAVE_KEY = 'historySimV1';
const BACKUP_KEY = 'historySimBackup18';
const RECOVERY_KEY = 'historySimRecovery21';
const SCENARIO_KEY = 'historySimScenario23';
const MAX_SAVE_SIZE = 2 * 1024 * 1024;
let saveQueued = false;
let lastSavedRaw;
let lastCheckpointMonth;
let autoSaveError = false;

function object(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function requireSave(condition) {
  if (!condition) throw new Error('存档格式不兼容或已损坏');
}

function validRows(rows, required, optional = []) {
  return Array.isArray(rows) && rows.every(row => object(row)
    && required.every(key => Number.isFinite(row[key]))
    && optional.every(key => row[key] == null || Number.isFinite(row[key])));
}

function readSave(raw) {
  requireSave(typeof raw === 'string' && raw.length <= MAX_SAVE_SIZE);
  const data = JSON.parse(raw, (key, value) => {
    requireSave(!['__proto__', 'prototype', 'constructor'].includes(key));
    requireSave(typeof value !== 'number' || Number.isFinite(value));
    return value;
  });
  if (object(data) && Object.prototype.hasOwnProperty.call(data, 'format')) {
    requireSave(data.format === 'historical-simulator' && data.schema === 1);
  }
  const state = object(data) && Object.prototype.hasOwnProperty.call(data, 'format') ? data.state : data;
  requireSave(object(state) && typeof state.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(state.date));
  const date = new Date(state.date + 'T12:00:00Z');
  requireSave(Number.isFinite(+date) && date.toISOString().slice(0, 10) === state.date);
  requireSave(Number.isFinite(state.cash) && Number.isFinite(state.grain));
  requireSave(validRows(state.regions, ['pop', 'army', 'cash', 'grain', 'morale', 'land'],
    ['silk', 'order', 'births', 'deaths']) && state.regions.length === base.length);
  requireSave(validRows(state.foreign, ['power', 'relation', 'cash', 'army'], ['population', 'grain'])
    && state.foreign.length >= nations.length && state.foreign.length <= atlas.foreign.length);
  requireSave(validRows(state.orders, ['progress']) && Array.isArray(state.history));
  requireSave(state.people == null || validRows(state.people, ['ability', 'loyalty'], ['born', 'health', 'refDeath']));
  requireSave(state.armies == null || (validRows(state.armies, ['at', 'size'], ['left', 'total', 'supply', 'training'])
    && state.armies.every(army => Number.isInteger(army.at) && state.regions[army.at]
      && (army.to == null || (Number.isInteger(army.to) && state.regions[army.to]
        && army.total > 0 && Number.isFinite(army.left))))));
  requireSave(state.events == null || (Array.isArray(state.events) && state.events.every(event => object(event)
    && (event.region === null || (Number.isInteger(event.region) && state.regions[event.region])))));
  requireSave(state.wars == null || (Array.isArray(state.wars) && state.wars.every(index =>
    Number.isInteger(index) && state.foreign[index] && index < 8)));
  requireSave(state.seenEvents == null || Array.isArray(state.seenEvents));
  requireSave(state.tax == null || (object(state.tax)
    && ['rent', 'cloth', 'labor', 'market'].every(key => Number.isFinite(state.tax[key]))));
  requireSave(state.silk == null || Number.isFinite(state.silk));
  requireSave(state.report == null || (object(state.report) && ['inc', 'exp'].every(key => state.report[key] == null
    || (object(state.report[key]) && Object.values(state.report[key]).every(Number.isFinite)))));

  const textFields = [
    [state.regions, ['name', 'city', 'occupier', 'disaster']],
    [state.foreign, ['name', 'ruler', 'goal']],
    [state.people, ['name', 'job', 'group']],
    [state.armies, ['name']],
    [state.orders, ['text', 'type']],
    [state.events, ['id', 'date', 'title', 'detail']]
  ];
  for (const [rows, keys] of textFields) {
    for (const row of rows ?? []) requireSave(keys.every(key => row[key] == null || typeof row[key] === 'string'));
  }
  requireSave(state.regions.every(row => typeof row.name === 'string' && typeof row.city === 'string')
    && state.foreign.every(row => typeof row.name === 'string')
    && (state.people ?? []).every(row => typeof row.name === 'string'));
  requireSave(state.history.every(entry => typeof entry === 'string'));
  requireSave(state.ruler == null || typeof state.ruler === 'string');
  requireSave(state.sim21 == null || (object(state.sim21) && state.sim21.schema === 1));
  if (state.accounts22 != null) {
    const book = state.accounts22;
    requireSave(object(book) && typeof book.start === 'string' && Number.isSafeInteger(book.next)
      && Array.isArray(book.rows) && book.rows.every(row => object(row) && typeof row.date === 'string'
        && ['cash', 'grain', 'silk', 'population', 'debt'].includes(row.unit) && Number.isSafeInteger(row.account)
        && typeof row.item === 'string' && Number.isSafeInteger(row.delta)));
  }
  if (state.history22 != null) {
    const history = state.history22;
    requireSave(object(history) && [0, 10, 15].includes(history.system) && object(history.frontiers)
      && object(history.statuses) && Array.isArray(history.reforms) && history.reforms.every(row =>
        object(row) && Number.isInteger(row.region) && typeof row.name === 'string'));
  }
  if (state.work22 != null) {
    const desk = state.work22;
    requireSave(object(desk) && Number.isSafeInteger(desk.next) && Array.isArray(desk.items)
      && desk.items.every(row => object(row) && Number.isSafeInteger(row.id) && Number.isInteger(row.region)
        && state.regions[row.region] && Number.isSafeInteger(row.goal) && row.goal > 0 && Number.isSafeInteger(row.result)
        && Number.isSafeInteger(row.baseline) && row.baseline > 0 && Number.isSafeInteger(row.budget)
        && ['active', 'blocked', 'paused', 'ready', 'accepted', 'cancelled'].includes(row.status)
        && ['title', 'text', 'type', 'kind', 'bureau', 'manager', 'started'].every(key => typeof row[key] === 'string')
        && ['spent', 'rates'].every(field => object(row[field]) && ['cash', 'grain', 'silk']
          .every(key => Number.isFinite(row[field][key]) && row[field][key] >= 0))
        && (row.type !== 'project' || Object.hasOwn(TangSimulation.projects, row.kind))
        && Array.isArray(row.audit)));
  }
  if (state.court22 != null) {
    const sessions = state.court22;
    const session = value => object(value) && typeof value.date === 'string' && typeof value.emperor === 'string'
      && Array.isArray(value.rulings) && Array.isArray(value.remarks)
      && [...value.rulings, ...value.remarks].every(record => object(record) && typeof record.title === 'string');
    requireSave(object(sessions) && Number.isSafeInteger(sessions.next) && Array.isArray(sessions.sessions)
      && sessions.sessions.every(session) && (sessions.agenda == null || session(sessions.agenda)));
  }
  requireSave(TangScenarios23.valid(state));
  requireSave(state.world23 == null || TangWorld23.valid(state.world23, state.scenario.id));
  requireSave(state.foreign.every(row => row.active == null || typeof row.active === 'boolean'));
  for (const army of state.armies ?? []) army.to ??= null;
  return state;
}

function savedScenarioId() {
  const recent = localStorage.getItem(SCENARIO_KEY);
  return TangScenarios23.get(recent)?.id ?? TangScenarios23.defaultId;
}

function currentScenarioId() {
  if (activeGame()) return S.scenario?.id ?? TangScenarios23.defaultId;
  if (!$('setup').hidden) return $('scenario-year23').value;
  return savedScenarioId();
}

function slotKey(key, scenarioId) {
  return key + '.' + scenarioId;
}

function storedSave(key = SAVE_KEY, scenarioId = currentScenarioId()) {
  const raw = localStorage.getItem(slotKey(key, scenarioId));
  return raw ?? (scenarioId === TangScenarios23.defaultId ? localStorage.getItem(key) : null);
}

function syncScenario23() {
  const scenario = TangScenarios23.get($('scenario-year23').value);
  $('scenario-description23').textContent = scenario.note;
  try {
    $('scenario-resume23').disabled = !storedSave(SAVE_KEY, scenario.id);
  } catch {
    $('scenario-resume23').disabled = true;
  }
}

function syncContinueButton() {
  syncScenario23();
  try {
    $('continue-game').hidden = !storedSave();
  } catch {
    $('continue-game').hidden = true;
  }
}

function activeGame() {
  return Boolean(S && !$('game').hidden);
}

function rememberPreviousSave(raw = storedSave(), scenarioId = currentScenarioId()) {
  if (!raw) return;
  try {
    readSave(raw);
  } catch {
    return; // A damaged live slot must not replace a usable manual backup.
  }
  localStorage.setItem(slotKey(BACKUP_KEY, scenarioId), raw);
}

function persistGame({backup = false} = {}) {
  if (!activeGame()) return true;
  try {
    const raw = JSON.stringify(S);
    requireSave(raw.length <= MAX_SAVE_SIZE);
    const scenarioId = currentScenarioId();
    const previous = storedSave(SAVE_KEY, scenarioId);
    if (backup && raw !== previous) rememberPreviousSave(previous);
    if (raw !== lastSavedRaw || localStorage.getItem(slotKey(SAVE_KEY, scenarioId)) !== raw) {
      localStorage.setItem(slotKey(SAVE_KEY, scenarioId), raw);
    }
    localStorage.setItem(SCENARIO_KEY, scenarioId);
    const month = S.date.slice(0, 7);
    if (month !== lastCheckpointMonth && previous && previous !== raw) {
      try {
        if (readSave(previous).date.slice(0, 7) !== month) localStorage.setItem(slotKey(RECOVERY_KEY, scenarioId), previous);
      } catch {
        // A full storage quota or an invalid previous slot must not undo the active save.
      }
    }
    lastCheckpointMonth = month;
    lastSavedRaw = raw;
    autoSaveError = false;
    return true;
  } catch {
    return false;
  }
}

function save(manual = true) {
  if (manual) {
    const ok = persistGame({backup: true});
    alert(ok ? '存档成功' : '存档失败，请尝试导出备份。');
    return ok;
  }
  if (saveQueued || !preferences.autoSave) return;
  saveQueued = true;
  queueMicrotask(() => {
    saveQueued = false;
    if (preferences.autoSave && !persistGame() && !autoSaveError) {
      autoSaveError = true;
      announce('自动存档失败，请尝试导出备份。');
    }
  });
}

function load(scenarioId = currentScenarioId()) {
  const previous = S;
  const previousArmy = selectedArmy;
  try {
    const raw = storedSave(SAVE_KEY, scenarioId);
    if (!raw) return alert('没有可用存档。');
    S = readSave(raw);
    requireSave((S.scenario?.id ?? TangScenarios23.defaultId) === scenarioId);
    enter();
    localStorage.setItem(SCENARIO_KEY, scenarioId);
    lastSavedRaw = raw;
    lastCheckpointMonth = S.date.slice(0, 7);
  } catch {
    S = previous;
    selectedArmy = previousArmy;
    alert('无法读取当前存档。可在存档管理中恢复或导入备份。');
  }
}

function replaceSave(candidate) {
  const previous = S;
  const previousArmy = selectedArmy;
  try {
    S = candidate;
    upgrade();
  } finally {
    S = previous;
    selectedArmy = previousArmy;
  }
  const raw = JSON.stringify(candidate);
  requireSave(raw.length <= MAX_SAVE_SIZE);
  // Prefer the in-memory session when importing over a game that has unsaved turns.
  const scenarioId = candidate.scenario.id;
  if (activeGame() && currentScenarioId() !== scenarioId && !persistGame()) {
    throw new Error('无法保存当前剧本。');
  }
  const recovery = activeGame() && currentScenarioId() === scenarioId
    ? JSON.stringify(S) : storedSave(SAVE_KEY, scenarioId);
  let validRecovery = false;
  if (recovery) {
    try {
      readSave(recovery);
      validRecovery = true;
    } catch {
      // Keep an existing backup if the current slot is damaged.
    }
  }
  if (validRecovery) rememberPreviousSave(recovery, scenarioId);
  localStorage.setItem(slotKey(SAVE_KEY, scenarioId), raw);
  closeSettings();
  load(scenarioId);
}

function exportSave(key = SAVE_KEY) {
  try {
    const raw = key === SAVE_KEY && activeGame() ? JSON.stringify(S) : storedSave(key);
    if (!raw) return announce('暂无可导出的存档。');
    const payload = JSON.stringify({format: 'historical-simulator', schema: 1, state: readSave(raw)});
    requireSave(payload.length <= MAX_SAVE_SIZE);
    const filename = '历史模拟器-存档-' + new Date().toISOString().slice(0, 10) + '.json';
    if (nativeGame?.exportSave) return nativeGame.exportSave(filename, payload);
    const url = URL.createObjectURL(new Blob([payload], {type: 'application/json'}));
    const link = Object.assign(document.createElement('a'), {href: url, download: filename});
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    announce('已导出存档。');
  } catch {
    announce('导出失败，存档已损坏或超出大小限制。');
  }
}

function importSave() {
  const input = Object.assign(document.createElement('input'), {type: 'file', accept: '.json,application/json'});
  input.addEventListener('change', async () => {
    const file = input.files[0];
    if (!file) return;
    try {
      requireSave(file.size <= MAX_SAVE_SIZE);
      const state = readSave(await file.text());
      const scenario = TangScenarios23.get(state.scenario?.id ?? TangScenarios23.defaultId);
      if (await confirmGame21('导入此存档并替换对应剧本的存档？ ' + scenario.name)) replaceSave(state);
    } catch (error) {
      announce('导入失败。' + error.message);
    }
  }, {once: true});
  input.click();
}

async function restoreBackup(key = BACKUP_KEY) {
  try {
    const raw = storedSave(key);
    if (!raw) return announce('暂无可恢复的备份。');
    const state = readSave(raw);
    if (await confirmGame21('恢复备份并替换当前游戏？')) replaceSave(state);
  } catch (error) {
    announce('恢复失败。' + error.message);
  }
}

function createBackup() {
  try {
    const raw = activeGame() ? JSON.stringify(S) : storedSave();
    if (!raw) return announce('暂无可备份的存档。');
    readSave(raw);
    rememberPreviousSave(raw);
    announce('已创建本地备份。');
  } catch {
    announce('创建备份失败，请尝试导出到文件。');
  }
}

async function leaveGame() {
  if (!await confirmGame21('返回主菜单？')) return;
  if (activeGame() && await confirmGame21('是否保存当前游戏？') && !persistGame({backup: true})) {
    alert('存档失败，游戏仍保持打开。');
    return;
  }
  S = undefined;
  show('menu');
}
