// ============================================================
//  wiring.js — 基本電気回路図（第1〜4章）
// ============================================================

const circuitScenarios = [
  {
    id: 'series',
    title: '直列回路（第1章）',
    description: '抵抗を直列接続した回路。合成抵抗は各抵抗の和。同じ電流が全素子を流れる。',
    svgContent: _svgSeries(),
    question: 'R₁=10Ω・R₂=20Ω を直列接続し 30V を加えたとき、流れる電流は？',
    choices: ['1 A', '2 A', '3 A'],
    answer: 0,
    explanation: '合成抵抗 R = 10 + 20 = 30Ω。I = V/R = 30/30 = 1A。直列回路では全素子に同じ電流が流れる。'
  },
  {
    id: 'parallel',
    title: '並列回路（第1章）',
    description: '抵抗を並列接続した回路。合成抵抗は各抵抗より小さくなる。各抵抗に同じ電圧がかかる。',
    svgContent: _svgParallel(),
    question: 'R₁=6Ω・R₂=12Ω の並列接続の合成抵抗は？',
    choices: ['4 Ω', '6 Ω', '18 Ω'],
    answer: 0,
    explanation: 'R = (R₁×R₂)/(R₁+R₂) = (6×12)/(6+12) = 72/18 = 4Ω。並列では合成抵抗は各抵抗より小さくなる。'
  },
  {
    id: 'electromagnet',
    title: 'コイルと電磁力（第2章）',
    description: '磁界中の電流に働く力（電磁力）。F = BIL の式で計算できる。方向はフレミングの左手の法則。',
    svgContent: _svgCoil(),
    question: 'B=2T の磁界中に I=3A・L=0.5m の導体を置いたとき働く力は？',
    choices: ['3 N', '6 N', '1 N'],
    answer: 0,
    explanation: 'F = BIL = 2 × 3 × 0.5 = 3N。フレミングの左手の法則で力の方向を判定する。'
  },
  {
    id: 'capacitor',
    title: 'コンデンサ回路（第3章）',
    description: 'コンデンサの直列・並列接続。直列では合成容量が小さく、並列では大きくなる（抵抗と逆）。',
    svgContent: _svgCapacitor(),
    question: 'C₁=4μF・C₂=6μF を直列接続した合成静電容量は？',
    choices: ['2.4 μF', '10 μF', '5 μF'],
    answer: 0,
    explanation: '1/C = 1/4 + 1/6 = 5/12 → C = 2.4μF。直列では容量の「積÷和」（抵抗の並列と同形）。'
  },
  {
    id: 'rl-circuit',
    title: 'RL直列回路（第4章）',
    description: '抵抗 R とコイル L の直列交流回路。インピーダンス Z = √(R²+XL²)。位相は電流が遅れる。',
    svgContent: _svgRL(),
    question: 'R=3Ω・XL=4Ω の RL 直列回路のインピーダンスは？',
    choices: ['5 Ω', '7 Ω', '1 Ω'],
    answer: 0,
    explanation: 'Z = √(3²+4²) = √25 = 5Ω。3-4-5 の直角三角形。力率 cosθ = R/Z = 3/5 = 0.6。'
  }
];

let currentCircuit = 0;
let circuitAnswered = false;

function initWiring() {
  const container = document.getElementById('wiring-content');
  if (!container) return;

  const labels = ['直列回路', '並列回路', 'コイル・磁界', 'コンデンサ', 'RL直列'];
  const chips = circuitScenarios.map((sc, i) =>
    `<button class="wiring-chip ${i === currentCircuit ? 'active' : ''}"
      onclick="selectCircuitScenario(${i})">${labels[i]}</button>`
  ).join('');

  const sc = circuitScenarios[currentCircuit];
  circuitAnswered = false;

  container.innerHTML = `
    <div class="wiring-nav">${chips}</div>
    <div class="wiring-card">
      <div class="wiring-title">${sc.title}</div>
      <div class="wiring-svg-area">${sc.svgContent}</div>
      <div class="wiring-q-text">${sc.description}</div>
    </div>
    <div style="background:var(--clr-surface);border:1px solid var(--clr-border);border-radius:var(--radius-lg);overflow:hidden;box-shadow:var(--shadow-sm)">
      <div style="padding:12px 16px;font-size:14px;font-weight:700;color:var(--clr-text)">
        ❓ ${sc.question}
      </div>
      <div class="choices" id="wiring-choices" style="padding:0 16px 16px">
        ${sc.choices.map((c, i) => `
          <div class="choice" id="wchoice-${i}" onclick="selectCircuitAnswer(${i})">
            <div class="choice-label">${['ア','イ','ウ'][i]}</div>
            <div class="choice-text">${c}</div>
            <div class="choice-check"></div>
          </div>`).join('')}
      </div>
      <div class="explanation" id="wiring-exp">
        <div class="exp-header"><span class="exp-icon">💡</span><span class="exp-label">解説</span></div>
        <div class="exp-text">${sc.explanation}</div>
      </div>
    </div>
  `;
}

