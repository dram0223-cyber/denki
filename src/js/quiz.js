let currentQ = 0;
let answered = false;
let score = 0;
let totalAnswered = 0;
let quizSet = [];
let currentCategory = null;

function initQuiz(cat) {
  const pool = cat ? questions.filter(q => q.category === cat) : [...questions];
  quizSet = pool.sort(() => Math.random() - 0.5).slice(0, Math.min(5, pool.length));
  currentQ = 0; score = 0; answered = false;
  renderQuestion();
}

function renderQuestion() {
  const container = document.getElementById('quiz-content');
  if (currentQ >= quizSet.length) {
    const pct = Math.round((score / quizSet.length) * 100);
    totalAnswered += quizSet.length;
    document.getElementById('today-count').textContent = totalAnswered;
    document.getElementById('acc-rate').textContent = pct + '%';
    container.innerHTML = `<div class="result-banner">
      <div class="result-score">${pct}%</div>
      <div class="result-label">${score}問 / ${quizSet.length}問 正解</div>
      <button class="btn primary" onclick="initQuiz(currentCategory)" style="margin-right:8px;">もう一度</button>
      <button class="btn" onclick="switchTab('home')">ホームへ</button>
    </div>`;
    return;
  }
  const q = quizSet[currentQ];
  answered = false;
  container.innerHTML = `
    <button class="back-btn" onclick="switchTab('home')">← カテゴリ選択</button>
    <div class="q-header">
      <span class="q-category">${q.category}</span>
      <span class="q-badge">問 ${currentQ + 1} / ${quizSet.length}</span>
    </div>
    <div class="q-text">${q.text}</div>
    <div class="choices" id="choices-container">
      ${q.choices.map((c, i) => `<div class="choice" id="choice-${i}" onclick="selectAnswer(${i})">
        <span class="choice-num">${['ア', 'イ', 'ウ', 'エ'][i]}</span>
        <span class="choice-text">${c}</span>
      </div>`).join('')}
    </div>
    <div class="explanation" id="explanation">
      <div class="exp-title">解説</div>
      <div class="exp-text">${q.explanation}</div>
    </div>
    <div class="q-actions">
      <button class="btn primary" id="next-btn" onclick="nextQuestion()" style="display:none;">次の問題 →</button>
    </div>
  `;
}

function selectAnswer(idx) {
  if (answered) return;
  answered = true;
  const q = quizSet[currentQ];
  document.querySelectorAll('.choice').forEach(c => c.classList.add('disabled'));
  document.getElementById('choice-' + idx).classList.add(idx === q.answer ? 'correct' : 'wrong');
  if (idx !== q.answer) document.getElementById('choice-' + q.answer).classList.add('correct');
  document.getElementById('explanation').classList.add('show');
  document.getElementById('next-btn').style.display = 'inline-block';
  if (idx === q.answer) score++;
}

function nextQuestion() {
  currentQ++;
  renderQuestion();
}
