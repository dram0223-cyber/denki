# 電気計算 学習アプリ — Claude Code ガイド

## プロジェクト概要

`D:\Project\denki` は第二種電気工事士試験の「電気計算」分野に特化した学習アプリ。
Vanilla JS + HTML + CSS のシングルページアプリ（外部フレームワーク不使用）。

### ディレクトリ構造
```
denki/
├── index.html              # メインHTML（タブ構成）
├── serve.js                # 開発用HTTPサーバー（port 8000）
├── src/
│   ├── css/style.css       # デザイントークン（CSS変数）
│   ├── data/
│   │   ├── questions.js    # 問題データ（Excel生成・147問）
│   │   └── vocab.js        # 用語データ（4章分）
│   └── js/
│       ├── app.js          # タブ切替・ホーム統計・電卓
│       ├── quiz.js         # 問題ロジック（numeric/choice両対応）
│       ├── flashcard.js    # 用語フラッシュカード
│       ├── wiring.js       # 回路図（5種）+ 確認問題
│       ├── stats.js        # 学習履歴グラフ
│       ├── storage.js      # localStorage永続化
│       └── achievements.js # 実績バッジ
├── assets/questions/       # 問題画像（Excel抽出）
└── CLAUDE.md               # このファイル
```

### 関連プロジェクト
- `D:\Project\denki-keisan\` — Excelドキュメント + questions.js 生成スクリプト
  - `document/*.xlsx` — 第1〜4章の問題Excel
  - `tools/generate_questions.py` — Excel → questions.js 変換ツール
  - 生成後、`denki/src/data/questions.js` と `denki/assets/questions/` に自動コピー

## 問題カテゴリ
| カテゴリ名 | 内容 |
|---|---|
| `第1章 直流回路` | オームの法則・合成抵抗・電力・キルヒホッフ |
| `第2章 電流と磁気` | 電磁力・インダクタンス・電磁エネルギー |
| `第3章 静電気` | 静電容量・コンデンサ・静電エネルギー |
| `第4章 交流回路` | インピーダンス・力率・三相交流 |

## コーディングルール
- `questions.js` は `generate_questions.py` で再生成する。手動編集しない
- 問題画像パスは `/assets/questions/` で固定（serve.js が decodeURIComponent 対応済み）
- quiz.js は `question_type: 'numeric'` と `'choice'` 両方に対応

## 開発サーバー
```bash
# 起動（ポート8000）
cd /d/Project/denki && node serve.js

# 問題データ再生成
cd /d/Project/denki-keisan
/c/Users/dram/AppData/Local/Programs/Python/Python312/python.exe tools/generate_questions.py
```

## 電気回路図ルール
→ `skills.md` 参照
