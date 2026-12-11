# Deeplink Launcher for Raycast

A Stream Deck plugin that runs [Raycast](https://www.raycast.com/) commands from your keys, using Raycast's official deeplinks.

> **Unofficial.** This project is not affiliated with, endorsed by, or sponsored by Raycast Technologies, Inc. or Elgato (Corsair). "Raycast" and "Stream Deck" are trademarks of their respective owners and are used here only to describe compatibility.

日本語版: [README.ja.md](README.ja.md)

## Features

- **29 ready-made preset keys**, including:
  - Window management: halves, thirds, quarters, maximize / almost maximize / maximize height / width, reasonable size, center, move, previous/next display, toggle fullscreen, restore
  - Clipboard History
  - Confetti 🎉
- **Run Raycast Command** — a generic key that runs any deeplink you paste, including commands from third-party extensions
- Per-key settings: **Launch Type** (user initiated / background), **Arguments** (JSON), **Fallback Text**
- Talks to Raycast only through its documented `raycast://` deeplinks. It never reads Raycast's data or uses private APIs.

## Requirements

- macOS 12 or later
- Elgato Stream Deck app 7.1 or later
- [Raycast](https://www.raycast.com/) installed (verified with Raycast 2.x)

## Installation

Not yet published on the Elgato Marketplace (submission is planned). To install from source, see [Development](#development).

## Usage

### Preset keys

Drag any preset action (e.g. **Left Half**) onto a key and press it.

- The first time a Raycast command runs via deeplink, **Raycast shows a confirmation dialog** — choose **Always Allow** to make later presses instant.
- Window-management presets use the **Background** launch type, so your frontmost window keeps focus and the command acts on it.

### Running any command

1. In Raycast, highlight a command, press <kbd>⌘K</kbd>, and choose **Copy Deeplink**.
2. Drag **Run Raycast Command** onto a key and paste the deeplink into the property inspector (or pick one of the built-in templates).
3. Set **Launch Type** to *Background* if the command should act on the frontmost window without Raycast taking focus.
4. Optional: **Arguments** takes a JSON object passed to the command (e.g. `{"query": "weather"}`); **Fallback Text** pre-fills Raycast's root search if the command defers to it.

### Known limitations

- A ✓ on the key only means macOS handed the URL to Raycast. Raycast silently ignores unknown or mistyped deeplinks, so a typo still shows ✓. If nothing happens, re-copy the deeplink from Raycast.
- Window-management behavior (e.g. repeated presses cycling ½ → ⅔ → ⅓ widths) follows Raycast's own logic.

## Development

```sh
npm install
npm run build                 # bundle src/ into the .sdPlugin
npx streamdeck link io.github.kawajiri34.raycast-launcher.sdPlugin
npm run watch                 # rebuild + restart the plugin on change
node scripts/render-icons.ts  # regenerate all icons from the SVG sources
```

Notes on how the deeplinks behave are collected in [docs/technical-notes.md](docs/technical-notes.md) (Japanese), and the trademark/ToS research in [docs/legal-research.md](docs/legal-research.md) (Japanese).

## License

[MIT](LICENSE) © Takayuki Kawajiri.

The bundled property-inspector library `io.github.kawajiri34.raycast-launcher.sdPlugin/ui/libs/sdpi-components.js` is © Corsair Memory, Inc. and distributed under its own MIT license (see the file header). All icons are original work created for this project.
