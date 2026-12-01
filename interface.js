'use strict';

const APP_VERSION = '2.1';
const SETTINGS_KEY = 'historySimSettings20';
const WEB_SITE = 'https://zzh66612345-cmyk.github.io/historical-simulator1/';
const APK_RELEASE = 'https://github.com/zzh66612345-cmyk/historical-simulator1/releases/latest';
const nativeGame = window.NativeGame;
const defaults = Object.freeze({
  difficulty: '困难', autoSave: true, step: '3', scale: 100, animation: true,
  detail: 'full', fullscreen: true, mute: false, volume: 65, sound: true,
  advisor: true, autoUpdate: true
});
const choices = {
  difficulty: ['普通', '困难', '极难'], step: ['day', 'decad', '1', '3', '6', '12'], detail: ['full', 'low']
};
const preferences = {...defaults};
try {
  const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
  for (const [key, fallback] of Object.entries(defaults)) {
    const value = saved?.[key];
    if (choices[key]?.includes(value) || typeof fallback === 'boolean' && typeof value === 'boolean') {
      preferences[key] = value;
    } else if (typeof fallback === 'number' && typeof value === 'number' && Number.isFinite(value)) {
      preferences[key] = key === 'scale' ? clamp(value, 80, 150) : clamp(value, 0, 100);
    }
  }
} catch {
  // Defaults also recover from damaged preferences.
}

const message = Object.assign(document.createElement('output'), {id: 'game-message', hidden: true});
message.setAttribute('role', 'status');
document.body.append(message);
let messageTimer;
let settingsDialog;
let audio;
let installPrompt;
let webUpdate = '';
let checking = false;
let updateMessage = '';
let updateTimer;

function announce(text) {
  const status = $('settings-status');
  if (status) {
    status.textContent = text;
    return;
  }
  clearTimeout(messageTimer);
  message.textContent = text;
  message.hidden = false;
  messageTimer = setTimeout(() => { message.hidden = true; }, 4500);
}

function applyPreferences(key) {
  const root = document.documentElement;
  root.style.setProperty('--interface-scale', preferences.scale / 100);
  root.classList.toggle('reduced-motion', !preferences.animation);
  root.classList.toggle('native-game', Boolean(nativeGame));
  if (!key || key === 'difficulty') $('difficulty').value = preferences.difficulty;
  if (!key || key === 'step') $('step').value = preferences.step;
  $('advisor-action').hidden = !preferences.advisor;
  if (!key || key === 'fullscreen') nativeGame?.setFullscreen?.(preferences.fullscreen);
  syncChoices21();
}

function setPreference(key, value) {
  preferences[key] = value;
  applyPreferences(key);
  if (key === 'detail' && activeGame()) draw();
  if (key === 'autoSave' && value) save(false);
  if (key === 'autoUpdate') scheduleUpdate();
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(preferences));
  } catch {
    announce('设置已应用，当前设备无法永久保存。');
  }
}

async function fullScreen() {
  if (nativeGame?.setFullscreen) {
    setPreference('fullscreen', !preferences.fullscreen);
    if ($('settings-fullscreen')) $('settings-fullscreen').checked = preferences.fullscreen;
    return;
  }
  try {
    if (document.fullscreenElement) {
      screen.orientation?.unlock?.();
      await document.exitFullscreen();
    } else {
      if (!document.documentElement.requestFullscreen) throw new Error();
      await document.documentElement.requestFullscreen();
      await screen.orientation?.lock?.('landscape').catch(() => {});
    }
  } catch {
    announce('当前浏览器无法切换全屏。可手动旋转设备使用横屏。');
  }
}

function tone(preview = false) {
  if (preferences.mute || preferences.volume === 0 || (!preview && !preferences.sound)) return false;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return false;
  try {
    audio ??= new Audio();
    audio.resume().catch(() => {});
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    const time = audio.currentTime;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(preferences.volume / 500, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.13);
    oscillator.frequency.setValueAtTime(preview ? 523 : 392, time);
    oscillator.frequency.setValueAtTime(preview ? 659 : 523, time + 0.06);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(time);
    oscillator.stop(time + 0.14);
    return true;
  } catch {
    return false;
  }
}

