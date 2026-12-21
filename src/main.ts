import { FileSystemAdapter, Modal, Notice, Plugin, TFile, type App } from 'obsidian';
import { openInAnur } from './launch';
import { MAP_VIEW, MapView } from './map-view';

const INSTALL_PAGE = 'https://heyanur.ai';

/** Opens the vault, or the note in front, in Anur, and shows the note as Anur's map. */
export default class OpenInAnur extends Plugin {
	onload() {
		this.registerView(MAP_VIEW, (leaf) => new MapView(leaf, (file) => void this.open(file)));

		this.addRibbonIcon('waypoints', 'Show the Anur map', () => void this.showMap());

		this.addRibbonIcon('network', 'Open in Anur', () => {
			void this.open(this.app.workspace.getActiveFile());
		});

		this.addCommand({
			id: 'show-map',
			name: 'Show the map',
			callback: () => void this.showMap(),
		});

		this.addCommand({
			id: 'open-vault',
			name: 'Open this vault',
			callback: () => void this.open(null),
		});

		this.addCommand({
			id: 'open-note',
			name: 'Open the current note',
			checkCallback: (checking) => {
				const file = this.app.workspace.getActiveFile();
				if (!file || file.extension !== 'md') return false;
				if (!checking) void this.open(file);
				return true;
			},
		});

		this.registerEvent(
			this.app.workspace.on('file-menu', (menu, file) => {
				if (!(file instanceof TFile) || file.extension !== 'md') return;
				menu.addItem((item) =>
					item
						.setTitle('Open in Anur')
						.setIcon('network')
						.onClick(() => void this.open(file)),
				);
			}),
		);
	}

	/** Shows the map panel, in the right sidebar the first time. */
	private async showMap() {
		const { workspace } = this.app;
		const open = workspace.getLeavesOfType(MAP_VIEW)[0];
		const leaf = open ?? workspace.getRightLeaf(false);
		if (!leaf) return;
		if (!open) await leaf.setViewState({ type: MAP_VIEW });
		await workspace.revealLeaf(leaf);
	}

	/** The note when it's Markdown, else the vault: Anur opens a note inside its vault. */
	private async open(file: TFile | null) {
		const adapter = this.app.vault.adapter;
		if (!(adapter instanceof FileSystemAdapter)) {
			new Notice('Open in Anur needs a vault on this computer.');
			return;
		}
		const target =
			file && file.extension === 'md' ? adapter.getFullPath(file.path) : adapter.getBasePath();
		const outcome = await openInAnur(target);
		if (outcome === 'not-installed') new InstallAnur(this.app).open();
		else if (outcome === 'unsupported') new Notice('Anur runs on macOS and Windows.');
	}
}

/** Shown when Anur isn't on this computer: how to get it. */
class InstallAnur extends Modal {
	constructor(app: App) {
		super(app);
	}

	onOpen() {
		const { contentEl } = this;
		this.setTitle('Anur isn’t installed');
		contentEl.createEl('p', {
			text: 'Anur is a mind map you think on and get work done on with your own coding agent. It opens this vault as it is.',
		});
		contentEl.createEl('p', { text: 'On a Mac, install it with Homebrew:' });
		contentEl.createEl('pre').createEl('code', { text: 'brew install heyanurai/tap/anur' });
		const p = contentEl.createEl('p', { text: 'Or download it for macOS or Windows from ' });
		p.createEl('a', { text: 'heyanur.ai', href: INSTALL_PAGE });
		p.appendText('.');
	}

	onClose() {
		this.contentEl.empty();
	}
}
