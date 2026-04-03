// ============================================================
//  flashcard.js — フラッシュカード（SRS + フリップアニメーション）
// ============================================================

let fcState = {
  queue: [],
  currentIdx: 0,
  flipped: false,
  filter: 'all',   // 'all' | 'due' | '電気理論' | '材料' | ...
  mode: 'srs',     // 'srs' | 'list'
};

// ── 初期化 ──────────────────────────────────────
function initVocab(filter) {
  fcState.filter = filter || 'all';
  if (fcState.mode === 'srs') {
    initFlashcard();
  } else {
    renderVocabList();
  }
}

// ── フラッシュカードモード ───────────────────────
function initFlashcard() {
  fcState.mode = 'srs';
  let pool;
  if (fcState.filter === 'due') {
    pool = Storage.getDueSRSTerms();
  } else if (fcState.filter === 'all') {
    pool = [...vocabData];
  } else {
    pool = vocabData.filter(v => v.category === fcState.filter);
  }
  pool = pool.sort(() => Math.random() - 0.5);
  fcState.queue = pool;
  fcState.currentIdx = 0;
  fcState.flipped = false;
  renderFlashcard();
}

function renderFlashcard() {
  const container = document.getElementById('vocab-content');
  if (!container) return;

  const dueCount = Storage.getDueSRSTerms().length;
  const catCounts = {};
  vocabData.forEach(v => { catCounts[v.category] = (catCounts[v.category] || 0) + 1; });

  const filters = [
    { key: 'all', label: `すべて (${vocabData.length})` },
    { key: 'due', label: `今日の復習 (${dueCount})` },
    ...Object.entries(catCounts).map(([k, n]) => ({ key: k, label: `${k} (${n})` }))
  ];

  if (!fcState.queue.length) {
    container.innerHTML = `
      <div class="filter-bar">
        ${filters.map(f => `<button class="filter-chip ${fcState.filter === f.key ? 'active' : ''}"
          onclick="initVocab('${f.key}')">${f.label}</button>`).join('')}
      </div>
      <div class="text-center mt-2" style="padding:2rem;color:var(--clr-muted)">
        <div style="font-size:48px">🎉</div>
        <div style="margin-top:.5rem;font-weight:700">今日の復習カードはありません！</div>
        <div style="font-size:13px;margin-top:4px">また明日来てください</div>
        <button class="btn mt-2" onclick="fcState.filter='all';initFlashcard()">全カード表示</button>
      </div>`;
    return;
  }

  const v = fcState.queue[fcState.currentIdx];
  const srs = Storage.getSRS(v.term);
  const progress = Math.round((fcState.currentIdx / fcState.queue.length) * 100);

  container.innerHTML = `
    <div class="filter-bar">
      ${filters.map(f => `<button class="filter-chip ${fcState.filter === f.key ? 'active' : ''}"
        onclick="initVocab('${f.key}')">${f.label}</button>`).join('')}
    </div>

    <div class="quiz-progress" style="margin-bottom:1rem">
      <div class="progress-track">
        <div class="progress-fill" style="width:${progress}%"></div>
      </div>
      <div class="progress-labels">
        <span>${fcState.currentIdx + 1} / ${fcState.queue.length}</span>
        <span>復習 ${dueCount}件</span>
      </div>
    </div>

    <div class="flashcard-area" style="min-height:220px">
      <div class="flashcard ${fcState.flipped ? 'flipped' : ''}" id="flashcard" onclick="flipCard()">
        <div class="flashcard-front">
          <div class="fc-hint">カードをタップして答えを確認</div>
          <span class="fc-category-tag" style="background:rgba(255,255,255,.2);color:#fff">${v.category}</span>
          <div class="fc-term">${v.term}</div>
          ${v.reading ? `<div class="fc-reading">（${v.reading}）</div>` : ''}
        </div>
        <div class="flashcard-back">
          <div class="fc-category-tag" style="background:var(--clr-primary-l);color:var(--clr-primary)">${v.category}</div>
          <div class="fc-def">${v.def}</div>
          ${v.example ? `<div class="fc-example">${v.example}</div>` : ''}
        </div>
      </div>
    </div>

    <div id="srs-section" style="${fcState.flipped ? '' : 'display:none'}">
      <div style="font-size:12px;color:var(--clr-muted);text-align:center;margin-bottom:8px">
        どのくらい覚えていましたか？
      </div>
      <div class="srs-buttons">
        <button class="srs-btn srs-btn-again" onclick="rateSRS(0)">
          もう一度<br>
          <div class="srs-next-label">${Storage.getNextSRSLabel(v.term, 0)}</div>
        </button>
        <button class="srs-btn srs-btn-hard" onclick="rateSRS(1)">
          難しい<br>
          <div class="srs-next-label">${Storage.getNextSRSLabel(v.term, 1)}</div>
        </button>
        <button class="srs-btn srs-btn-good" onclick="rateSRS(2)">
          覚えた<br>
          <div class="srs-next-label">${Storage.getNextSRSLabel(v.term, 2)}</div>
        </button>
        <button class="srs-btn srs-btn-easy" onclick="rateSRS(3)">
          簡単<br>
          <div class="srs-next-label">${Storage.getNextSRSLabel(v.term, 3)}</div>
        </button>
      </div>
    </div>

    <div style="display:flex;gap:8px;margin-top:1rem;justify-content:center">
      <button class="btn" onclick="prevCard()" ${fcState.currentIdx === 0 ? 'disabled' : ''}>← 前へ</button>
      <button class="btn" onclick="skipCard()">スキップ →</button>
      <button class="btn" onclick="toggleVocabMode()">リスト表示</button>
    </div>
  `;
}

