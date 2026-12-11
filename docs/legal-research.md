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

## 追加調査（2026-12-12、issue #8）

初回調査で未確認だった 2 件と Raycast AUP を読んだ結果。

### Raycast 利用規約の後半（全文読了。Last Updated: June 19, 2026）

- **商標（Section VI）**: 「Raycast の名称・ロゴは同社の商標であり、*Service 上に表示される* 商標の使用には都度事前の書面許可が必要」という構成。記述的・指名的使用（nominative use）への言及はなく、「for Raycast」のような互換性説明の名称が条項の対象かは文面上不明。
- **スクレイピング・自動化（Section VI）**: 禁止対象は「データマイニング、ロボット、スクレイピング等の*データ収集・抽出*」。deeplink でコマンドを起動するだけの本プラグインはデータを取得しないので該当しないと読める。
- **「意図的に提供されていない手段」（Section IV(i)）**: 公式ドキュメントに載っている deeplink は「意図的に提供されている手段」にあたると読める。
- **リバースエンジニアリング（Section VI）**: ソースコード解析等の禁止。本プラグインは該当行為をしない。
- **サービス変更（Section I）**: Raycast は予告なくサービスを変更・停止できる。deeplink の挙動が変わるリスクは受容するしかない（README の既知の制限にも通じる）。
- deeplink・URL スキーム・Stream Deck・Elgato・サードパーティ製ツールの配布については**一切言及なし**。開発者向け規約もこの文書には含まれない。
- 準拠法はイングランド法（Section XIV）。

### Raycast Acceptable Use Policy（全文読了。Last Updated: Nov 7, 2025）

- bot・スクレイピング禁止条項はあるが、対象は「Platform のコンテンツへのアクセス・取得・複製・監視・再公開」。コマンド起動は対象として書かれていない。
- 広告に関する節に「**integration with other apps and services is permitted**（他のアプリ・サービスとの連携は、有料のものも含めて認められる）」という文言があり、外部ツールからの連携を許容する方向の唯一の明示的記述。
- 商標・ブランド使用の節は AUP にはない（ToS Section VI が引き続き唯一の規定）。
- deeplink・Stream Deck・Elgato への言及なし。

### Elgato Maker Agreement

- 本文は Maker Console（maker.elgato.com）で登録時に提示・署名するもので、**公開されていない**。
- 公開ドキュメントから分かる実務条件: 作者が IP を保持、有料販売は 70/30（作者 70%）で Stripe Connect 経由、独自の課金・ペイウォール禁止、Community Guidelines と既存 ToS への同意、Elgato は裁量で却下可能。
- → **#10 の Maker 登録時に本文を読み、問題があればそこで止める**（無料配布予定なので金銭条項の影響は小さい）。

### Raycast への問い合わせの判断

**現時点では問い合わせない。** 理由:

1. ToS の「事前の書面許可」は Service 上に表示される商標の使用を対象とした定型条項で、互換性を説明する「for Raycast」という記述的な名称・自作アイコン・非提携 disclaimer の組み合わせは商標法上の指名的使用の範囲にあると考えられる。
2. Elgato Marketplace には「Raycast」を名称に含む第三者製品の前例が 3 つあり、いずれも問題なく掲載されている。
3. AUP に「他のアプリ・サービスとの連携は認められる」という明示的な記述がある。
4. Elgato の審査が追加のチェックとして機能する。審査や Raycast からの指摘があれば、表示名はいつでも変更できる（プラグイン UUID `io.github.kawajiri34.raycast-launcher` は変更不可だが、ユーザーに見えない技術的識別子であり、ブランド使用にはあたらないと整理）。

## 出典

- https://github.com/elgatosf/streamdeck （LICENSE）
- https://docs.elgato.com/sdk/plugins/distribution
- https://docs.elgato.com/guidelines/products
- https://docs.elgato.com/guidelines/stream-deck/plugins
- https://www.raycast.com/terms-of-service
- https://www.raycast.com/aup
- https://developers.raycast.com/information/lifecycle/deeplinks
- https://raycast.com/press
- https://docs.elgato.com/general/become-a-maker
- https://docs.elgato.com/guidelines/community
- https://docs.elgato.com/maker-console/review-process
