import { drawMap, type MapBox, type MapHandle, type TextEdit } from '@heyanurai/map';
import {
	Component,
	ItemView,
	MarkdownRenderer,
	MarkdownView,
	Notice,
	Scope,
	TFile,
	debounce,
	setIcon,
	type WorkspaceLeaf,
} from 'obsidian';
import { boxMenu } from './box-menu';

export const MAP_VIEW = 'anur-map';

/** How long typing pauses before the map is drawn again. */
const REDRAW_MS = 300;

/** In a narrow sidebar the map starts at a size its text can be read at, not shrunk to fit. */
const MIN_FIT_SCALE = 0.7;

/** The note in front as Anur's mind map, in the sidebar. Every change it makes goes through the note's editor. */
export class MapView extends ItemView {
	private file: TFile | null = null;
	private text = '';
	private map: MapHandle | null = null;
	private host!: HTMLElement;
	private empty!: HTMLElement;
	/** What the hover card's text loaded, unloaded with the next. */
	private card: Component | null = null;
	/** Counts redraws, so a slow read never draws over a newer note. */
	private turn = 0;

	constructor(
		leaf: WorkspaceLeaf,
		private readonly openInAnur: (file: TFile | null) => void,
	) {
		super(leaf);
		this.navigation = false;
		// On a picked box these name it; Obsidian's own F2 would rename the file.
		this.scope = new Scope(this.app.scope);
		this.scope.register([], 'F2', () => this.renamePicked());
		this.scope.register(['Mod'], 'Enter', () => this.renamePicked());
	}

	getViewType() {
		return MAP_VIEW;
	}

	getDisplayText() {
		return 'Anur map';
	}

	getIcon() {
		return 'waypoints';
	}

	async onOpen() {
		this.contentEl.empty();
		this.contentEl.addClass('anur-map-view');
		const bar = this.contentEl.createDiv({ cls: 'nav-buttons-container' });
		this.button(bar, 'maximize', 'Fit the map', () => this.map?.fit());
		this.button(bar, 'external-link', 'Open in Anur', () => this.openInAnur(this.file));
		this.host = this.contentEl.createDiv({ cls: 'anur-map-host' });
		this.empty = this.contentEl.createDiv({ cls: 'pane-empty', text: 'Open a note to see its map.' });

		const redraw = debounce(() => void this.draw(), REDRAW_MS, true);
		const { workspace, vault } = this.app;
		this.registerEvent(workspace.on('file-open', () => void this.follow()));
		this.registerEvent(
			workspace.on('editor-change', (_editor, info) => {
				if (info.file && info.file === this.file) redraw();
			}),
		);
		this.registerEvent(
			vault.on('modify', (file) => {
				if (file === this.file) redraw();
			}),
		);
		this.registerEvent(
			vault.on('rename', (file) => {
				if (file === this.file) redraw();
			}),
		);
		this.registerEvent(
			vault.on('delete', (file) => {
				if (file !== this.file) return;
				this.file = null;
				void this.draw();
			}),
		);
		await this.follow();
	}

	async onClose() {
		this.turn++;
		this.map?.destroy();
		this.map = null;
	}

	private button(bar: HTMLElement, icon: string, label: string, run: () => void) {
		const el = bar.createEl('button', { cls: 'clickable-icon nav-action-button' });
		el.setAttribute('aria-label', label);
		setIcon(el, icon);
		this.registerDomEvent(el, 'click', run);
	}

	/** Takes the note in front. A canvas, an image or no note leaves the last one's map up. */
	private async follow() {
		const file = this.app.workspace.getActiveFile();
		if (file?.extension === 'md' && file !== this.file) {
			this.file = file;
			await this.draw(true);
		} else if (!this.file) await this.draw();
	}

