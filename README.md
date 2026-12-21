# Open in Anur

See the note you're on as a mind map beside it, edit it there, and open it, or your whole vault, in [Anur](https://heyanur.ai).

Anur is a mind map you think on and get work done on with your own coding agent. It opens any folder of Markdown as it is, an Obsidian vault included: your notes stay the same files, and Obsidian and Anur can have the vault open at once.

## What it adds

- **The Anur map**, a panel in the right sidebar: the note in front as Anur draws it, the title in the middle and its headings branching out both sides. It follows the note you're on and updates as you type. Open it with the ribbon button **Show the Anur map** or the command **Show the map**.
  - Click a box to go to its heading. The circle beside a box folds what's under it. Rest on a box to read its text.
  - **Tab** adds a box under the one picked and **Enter** one below it. Double-click a box, or press F2, to rename it; **Delete** removes it with everything under it. Drag a box to move its section.
  - Right-click a box to set its status or color, or to focus on its branch. Marks are written at the end of its heading, as Anur writes them: `## Pricing ✅`.
  - Drag or scroll to move around; pinch, or hold ⌘ or Ctrl and scroll, to zoom.
  - Every change is made in the note's own editor, so ⌘Z or Ctrl+Z takes it back. The note has to be open in editing view. Renaming a heading doesn't update links to it from other notes.
  - **Ask on this in Anur** opens the note in Anur, where you work on the map with your agent.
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
- The map reads the note you're on, on your computer, and changes it only when you change the map.

## Develop

```sh
npm install
npm run dev     # watch build into main.js
npm run build   # type-check and production build
npm run lint
```

The map is [`@heyanurai/map`](https://www.npmjs.com/package/@heyanurai/map), built from Anur's own code; `src/map-view.ts` is the panel round it, and `src/styles.css` fits it to Obsidian's theme. The build writes `main.js` and `styles.css`.

Copy `main.js`, `styles.css` and `manifest.json` to `<vault>/.obsidian/plugins/open-in-anur/` and turn the plugin on under Settings → Community plugins.

## Release

Bump `version` in `package.json` and run `npm version <x.y.z>`, which updates `manifest.json` and `versions.json`. Then push a tag with the bare version, such as `1.0.1`, with no `v`. The release workflow builds the plugin and makes a draft GitHub release with `main.js`, `styles.css` and `manifest.json`; publish the draft.

## License

MIT. The map it bundles, `@heyanurai/map`, is Apache-2.0.