function selectCircuitScenario(idx) {
  currentCircuit = idx;
  initWiring();
}

function selectCircuitAnswer(idx) {
  if (circuitAnswered) return;
  circuitAnswered = true;
  const sc = circuitScenarios[currentCircuit];
  const isCorrect = idx === sc.answer;
  document.querySelectorAll('#wiring-choices .choice').forEach(c => c.classList.add('disabled'));
  const chosen = document.getElementById(`wchoice-${idx}`);
  chosen.classList.add(isCorrect ? 'correct' : 'wrong');
  chosen.querySelector('.choice-check').textContent = isCorrect ? '✓' : '✗';
  if (!isCorrect) {
    const correct = document.getElementById(`wchoice-${sc.answer}`);
    correct.classList.add('correct');
    correct.querySelector('.choice-check').textContent = '✓';
  }
  document.getElementById('wiring-exp').classList.add('show');
}

// ═══════════════════════════════════════
//  SVG 回路図
// ═══════════════════════════════════════

function _svgSeries() {
  // 直列回路: E ─── R1 ─── R2 ─── (戻る)
  return `<svg viewBox="0 0 560 140" xmlns="http://www.w3.org/2000/svg" style="max-height:140px;width:100%">
  <!-- 電源（左縦） -->
  <line x1="60" y1="30" x2="60" y2="60" stroke="#333" stroke-width="2"/>
  <line x1="45" y1="60" x2="75" y2="60" stroke="#333" stroke-width="3"/>
  <line x1="50" y1="72" x2="70" y2="72" stroke="#333" stroke-width="1.5"/>
  <line x1="60" y1="72" x2="60" y2="110" stroke="#333" stroke-width="2"/>
  <text x="28" y="68" font-size="11" fill="#3B5BDB" font-weight="700">E=30V</text>
  <!-- 上辺 -->
  <line x1="60" y1="30" x2="180" y2="30" stroke="#1A1D2E" stroke-width="2"/>
  <!-- R1 -->
  <rect x="180" y="18" width="90" height="24" rx="4" fill="#EEF2FF" stroke="#3B5BDB" stroke-width="1.5"/>
  <text x="225" y="34" font-size="12" text-anchor="middle" fill="#3B5BDB" font-weight="700">R₁=10Ω</text>
  <line x1="270" y1="30" x2="360" y2="30" stroke="#1A1D2E" stroke-width="2"/>
  <!-- R2 -->
  <rect x="360" y="18" width="90" height="24" rx="4" fill="#EEF2FF" stroke="#3B5BDB" stroke-width="1.5"/>
  <text x="405" y="34" font-size="12" text-anchor="middle" fill="#3B5BDB" font-weight="700">R₂=20Ω</text>
  <!-- 右辺 → 下辺 → 戻る -->
  <line x1="450" y1="30" x2="500" y2="30" stroke="#1A1D2E" stroke-width="2"/>
  <line x1="500" y1="30" x2="500" y2="110" stroke="#1A1D2E" stroke-width="2"/>
  <line x1="60" y1="110" x2="500" y2="110" stroke="#1A1D2E" stroke-width="2"/>
  <!-- 電流矢印 -->
  <text x="130" y="22" font-size="11" text-anchor="middle" fill="#E67700" font-weight="600">→ I</text>
  <!-- ラベル -->
  <text x="280" y="128" font-size="11" text-anchor="middle" fill="#2F9E44" font-weight="600">R合成 = 30Ω　I = 1A</text>
</svg>`;
}

