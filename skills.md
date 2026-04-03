# スキル定義

---

## 電気回路図ルール（JIS C 0617 準拠）

高校・大学レベルの電気回路図を正しく描くための知識とルール。

---

### 1. 基本描画ルール

**線（導線）**
- 導線は**水平・垂直の直線のみ**。斜め線・曲線は使わない
- 曲がり角は**直角（90度）**のみ
- 曲がり角の位置に素子記号を配置しない

**接続点（ジャンクション）**
- T字接続・十字接続で「接続している」場合は**黒丸（●）を必ず付ける**
- 単純な直線上に他の線が接続していない場合は黒丸不要
- 交差しているだけ（接続していない）場合は黒丸なし
- **Draw.io では不要な黒丸を置かない**（ユーザー指摘：丸い点はいらない）

**矢印**
- 電流の向きを示す矢印は原則不要。素子と電源の配置で方向を表現する
- **Draw.io の回路図に装飾的な矢印を入れない**（ユーザー指摘）

**レイアウト**
- 電流の流れは**左から右**（または時計回り）
- 電源の正極（+）を上、負極（−）・GND を下に配置
- 素子は等間隔に配置し、ラベルは素子の外側（上または下）に記載

---

### 2. JIS C 0617 主要素子記号

#### 抵抗（Resistor）
- **形状:** 矩形（長方形）
- **Draw.io:** `shape=mxgraph.electrical.resistors.resistor_1`
- 寸法比率: 縦:横 = 1:2〜1:3
- ラベル例: `R₁ = 10Ω`

#### コンデンサ（Capacitor）
- **形状:** 平行2本線（| |）— 両側とも直線
- **Draw.io:** `shape=mxgraph.electrical.capacitors.capacitor_1`
- 電解コンデンサ: `shape=mxgraph.electrical.capacitors.capacitor_3`（片側曲線、+表示）
- ラベル例: `C₁ = 4μF`

#### コイル・インダクタ（Inductor）
- **形状:** 連続弧（半円の連続、右向きに展開）
- **Draw.io:** `shape=mxgraph.electrical.inductors.inductor_1`（空芯）
- 鉄芯コイル: `shape=mxgraph.electrical.inductors.iron_core`
- ラベル例: `L = 0.1H` / `XL = 4Ω`

#### 直流電圧源（DC Voltage Source）
- **形状:** 円 + 内部に長線（+）・短線（−）
- **Draw.io:** `shape=mxgraph.electrical.signal_sources.dc_source_1`
- 電池（単セル）: `shape=mxgraph.electrical.miscellaneous.monocell_battery`
- ラベル例: `E = 30V`

#### 交流電圧源（AC Voltage Source）
- **形状:** 円 + 内部に正弦波記号（〜）
- **Draw.io:** `shape=mxgraph.electrical.signal_sources.ac_source`
- ラベル例: `V = 100V, f = 50Hz`

#### 電流源（Current Source）
- **形状:** 円 + 内部に矢印（電流方向を示す）
- **Draw.io:** `shape=mxgraph.electrical.signal_sources.current_source`

#### スイッチ（SPST）
- **形状:** 線分 + 斜め開放線（開路を示す斜め棒）
- **Draw.io:** `shape=mxgraph.electrical.electro-mechanical.simple_switch`
- 2路スイッチ（SPDT）: `shape=mxgraph.electrical.electro-mechanical.2-way_switch`

#### 接地（Ground）
- **信号GND形状:** 逆三角形（三段の水平線、下に向かって短くなる）
- **保護接地形状:** 円＋十字線
- **Draw.io:** `shape=mxgraph.electrical.signal_sources.signal_ground`
- 保護接地: `shape=mxgraph.electrical.signal_sources.protective_earth`

#### ランプ（Lamp）
- **形状:** 円 + 内部に×印
- **Draw.io:** `shape=mxgraph.electrical.miscellaneous.lamp_1`

---

### 3. Draw.io XML テンプレート

