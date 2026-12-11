# streamdeck-raycast-launcher

Stream Deck のキーから Raycast のコマンドを実行するプラグイン（開発中）。

Raycast のショートカットを覚えなくても、キーを押すだけでコマンドを呼び出せるようにすることが目的です。Elgato Marketplace での公開を前提に進めます。

> 本プロジェクトは非公式のものであり、Raycast Technologies および Elgato / Corsair とは提携・承認関係にありません。

## 仕組み

Raycast 公式の deeplink（`raycast://extensions/<作者>/<拡張>/<コマンド>`）を `open` で呼び出します。Raycast の内部データや非公開 API には触れません。

## ドキュメント

- [権利関係の調査](docs/legal-research.md)
- [技術メモ](docs/technical-notes.md)

## 進め方

作業は GitHub の issue 単位で進めます。
