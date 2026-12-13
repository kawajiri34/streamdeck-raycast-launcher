# Marketplace 掲載文（ドラフト、issue #9）

Elgato Marketplace 申請（#10）で使う説明文。英語。
「Official」を使わない・非公式/非提携を明記する・Raycast は説明的に挙げるだけ、という #8/legal-research の方針に従う。

## Short description（manifest の Description と同じ）

> Run Raycast commands from Stream Deck via official deeplinks. Unofficial; not affiliated with Raycast.

## Long description

---

**Run Raycast commands with a single key press.**

Deeplink Launcher for Raycast turns your Stream Deck into a launcher for [Raycast](https://www.raycast.com/) on macOS. It uses Raycast's documented deeplinks only — no private APIs, nothing installed into Raycast.

**29 ready-made keys**

- Window management: left/right/top/bottom half, thirds, quarters, maximize, almost maximize, maximize height/width, reasonable size, center, move, previous/next display, toggle fullscreen, restore
- Clipboard History
- Confetti 🎉

Window-management keys run in the background, so the window you are working in keeps focus.

**Run any command**

The "Run Raycast Command" action runs any deeplink: in Raycast press ⌘K on a command, choose "Copy Deeplink", and paste it into the key. Works with commands from third-party Raycast extensions too. You can set the launch type (user initiated / background), pass arguments as JSON, and set a fallback text.

**Requirements**

- macOS 12 or later, Raycast installed
- The first run of each command shows a confirmation dialog in Raycast — choose "Always Allow" for instant launches afterwards

*This plugin is an independent project. It is not affiliated with, endorsed by, or sponsored by Raycast Technologies, Inc. "Raycast" is a trademark of Raycast Technologies, Inc., used here to describe compatibility.*

---

## 申請用メディア（#10 で作成済み、assets/marketplace/）

- `app-icon.png` — 288×288（Maker Console の App icon 欄）
- `thumbnail.png` — 1920×960（必須 1 枚）
- `gallery-1-presets.png` / `gallery-2-any-command.png` / `gallery-3-window-control.png` — 1920×960（必須 3 枚）
- すべて自作 SVG から生成（`node scripts/render-marketplace.ts` で再生成可）。Raycast のロゴ・素材は不使用。

## Release notes（v1.0.0.0 ドラフト）

> Initial release. 29 preset keys (window management, Clipboard History, Confetti) plus a generic "Run Raycast Command" action for any Raycast deeplink, with launch type, JSON arguments, and fallback text settings.

## Maker Console 申請チェックリスト

事前に済んでいること: DRM 要件（SDKVersion 3 / Software.MinimumVersion 7.1 ≥ 6.9 / 実行時に manifest を読まない・配布ファイルを書き換えない）、`streamdeck pack` 成功（dist/、validate 込み）、Version 1.0.0.0、Nodejs.Debug 削除。

1. [ ] maker.elgato.com でアカウント作成・組織作成
2. [ ] **Maker Agreement の本文を読んでから署名**（#8 で持ち越した確認事項。報酬 70/30・独自課金禁止・IP は作者保持、のはず）
3. [ ] Create product → Files: `dist/io.github.kawajiri34.raycast-launcher.streamDeckPlugin` をアップロード
4. [ ] Details: Name（30 字以内 ✓ 29 字）、Description（上記 long、1,500 字以内 ✓）、additional links に GitHub リポジトリと LICENSE
5. [ ] **AI 利用の申告**（ガイドライン上、AI 使用は申告必須。「開発に AI コーディング支援を使用、設計・検証・最終判断は人間」と正直に書く。完全 AI 生成の製品は不可とされているため、人間の関与を明記する）
6. [ ] Media: 上記 5 ファイルをアップロード
7. [ ] Release Notes: 上記ドラフト
8. [ ] DRM テストをするなら「Publish after review」を外して提出 → Versions タブから DRM 版をダウンロードして動作確認 → 問題なければ公開
9. [ ] 審査の指摘対応（同時審査は 3 製品まで。名前と課金方式は後から Console では変更不可、変更は maker@elgato.com）