function _svgParallel() {
  // 並列回路: 左縦バス ─ 2本の並列枝(R1上/R2下) ─ 右縦バス ─ E ─ 左縦バス
  return `<svg viewBox="0 0 560 200" xmlns="http://www.w3.org/2000/svg" style="max-height:200px;width:100%">
  <!-- 左縦バス -->
  <line x1="80" y1="40" x2="80" y2="160" stroke="#1A1D2E" stroke-width="2"/>
  <!-- 右縦バス -->
  <line x1="460" y1="40" x2="460" y2="160" stroke="#1A1D2E" stroke-width="2"/>
  <!-- R1 枝（上） -->
  <line x1="80" y1="60" x2="180" y2="60" stroke="#1A1D2E" stroke-width="2"/>
  <rect x="180" y="47" width="100" height="26" rx="4" fill="#EEF2FF" stroke="#3B5BDB" stroke-width="1.5"/>
  <text x="230" y="64" font-size="12" text-anchor="middle" fill="#3B5BDB" font-weight="700">R₁ = 6Ω</text>
  <line x1="280" y1="60" x2="460" y2="60" stroke="#1A1D2E" stroke-width="2"/>
  <!-- R2 枝（下） -->
  <line x1="80" y1="140" x2="180" y2="140" stroke="#1A1D2E" stroke-width="2"/>
  <rect x="180" y="127" width="100" height="26" rx="4" fill="#F3F0FF" stroke="#7048E8" stroke-width="1.5"/>
  <text x="230" y="144" font-size="12" text-anchor="middle" fill="#7048E8" font-weight="700">R₂ = 12Ω</text>
  <line x1="280" y1="140" x2="460" y2="140" stroke="#1A1D2E" stroke-width="2"/>
  <!-- 電源（右側） -->
  <line x1="520" y1="40" x2="520" y2="80" stroke="#333" stroke-width="2"/>
  <line x1="505" y1="80" x2="535" y2="80" stroke="#333" stroke-width="3"/>
  <line x1="510" y1="92" x2="530" y2="92" stroke="#333" stroke-width="1.5"/>
  <line x1="520" y1="92" x2="520" y2="160" stroke="#333" stroke-width="2"/>
  <!-- 電源と右縦バスの接続（上・下） -->
  <line x1="460" y1="40" x2="520" y2="40" stroke="#1A1D2E" stroke-width="2"/>
  <line x1="460" y1="160" x2="520" y2="160" stroke="#1A1D2E" stroke-width="2"/>
  <!-- 電源と左縦バスの接続（上・下） -->
  <line x1="80" y1="40" x2="30" y2="40" stroke="#1A1D2E" stroke-width="2"/>
  <line x1="30" y1="40" x2="30" y2="160" stroke="#1A1D2E" stroke-width="2"/>
  <line x1="30" y1="160" x2="80" y2="160" stroke="#1A1D2E" stroke-width="2"/>
  <!-- ノード点 -->
  <circle cx="80" cy="60" r="4" fill="#1A1D2E"/>
  <circle cx="80" cy="140" r="4" fill="#1A1D2E"/>
  <circle cx="460" cy="60" r="4" fill="#1A1D2E"/>
  <circle cx="460" cy="140" r="4" fill="#1A1D2E"/>
  <!-- 電源ラベル -->
  <text x="546" y="92" font-size="11" fill="#3B5BDB" font-weight="700">E</text>
  <!-- 合成抵抗ラベル -->
  <text x="270" y="188" font-size="11" text-anchor="middle" fill="#2F9E44" font-weight="600">R合成 = 4Ω</text>
</svg>`;
}

