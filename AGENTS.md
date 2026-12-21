# AGENTS.md

An Obsidian community plugin that shows the note in front as Anur's map, and hands the vault or a note to the Anur app. Built from obsidianmd/obsidian-sample-plugin.

- `src/main.ts`: the ribbon button, the commands, the file menu item, and the "isn't installed" modal. `src/launch.ts`: how each system starts Anur. `src/map-view.ts`: the map panel, which makes the map's changes through the note's editor; `src/box-menu.ts`: a box's right-click menu; how the map is laid out and drawn is changed in `@heyanurai/map` (HeyAnurAI/Anur, `packages/map`), never here. `src/styles.css` builds to `styles.css`.
- `npm run build` and `npm run lint` must pass; lint uses `eslint-plugin-obsidianmd`, the rules Obsidian's review bot checks.
- Never change `id` in `manifest.json`. Keep it desktop only and free of network calls and telemetry (Obsidian's developer policies).
- Release: see README. Tags are bare versions, such as `1.0.1`.
