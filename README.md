# Open in Anur

Open your Obsidian vault, or the note you're on, in [Anur](https://heyanur.ai).

Anur is a mind map you think on and get work done on with your own coding agent. It opens any folder of Markdown as it is, an Obsidian vault included: your notes stay the same files, and Obsidian and Anur can have the vault open at once.

## What it adds

- **Ribbon button "Open in Anur":** opens the note you're on, inside its vault. With no note open, it opens the vault.
- **Command "Open this vault"** and **command "Open the current note"**, in the command palette. Neither has a hotkey; set one in Settings → Hotkeys.
- **"Open in Anur"** on a note's menu in the file explorer.

If Anur isn't installed, the plugin tells you how to get it.

## Install Anur

On a Mac:

```sh
brew install heyanurai/tap/anur
```

Or download it for [macOS](https://apps.heyanur.ai/mac/Anur.dmg) or [Windows](https://apps.heyanur.ai/windows/AnurSetup.exe).

## How it works

The plugin hands the vault's folder, or the note's file, to the Anur app on your computer. On macOS it runs `open -b ai.heyanur.anur-desktop <path>`; on Windows it starts `%LOCALAPPDATA%\Programs\Anur\Anur.exe <path>`. It is desktop only, because it starts another app; that is all it uses Node's `child_process` for, and it uses nothing else from Node.

- No network requests, accounts, ads or telemetry.
- It reads nothing in your vault and changes nothing in it. It only gets the vault's path from Obsidian.

## Develop

```sh
npm install
npm run dev     # watch build into main.js
npm run build   # type-check and production build
npm run lint
```

Copy `main.js` and `manifest.json` to `<vault>/.obsidian/plugins/open-in-anur/` and turn the plugin on under Settings → Community plugins.

## Release

Bump `version` in `package.json` and run `npm version <x.y.z>`, which updates `manifest.json` and `versions.json`. Then push a tag with the bare version, such as `1.0.1`, with no `v`. The release workflow builds `main.js` and makes a draft GitHub release with `main.js` and `manifest.json`; publish the draft.

## License

MIT