function _svgCoil() {
  return `<svg viewBox="0 0 500 210" xmlns="http://www.w3.org/2000/svg" style="max-height:210px;width:100%">
  <!-- 磁界（上から下への矢印） -->
  <text x="250" y="20" font-size="12" text-anchor="middle" fill="#1C7ED6" font-weight="700">磁界 B = 2T（上向き ↑）</text>
  <!-- 磁界矢印群 -->
  <line x1="160" y1="35" x2="160" y2="75" stroke="#1C7ED6" stroke-width="1.5" stroke-dasharray="4,2"/>
  <line x1="250" y1="35" x2="250" y2="75" stroke="#1C7ED6" stroke-width="1.5" stroke-dasharray="4,2"/>
  <line x1="340" y1="35" x2="340" y2="75" stroke="#1C7ED6" stroke-width="1.5" stroke-dasharray="4,2"/>
  <polygon points="160,35 155,50 165,50" fill="#1C7ED6"/>
  <polygon points="250,35 245,50 255,50" fill="#1C7ED6"/>
  <polygon points="340,35 335,50 345,50" fill="#1C7ED6"/>
  <!-- 導体（水平） -->
  <rect x="130" y="80" width="240" height="40" rx="6" fill="#FFF4E6" stroke="#E67700" stroke-width="2"/>
  <text x="250" y="97" font-size="13" text-anchor="middle" fill="#E67700" font-weight="700">導体</text>
  <text x="250" y="113" font-size="11" text-anchor="middle" fill="#E67700">L = 0.5 m</text>
  <!-- 電流（導体右端から流れ込む方向） -->
  <line x1="370" y1="100" x2="430" y2="100" stroke="#3B5BDB" stroke-width="2"/>
  <polygon points="370,100 382,95 382,105" fill="#3B5BDB"/>
  <text x="445" y="104" font-size="12" fill="#3B5BDB" font-weight="700">I = 3A</text>
  <!-- 力（上向き） -->
  <line x1="250" y1="80" x2="250" y2="45" stroke="#2F9E44" stroke-width="3"/>
  <polygon points="250,40 243,55 257,55" fill="#2F9E44"/>
  <!-- 力ラベル -->
  <rect x="168" y="145" width="164" height="28" rx="6" fill="#EBFBEE" stroke="#2F9E44" stroke-width="1.5"/>
  <text x="250" y="163" font-size="13" text-anchor="middle" fill="#2F9E44" font-weight="700">F = BIL = 3 N（上向き）</text>
  <!-- 計算式 -->
  <text x="250" y="198" font-size="11" text-anchor="middle" fill="#6B7090">F = 2 × 3 × 0.5 = 3N</text>
</svg>`;
}

function _svgCapacitor() {
  return `<svg viewBox="0 0 560 180" xmlns="http://www.w3.org/2000/svg" style="max-height:180px;width:100%">
  <!-- 電源（左縦） -->
  <line x1="60" y1="30" x2="60" y2="65" stroke="#333" stroke-width="2"/>
  <line x1="45" y1="65" x2="75" y2="65" stroke="#333" stroke-width="3"/>
  <line x1="50" y1="77" x2="70" y2="77" stroke="#333" stroke-width="1.5"/>
  <line x1="60" y1="77" x2="60" y2="115" stroke="#333" stroke-width="2"/>
  <text x="20" y="73" font-size="11" fill="#3B5BDB" font-weight="700">E</text>
  <!-- 上辺 -->
  <line x1="60" y1="30" x2="190" y2="30" stroke="#1A1D2E" stroke-width="2"/>
  <!-- C1 の極板 -->
  <line x1="190" y1="15" x2="190" y2="45" stroke="#3B5BDB" stroke-width="3"/>
  <line x1="210" y1="15" x2="210" y2="45" stroke="#3B5BDB" stroke-width="3"/>
  <text x="200" y="62" font-size="11" text-anchor="middle" fill="#3B5BDB" font-weight="700">C₁=4μF</text>
  <!-- C1 → C2 の接続線 -->
  <line x1="210" y1="30" x2="330" y2="30" stroke="#1A1D2E" stroke-width="2"/>
  <!-- C2 の極板 -->
  <line x1="330" y1="15" x2="330" y2="45" stroke="#7048E8" stroke-width="3"/>
  <line x1="350" y1="15" x2="350" y2="45" stroke="#7048E8" stroke-width="3"/>
  <text x="340" y="62" font-size="11" text-anchor="middle" fill="#7048E8" font-weight="700">C₂=6μF</text>
  <!-- 右辺 → 下辺 → 戻る -->
  <line x1="350" y1="30" x2="490" y2="30" stroke="#1A1D2E" stroke-width="2"/>
  <line x1="490" y1="30" x2="490" y2="115" stroke="#1A1D2E" stroke-width="2"/>
  <line x1="60" y1="115" x2="490" y2="115" stroke="#1A1D2E" stroke-width="2"/>
  <!-- 合成容量 -->
  <rect x="175" y="130" width="200" height="28" rx="6" fill="#F3F0FF" stroke="#7048E8" stroke-width="1.5"/>
  <text x="275" y="148" font-size="12" text-anchor="middle" fill="#7048E8" font-weight="700">合成 C = 2.4 μF</text>
  <!-- 計算式 -->
  <text x="275" y="170" font-size="11" text-anchor="middle" fill="#6B7090">1/C = 1/4 + 1/6 = 5/12 → C = 2.4μF</text>
</svg>`;
}