	/** `opened` when the note just came in front: its editor can still hold the last note's text. */
	private async draw(opened = false) {
		const turn = ++this.turn;
		const { file } = this;
		this.host.toggle(file !== null);
		this.empty.toggle(file === null);
		if (!file) {
			this.map?.destroy();
			this.map = null;
			return;
		}
		// What's being typed, before Obsidian saves it; else the file.
		const view = this.noteLeaf(file)?.view;
		// In reading view the editor can be empty, so only the editing view's is read.
		const typed = !opened && view?.getMode() === 'source' ? view.editor.getValue() : null;
		const text = typed ?? (await this.app.vault.cachedRead(file));
		if (turn !== this.turn) return;
		this.text = text;
		// The path, not the name: two notes named alike are still two notes.
		if (this.map) this.map.update(text, file.path);
		else {
			this.map = drawMap(this.host, text, {
				fileName: file.path,
				minFitScale: MIN_FIT_SCALE,
				onBox: (box) => void this.jump(box),
				boxActions: () => [{ label: 'Ask on this in Anur', run: () => this.openInAnur(this.file) }],
				onMenu: (box, event) => {
					if (this.map) boxMenu(this.map, box, event, () => this.openInAnur(this.file));
				},
				card: (el, markdown) => this.showText(el, markdown),
				edit: {
					text: () => this.live(),
					apply: (edits) => this.apply(edits),
					undo: () => this.editor()?.undo(),
					redo: () => this.editor()?.redo(),
					onRefused: (why) => new Notice(why),
				},
			});
		}
	}

	/** False when it did, so the key goes no further. */
	private renamePicked() {
		const box = this.map?.selected();
		if (!box || !this.host.contains(this.host.doc.activeElement)) return;
		this.map?.rename(box.id);
		return false;
	}

	private editor() {
		return this.file ? this.noteLeaf(this.file)?.view.editor : undefined;
	}

	/**
	 * The note as it is now, or null when it can't be changed: closed, there is nothing to undo
	 * it in, and in reading view Obsidian wouldn't save it.
	 */
	private live() {
		const view = this.file && this.noteLeaf(this.file)?.view;
		if (view?.getMode() === 'source') return view.editor.getValue();
		new Notice(
			view
				? 'Switch the note to editing view to change it on the map.'
				: 'Open the note to change it on the map.',
		);
		return null;
	}

	/** One change to the note's editor, so one undo. */
	private apply(edits: TextEdit[]) {
		const editor = this.editor();
		if (!editor) return;
		editor.transaction(
			{
				changes: edits.map((e) => ({
					from: editor.offsetToPos(e.from),
					to: editor.offsetToPos(e.to),
					text: e.insert,
				})),
			},
			'anur-map',
		);
		this.text = editor.getValue();
	}

	/** A box's text, drawn as Obsidian draws it: links, pictures and all. */
	private showText(el: HTMLElement, markdown: string) {
		if (this.card) this.removeChild(this.card);
		this.card = this.addChild(new Component());
		el.addClass('markdown-rendered');
		void MarkdownRenderer.render(this.app, markdown, el, this.file?.path ?? '', this.card);
	}

	/** Where the note is open, the one in front first. */
	private noteLeaf(file: TFile) {
		const { workspace } = this.app;
		const leaves = [workspace.getMostRecentLeaf(), ...workspace.getLeavesOfType('markdown')];
		for (const leaf of leaves) {
			if (leaf?.view instanceof MarkdownView && leaf.view.file === file) {
				return leaf as WorkspaceLeaf & { view: MarkdownView };
			}
		}
		return null;
	}

	/** Moves the note to a box's heading, opening the note if it was closed. */
	private async jump(box: MapBox) {
		const { file } = this;
		if (!file) return;
		// Lines, not offsets: the editor counts a Windows line ending as one character.
		const line = box.from === null ? 0 : this.text.slice(0, box.from).split('\n').length - 1;
		const leaf = this.noteLeaf(file) ?? this.app.workspace.getLeaf(false);
		// The keyboard stays on the map, for its own keys.
		await leaf.openFile(file, { active: false, eState: { line } });
		this.map?.select(box.id);
	}
}
