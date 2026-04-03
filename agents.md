# エージェント定義

このプロジェクトで使用するエージェントの役割・使い方を定義します。

---

## circuit-diagram-agent

**目的:** JIS C 0617 準拠の電気回路図を Draw.io XML で生成する

**使う場面:**
- `wiring.js` の回路図SVGを追加・修正するとき
- 新しい章の回路例を追加するとき
- 既存の回路図が不正確なとき

**知識ベース:** `skills.md` の「電気回路図ルール」セクション

**出力形式:** Draw.io XML（`mcp__drawio__open_drawio_xml` で確認後、SVGを `wiring.js` に反映）

**タスク例:**
```
RLC直列共振回路のDraw.io XMLを生成し、wiring.jsに追加してください。
素子: R=10Ω, L=0.1H, C=100μF, 交流電源
```

---

## question-generator-agent

**目的:** Excelドキュメントから問題データを再生成する

**使う場面:**
- Excelに問題を追加・修正したとき
- 画像の割り当てを確認・修正したとき

**手順:**
1. `D:\Project\denki-keisan\tools\generate_questions.py` を実行
2. `denki\src\data\questions.js` と `denki\assets\questions\` に自動コピー
3. サーバー再起動・ブラウザリロードで確認

**コマンド:**
```bash
cd /d/Project/denki-keisan
/c/Users/dram/AppData/Local/Programs/Python/Python312/python.exe tools/generate_questions.py
```

---

## vocab-agent

**目的:** 用語データ（`vocab.js`）を更新・拡充する

**使う場面:**
- 用語を追加・修正するとき
- カテゴリ（第1〜4章）ごとに整理するとき

**データ形式:**
```js
{
  term: '用語名',
  reading: 'よみがな',
  category: '第N章 xxx',   // 必ず4章のいずれか
  def: '説明文',
  example: '計算例や具体例'
}
```
