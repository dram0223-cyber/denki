// ============================================================
//  quiz.js — クイズロジック（タイマー・ブックマーク・復習）
// ============================================================

let quizState = {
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
function initQuiz(cat, mode) {
  clearInterval(quizState.timerInterval);
  quizState.category = cat || null;
  quizState.mode = mode || 'random';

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
    document.getElementById('quiz-content').innerHTML =
      `<div class="text-center mt-2" style="color:var(--clr-muted)">
        <div style="font-size:48px">📭</div>
        <div style="margin-top:.5rem">問題がありません</div>
        <button class="btn mt-2" onclick="switchTab('home')">ホームへ</button>
       </div>`;
    return;
  }

  quizState.set = pool.sort(() => Math.random() - 0.5).slice(0, Math.min(10, pool.length));
  quizState.current = 0;
  quizState.score = 0;
  quizState.answered = false;
  quizState.wrongIds = [];

  renderQuestion();
}

// ── 問題描画 ────────────────────────────────────
function renderQuestion() {
  const container = document.getElementById('quiz-content');
  if (quizState.current >= quizState.set.length) {
    renderResult();
    return;
  }

  const q = quizState.set[quizState.current];
  quizState.answered = false;
  const pct = Math.round((quizState.current / quizState.set.length) * 100);
  const catClass = _catClass(q.category);
  const bookmarked = Storage.isBookmarked(q.id);

  container.innerHTML = `
    <div class="quiz-header">
      <button class="back-btn" onclick="switchTab('home')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
        カテゴリ選択
      </button>
      <div class="quiz-meta">
        <span class="quiz-badge">${quizState.current + 1} / ${quizState.set.length}</span>
        <div class="timer-badge" id="timer-badge">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
          <span id="timer-val">${quizState.timerSec}</span>
        </div>
        <button class="btn-bookmark ${bookmarked ? 'bookmarked' : ''}" id="bookmark-btn"
          onclick="toggleBookmark(${q.id})" title="ブックマーク">
          ${bookmarked ? '🔖' : '☆'}
        </button>
      </div>
    </div>

    <div class="quiz-progress">
      <div class="progress-track">
        <div class="progress-fill" style="width:${pct}%"></div>
      </div>
      <div class="progress-labels">
        <span>正解 ${quizState.score}問</span>
        <span>残り ${quizState.set.length - quizState.current}問</span>
      </div>
    </div>

    <div class="flex items-center gap-1 mb-1">
      <span class="q-tag ${catClass}">${q.category}</span>
      <span class="difficulty-stars">${_diffStars(q.difficulty || 1)}</span>
    </div>

    <div class="q-text">${q.text}</div>

    <div class="choices" id="choices">
      ${q.choices.map((c, i) => `
        <div class="choice" id="choice-${i}" onclick="selectAnswer(${i})">
          <div class="choice-label">${['ア','イ','ウ','エ'][i]}</div>
          <div class="choice-text">${c}</div>
          <div class="choice-check">${''}</div>
        </div>
      `).join('')}
    </div>

    <div class="explanation" id="explanation">
      <div class="exp-header">
        <span class="exp-icon">💡</span>
        <span class="exp-label">解説</span>
      </div>
      <div class="exp-text">${q.explanation}</div>
    </div>

    <div class="q-actions" id="q-actions">
      <button class="btn btn-primary hidden" id="next-btn" onclick="nextQuestion()">
        次の問題
        <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
      </button>
    </div>
  `;

  _startTimer();
}

// ── タイマー ────────────────────────────────────
function _startTimer() {
  clearInterval(quizState.timerInterval);
  let sec = quizState.timerSec;
  const badge = () => document.getElementById('timer-badge');
  const val   = () => document.getElementById('timer-val');

  quizState.timerInterval = setInterval(() => {
    if (quizState.answered) { clearInterval(quizState.timerInterval); return; }
    sec--;
    if (val()) val().textContent = sec;
    if (sec <= 10 && badge()) badge().classList.add('urgent');
    if (sec <= 0) {
      clearInterval(quizState.timerInterval);
      // 時間切れ → 不正解扱い
      if (!quizState.answered) {
        quizState.answered = true;
        const q = quizState.set[quizState.current];
        document.querySelectorAll('.choice').forEach(c => c.classList.add('disabled'));
        document.getElementById(`choice-${q.answer}`).classList.add('correct');
        document.getElementById(`choice-${q.answer}`).querySelector('.choice-check').textContent = '✓';
        document.getElementById('explanation').classList.add('show');
        document.getElementById('next-btn').classList.remove('hidden');
        quizState.wrongIds.push(q.id);
        Storage.recordAnswer(q.id, q.category, false);
        showToast('⏱ 時間切れ！', 'error');
      }
    }
  }, 1000);
}