function _svgRL() {
  return `<svg viewBox="0 0 560 200" xmlns="http://www.w3.org/2000/svg" style="max-height:200px;width:100%">
  <!-- 交流電源（左縦） -->
  <circle cx="60" cy="75" r="28" fill="none" stroke="#9BA3BE" stroke-width="1.5"/>
  <path d="M48,75 Q54,60 60,75 Q66,90 72,75" fill="none" stroke="#333" stroke-width="1.5"/>
  <text x="60" y="120" font-size="10" text-anchor="middle" fill="#6B7090">交流電源</text>
  <!-- 左辺（上） -->
  <line x1="60" y1="47" x2="60" y2="30" stroke="#333" stroke-width="2"/>
  <line x1="60" y1="30" x2="170" y2="30" stroke="#1A1D2E" stroke-width="2"/>
  <!-- R -->
  <rect x="170" y="17" width="90" height="26" rx="4" fill="#EEF2FF" stroke="#3B5BDB" stroke-width="1.5"/>
  <text x="215" y="33" font-size="12" text-anchor="middle" fill="#3B5BDB" font-weight="700">R = 3Ω</text>
  <line x1="260" y1="30" x2="330" y2="30" stroke="#1A1D2E" stroke-width="2"/>
  <!-- L（コイル記号） -->
  <path d="M330,30 Q338,14 346,30 Q354,14 362,30 Q370,14 378,30 Q386,14 394,30" fill="none" stroke="#7048E8" stroke-width="2.5"/>
  <text x="362" y="56" font-size="12" text-anchor="middle" fill="#7048E8" font-weight="700">L（XL=4Ω）</text>
  <!-- 右辺 → 下辺 → 戻る -->
  <line x1="394" y1="30" x2="490" y2="30" stroke="#1A1D2E" stroke-width="2"/>
  <line x1="490" y1="30" x2="490" y2="103" stroke="#1A1D2E" stroke-width="2"/>
  <line x1="60" y1="103" x2="490" y2="103" stroke="#1A1D2E" stroke-width="2"/>
  <line x1="60" y1="103" x2="60" y2="103" stroke="#1A1D2E" stroke-width="2"/>
  <!-- インピーダンス三角形 -->
  <text x="280" y="128" font-size="12" text-anchor="middle" fill="#2F9E44" font-weight="700">Z = √(3²+4²) = 5Ω</text>
  <!-- ベクトル図 -->
  <line x1="100" y1="185" x2="160" y2="185" stroke="#3B5BDB" stroke-width="2"/>
  <text x="130" y="180" font-size="10" text-anchor="middle" fill="#3B5BDB">R=3</text>
  <line x1="160" y1="185" x2="160" y2="145" stroke="#7048E8" stroke-width="2"/>
  <text x="173" y="168" font-size="10" fill="#7048E8">XL=4</text>
  <line x1="100" y1="185" x2="160" y2="145" stroke="#2F9E44" stroke-width="2.5"/>
  <text x="118" y="158" font-size="10" fill="#2F9E44" font-weight="700">Z=5</text>
  <!-- 力率 -->
  <text x="280" y="150" font-size="11" text-anchor="middle" fill="#6B7090">力率 cosθ = R/Z = 3/5 = 0.6</text>
</svg>`;
}
