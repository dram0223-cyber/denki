function initWiring() {
  const c = document.getElementById('wiring-content');
  c.innerHTML = `
    <div class="wiring-q">配線図問題：下図はスイッチ1つでランプ1つを制御する単相100V回路です。</div>
    <div class="wiring-diagram">
      <svg viewBox="0 0 480 200" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-height:200px;">
        <rect x="10" y="80" width="60" height="40" rx="4" fill="none" stroke="#888780" stroke-width="1.5"/>
        <text x="40" y="103" font-size="12" text-anchor="middle" fill="#5F5E5A">電源</text>
        <text x="40" y="116" font-size="10" text-anchor="middle" fill="#888780">100V</text>
        <line x1="70" y1="90" x2="160" y2="90" stroke="#5F5E5A" stroke-width="1.5"/>
        <line x1="70" y1="110" x2="160" y2="110" stroke="#5F5E5A" stroke-width="1.5" stroke-dasharray="4,3"/>
        <rect x="160" y="78" width="60" height="24" rx="3" fill="none" stroke="#185FA5" stroke-width="1.5"/>
        <text x="190" y="94" font-size="12" text-anchor="middle" fill="#185FA5">SW</text>
        <line x1="220" y1="90" x2="340" y2="90" stroke="#5F5E5A" stroke-width="1.5"/>
        <line x1="160" y1="110" x2="340" y2="110" stroke="#5F5E5A" stroke-width="1.5" stroke-dasharray="4,3"/>
        <circle cx="360" cy="100" r="25" fill="none" stroke="#BA7517" stroke-width="1.5"/>
        <text x="360" y="105" font-size="13" text-anchor="middle" fill="#BA7517">L</text>
        <line x1="340" y1="90" x2="340" y2="75" stroke="#5F5E5A" stroke-width="1.5"/>
        <line x1="340" y1="75" x2="385" y2="75" stroke="#5F5E5A" stroke-width="1.5"/>
        <line x1="385" y1="75" x2="385" y2="90" stroke="#5F5E5A" stroke-width="1.5"/>
        <line x1="340" y1="110" x2="340" y2="125" stroke="#5F5E5A" stroke-width="1.5" stroke-dasharray="4,3"/>
        <line x1="340" y1="125" x2="385" y2="125" stroke="#5F5E5A" stroke-width="1.5" stroke-dasharray="4,3"/>
        <line x1="385" y1="125" x2="385" y2="110" stroke="#5F5E5A" stroke-width="1.5" stroke-dasharray="4,3"/>
        <text x="10" y="155" font-size="11" fill="#888780">— 非接地側（黒）　- - - 接地側（白）</text>
        <text x="10" y="170" font-size="11" fill="#888780">SW：スイッチ　L：ランプ</text>
      </svg>
    </div>
    <div class="q-text" style="font-size:14px;">この回路でスイッチ（SW）は、どちらの電線（黒・白）に接続するのが正しいか？</div>
    <div class="choices">
      <div class="choice" id="wc0" onclick="selectWiring(0, true)"><span class="choice-num">ア</span><span class="choice-text">非接地側（黒線）に接続する</span></div>
      <div class="choice" id="wc1" onclick="selectWiring(1, false)"><span class="choice-num">イ</span><span class="choice-text">接地側（白線）に接続する</span></div>
      <div class="choice" id="wc2" onclick="selectWiring(2, false)"><span class="choice-num">ウ</span><span class="choice-text">どちらでもよい</span></div>
    </div>
    <div class="explanation" id="wexp">
      <div class="exp-title">解説</div>
      <div class="exp-text">スイッチは必ず非接地側（黒線／電圧側）に接続します。接地側（白線）に接続するとスイッチを切っても器具に電圧がかかり続け、感電の危険があります。</div>
    </div>
  `;
}

function selectWiring(idx, correct) {
  ['wc0', 'wc1', 'wc2'].forEach(id => {
    document.getElementById(id).classList.add('disabled');
    document.getElementById(id).onclick = null;
  });
  document.getElementById('wc' + idx).classList.add(correct ? 'correct' : 'wrong');
  if (!correct) document.getElementById('wc0').classList.add('correct');
  document.getElementById('wexp').classList.add('show');
}
