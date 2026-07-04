# カセット照合チェッカー（簡易版）v2.0

錠剤分包機のカセット充填時に、薬とカセットのバーコードが合っているかだけを確認する道具です。
調剤監査・処方監査の道具ではありません。医療機器ではありません。無保証・非営利。

## v1.0 → v2.0 の変更点

| 課題 | 対応 |
|---|---|
| バラ瓶とPTPでGTINが別コードのため偽NGが出る | **ラベル側マスタ方式**：カセットQR（`CAS2`形式）に有効GTINを最大8件格納し、「リストに含まれるか」で照合 |
| ①の薬を②で二度読みして「正解」になる余地 | **シンボロジー分離**：①はGS1 DataBar系/DataMatrixのみ、②はQRのみ受理（原理的に排除）。中間確認ボタンは多重防御として存続 |
| 試験運用の評価データがない | **照合ログ**（端末内localStorageのみ・患者情報なし・最大2000件）＋ **NG時ワンタップ分類**（ちがう薬だった/誤判定かも/わからない）＋ CSVエクスポート |
| CDN依存・オフライン脆弱 | zxing-wasm / qrcode-generator を `vendor/` に**同梱**、**Service Worker** で全アセット事前キャッシュ（初回ロード後はWifi瞬断でも動作） |
| ラベル作成手段がない | **アプリ内で完結**：新規作成／既存QR読込→差分修正（追加・削除）→QR再生成→PNG保存/印刷。通信なし |

## カセットQRフォーマット

```
新: CAS2|<名前(URIエンコード)>|<GTIN14>,<GTIN14>,...   （最大8件）
旧: CASSETTE|<ID>|<GTIN>                                （互換読取のみ）
素: GTIN/JAN単体のQR                                     （1件として互換読取）
```

8件格納時でもQRバージョン10程度（誤り訂正M）。ラベルサイズ2〜3cm角で十分読めます。

## ファイル構成

```
index.html                        本体（すべてのUIとロジック）
sw.js                             Service Worker（オフラインキャッシュ）
manifest.json / icon-*.png        PWA（ホーム画面追加用）
vendor/qrcode.mjs                 QR生成 qrcode-generator@2.0.4 (MIT)
vendor/zxing/reader/index.js      読取 zxing-wasm@1.3.4 (MIT)
vendor/zxing/core-C2hxqLt7.js       〃 内部チャンク（reader/index.js が相対参照）
vendor/zxing/zxing_reader.wasm      〃 WASM本体（約940KB）
```

## 配布（GitHub Pages想定）

1. このフォルダの中身をそのままリポジトリに置き、Pagesを有効化
2. 利用者にはURLを配るだけ。HTTPS必須（カメラAPIの要件）
3. 初回アクセス時に全アセットがキャッシュされ、以後はオフラインでも起動可
4. ホーム画面に追加するとフルスクリーンで起動（PWA）

## 更新手順（重要）

1. `index.html` 内の `APP_VERSION` を変更
2. `sw.js` 先頭の `CACHE = "casschk-vX.X.X"` を**必ず同時に**変更
   （これを忘れると利用端末が旧キャッシュを使い続けます）
3. push後、利用端末は次回オンライン起動時に新版へ入れ替わる

## ライセンス

- zxing-wasm: MIT（`vendor/zxing/LICENSE.txt`）
- qrcode-generator: MIT（`vendor/qrcode-LICENSE.txt`）
- 「QR Code」は株式会社デンソーウェーブの登録商標です
