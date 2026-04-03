// ============================================================
//  quiz.js — クイズロジック（タイマー・ブックマーク・復習）
// ============================================================

const Quiz = (() => {
  let state = {
    set: [],
    current: 0,
    score: 0,
    answered: false,
    category: null,
    mode: 'random',   // 'random' | 'category' | 'bookmark' | 'weak'
    timerSec: 30,
    timerInterval: null,
    wrongIds: []
  };

  // ── 初期化 ──────────────────────────────────────
  function init(cat, mode) {
    clearInterval(state.timerInterval);
    state.category = cat || null;
    state.mode = mode || 'random';

    let pool;
    if (mode === 'bookmark') {
      pool = Storage.getBookmarkedQuestions();
    } else if (mode === 'weak') {
      pool = Storage.getWeakQuestions(20);
      if (!pool.length) pool = [...questions];
    } else if (cat) {
      pool = questions.filter(q => q.category === cat);
    } else {
      pool = [...questions];
    }

    if (!pool.length) {
      const content = document.getElementById('quiz-content');
      if (content) {
        content.innerHTML =
          `<div class="text-center mt-2" style="color:var(--clr-muted)">
            <div style="font-size:48px">📭</div>
            <div style="margin-top:.5rem">問題がありません</div>
            <button class="btn mt-2" onclick="App.switchTab('home')">ホームへ</button>
           </div>`;
      }
      return;
    }

    state.set = pool.sort(() => Math.random() - 0.5).slice(0, Math.min(10, pool.length));
    state.current = 0;
    state.score = 0;
    state.answered = false;
    state.wrongIds = [];

    renderQuestion();
  }

  // ── 問題描画 ────────────────────────────────────
  function renderQuestion() {
    const container = document.getElementById('quiz-content');
    if (!container) return;

    if (state.current >= state.set.length) {
      renderResult();
      return;
    }

    const q = state.set[state.current];
    state.answered = false;
    const pct = Math.round((state.current / state.set.length) * 100);
    const catClass = _catClass(q.category);
    const bookmarked = Storage.isBookmarked(q.id);
    const isNumeric = q.question_type === 'numeric';

    const imageHtml = q.image
      ? `<div class="quiz-image-wrap"><img class="quiz-image" src="${q.image}" alt="問題図" loading="lazy"></div>`
      : '';

    const answerArea = isNumeric
      ? `<div class="numeric-answer" id="numeric-area">
          <input id="numeric-input" class="numeric-input" type="text" inputmode="decimal" placeholder="数値を入力（例：10.5）">
          <button class="btn btn-primary" onclick="Quiz.submitNumeric()">回答する</button>
        </div>`
      : `<div class="choices" id="choices">
          ${q.choices.map((c, i) => `
            <div class="choice" id="choice-${i}" onclick="Quiz.selectAnswer(${i})">
              <div class="choice-label">${['ア','イ','ウ','エ'][i]}</div>
              <div class="choice-text">${c}</div>
              <div class="choice-check"></div>
            </div>`).join('')}
        </div>`;

    container.innerHTML = `
      <div class="quiz-header">
        <button class="back-btn" onclick="App.switchTab('home')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          カテゴリ選択
        </button>
        <div class="quiz-meta">
          <span class="quiz-badge">${state.current + 1} / ${state.set.length}</span>
          <div class="timer-badge" id="timer-badge">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
            <span id="timer-val">${state.timerSec}</span>
          </div>
          <button class="btn-bookmark ${bookmarked ? 'bookmarked' : ''}" id="bookmark-btn"
            onclick="Quiz.toggleBookmark(${q.id})" title="ブックマーク">
            ${bookmarked ? '🔖' : '☆'}
          </button>
        </div>
      </div>

      <div class="quiz-progress">
        <div class="progress-track">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>
        <div class="progress-labels">
          <span>正解 ${state.score}問</span>
          <span>残り ${state.set.length - state.current}問</span>
        </div>
      </div>

      <div class="flex items-center gap-1 mb-1">
        <span class="q-tag ${catClass}">${q.category}</span>
        <span class="difficulty-stars">${_diffStars(q.difficulty || 1)}</span>
      </div>

      <div class="q-text">${q.text}</div>
      ${imageHtml}
      ${answerArea}

      <div class="explanation" id="explanation">
        <div class="exp-header">
          <span class="exp-icon">💡</span>
          <span class="exp-label">解説</span>
        </div>
        <div class="exp-text">${q.explanation}</div>
      </div>

      <div class="q-actions" id="q-actions">
        <button class="btn btn-primary hidden" id="next-btn" onclick="Quiz.nextQuestion()">
          次の問題
          <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </button>
      </div>
    `;

    if (isNumeric) {
      const inp = document.getElementById('numeric-input');
      if (inp) inp.addEventListener('keydown', e => { if (e.key === 'Enter') Quiz.submitNumeric(); });
    }

    _startTimer();
  }

  // ── タイマー ────────────────────────────────────
  function _startTimer() {
    clearInterval(state.timerInterval);
    let sec = state.timerSec;
    const badge = () => document.getElementById('timer-badge');
    const val   = () => document.getElementById('timer-val');

    state.timerInterval = setInterval(() => {
      if (state.answered) { clearInterval(state.timerInterval); return; }
      sec--;
      const valEl = val();
      if (valEl) valEl.textContent = sec;
      const badgeEl = badge();
      if (sec <= 10 && badgeEl) badgeEl.classList.add('urgent');
      if (sec <= 0) {
        clearInterval(state.timerInterval);
        // 時間切れ → 不正解扱い
        if (!state.answered) {
          state.answered = true;
          const q = state.set[state.current];
          if (q.question_type !== 'numeric') {
            document.querySelectorAll('.choice').forEach(c => c.classList.add('disabled'));
            const correctChoice = document.getElementById(`choice-${q.answer}`);
            if (correctChoice) {
              correctChoice.classList.add('correct');
              const check = correctChoice.querySelector('.choice-check');
              if (check) check.textContent = '✓';
            }
          } else {
            const expl = document.querySelector('#explanation .exp-text');
            if (expl) {
              const unit = q.numeric_unit ? ` ${q.numeric_unit}` : '';
              expl.textContent = `${q.explanation || ''}\n正答: ${q.numeric_answer}${unit}`;
            }
          }
          document.getElementById('explanation')?.classList.add('show');
          document.getElementById('next-btn')?.classList.remove('hidden');
          state.wrongIds.push(q.id);
          Storage.recordAnswer(q.id, q.category, false);
          App.showToast('⏱ 時間切れ！', 'error');
        }
      }
    }, 1000);
  }

  // ── 解答選択 ────────────────────────────────────
  function selectAnswer(idx) {
    if (state.answered) return;
    state.answered = true;
    clearInterval(state.timerInterval);

    const q = state.set[state.current];
    const isCorrect = idx === q.answer;

    document.querySelectorAll('.choice').forEach(c => c.classList.add('disabled'));
    const chosen = document.getElementById(`choice-${idx}`);
    if (chosen) {
      chosen.classList.add(isCorrect ? 'correct' : 'wrong');
      const check = chosen.querySelector('.choice-check');
      if (check) check.textContent = isCorrect ? '✓' : '✗';
    }

    if (!isCorrect) {
      const correct = document.getElementById(`choice-${q.answer}`);
      if (correct) {
        correct.classList.add('correct');
        const check = correct.querySelector('.choice-check');
        if (check) check.textContent = '✓';
      }
      state.wrongIds.push(q.id);
    } else {
      state.score++;
    }

    document.getElementById('explanation')?.classList.add('show');
    document.getElementById('next-btn')?.classList.remove('hidden');

    Storage.recordAnswer(q.id, q.category, isCorrect);

    // バッジチェック
    const newBadges = Storage.checkAndAwardBadges();
    if (newBadges.length) Achievements.showNewBadges(newBadges);
  }

  // ── 数値回答 ────────────────────────────────────
  function submitNumeric() {
    if (state.answered) return;

    const q = state.set[state.current];
    if (q.question_type !== 'numeric') return;

    const raw = document.getElementById('numeric-input')?.value || '';
    const num = parseFloat(raw.replace(/,/g, '').trim());
    if (!Number.isFinite(num)) {
      App.showToast('数値を入力してください', 'error');
      return;
    }

    clearInterval(state.timerInterval);
    state.answered = true;

    const expected = Number(q.numeric_answer);
    const absTol = Number(q.numeric_tolerance_abs ?? 0);
    const relTol = Number(q.numeric_tolerance_rel ?? 0);
    const tol = Math.max(absTol, Math.abs(expected) * relTol);
    const isCorrect = Math.abs(num - expected) <= tol;

    if (isCorrect) {
      state.score++;
    } else {
      state.wrongIds.push(q.id);
    }

    Storage.recordAnswer(q.id, q.category, isCorrect);

    const expl = document.querySelector('#explanation .exp-text');
    if (expl) {
      const unit = q.numeric_unit ? ` ${q.numeric_unit}` : '';
      expl.textContent = `${q.explanation || ''}\n正答: ${expected}${unit}（許容誤差 ±${tol.toFixed(4)}）`;
    }

    document.getElementById('explanation')?.classList.add('show');
    document.getElementById('next-btn')?.classList.remove('hidden');

    const newBadges = Storage.checkAndAwardBadges();
    if (newBadges.length) Achievements.showNewBadges(newBadges);

    App.showToast(isCorrect ? '✓ 正解！' : '✗ 不正解', isCorrect ? '' : 'error');
  }

  // ── ブックマーク ────────────────────────────────
  function toggleBookmark(id) {
    const added = Storage.toggleBookmark(id);
    const btn = document.getElementById('bookmark-btn');
    if (btn) {
      btn.classList.toggle('bookmarked', added);
      btn.textContent = added ? '🔖' : '☆';
    }
    App.showToast(added ? '🔖 ブックマークしました' : 'ブックマーク解除');
  }

  // ── 次の問題 ────────────────────────────────────
  function nextQuestion() {
    state.current++;
    renderQuestion();
  }

  // ── 結果 ────────────────────────────────────────
  function renderResult() {
    clearInterval(state.timerInterval);
    const total = state.set.length;
    const pct   = Math.round((state.score / total) * 100);
    const emoji = pct >= 80 ? '🎉' : pct >= 60 ? '😊' : pct >= 40 ? '😅' : '💪';

    Storage.recordSession(total, state.score, state.category);
    const newBadges = Storage.checkAndAwardBadges();
    if (newBadges.length) Achievements.showNewBadges(newBadges);

    const content = document.getElementById('quiz-content');
    if (content) {
      content.innerHTML = `
        <div class="result-banner">
          <div class="result-emoji">${emoji}</div>
          <div class="result-score">${pct}%</div>
          <div class="result-label">${state.score}問 / ${total}問 正解</div>

          <div class="result-breakdown">
            <div class="result-cell">
              <div class="result-cell-val" style="color:var(--clr-success)">${state.score}</div>
              <div class="result-cell-label">正解</div>
            </div>
            <div class="result-cell">
              <div class="result-cell-val" style="color:var(--clr-error)">${total - state.score}</div>
              <div class="result-cell-label">不正解</div>
            </div>
            <div class="result-cell">
              <div class="result-cell-val">${Storage.getAccuracy() ?? '—'}%</div>
              <div class="result-cell-label">累計正答率</div>
            </div>
          </div>

          <div class="result-actions">
            <button class="btn btn-primary" onclick="Quiz.init(Quiz.getCategory(), Quiz.getMode())">
              もう一度
            </button>
            ${state.wrongIds.length > 0 ? `
            <button class="btn" onclick="Quiz.reviewWrong()">
              間違えた問題を復習
            </button>` : ''}
            <button class="btn" onclick="App.switchTab('home')">ホームへ</button>
          </div>
        </div>
      `;
    }

    // ホームの統計を更新
    App.updateHomeStats();
  }

  // ── 間違えた問題の復習 ──────────────────────────
  function reviewWrong() {
    const wrongSet = state.set.filter(q => state.wrongIds.includes(q.id));
    if (!wrongSet.length) return;
    state.set = wrongSet;
    state.current = 0;
    state.score = 0;
    state.answered = false;
    state.wrongIds = [];
    renderQuestion();
  }

  // ── ヘルパー ────────────────────────────────────
  function _catClass(cat) {
    const palette = ['theory', 'design', 'tools', 'law'];
    const categories = [...new Set(questions.map(q => q.category))];
    const idx = categories.indexOf(cat);
    return idx >= 0 ? palette[idx % palette.length] : '';
  }
  function _diffStars(diff) {
    return [1,2,3].map(i =>
      `<span class="${i <= diff ? 'filled' : ''}"></span>`
    ).join('');
  }

  return {
    init,
    renderQuestion,
    selectAnswer,
    submitNumeric,
    nextQuestion,
    toggleBookmark,
    reviewWrong,
    getCategory: () => state.category,
    getMode: () => state.mode
  };
})();