#### 基本構造
```xml
<mxGraphModel>
  <root>
    <mxCell id="0"/>
    <mxCell id="1" parent="0"/>
    <!-- 素子・導線をここに追加 -->
  </root>
</mxGraphModel>
```

#### 素子配置の例（抵抗）
```xml
<mxCell id="r1" value="R₁ = 10Ω"
  style="shape=mxgraph.electrical.resistors.resistor_1;
         strokeColor=#000000;fillColor=#ffffff;
         verticalLabelPosition=bottom;verticalAlign=top;"
  vertex="1" parent="1">
  <mxGeometry x="200" y="100" width="60" height="20" as="geometry"/>
</mxCell>
```

#### 導線（水平）
```xml
<mxCell id="wire1" value=""
  style="endArrow=none;strokeColor=#000000;strokeWidth=1.5;"
  edge="1" parent="1">
  <mxGeometry relative="1" as="geometry">
    <mxPoint x="100" y="110" as="sourcePoint"/>
    <mxPoint x="200" y="110" as="targetPoint"/>
  </mxGeometry>
</mxCell>
```

#### 推奨素子サイズ
| 素子 | width | height |
|---|---|---|
| 抵抗 | 60 | 20 |
| コンデンサ | 20 | 40 |
| コイル | 60 | 20 |
| 電圧源（円） | 40 | 40 |
| スイッチ | 40 | 20 |

#### 推奨スタイル共通設定
```
strokeColor=#000000;    // 黒線
fillColor=#ffffff;      // 白背景
strokeWidth=1.5;        // 線幅
fontStyle=0;            // 通常フォント
fontSize=11;
verticalLabelPosition=bottom;
verticalAlign=top;
```

---

### 4. 回路図の作成手順（Draw.io MCP使用）

1. **回路を設計する**
   - 素子・接続点・電源の位置を決める
   - 座標系: 左上(0,0)、右・下が正方向
   - 配線が重ならないよう素子を配置

2. **Draw.io XMLを生成する**
   - 各素子を `mxCell` で定義
   - 導線は `edge=1` の `mxCell`、または直線 `mxCell`
   - `endArrow=none` で矢印なし導線

3. **MCPで確認する**
   ```
   mcp__drawio__open_drawio_xml(content=..., lightbox=true)
   ```

4. **問題があれば修正して再度確認**

5. **SVGとしてwiring.jsに反映する**（オプション）
   - Draw.io から File > Export As > SVG でエクスポート
   - または Draw.io XML をそのまま iframe で埋め込む

---

### 5. よくある間違いと正しい描き方

| ❌ 間違い | ✅ 正しい |
|---|---|
| 交差点に無条件で黒丸を付ける | 接続している場合のみ黒丸 |
| 電流方向の矢印を導線に添える | 矢印なし（電源の極性で表現） |
| 斜め導線を使う | 水平・垂直のみ |
| 素子記号を斜めに配置 | 水平または垂直のみ |
| ラベルを素子に重ねる | 素子の外側（上下）に配置 |
| 接続していない交差に黒丸 | 黒丸なし（ブリッジ表現または単純交差） |

---

### 6. 高校・大学レベルの代表回路

| 回路名 | 章 | 素子構成 |
|---|---|---|
| 直列抵抗回路 | 第1章 | E + R₁ + R₂ |
| 並列抵抗回路 | 第1章 | E + (R₁ ∥ R₂) |
| 直並列混合回路 | 第1章 | E + R₁ + (R₂ ∥ R₃) |
| キルヒホッフ回路 | 第1章 | E₁ + E₂ + R₁ + R₂ + R₃ |
| コイル・磁界回路 | 第2章 | E + L（インダクタ） |
| RL直列回路（交流） | 第4章 | 〜E + R + L |
| RC直列回路（交流） | 第4章 | 〜E + R + C |
| RLC直列回路 | 第4章 | 〜E + R + L + C |
| コンデンサ直列 | 第3章 | E + C₁ + C₂ |
| コンデンサ並列 | 第3章 | E + (C₁ ∥ C₂) |
