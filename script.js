const STORAGE_KEY = 'tabTriage.items';
const STATS_KEY = 'tabTriage.stats';

const CATEGORIES = ['todo', 'read', 'idea'];
const CATEGORY_LABEL = { todo: 'Todo', read: 'Read Later', idea: 'Idea' };
const CATEGORY_COLOR = { todo: 'var(--todo)', read: 'var(--read)', idea: 'var(--idea)' };
const URL_PATTERN = /https?:\/\/[^\s]+/i;

const input = document.getElementById('input');
const dropBtn = document.getElementById('dropBtn');
const clearHeadBtn = document.getElementById('clearHeadBtn');
const statsEl = document.getElementById('stats');

let items = loadItems();
let stats = loadStats();

function loadItems() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveItems() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function loadStats() {
  try {
    const s = JSON.parse(localStorage.getItem(STATS_KEY));
    if (s && s.date === todayKey()) return s;
  } catch {}
  return { date: todayKey(), captured: 0, cleared: 0 };
}

function saveStats() {
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
}

function bumpCaptured(n = 1) {
  stats = loadStats();
  stats.captured += n;
  saveStats();
}

function bumpCleared() {
  stats = loadStats();
  stats.cleared += 1;
  saveStats();
}

function categorize(text) {
  const trimmed = text.trim();
  const lower = trimmed.toLowerCase();

  if (URL_PATTERN.test(trimmed)) return 'read';

  const ideaPatterns = [
    /^idea[:\s]/, /\bwhat if\b/, /\bmaybe we\b/, /\bmaybe i\b/,
    /\bcould we\b/, /\bcould try\b/, /\bbrainstorm\b/, /\bconcept for\b/,
    /\bwouldn'?t it be\b/,
  ];
  if (ideaPatterns.some((p) => p.test(lower))) return 'idea';

  const todoPatterns = [
    /^(call|email|text|buy|fix|finish|send|schedule|book|pay|clean|write|submit|review|update|remind|todo|follow up|ping|ask|file|renew|cancel)\b/,
    /\bneed to\b/, /\bhave to\b/, /\bmust\b/, /\bdon'?t forget\b/,
    /\bby (tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday|tonight|eod|noon)\b/,
    /!$/,
  ];
  if (todoPatterns.some((p) => p.test(lower))) return 'todo';

  const wordCount = lower.split(/\s+/).filter(Boolean).length;
  return wordCount <= 6 ? 'todo' : 'idea';
}

function linkify(text) {
  const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return escaped.replace(URL_PATTERN, (url) => `<a href="${url}" target="_blank" rel="noopener">${url}</a>`);
}

function relativeTime(ts) {
  const diff = Date.now() - ts;
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  return `${day}d ago`;
}

function addItem(text, category) {
  const trimmed = text.trim();
  if (!trimmed) return;
  items.unshift({
    id: crypto.randomUUID(),
    text: trimmed,
    category: category || categorize(trimmed),
    createdAt: Date.now(),
  });
  bumpCaptured();
  saveItems();
  render();
}

function removeItem(id, { counted } = { counted: false }) {
  const card = document.querySelector(`[data-id="${id}"]`);
  const finish = () => {
    items = items.filter((i) => i.id !== id);
    saveItems();
    if (counted) bumpCleared();
    render();
  };
  if (card) {
    card.classList.add('fading');
    setTimeout(finish, 160);
  } else {
    finish();
  }
}

function cycleCategory(id) {
  const item = items.find((i) => i.id === id);
  if (!item) return;
  const idx = CATEGORIES.indexOf(item.category);
  item.category = CATEGORIES[(idx + 1) % CATEGORIES.length];
  saveItems();
  render();
}

function renderStats() {
  stats = loadStats();
  const parts = [`${stats.captured} captured today`];
  if (stats.cleared > 0) parts.push(`${stats.cleared} cleared`);
  statsEl.textContent = parts.join(' · ');
}

function render() {
  CATEGORIES.forEach((cat) => {
    const container = document.getElementById(`cards-${cat}`);
    const list = items.filter((i) => i.category === cat);
    document.getElementById(`count-${cat}`).textContent = list.length;
    container.innerHTML = '';

    if (list.length === 0) {
      const hint = document.createElement('div');
      hint.className = 'empty-hint';
      hint.textContent = 'Nothing here yet.';
      container.appendChild(hint);
      return;
    }

    list.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'card';
      card.dataset.id = item.id;
      card.style.setProperty('--cat-color', CATEGORY_COLOR[item.category]);

      const textEl = document.createElement('div');
      textEl.className = 'card-text';
      textEl.innerHTML = linkify(item.text);

      const footer = document.createElement('div');
      footer.className = 'card-footer';

      const time = document.createElement('span');
      time.className = 'card-time';
      time.textContent = relativeTime(item.createdAt);

      const moveBtn = document.createElement('button');
      moveBtn.className = 'icon-btn';
      moveBtn.title = 'Re-sort into next bucket';
      moveBtn.textContent = '↻';
      moveBtn.onclick = () => cycleCategory(item.id);

      const doneBtn = document.createElement('button');
      doneBtn.className = 'icon-btn';
      doneBtn.title = 'Mark done / clear';
      doneBtn.textContent = '✓';
      doneBtn.onclick = () => removeItem(item.id, { counted: true });

      const delBtn = document.createElement('button');
      delBtn.className = 'icon-btn';
      delBtn.title = 'Delete';
      delBtn.textContent = '✕';
      delBtn.onclick = () => removeItem(item.id, { counted: false });

      footer.append(time, moveBtn, doneBtn, delBtn);
      card.append(textEl, footer);
      container.appendChild(card);
    });
  });

  renderStats();
}

dropBtn.addEventListener('click', () => {
  addItem(input.value);
  input.value = '';
  input.focus();
});

clearHeadBtn.addEventListener('click', () => {
  const lines = input.value.split('\n').map((l) => l.trim()).filter(Boolean);
  lines.forEach((line) => addItem(line));
  input.value = '';
  input.focus();
});

input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    dropBtn.click();
  }
});

setInterval(render, 60000);
render();
