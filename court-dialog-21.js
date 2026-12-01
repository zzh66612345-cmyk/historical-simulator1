'use strict';

const courtConfigKey21 = 'historySimCourtModel21';
let courtConfig21;
let resolveCourtCall21;
let courtCallId21 = 0;

try {
  const saved = JSON.parse(localStorage.getItem(courtConfigKey21));
  if (saved) courtConfig21 = CourtAI21.configuration(saved.endpoint, saved.model);
} catch {
  // Imported or unavailable browser storage can be bypassed in this session.
}

const courtSettings21 = '<h4>召见时的自由对话</h4>'
  + '<label>模型接口地址 <input id="court-endpoint21" type="url" maxlength="1500" placeholder="https://模型服务/v1" autocomplete="off"></label>'
  + '<label>模型标识 <input id="court-model21" maxlength="120" autocomplete="off"></label>'
  + '<label>接口密钥（选填） <input id="court-token21" type="password" maxlength="4096" autocomplete="off"></label>'
  + '<p class="muted">接入你有权使用的 OpenAI 兼容服务。每次发送会提交本局政务摘要及最近两轮对话。密钥只在本次运行期间使用。</p>'
  + '<div class="actions21"><button data-action="save-model">应用对话设置</button>'
  + '<button data-action="clear-model">停用并清除</button></div>';

function showCourtSettings21() {
  $('court-endpoint21').value = courtConfig21?.endpoint ?? '';
  $('court-model21').value = courtConfig21?.model ?? '';
  $('court-token21').placeholder = courtConfig21?.token ? '本次运行已设置，留空保留' : '';
}

function saveCourtSettings21() {
  const status = $('settings-status');
  try {
    const tokenField = $('court-token21');
    const config = CourtAI21.configuration($('court-endpoint21').value, $('court-model21').value, tokenField.value.trim());
    if (config.endpoint === courtConfig21?.endpoint && !config.token) config.token = courtConfig21.token;
    courtConfig21 = config;
    localStorage.setItem(courtConfigKey21, JSON.stringify({endpoint: config.endpoint, model: config.model}));
    tokenField.value = '';
    showCourtSettings21();
    status.textContent = '对话设置已应用。可在官员档案中召见并开始对话。';
  } catch (error) {
    status.textContent = error.message;
  }
}

function clearCourtSettings21() {
  courtConfig21 = undefined;
  localStorage.removeItem(courtConfigKey21);
  $('court-token21').value = '';
  showCourtSettings21();
  $('settings-status').textContent = '已停用自由对话并清除接口设置。';
}

// Android keeps network access disabled in the WebView. Only this request uses the native bridge.
window.completeCourtModel21 = (id, ok, text) => {
  if (resolveCourtCall21?.id === id) resolveCourtCall21.finish(ok, text);
};

function postCourtModel21(config, payload) {
  if (!window.NativeGame?.requestCourtModel) {
    return CourtAI21.post(config, payload, AbortSignal.timeout(CourtAI21.timeout));
  }
  if (resolveCourtCall21) return Promise.reject(new Error('请等待上一条对话完成。'));
  return new Promise((resolve, reject) => {
    const id = String(++courtCallId21);
    const finish = (ok, text) => {
      clearTimeout(timer);
      resolveCourtCall21 = undefined;
      if (ok) resolve(text);
      else reject(new Error(text));
    };
    const timer = setTimeout(() => finish(false, '模型响应超时。'), CourtAI21.timeout);
    resolveCourtCall21 = {id, finish};
    try {
      window.NativeGame.requestCourtModel(id, config.endpoint, payload, config.token);
    } catch {
      finish(false, '无法发起模型请求。');
    }
  });
}

function openCourtSettings21(i) {
  const previous = courtConfig21;
  const state = S;
  const heading = $('panel').querySelector('h2');
  settings(4, () => {
    if (courtConfig21 !== previous && S === state && activeGame() && heading?.isConnected && !$('panel').hidden) {
      audience21(i);
    }
  });
}

function courtDialogue21(i) {
  if (!courtConfig21) return '<p class="muted">连接模型服务后可发送自由文字。</p>'
    + '<button onclick="openCourtSettings21(' + i + ')">设置对话模型</button>';
  return '<section id="court-dialogue21" class="court-dialogue21"><h3>自由对话</h3>'
    + '<div id="court-transcript21" aria-live="polite"></div>'
    + '<form id="court-form21"><label for="court-question21">向臣僚发问或请拟诏令</label>'
    + '<textarea id="court-question21" maxlength="800" required></textarea>'
    + '<button type="submit">发送政务摘要和口谕</button> <button type="button" onclick="openCourtSettings21(' + i + ')">模型设置</button>'
    + '<p id="court-status21" role="status" class="muted"></p></form></section>';
}