function flipCard() {
  fcState.flipped = !fcState.flipped;
  const card = document.getElementById('flashcard');
  const srs  = document.getElementById('srs-section');
  if (card) card.classList.toggle('flipped', fcState.flipped);
  if (srs)  srs.style.display = fcState.flipped ? '' : 'none';
}

function rateSRS(quality) {
  const v = fcState.queue[fcState.currentIdx];
  Storage.updateSRS(v.term, quality);
  const newBadges = Storage.checkAndAwardBadges();
  if (newBadges.length) Achievements.showNewBadges(newBadges);
  nextCard();
}

function nextCard() {
  fcState.currentIdx++;
  fcState.flipped = false;
  if (fcState.currentIdx >= fcState.queue.length) {
    showToast('🎉 このセットのカードを全部確認しました！', 'success');
    fcState.currentIdx = 0;
  }
  renderFlashcard();
}

function prevCard() {
  if (fcState.currentIdx > 0) {
    fcState.currentIdx--;
    fcState.flipped = false;
    renderFlashcard();
  }
}

function skipCard() { nextCard(); }

// ── リストモード ─────────────────────────────────
function toggleVocabMode() {
  fcState.mode = fcState.mode === 'srs' ? 'list' : 'srs';
  if (fcState.mode === 'list') renderVocabList();
  else initFlashcard();
}

let _vocabSearchTerm = '';
function renderVocabList() {
  const container = document.getElementById('vocab-content');
  if (!container) return;

  const dueCount = Storage.getDueSRSTerms().length;
  const catCounts = {};
  vocabData.forEach(v => { catCounts[v.category] = (catCounts[v.category] || 0) + 1; });
  const filters = [
    { key: 'all', label: `すべて (${vocabData.length})` },
    { key: 'due', label: `今日の復習 (${dueCount})` },
    ...Object.entries(catCounts).map(([k, n]) => ({ key: k, label: `${k} (${n})` }))
  ];

  let pool = fcState.filter === 'all' ? [...vocabData]
    : fcState.filter === 'due' ? Storage.getDueSRSTerms()
    : vocabData.filter(v => v.category === fcState.filter);

  if (_vocabSearchTerm) {
    pool = pool.filter(v =>
      v.term.includes(_vocabSearchTerm) ||
      (v.reading && v.reading.includes(_vocabSearchTerm)) ||
      v.def.includes(_vocabSearchTerm)
    );
  }

  container.innerHTML = `
    <div class="filter-bar">
      ${filters.map(f => `<button class="filter-chip ${fcState.filter === f.key ? 'active' : ''}"
        onclick="fcState.filter='${f.key}';renderVocabList()">${f.label}</button>`).join('')}
    </div>
    <div style="display:flex;gap:8px;margin-bottom:10px">
      <input class="vocab-search" type="search" placeholder="用語を検索..." value="${_vocabSearchTerm}"
        oninput="_vocabSearchTerm=this.value;renderVocabList()" />
      <button class="btn" onclick="toggleVocabMode()">カード表示</button>
    </div>
    <div class="vocab-list" id="vocab-list">
      ${pool.map((v, i) => {
        const srs = Storage.getSRS(v.term);
        const due = srs.due <= Date.now();
        return `
        <div class="vocab-card" id="vocab-${i}">
          <div class="vocab-front" onclick="toggleVocabCard(${i})">
            <div class="vocab-term-row">
              <div class="vocab-term">${v.term} ${due ? '<span style="color:var(--clr-warn);font-size:11px">復習</span>' : ''}</div>
              ${v.reading ? `<div class="vocab-reading">${v.reading}</div>` : ''}
            </div>
            <div class="vocab-expand">⌄</div>
          </div>
          <div class="vocab-body">
            <div class="vocab-def-text">${v.def}</div>
            ${v.example ? `<div class="vocab-example-text">${v.example}</div>` : ''}
          </div>
        </div>`;
      }).join('')}
    </div>
  `;
}

function toggleVocabCard(i) {
  const card = document.getElementById(`vocab-${i}`);
  if (card) card.classList.toggle('open');
}
