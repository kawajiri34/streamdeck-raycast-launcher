# 権利関係の調査（2026-12-12 時点）

法的助言ではなく、公開されている規約を読んだ範囲の整理です。

## 結論

- 自分用に作って使う分には問題は見当たらない。
- Marketplace で公開する場合は、Raycast の名称・ロゴの扱いに注意する。

## 問題ない点

- **Stream Deck SDK**：`@elgato/streamdeck` と `@elgato/cli` は MIT ライセンス。
- **配布方法**：Elgato のドキュメントは、Marketplace と直接配布の両方を認めている。
- **Raycast の呼び出し**：deeplink は Raycast の開発者ドキュメントに載っている公式機能。これを使うだけなら、利用規約の「リバースエンジニアリング禁止」「意図的に提供されていない手段でのアクセス禁止」には当たらない。
- **前例**：Marketplace に第三者製の Raycast 連携製品が 3 つある（Raycast Connect、Raycast Windows Control、Raycast Shortcut Profile）。

## 公開時に守ること

| 項目 | 規約の内容 | 対応 |
|---|---|---|
| Raycast の名称・ロゴ | 利用規約は、名称とロゴは同社の商標で、使用には都度「事前の書面許可」が必要としている | ロゴをアイコンに使わない。名称は「for Raycast」のような説明的な使い方にとどめる。確実にしたいなら Raycast に問い合わせる |
| プラグイン名・作者名 | Elgato のガイドラインは、商標を侵害する名前や他社製品のなりすましを禁止 | 「Official」と名乗らない。非公式・非提携であることを説明文に書く |
| 画像 | 権利を持たない画像の使用は禁止 | アイコン・サムネイルは自作する |
| 実装 | Raycast 利用規約はリバースエンジニアリングとスクレイピングを禁止 | Raycast の内部 DB や非公開 API を読まない |

## 未確認

- Elgato の Maker Agreement 本文（Maker 登録時に署名する。公開ページでは見つからなかった）
- Raycast 利用規約の後半約 3 分の 1（取得が途中で切れた）

## 出典

- https://github.com/elgatosf/streamdeck （LICENSE）
- https://docs.elgato.com/sdk/plugins/distribution
- https://docs.elgato.com/guidelines/products
- https://docs.elgato.com/guidelines/stream-deck/plugins
- https://www.raycast.com/terms-of-service
- https://developers.raycast.com/information/lifecycle/deeplinks
- https://raycast.com/press