function courtDraftDetails21(state, order) {
  const entries = [['政务', {...policyLabels21, assignment: '地方任命', discipline: '官员考课'}[order.type]]];
  if (order.region !== undefined) entries.push(['范围', order.region === -1 ? '全国' : state.regions[order.region].name]);
  if (order.faction !== undefined) entries.push(['交涉势力', state.foreign[order.faction].name]);
  if (order.person !== undefined) entries.push(['涉及官员', state.people[order.person].name]);
  if (order.kind !== undefined) entries.push(['条目', order.kind]);
  if (['debt', 'transfer'].includes(order.type)) entries.push(['金额', fmt(order.value) + ' 贯']);
  if (order.type === 'markets') entries.push(['互市方式', ['闭市', '常规', '鼓励贸易'][order.value]]);
  if (order.type === 'law') entries.push(['施行情形', (order.enabled ? '施行' : '停行') + ' · ' +
    (order.months ? order.months + '个月' : '常行') + ' · ' + order.level + '级']);
  if (order.type === 'tax') {
    entries.push(...Object.entries(order.rates).map(([key, value]) => [taxLabels21[key], value]));
  }
  const expense = {relief: [3000, 2200], registry: [1200, 0], training: [4500, 0], treaty: [800, 0],
    project: [govt.projects[order.kind]?.cost, govt.projects[order.kind]?.grain]}[order.type];
  if (expense) entries.push(['中央支出', fmt(expense[0]) + ' 贯' + (expense[1] ? '、' + fmt(expense[1]) + ' 石' : '')]);
  return table(entries.map(([label, value]) => [esc(label), esc(value)]));
}

function mountCourtDialogue21(i) {
  const node = $('court-dialogue21');
  if (!node) return;
  const form = $('court-form21');
  const input = $('court-question21');
  const transcript = $('court-transcript21');
  const status = $('court-status21');
  const send = form.querySelector('[type=submit]');
  const history = [];
  const state = S;
  const current = () => activeGame() && state === S && node.isConnected && !$('panel').hidden;
  const utterance = (author, text) => {
    const row = document.createElement('p');
    const name = document.createElement('strong');
    name.textContent = author + '　';
    row.append(name, text);
    transcript.append(row);
  };
  status.textContent = '接口 ' + new URL(courtConfig21.endpoint).host + ' · ' + courtConfig21.model;

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const question = input.value.trim();
    const config = courtConfig21;
    if (!config) {
      status.textContent = '请先设置对话模型。';
      return;
    }
    if (!question || send.disabled || !current() || !state.people[i]?.alive) return;
    const date = state.date;
    transcript.querySelectorAll('.court-draft21').forEach(item => item.remove());
    send.disabled = true;
    status.textContent = '正在向 ' + new URL(config.endpoint).host + ' 请求答复…';
    try {
      const payload = JSON.stringify(CourtAI21.request(config, state, i, question, history));
      const body = await postCourtModel21(config, payload);
      if (!current()) return;
      if (date !== state.date || courtConfig21 !== config) {
        status.textContent = '游戏日期或模型设置已改变，请按当前状态重新提问。';
        return;
      }
      const answer = CourtAI21.decode(body, state);
      history.push({role: 'user', content: question}, {role: 'assistant', content: answer.reply});
      history.splice(0, Math.max(0, history.length - 4));
      utterance('皇帝', question);
      utterance(state.people[i].name + ' · 模型答复', answer.reply);
      while (transcript.children.length > 12) transcript.firstChild.remove();
      status.textContent = answer.reason || '';
      if (input.value.trim() === question) input.value = '';
      if (answer.order) {
        const draft = document.createElement('section');
        draft.className = 'court-draft21';
        draft.innerHTML = '<h4>待颁政令</h4>' + courtDraftDetails21(state, answer.order)
          + '<button type="button" class="primary">审核并颁布这项政令</button>';
        transcript.append(draft);
        const approve = draft.querySelector('button');
        approve.addEventListener('click', async () => {
          approve.disabled = true;
          try {
            if (!await confirmGame21('按上方列出的参数颁布此诏令？') || !current()) return;
            if (state.date !== date || !state.people[i]?.alive || courtConfig21 !== config) {
              draft.remove();
              status.textContent = '游戏日期、官员或模型设置已改变，请重新拟令。';
              return;
            }
            commitPolicy21(answer.order, answer.reply, '召见诏令', () => showArchive21('诏令'));
          } finally {
            approve.disabled = false;
          }
        });
      }
    } catch (error) {
      if (current()) status.textContent = ['TypeError', 'TimeoutError', 'AbortError'].includes(error.name)
        ? '无法连接模型。请检查接口、网页跨域权限或超时设置。' : error.message;
    } finally {
      send.disabled = false;
    }
  });
}