// ── 解答選択 ────────────────────────────────────
function selectAnswer(idx) {
  if (quizState.answered) return;
  quizState.answered = true;
  clearInterval(quizState.timerInterval);

  const q = quizState.set[quizState.current];
  const isCorrect = idx === q.answer;

  document.querySelectorAll('.choice').forEach(c => c.classList.add('disabled'));
  const chosen = document.getElementById(`choice-${idx}`);
  chosen.classList.add(isCorrect ? 'correct' : 'wrong');
  chosen.querySelector('.choice-check').textContent = isCorrect ? '✓' : '✗';

  if (!isCorrect) {
    const correct = document.getElementById(`choice-${q.answer}`);
    correct.classList.add('correct');
    correct.querySelector('.choice-check').textContent = '✓';
    quizState.wrongIds.push(q.id);
  } else {
    quizState.score++;
  }

  document.getElementById('explanation').classList.add('show');
  document.getElementById('next-btn').classList.remove('hidden');

  Storage.recordAnswer(q.id, q.category, isCorrect);

  // バッジチェック
  const newBadges = Storage.checkAndAwardBadges();
  if (newBadges.length) Achievements.showNewBadges(newBadges);
}

// ── ブックマーク ────────────────────────────────
function toggleBookmark(id) {
  const added = Storage.toggleBookmark(id);
  const btn = document.getElementById('bookmark-btn');
  if (btn) {
    btn.classList.toggle('bookmarked', added);
    btn.textContent = added ? '🔖' : '☆';
  }
  showToast(added ? '🔖 ブックマークしました' : 'ブックマーク解除');
}

// ── 次の問題 ────────────────────────────────────
function nextQuestion() {
  quizState.current++;
  renderQuestion();
}

// ── 結果 ────────────────────────────────────────
function renderResult() {
  clearInterval(quizState.timerInterval);
  const total = quizState.set.length;
  const pct   = Math.round((quizState.score / total) * 100);
  const emoji = pct >= 80 ? '🎉' : pct >= 60 ? '😊' : pct >= 40 ? '😅' : '💪';

  Storage.recordSession(total, quizState.score, quizState.category);
  const newBadges = Storage.checkAndAwardBadges();
  if (newBadges.length) Achievements.showNewBadges(newBadges);

  const timePerQ = Math.round((quizState.timerSec - (parseInt(document.getElementById?.('timer-val')?.textContent) || 0)));

  document.getElementById('quiz-content').innerHTML = `
    <div class="result-banner">
      <div class="result-emoji">${emoji}</div>
      <div class="result-score">${pct}%</div>
      <div class="result-label">${quizState.score}問 / ${total}問 正解</div>

      <div class="result-breakdown">
        <div class="result-cell">
          <div class="result-cell-val" style="color:var(--clr-success)">${quizState.score}</div>
          <div class="result-cell-label">正解</div>
        </div>
        <div class="result-cell">
          <div class="result-cell-val" style="color:var(--clr-error)">${total - quizState.score}</div>
          <div class="result-cell-label">不正解</div>
        </div>
        <div class="result-cell">
          <div class="result-cell-val">${Storage.getAccuracy() ?? '—'}%</div>
          <div class="result-cell-label">累計正答率</div>
        </div>
      </div>

      <div class="result-actions">
        <button class="btn btn-primary" onclick="initQuiz(quizState.category, quizState.mode)">
          もう一度
        </button>
        ${quizState.wrongIds.length > 0 ? `
        <button class="btn" onclick="reviewWrong()">
          間違えた問題を復習
        </button>` : ''}
        <button class="btn" onclick="switchTab('home')">ホームへ</button>
      </div>
    </div>
  `;

  // ホームの統計を更新
  updateHomeStats();
}

// ── 間違えた問題の復習 ──────────────────────────
function reviewWrong() {
  const wrongSet = quizState.set.filter(q => quizState.wrongIds.includes(q.id));
  if (!wrongSet.length) return;
  quizState.set = wrongSet;
  quizState.current = 0;
  quizState.score = 0;
  quizState.answered = false;
  quizState.wrongIds = [];
  renderQuestion();
}

// ── ヘルパー ────────────────────────────────────
function _catClass(cat) {
  return { '電気理論': 'theory', '配線設計': 'design', '材料・工具': 'tools', '法令': 'law' }[cat] || '';
}
function _diffStars(diff) {
  return [1,2,3].map(i =>
    `<span class="${i <= diff ? 'filled' : ''}"></span>`
  ).join('');
}
