// ============================================================
//  app.js — タブ切替・ホーム統計・トースト・電卓
// ============================================================

const App = (() => {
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
    if (tab === 'vocab')   Flashcard.init();
    if (tab === 'wiring')  initWiring(); // wiring.js は未着手
    if (tab === 'stats')   initStats();  // stats.js は未着手
    if (tab === 'formula') initFormula();
  }

  // ── カテゴリから学習開始 ─────────────────────────
  function startCategory(cat) {
    Quiz.init(cat, 'category');
    switchTab('quiz');
  }

  function startRandom() {
    Quiz.init(null, 'random');
    switchTab('quiz');
  }

  function startBookmarks() {
    Quiz.init(null, 'bookmark');
    switchTab('quiz');
  }

  function startWeak() {
    Quiz.init(null, 'weak');
    switchTab('quiz');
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
    const CATS = ['第1章 直流回路', '第2章 電流と磁気', '第3章 静電気', '第4章 交流回路'];
    CATS.forEach((cat, i) => {
      const a = Storage.getCategoryAccuracy(cat);
      const bar = document.getElementById(`cat-fill-${i}`);
      const pct = document.getElementById(`cat-pct-${i}`);
      if (bar) bar.style.width = (a ?? 0) + '%';
      if (pct) pct.textContent = a !== null ? a + '%' : '—';

      const cnt = document.getElementById(`cat-count-${i}`);
      if (cnt) {
        const n = questions.filter(q => q.category === cat).length;
        if (n > 0) cnt.textContent = `問題数: ${n}問`;
      }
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
      if (el) {
        // 重複登録防止のため一度削除してから追加
        el.removeEventListener('input', calcOhm);
        el.addEventListener('input', calcOhm);
      }
    });
    const pc = document.getElementById('calc-p');
    const lp = document.getElementById('calc-lp');
    if (pc) {
      pc.removeEventListener('input', calcPower);
      pc.addEventListener('input', calcPower);
    }
    if (lp) {
      lp.removeEventListener('input', calcPower);
      lp.addEventListener('input', calcPower);
    }
  }

  function calcOhm() {
    const getVal = id => {
      const v = document.getElementById(id)?.value;
      return (v === '' || v === undefined) ? null : parseFloat(v);
    };

    const V = getVal('calc-v');
    const I = getVal('calc-i');
    const R = getVal('calc-r');
    const out = document.getElementById('calc-ohm-result');
    if (!out) return;

    // 0とnullを正しく判別
    const hasV = V !== null;
    const hasI = I !== null;
    const hasR = R !== null;

    if (hasV && hasI && !hasR) {
      if (I === 0) { out.textContent = 'I=0 では計算できません'; return; }
      out.textContent = `R = V/I = ${V}/${I} = ${(V/I).toFixed(3)} Ω`;
    } else if (hasV && hasR && !hasI) {
      if (R === 0) { out.textContent = 'R=0 では計算できません'; return; }
      out.textContent = `I = V/R = ${V}/${R} = ${(V/R).toFixed(3)} A`;
    } else if (hasI && hasR && !hasV) {
      out.textContent = `V = I×R = ${I}×${R} = ${(I*R).toFixed(3)} V`;
    } else if (hasV && hasI && hasR) {
      out.textContent = `P = V×I = ${(V*I).toFixed(1)} W`;
    } else {
      out.textContent = '2つの値を入力してください';
    }
  }

  function calcPower() {
    const getVal = id => {
      const v = document.getElementById(id)?.value;
      return (v === '' || v === undefined) ? null : parseFloat(v);
    };

    const P = getVal('calc-p');
    const t = getVal('calc-lp');
    const out = document.getElementById('calc-power-result');
    if (!out) return;

    if (P !== null && t !== null) {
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

  // ── 公開メソッド ─────────────────────────────────
  return {
    switchTab,
    startCategory,
    startRandom,
    startBookmarks,
    startWeak,
    updateHomeStats,
    showToast,
    initFormula
  };
})();

// ── 起動 ────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  App.updateHomeStats();
  // 初回ロード時はランダム問題をセットアップしておく（表示はしない）
  Quiz.init(null, 'random');
});