function showAdvisor() {
  if (!activeGame()) return announce('进入游戏后，军师将根据本局局势给出建议。');
  const tips = [];
  const urgentEvents = S.events.filter(event => !event.done).length;
  if (urgentEvents) tips.push('有 ' + urgentEvents + ' 件待决事项，请先查看天下事件。');
  const weakArmy = S.armies.find(army => army.supply < 55);
  if (weakArmy) tips.push(weakArmy.name + '补给低于 55，建议打开军事面板补给。');
  if (S.cash < 50000) tips.push('国库存款偏低，建议查看财政总账再拨款。');
  if (S.grain < 50000) tips.push('中央粮储偏低，可考虑粮仓或赈灾诏令。');
  if (S.foreign.some(nation => nation.relation < -60)) tips.push('边疆关系紧张，可在外交面板考虑遣使。');
  if (!tips.length) tips.push('当前局势平稳，可查看财政和史册后推进下一回合。');
  closeSettings();
  panel('军师建议', '<ul>' + tips.map(tip => '<li>' + esc(tip) + '</li>').join('') + '</ul>');
}

async function quit() {
  if (nativeGame?.requestExit) {
    nativeGame.requestExit();
    return;
  }
  if (!await confirmGame21('退出当前游戏？')) return;
  if (activeGame() && await confirmGame21('是否保存当前游戏？') && !persistGame({backup: true})) {
    alert('存档失败，游戏仍保持打开。');
    return;
  }
  S = undefined;
  closeSettings();
  show('menu');
}

const sections = [
  ['常规设置', '<p>界面语言：简体中文</p><label><input type="checkbox" data-pref="autoSave"> 自动保存游戏进度</label><p class="muted">开启后，游戏操作结束及切换到后台时会保存。退出时仍可选择是否保存。</p>'],
  ['游戏设置', '<label>默认难度 <select data-pref="difficulty"><option>普通</option><option>困难</option><option>极难</option></select></label><label>默认时间推进 <select data-pref="step"><option value="day">每日</option><option value="decad">每旬</option><option value="1">每月</option><option value="3">每季度</option><option value="6">每半年</option><option value="12">每年</option></select></label><p class="muted">难度仅用于新开局，时间推进间隔可在游戏内临时调整。</p>'],
  ['画面设置', '<label>界面缩放 <input type="range" min="80" max="150" step="5" data-pref="scale"><output></output></label><label><input type="checkbox" data-pref="animation"> 界面动画</label><label>地图细节 <select data-pref="detail"><option value="full">完整</option><option value="low">省电</option></select></label>' + (nativeGame?.setFullscreen ? '<label><input id="settings-fullscreen" type="checkbox" data-pref="fullscreen"> 沉浸全屏</label>' : '<button data-action="fullscreen">切换全屏</button>')],
  ['音频设置', '<label><input type="checkbox" data-pref="mute"> 静音</label><label>音量 <input type="range" min="0" max="100" step="5" data-pref="volume"><output></output></label><label><input type="checkbox" data-pref="sound"> 回合与开局音效</label><button data-action="preview">试听</button>'],
  ['AI设置', '<label><input type="checkbox" data-pref="advisor"> 显示军师入口</label><p>离线军师根据本局的灾情、军需、财政及外交数据给出建议。</p><button data-action="advisor">查看本局建议</button>' + courtSettings21],
  ['存档管理', '<div class="setting-actions"><button data-action="backup">创建本地备份</button><button data-action="restore">恢复本地备份</button><button data-action="restore-checkpoint">恢复月前自动存档</button><button data-action="export">导出当前存档</button><button data-action="export-backup">导出本地备份</button><button data-action="import">导入存档</button></div><p class="muted">支持旧版本导出的 JSON。新开局或导入前会保留此前的存档。</p>'],
  ['游戏更新', '<label><input type="checkbox" data-pref="autoUpdate"> 启动后自动检测更新</label><div class="setting-actions"><button data-action="check">检测更新</button>' + (nativeGame?.checkUpdate ? '' : '<button data-action="apply">应用网页更新</button><button data-action="install">安装到桌面</button><a href="' + APK_RELEASE + '" target="_blank" rel="noopener noreferrer">获取安卓 APK</a>') + '</div><p id="update-status" class="muted"></p>'],
  ['关于游戏', '<p>历史模拟器(V2.1)</p><p>大唐 · 黑金版</p><p>以 626 年大唐为开局的历史模拟游戏，地图及推演包含近似与架空内容。</p>']
];

