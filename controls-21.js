'use strict';

function dialog21(title, text, choices) {
  return new Promise(resolve => {
    const dialog = document.createElement('dialog');
    dialog.className = 'prompt21';
    dialog.setAttribute('aria-label', title);
    const heading = document.createElement('h2');
    heading.textContent = title;
    const description = document.createElement('p');
    description.textContent = text;
    const buttons = document.createElement('div');
    buttons.className = 'actions21';
    for (const [label, value, primary] of choices) {
      const button = Object.assign(document.createElement('button'), {type: 'button', textContent: label});
      if (primary) button.classList.add('primary');
      button.addEventListener('click', () => {
        resolve(value);
        dialog.close();
      });
      buttons.append(button);
    }
    dialog.append(heading, description, buttons);
    dialog.addEventListener('close', () => {
      resolve(false);
      dialog.remove();
    }, {once: true});
    document.body.append(dialog);
    dialog.showModal();
    buttons.firstElementChild.focus();
  });
}

function confirmGame21(text) {
  return dialog21('确认操作', text, [['取消', false, false], ['确认', true, true]]);
}

window.alert = function (text) {
  void dialog21('游戏提示', String(text), [['确定', true, true]]);
};

const mirrors21 = new Map();
let choiceOpen21 = null;
function syncChoices21() {
  for (const [select, button] of mirrors21) {
    if (!select.isConnected) {
      if (button.isConnected) button.remove();
      mirrors21.delete(select);
      continue;
    }
    button.disabled = select.disabled;
    const label = select.selectedOptions[0]?.textContent || '选择';
    if (button.textContent !== label) button.textContent = label;
  }
}
function chooseOption21(select, anchor) {
  if (choiceOpen21) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'choice21';
  dialog.setAttribute('aria-label', select.getAttribute('aria-label') || '选择选项');
  const list = document.createElement('div');
  list.className = 'choice-list21';
  for (const option of select.options) {
    const action = Object.assign(document.createElement('button'), {
      type: 'button', textContent: option.textContent, disabled: option.disabled
    });
    if (option.selected) action.setAttribute('aria-current', 'true');
    action.addEventListener('click', () => {
      const changed = select.selectedIndex !== option.index;
      select.selectedIndex = option.index;
      dialog.close();
      if (changed) {
        select.dispatchEvent(new Event('input', {bubbles: true}));
        select.dispatchEvent(new Event('change', {bubbles: true}));
      }
      syncChoices21();
    });
    list.append(action);
  }
  const cancel = Object.assign(document.createElement('button'), {type: 'button', textContent: '返回'});
  cancel.addEventListener('click', () => dialog.close());
  dialog.append(list, cancel);
  document.body.append(dialog);
  choiceOpen21 = dialog;
  dialog.addEventListener('close', () => {
    dialog.remove();
    choiceOpen21 = null;
    if (anchor.isConnected) anchor.focus();
  }, {once: true});
  dialog.showModal();
  (list.querySelector('[aria-current]') || list.firstElementChild || cancel).focus();
}

function mirrorSelect21(select) {
  if (mirrors21.has(select) || select.multiple) return;
  const button = Object.assign(document.createElement('button'), {type: 'button', className: 'select-trigger21'});
  button.setAttribute('aria-haspopup', 'dialog');
  if (select.id) button.dataset.select = select.id;
  const label = select.getAttribute('aria-label') || select.labels?.[0]?.textContent.trim().split(/\s|[\u4e00-\u9fff]+地图/)[0];
  if (label) button.setAttribute('aria-label', label);
  button.addEventListener('click', () => chooseOption21(select, button));
  select.classList.add('select-original21');
  select.tabIndex = -1;
  select.setAttribute('aria-hidden', 'true');
  select.after(button);
  select.addEventListener('change', syncChoices21);
  mirrors21.set(select, button);
}
const choicesWatcher21 = new MutationObserver(changes => {
  for (const change of changes) {
    for (const node of change.addedNodes) if (node.nodeType === Node.ELEMENT_NODE) {
      if (node.matches('select')) mirrorSelect21(node);
      for (const select of node.querySelectorAll('select')) mirrorSelect21(select);
    }
  }
  syncChoices21();
});
for (const select of document.querySelectorAll('select')) mirrorSelect21(select);
syncChoices21();
choicesWatcher21.observe(document.body, {childList: true, subtree: true});
