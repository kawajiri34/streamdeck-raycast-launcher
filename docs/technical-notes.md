# 技術メモ（2026-12-12 時点）

## 開発環境（確認済み）

- Stream Deck アプリ 8.0.0 / Raycast 2.14（v2）/ Node v25.8.1
- `@elgato/streamdeck` 3.0.8、`@elgato/cli` 1.10.7（CLI は未インストール）

## Raycast deeplink

- 拡張コマンド：`raycast://extensions/<author-or-owner>/<extension-name>/<command-name>`
  - 組み込み拡張の owner は `raycast`（例：`raycast://extensions/raycast/window-management/left-half`）
  - Raycast 上で各コマンドの「Copy Deeplink」アクションから取得できる
- クエリパラメータ
  - `launchType`：`userInitiated` または `background`
  - `arguments`：URL エンコードした JSON オブジェクト
  - `context`：URL エンコードした JSON オブジェクト
  - `fallbackText`：検索バーに入れる文字列
- その他（v2 マニュアル）：`raycast://focus/start|toggle|complete`、`raycast://customWindowManagementCommand?...`
- v1 のページにだけ載っている形式：`raycast://script-commands/<slug>`、`raycast://ai-commands/<slug>`、`raycast://confetti`
- シェルからは `open -g <deeplink>`（`-g` で Raycast にフォーカスを奪わせない。Window Management で必要）

### v2 での検証結果（2026-12-12、Raycast 2.14 / Stream Deck 8.0、issue #6）

- **確認ダイアログ**：コマンドごとに初回のみ表示。「常に許可」を選ぶと以後そのコマンドは確認なしで実行される（v1 の「Always Open Command」相当は健在）
- **`launchType=background`**：`open -g` との組み合わせで、フォーカスを奪わずに Window Management（left-half）が動作
- **`raycast://confetti`**（v1 形式）：v2 でも動作
- **存在しない deeplink**（`raycast://script-commands/<偽slug>` で確認）：Raycast は無反応で、エラー表示なし。**`open` は終了コード 0 で成功する**ため、プラグインからは成功と区別できない。キーの ✓ 表示は「macOS が Raycast に渡した」ことしか意味しない（README に注意を書く）
- left-half を連打するとウィンドウ幅が 1/2 → 2/3 → 1/3 と循環する（Raycast の標準挙動）
- 未検証：実在スラッグでの `script-commands`、`ai-commands`（環境なし）、`arguments` の JSON 受け渡し（引数を取るコマンドが手元に未特定）
- インストール済みコマンドを外部から列挙する公式手段は見つかっていない。

## Stream Deck プラグイン

- 前提：Node.js 24 以上、Stream Deck 7.1 以上（公式ドキュメント記載）
- manifest
  - `SDKVersion`：3 を推奨（DRM 対応にも必要）
  - `Software.MinimumVersion`：DRM 対応には 6.9 以上。ドキュメントの例は `"7.1"`
  - `Nodejs.Version`：`"20"` または `"24"`
  - `UUID`：小文字英数字・ハイフン・ピリオドのみの逆ドメイン形式。**Marketplace 公開後は変更できない**。フォルダ名は `<uuid>.sdPlugin`
  - `Version`：`major.minor.patch.build`
- 画像

  | 用途 | 形式 | サイズ |
  |---|---|---|
  | プラグインアイコン | PNG | 256×256、512×512（@2x） |
  | カテゴリアイコン | PNG / SVG | 28×28、56×56。白の単色・背景透過 |
  | アクションアイコン | PNG / SVG | 20×20、40×40。白の単色・背景透過 |
  | キー画像 | GIF / PNG / SVG | 72×72、144×144 |

- CLI
  - インストール：`npm install -g @elgato/cli@latest`
  - `streamdeck create`（対話式の雛形作成）/ `link` / `restart <uuid>` / `validate` / `pack`
- Marketplace：2026-01-19 以降の新規プラグインは DRM 対応が必須。DRM 下ではプラグイン内ファイルは変更不可、実行時に manifest を読めない。

## ドキュメント間の食い違い（公開前に確認）

- manifest リファレンスの例は `SDKVersion: 2` だが、本文は 3 を推奨
- macOS の最低バージョンの例が `13` と `10.15` で揺れている
- Stream Deck 8.0 固有の挙動はドキュメントに記載なし

## 既存の類似製品

- Raycast Connect（無料・Mac・ChekTek 作）
- Raycast Windows Control（有料・Windows）
- Raycast Shortcut Profile（有料・deeplink を使ったプロファイル集）

## Window Management スラッグの検証結果（2026-12-12、issue #11）

- deeplink スラッグはコマンド表示名のケバブケースで、#11 で追加した 20 個すべて実機で動作確認済み。
  - マニュアル未掲載の `almost-maximize`、表示名が "Move to Previous/Next Display" の `previous-display` / `next-display` もこの規則どおりだった。
- 今後のプリセット追加は `WINDOW_MANAGEMENT_COMMANDS`（src/actions/run-deeplink.ts）への 1 行追加 + manifest + アイコン（scripts/render-icons.ts にグリフ追加）で済む。
