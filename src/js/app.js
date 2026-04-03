// ============================================================
//  app.js — タブ切替・ホーム統計・トースト・電卓
// ============================================================

const TAB_IDS = ['home', 'quiz', 'formula', 'vocab', 'wiring', 'stats'];

// ── タブ切替 ──────────────────────────────────────
function switchTab(tab) {
  TAB_IDS.forEach(id => {
    document.getElementById('sec-' + id)?.classList.remove('active');
    document.querySelector(`[data-tab="${id}"]`)?.classList.remove('active');
  });
  document.getElementById('sec-' + tab)?.classList.add('active');
  document.querySelector(`[data-tab="${tab}"]`)?.classList.add('active');

  // 各タブの初期化
  if (tab === 'vocab')   initVocab();
  if (tab === 'wiring')  initWiring();
  if (tab === 'stats')   initStats();
  if (tab === 'formula') initFormula();
}

// ── カテゴリから学習開始 ─────────────────────────
function startCategory(cat) {
  quizState.category = cat;
  switchTab('quiz');
  initQuiz(cat, 'category');
}

function startRandom() {
  switchTab('quiz');
  initQuiz(null, 'random');
}

function startBookmarks() {
  switchTab('quiz');
  initQuiz(null, 'bookmark');
}

function startWeak() {
  switchTab('quiz');
  initQuiz(null, 'weak');
}

// ── ホーム統計更新 ───────────────────────────────
function updateHomeStats() {
  const s   = Storage.get();
  const acc = Storage.getAccuracy();

  _setText('stat-today',  s.totalAnswered);
  _setText('stat-acc',    acc !== null ? acc + '%' : '—');
  _setText('stat-streak', s.streak);
  _setText('header-streak', `🔥 ${s.streak}日`);

  // カテゴリ別進捗バー
  ['電気理論', '配線設計', '材料・工具', '法令'].forEach((cat, i) => {
    const a = Storage.getCategoryAccuracy(cat);
    const bar = document.getElementById(`cat-fill-${i}`);
    const pct = document.getElementById(`cat-pct-${i}`);
    if (bar) bar.style.width = (a ?? 0) + '%';
    if (pct) pct.textContent = a !== null ? a + '%' : '—';
  });

  Achievements.renderBadges('home-badges');
}

function _setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

// ── 公式タブ（電卓） ─────────────────────────────
function initFormula() {
  // 電卓の入力リスナー
  const calcIds = ['calc-v', 'calc-i', 'calc-r'];
  calcIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', calcOhm);
  });
  const pc = document.getElementById('calc-p');
  const lp = document.getElementById('calc-lp');
  if (pc) pc.addEventListener('input', calcPower);
  if (lp) lp.addEventListener('input', calcPower);
}

function calcOhm() {
  const V = parseFloat(document.getElementById('calc-v')?.value) || 0;
  const I = parseFloat(document.getElementById('calc-i')?.value) || 0;
  const R = parseFloat(document.getElementById('calc-r')?.value) || 0;
  const out = document.getElementById('calc-ohm-result');
  if (!out) return;
  if (V && I && !R) {
    out.textContent = `R = V/I = ${V}/${I} = ${(V/I).toFixed(3)} Ω`;
  } else if (V && R && !I) {
    out.textContent = `I = V/R = ${V}/${R} = ${(V/R).toFixed(3)} A`;
  } else if (I && R && !V) {
    out.textContent = `V = I×R = ${I}×${R} = ${(I*R).toFixed(3)} V`;
  } else if (V && I && R) {
    out.textContent = `P = V×I = ${(V*I).toFixed(1)} W`;
  } else {
    out.textContent = '2つの値を入力してください';
  }
}

function calcPower() {
  const P = parseFloat(document.getElementById('calc-p')?.value) || 0;
  const t = parseFloat(document.getElementById('calc-lp')?.value) || 0;
  const out = document.getElementById('calc-power-result');
  if (!out) return;
  if (P && t) {
    const wh = P * t;
    out.textContent = `${P}W × ${t}h = ${wh.toLocaleString()} Wh = ${(wh/1000).toFixed(3)} kWh`;
  } else {
    out.textContent = '電力と時間を入力してください';
  }
}

// ── トースト通知 ─────────────────────────────────
function showToast(msg, type = '') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'toastOut .3s var(--ease-in) forwards';
    setTimeout(() => toast.remove(), 350);
  }, 2800);
}

// ── 起動 ────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // ホーム統計
  updateHomeStats();
  // クイズ事前ロード
  initQuiz(null, 'random');
});
