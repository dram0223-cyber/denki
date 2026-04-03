const TAB_ORDER = ['home', 'quiz', 'formula', 'vocab', 'wiring'];

function switchTab(tab) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.getElementById('sec-' + tab).classList.add('active');
  document.querySelectorAll('.tab')[TAB_ORDER.indexOf(tab)].classList.add('active');
  if (tab === 'quiz')   initQuiz(currentCategory);
  if (tab === 'vocab')  initVocab();
  if (tab === 'wiring') initWiring();
}

function startCategory(cat) {
  currentCategory = cat;
  switchTab('quiz');
}

// 初期化
initQuiz(null);
initVocab();
initWiring();