const actions = {
  fullscreen: fullScreen,
  preview: () => { if (!tone(true)) announce('音频当前不可用或已静音。'); },
  advisor: showAdvisor,
  'save-model': saveCourtSettings21,
  'clear-model': clearCourtSettings21,
  backup: createBackup,
  restore: () => restoreBackup(),
  'restore-checkpoint': () => restoreBackup(RECOVERY_KEY),
  export: () => exportSave(),
  'export-backup': () => exportSave(BACKUP_KEY),
  import: importSave,
  check: () => checkUpdate(true),
  apply: applyWebUpdate,
  install: installWebApp
};

function settings(index = 0, onClose) {
  if (settingsDialog) return;
  const dialog = document.createElement('dialog');
  dialog.id = 'settings-center';
  dialog.setAttribute('aria-labelledby', 'settings-title');
  dialog.innerHTML = `<header><h2 id="settings-title">游戏设置</h2><button type="button" data-action="close">返回</button></header>
    <div class="settings-layout">
      <nav role="tablist" aria-label="设置分类">${sections.map(([title], i) =>
        `<button type="button" role="tab" id="settings-tab-${i}" aria-controls="settings-content" data-tab="${i}">${title}</button>`).join('')}</nav>
      <div class="settings-body"><article id="settings-content" role="tabpanel" tabindex="0"></article>
      <p id="settings-status" role="status"></p></div>
    </div>`;
  dialog.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.tab !== undefined) renderSettings(Number(button.dataset.tab));
    else if (button.dataset.action === 'close') closeSettings();
    else actions[button.dataset.action]?.();
  });
  dialog.addEventListener('keydown', event => {
    const current = event.target.closest('[role=tab]');
    if (!current || !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    let next = Number(current.dataset.tab);
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = sections.length - 1;
    else next = (next + (['ArrowUp', 'ArrowLeft'].includes(event.key) ? -1 : 1) + sections.length) % sections.length;
    renderSettings(next);
    $('settings-tab-' + next).focus();
  });
  dialog.addEventListener('input', event => {
    const control = event.target;
    if (!control.dataset.pref) return;
    const value = control.type === 'checkbox' ? control.checked
      : control.type === 'range' ? Number(control.value) : control.value;
    setPreference(control.dataset.pref, value);
    if (control.type === 'range') control.nextElementSibling.value = value + '%';
  });
  dialog.addEventListener('close', () => {
    dialog.remove();
    if (settingsDialog === dialog) settingsDialog = undefined;
    onClose?.();
  });
  document.body.append(dialog);
  settingsDialog = dialog;
  renderSettings(index);
  dialog.showModal();
  $('settings-tab-' + index).focus();
}

function closeSettings() {
  settingsDialog?.close();
}

function renderSettings(index) {
  const [title, markup] = sections[index];
  for (const tab of settingsDialog.querySelectorAll('[role=tab]')) {
    const selected = Number(tab.dataset.tab) === index;
    tab.setAttribute('aria-selected', selected);
    tab.tabIndex = selected ? 0 : -1;
  }
  const content = $('settings-content');
  content.setAttribute('aria-labelledby', 'settings-tab-' + index);
  content.innerHTML = '<h3>' + title + '</h3>' + markup;
  for (const field of content.querySelectorAll('[data-pref]')) {
    const value = preferences[field.dataset.pref];
    if (field.type === 'checkbox') field.checked = value;
    else field.value = value;
    if (field.type === 'range') field.nextElementSibling.value = value + '%';
  }
  $('settings-status').textContent = '';
  renderUpdateStatus();
  if ($('court-endpoint21')) showCourtSettings21();
}

function renderUpdateStatus() {
  const status = $('update-status');
  if (status) status.textContent = updateMessage || '当前版本 ' + APP_VERSION;
}

function scheduleUpdate() {
  clearTimeout(updateTimer);
  if (preferences.autoUpdate) updateTimer = setTimeout(() => checkUpdate(false), 3000);
}

