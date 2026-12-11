# Deeplink Launcher for Raycast

Stream Deck のキーから [Raycast](https://www.raycast.com/) のコマンドを実行するプラグインです。Raycast 公式の deeplink を使います。

> **非公式のプロジェクトです。** Raycast Technologies, Inc. および Elgato（Corsair）とは提携・承認・後援関係にありません。「Raycast」「Stream Deck」は各社の商標であり、ここでは互換性の説明のためにのみ使用しています。

English: [README.md](README.md)

## 機能

- **29 個のプリセットキー**
  - ウィンドウ管理: 左右上下半分、3分割、4隅、最大化系（Maximize / Almost Maximize / 高さ / 幅）、Reasonable Size、中央寄せ、移動、ディスプレイ間移動、フルスクリーン切替、復元
  - クリップボード履歴
  - Confetti 🎉
- **Run Raycast Command** — 貼り付けた任意の deeplink を実行する汎用キー（サードパーティ拡張のコマンドも可）
- キーごとの設定: **Launch Type**（user initiated / background）、**Arguments**（JSON）、**Fallback Text**
- Raycast との連携は公式ドキュメントに記載された `raycast://` deeplink のみ。Raycast の内部データや非公開 API には触れません。

## 動作環境

- macOS 12 以降
- Elgato Stream Deck アプリ 7.1 以降
- [Raycast](https://www.raycast.com/)（Raycast 2.x で動作確認）

## インストール

Elgato Marketplace には未公開です（申請準備中）。ソースからのインストールは[開発](#開発)を参照してください。

## 使い方

### プリセットキー

プリセットアクション（例: **Left Half**）をキーにドラッグして押すだけです。

- deeplink 経由で Raycast のコマンドを初めて実行するとき、**Raycast が確認ダイアログを表示**します。「常に許可」を選ぶと以降は即座に実行されます。
- ウィンドウ管理系のプリセットは **Background** の Launch Type を使うため、最前面のウィンドウがフォーカスを保ったまま操作対象になります。

### 任意のコマンドを実行する

1. Raycast でコマンドを選択し、<kbd>⌘K</kbd> → **Copy Deeplink** を選びます。
2. **Run Raycast Command** をキーにドラッグし、プロパティインスペクタに deeplink を貼り付けます（内蔵テンプレートからの選択も可）。
3. 最前面ウィンドウを操作するコマンドなら **Launch Type** を *Background* にします。
4. 任意設定: **Arguments** はコマンドに渡す JSON オブジェクト（例: `{"query": "weather"}`）、**Fallback Text** はコマンドが Raycast のルート検索に移った場合の入力文字列です。

### 既知の制限

- キーの ✓ 表示は「macOS が URL を Raycast に渡した」ことしか意味しません。Raycast は不明な deeplink を黙って無視するため、打ち間違いでも ✓ になります。何も起きないときは Raycast から deeplink をコピーし直してください。
- ウィンドウ管理の挙動（連打で ½ → ⅔ → ⅓ と幅が循環する等）は Raycast 側の仕様に従います。

## 開発

```sh
npm install
npm run build                 # src/ を .sdPlugin にバンドル
npx streamdeck link io.github.kawajiri34.raycast-launcher.sdPlugin
npm run watch                 # 変更時に再ビルド + プラグイン再起動
node scripts/render-icons.ts  # SVG ソースから全アイコンを再生成
```

deeplink の挙動の検証メモは [docs/technical-notes.md](docs/technical-notes.md)、商標・規約まわりの調査は [docs/legal-research.md](docs/legal-research.md) にあります。

## ライセンス

[MIT](LICENSE) © Takayuki Kawajiri

同梱のプロパティインスペクタ用ライブラリ `io.github.kawajiri34.raycast-launcher.sdPlugin/ui/libs/sdpi-components.js` は Corsair Memory, Inc. の著作物で、独自の MIT ライセンスで配布されています（ファイルヘッダ参照）。アイコンはすべて本プロジェクトのために作成したオリジナルです。
