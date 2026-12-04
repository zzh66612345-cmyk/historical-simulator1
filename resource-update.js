'use strict';

(() => {
  const native = window.NativeGame;
  const keys = ['historySimV1', 'historySimBackup18', 'historySimRecovery21',
    'historySimSettings20', 'historySimCourtModel21', 'historySimScenario23', 'historySimWarringMap.v1',
    ...['tang-626', 'tang-639'].flatMap(id =>
      ['historySimV1', 'historySimBackup18', 'historySimRecovery21'].map(key => key + '.' + id))];
  let startup = {};
  let startupFailed = false;
  let resume = false;

  if (native?.resourceBoot && location.protocol === 'https:') {
    try {
      startup = JSON.parse(native.resourceBoot());
      if (startup.legacy) {
        const old = JSON.parse(startup.legacy);
        for (const key of keys) {
          if (typeof old[key] === 'string' && localStorage.getItem(key) === null) {
            localStorage.setItem(key, old[key]);
          }
        }
      }
      if (startup.snapshot) {
        const backup = JSON.parse(startup.snapshot);
        for (const key of keys) {
          if (!Object.hasOwn(backup.storage, key)) continue;
          if (typeof backup.storage[key] === 'string') localStorage.setItem(key, backup.storage[key]);
          else localStorage.removeItem(key);
        }
        resume = backup.resume;
      }
      resume ||= startup.apkResume;
    } catch {
      startupFailed = true;
    }
  }

  window.addEventListener('error', event => {
    if (typeof event.message === 'string' || event.target?.tagName === 'SCRIPT') startupFailed = true;
  }, true);
  window.addEventListener('DOMContentLoaded', () => {
    if (!startup.token) return;
    try {
      if (startupFailed || typeof load !== 'function' || typeof draw !== 'function'
          || typeof activeGame !== 'function' || !document.getElementById('world')) throw new Error();
      if (resume) {
        load();
        if (!activeGame()) throw new Error();
      }
      // wait through the initial render before accepting a candidate.
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (startupFailed) native.resourceBootFailed(startup.token);
        else native.resourceReady(startup.token);
      }));
    } catch {
      native.resourceBootFailed(startup.token);
    }
  });

  function snapshot() {
    const resume = activeGame();
    if (!persistGame({backup: true})) throw new Error();
    const storage = {};
    for (const key of keys) storage[key] = localStorage.getItem(key);
    return JSON.stringify({resume, storage});
  }

  let dialog;
  let timer;
  let current;
  const formatBytes = value => {
  const bytes = Math.max(0, Number(value) || 0);
  if (bytes >= 1048576) {
    return (bytes / 1048576).toFixed(2) + ' MB';
  }
  if (bytes >= 1024) {
    return (bytes / 1024).toFixed(2) + ' KB';
  }
  return bytes + ' B';
  };
  const duration = seconds => seconds < 60 ? seconds + ' 秒' : Math.floor(seconds / 60) + ' 分 ' + seconds % 60 + ' 秒';

  function openDialog() {
    if (dialog?.open) return dialog;
    if (typeof closeSettings === 'function') closeSettings();
    if (dialog) dialog.remove();
    const panel = document.createElement('dialog');
    dialog = panel;
    panel.id = 'resource-update211';
    panel.className = 'prompt21';
    panel.setAttribute('aria-labelledby', 'resource-title211');
    panel.innerHTML = '<h2 id="resource-title211"></h2><p id="resource-copy211"></p>'
      + '<progress id="resource-progress211" hidden></progress><p id="resource-state211" role="status"></p>'
      + '<div class="actions21"><button data-download>保存并下载</button><button data-later>稍后</button></div>';
    panel.querySelector('[data-later]').addEventListener('click', () => panel.close());
    panel.querySelector('[data-download]').addEventListener('click', () => {
      try {
        const backup = snapshot();
        const method = current.kind === 'apk' ? 'downloadApk' : 'downloadResources';
        panel.querySelector('[data-download]').disabled = true;
        panel.querySelector('[data-later]').hidden = true;
        panel.querySelector('#resource-state211').textContent = '正在备份存档…';
        native[method](backup);
      } catch {
        panel.querySelector('[data-later]').hidden = false;
        panel.querySelector('#resource-state211').textContent = '存档备份失败，更新已暂停。';
      }
    });
    panel.addEventListener('cancel', event => {
      if (panel.querySelector('[data-later]').hidden) event.preventDefault();
    });
    panel.addEventListener('close', () => {
      panel.remove();
      if (dialog === panel) {
        clearInterval(timer);
        dialog = null;
      }
    });
    document.body.append(panel);
    panel.showModal();
    return panel;
  }

  window.receiveResourceUpdate = raw => {
    const update = JSON.parse(raw);
    if (['checking', 'status'].includes(update.stage) && !dialog?.open) {
      if (typeof renderUpdateStatus === 'function') {
        updateMessage = update.message;
        renderUpdateStatus();
        if (!document.getElementById('update-status') && update.stage === 'status') announce(update.message);
      }
      return;
    }
    current = update;
    const panel = openDialog();
    const title = document.getElementById('resource-title211');
    const copy = document.getElementById('resource-copy211');
    const status = document.getElementById('resource-state211');
    const progress = document.getElementById('resource-progress211');
    const accept = panel.querySelector('[data-download]');
    const later = panel.querySelector('[data-later]');
    clearInterval(timer);
    accept.hidden = update.stage !== 'offer';
    later.hidden = ['progress', 'countdown'].includes(update.stage);
    later.textContent = update.stage === 'offer' ? '稍后' : '关闭';
    progress.hidden = update.stage !== 'progress';
    title.textContent = update.kind === 'apk' ? '安卓组件更新' : '游戏资源更新';
    switch (update.stage) {
      case 'offer': {
        accept.disabled = false;
        copy.textContent = update.notes || '本次更新提供新版游戏内容。';
        status.textContent = update.kind === 'apk'
          ? '需下载完整 APK · ' + formatBytes(update.bytes)
          : update.files + ' 个资源有变化 · 待下载 ' + formatBytes(update.bytes - update.resumed)
            + (update.resumed ? '\n已保留 ' + formatBytes(update.resumed) + '，若服务器无法续传，需下载 ' + formatBytes(update.bytes) : '');
        break;
      }
      case 'progress': {
        copy.textContent = '正在下载并校验' + (update.kind === 'apk' ? '安卓安装包' : '游戏资源') + '。';
        progress.max = Math.max(1, update.bytes);
        progress.value = update.bytes ? update.done : 1;
        const rate = update.speed > 0 ? formatBytes(update.speed) + '/秒' : '计算中';
        const eta = update.done >= update.bytes ? '0 秒' : update.speed > 0
          ? duration(Math.ceil((update.bytes - update.done) / update.speed)) : '计算中';
        status.textContent = '下载进度 ' +
  (update.bytes > 0
    ? Math.min(100, Math.max(0, update.done / update.bytes * 100)).toFixed(1) + '%'
    : '--') +
  ' · 已下载 ' + formatBytes(update.done) +
  ' / ' + formatBytes(update.bytes) +
  '\n速度 ' + rate + ' · 剩余时间 ' + eta;
      break;
}
case 'countdown': {
  copy.textContent = '资源完整性与签名均已核验，游戏将自动重启';
  const end = Date.now() + 3000;
        const tick = () => {
          status.textContent = Math.max(1, Math.ceil((end - Date.now()) / 1000)) + ' 秒后重新加载';
        };
        tick();
        timer = setInterval(tick, 150);
        break;
      }
      default:
        copy.textContent = update.message || '';
        status.textContent = '';
    }
  };
})();
