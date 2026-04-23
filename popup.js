const defaultKeywords = [
  "chatgpt", "gpt-4", "claude", "gemini", "midjourney", "openai",
  "yapay zeka", "#ai", "prompt", "ai generated", "llm", "copilot"
];

const quickSuggestions = [
  "copilot", "llm", "stable diffusion", "dall-e", "sora", "grok",
  "artificial intelligence", "machine learning", "neural network"
];

let keywords = [];

const container    = document.getElementById('keywords-container');
const input        = document.getElementById('new-keyword');
const addBtn       = document.getElementById('add-btn');
const masterToggle = document.getElementById('master-toggle');
const toggleLabel  = document.getElementById('toggle-label');
const logContainer = document.getElementById('log-container');
const clearLogBtn  = document.getElementById('clear-log-btn');
const resetBtn     = document.getElementById('reset-btn');
const statBlocked  = document.getElementById('stat-blocked');
const statKeywords = document.getElementById('stat-keywords');
const suggestionsEl = document.getElementById('suggestions');
const footerStatus = document.getElementById('footer-status');

// ── Load saved settings (local storage - always reliable) ───────────────────
chrome.storage.local.get(['linkedin_ai_keywords', 'isExtensionActive'], (result) => {
  if (result.linkedin_ai_keywords && result.linkedin_ai_keywords.length > 0) {
    keywords = result.linkedin_ai_keywords;
  } else {
    keywords = [...defaultKeywords];
    chrome.storage.local.set({ linkedin_ai_keywords: keywords }); // first run
  }

  const active = result.isExtensionActive !== undefined ? result.isExtensionActive : true;
  masterToggle.checked = active;
  updateToggleLabel(active);

  renderKeywords();
  renderSuggestions();
  pollSessionLog();
});

// ── Toggle ──────────────────────────────────────────────────────────────────
masterToggle.addEventListener('change', () => {
  const active = masterToggle.checked;
  chrome.storage.local.set({ isExtensionActive: active });
  // Also notify content script
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]) chrome.tabs.sendMessage(tabs[0].id, { action: 'setActive', value: active });
  });
  updateToggleLabel(active);
});

function updateToggleLabel(active) {
  toggleLabel.textContent = active ? 'on' : 'off';
  footerStatus.textContent = active ? 'active' : 'paused';
}

// ── Keywords ────────────────────────────────────────────────────────────────
function saveKeywords() {
  chrome.storage.local.set({ linkedin_ai_keywords: keywords }, () => {
    // Notify content script about keyword change
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) chrome.tabs.sendMessage(tabs[0].id, { action: 'setKeywords', value: keywords });
    });
  });
}

function renderKeywords() {
  container.innerHTML = '';
  keywords.forEach((kw, i) => {
    const tag = document.createElement('div');
    tag.className = 'tag';

    const span = document.createElement('span');
    span.textContent = kw;

    const btn = document.createElement('button');
    btn.innerHTML = '&times;';
    btn.title = 'Remove';
    btn.onclick = () => {
      keywords.splice(i, 1);
      saveKeywords();
      renderKeywords();
      renderSuggestions();
    };

    tag.appendChild(span);
    tag.appendChild(btn);
    container.appendChild(tag);
  });

  statKeywords.textContent = keywords.length;
}

function addKeyword(word) {
  word = word.trim().toLowerCase();
  if (!word || keywords.includes(word)) return;
  keywords.push(word);
  saveKeywords();
  renderKeywords();
  renderSuggestions();
  input.value = '';
  input.focus();
}

addBtn.addEventListener('click', () => addKeyword(input.value));
input.addEventListener('keydown', e => { if (e.key === 'Enter') addKeyword(input.value); });

resetBtn.addEventListener('click', () => {
  if (confirm('Reset to default keywords?')) {
    keywords = [...defaultKeywords];
    saveKeywords();
    renderKeywords();
    renderSuggestions();
  }
});

// ── Quick suggestions ────────────────────────────────────────────────────────
function renderSuggestions() {
  suggestionsEl.innerHTML = '';
  quickSuggestions
    .filter(s => !keywords.includes(s))
    .slice(0, 7)
    .forEach(s => {
      const el = document.createElement('button');
      el.className = 'sug';
      el.textContent = '+ ' + s;
      el.title = 'Quick-add "' + s + '"';
      el.addEventListener('click', () => addKeyword(s));
      suggestionsEl.appendChild(el);
    });
}

// ── Session log ──────────────────────────────────────────────────────────────
function fetchLog(callback) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs || !tabs[0]) { callback([]); return; }
    chrome.tabs.sendMessage(tabs[0].id, { action: 'getSessionLog' }, (response) => {
      if (chrome.runtime.lastError || !response) { callback([]); return; }
      callback(response.log || []);
    });
  });
}

function pollSessionLog() {
  fetchLog(renderLog);
  setInterval(() => fetchLog(renderLog), 1500);
}

clearLogBtn.addEventListener('click', () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs || !tabs[0]) return;
    chrome.tabs.sendMessage(tabs[0].id, { action: 'clearSessionLog' }, () => {
      renderLog([]);
    });
  });
});

function renderLog(log) {
  logContainer.innerHTML = '';
  statBlocked.textContent = log.length;

  if (!log.length) {
    const li = document.createElement('li');
    li.className = 'log-empty';
    li.textContent = 'Nothing hidden yet.';
    logContainer.appendChild(li);
    return;
  }

  log.forEach(entry => {
    const li = document.createElement('li');
    li.className = 'log-item';

    const kw = document.createElement('span');
    kw.className = 'log-kw';
    kw.textContent = entry.keyword || '?';

    const txt = document.createElement('span');
    txt.className = 'log-text';
    txt.textContent = entry.snippet || '';

    li.appendChild(kw);
    li.appendChild(txt);
    logContainer.appendChild(li);
  });
}
