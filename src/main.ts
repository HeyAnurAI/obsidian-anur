import { FileSystemAdapter, Modal, Notice, Plugin, TFile, type App } from 'obsidian';
import { join } from 'path';
import { openInAnur } from './launch';

const INSTALL_PAGE = 'https://heyanur.ai';

/** Opens the vault, or the note in front, in Anur. */
export default class OpenInAnur extends Plugin {
	onload() {
		this.addRibbonIcon('network', 'Open in Anur', () => {
			void this.open(this.app.workspace.getActiveFile());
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

	/** The note when it's Markdown, else the vault: Anur opens a note inside its vault. */
	private async open(file: TFile | null) {
		const adapter = this.app.vault.adapter;
		if (!(adapter instanceof FileSystemAdapter)) {
			new Notice('Open in Anur needs a vault on this computer.');
			return;
		}
		const vault = adapter.getBasePath();
		const target = file && file.extension === 'md' ? join(vault, file.path) : vault;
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