function newerVersion(candidate) {
  if (typeof candidate !== 'string' || !/^\d+(\.\d+){1,3}$/.test(candidate)) return false;
  const next = candidate.split('.').map(Number);
  const current = APP_VERSION.split('.').map(Number);
  for (let i = 0; i < Math.max(next.length, current.length); i++) {
    const difference = (next[i] || 0) - (current[i] || 0);
    if (difference) return difference > 0;
  }
  return false;
}

async function checkUpdate(manual) {
  if (nativeGame?.checkUpdate) return nativeGame.checkUpdate(manual);
  if (checking || (!manual && !['https:', 'http:'].includes(location.protocol))) return;
  checking = true;
  updateMessage = '正在检测更新…';
  renderUpdateStatus();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(WEB_SITE + 'version.json', {cache: 'no-store', signal: controller.signal});
    if (!response.ok) throw new Error();
    const {version} = await response.json();
    if (typeof version !== 'string' || !/^\d+(\.\d+){1,3}$/.test(version)) throw new Error();
    webUpdate = newerVersion(version) ? version : '';
    updateMessage = webUpdate ? '发现网页新版本 ' + webUpdate : '当前已是最新版本 ' + APP_VERSION;
  } catch {
    updateMessage = '无法检测网页更新，请检查网络后重试。';
  } finally {
    clearTimeout(timeout);
    checking = false;
    renderUpdateStatus();
  }
}

async function applyWebUpdate() {
  if (!webUpdate) await checkUpdate(true);
  if (!webUpdate || !await confirmGame21('保存当前游戏并应用网页更新？')) return;
  if (!persistGame({backup: true})) return announce('存档失败，更新已暂停。');
  if (location.origin !== new URL(WEB_SITE).origin) {
    if (activeGame()) announce('存档按网址隔离，请先导出存档，再前往正式站点更新。');
    else location.assign(WEB_SITE);
    return;
  }
  try {
    const worker = 'serviceWorker' in navigator && await navigator.serviceWorker.getRegistration();
    if (worker) {
      await worker.update();
      const installing = worker.installing;
      if (installing) await waitForInstall(installing);
      if (worker.waiting) {
        navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), {once: true});
        worker.waiting.postMessage('ACTIVATE');
        return;
      }
    }
    location.reload();
  } catch {
    announce('网页更新失败，请重试。');
  }
}

function waitForInstall(worker) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => done(reject), 20000);
    function done(callback) {
      clearTimeout(timeout);
      worker.removeEventListener('statechange', onState);
      callback();
    }
    function onState() {
      if (['installed', 'activated'].includes(worker.state)) done(resolve);
      if (worker.state === 'redundant') done(reject);
    }
    worker.addEventListener('statechange', onState);
    onState();
  });
}

async function installWebApp() {
  if (installPrompt) {
    const prompt = installPrompt;
    installPrompt = undefined;
    await prompt.prompt();
  } else {
    announce('请在浏览器菜单里选择“安装应用”或“添加到主屏幕”。');
  }
}

const advisorButton = Object.assign(document.createElement('button'), {id: 'advisor-action', textContent: '军师'});
advisorButton.addEventListener('click', showAdvisor);
$('date').before(advisorButton);

const newGame = start;
start = async function () {
  try {
    const raw = storedSave();
    if ((raw || activeGame()) && !await confirmGame21('开始新游戏？当前存档将保留在本地备份中。')) return;
    if (activeGame()) rememberPreviousSave(JSON.stringify(S));
    else rememberPreviousSave(raw);
  } catch {
    alert('无法保留现有存档，请先导出备份。');
    return;
  }
  newGame();
  save(false);
  tone();
};

const advanceTurn = advance;
advance = function () {
  const oldDate = S.date;
  advanceTurn();
  if (S.date !== oldDate) tone();
};

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && preferences.autoSave) save(false);
});
window.addEventListener('pagehide', () => {
  if (preferences.autoSave) persistGame();
});
window.addEventListener('online', scheduleUpdate);
if (!nativeGame && window.isSecureContext && 'serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
applyPreferences();
syncContinueButton();
scheduleUpdate();
