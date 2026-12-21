import {
	COLOR_SIGN,
	SECTION_COLORS,
	STATUS_SIGN,
	type MapBox,
	type MapHandle,
	type MarksPatch,
} from '@heyanurai/map';
import { Menu } from 'obsidian';

/** "in_progress" as "In progress". */
const say = (word: string) => word.charAt(0).toUpperCase() + word.slice(1).replace(/_/g, ' ');

/** The statuses Anur offers; the quarters it only reads are in progress. */
const STATUSES = ['pending', 'in_progress', 'done', 'blocked', 'cancelled'] as const;

/** A box's right-click menu. Priority, owner and due date are set in Anur; a box shows them here. */
export function boxMenu(map: MapHandle, box: MapBox, event: MouseEvent, ask: () => void) {
	const at = { x: event.clientX, y: event.clientY };
	const mark = (patch: MarksPatch) => map.mark(box.id, patch);
	const menu = new Menu().setUseNativeMenu(false);
	const item = (title: string, icon: string, run: () => void) =>
		menu.addItem((i) => i.setTitle(title).setIcon(icon).onClick(run));
	/** A second menu in the same place: one value to pick, or none. */
	const choose = <T extends string>(
		now: T | undefined,
		values: readonly T[],
		sign: (value: T) => string,
		set: (value: T | null) => void,
	) => {
		const picks = new Menu().setUseNativeMenu(false);
		for (const v of values) {
			picks.addItem((i) =>
				i
					.setTitle(`${sign(v)} ${say(v)}`)
					.setChecked(now === v)
					.onClick(() => set(v)),
			);
		}
		if (now !== undefined) {
			picks.addSeparator();
			picks.addItem((i) => i.setTitle('None').onClick(() => set(null)));
		}
		picks.showAtPosition(at);
	};

	item('Ask on this in Anur', 'external-link', ask);
	menu.addSeparator();
	item('Add under', 'corner-down-right', () => map.add(box.id, 'under'));
	if (box.parent !== null) item('Add beside', 'plus', () => map.add(box.id, 'beside'));
	item(box.from === null ? 'Add a title' : 'Rename', 'pencil', () => map.rename(box.id));
	if (box.parent !== null && box.under > 0) {
		item('Focus on this branch', 'focus', () => map.focusBranch(box.id));
	}
	if (box.id !== 0) {
		const { marks } = box;
		menu.addSeparator();
		item('Status…', 'circle-check', () => {
			const now = STATUSES.find((s) => s === marks.status);
			choose(now, STATUSES, (v) => STATUS_SIGN[v], (status) => mark({ status }));
		});
		item('Color…', 'palette', () => {
			const now = SECTION_COLORS.find((c) => c === marks.color);
			choose(now, SECTION_COLORS, (v) => COLOR_SIGN[v], (color) => mark({ color }));
		});
		menu.addSeparator();
		menu.addItem((i) =>
			i
				.setTitle(box.under > 0 ? `Delete, with ${String(box.under)} under it` : 'Delete')
				.setIcon('trash-2')
				.setWarning(true)
				.onClick(() => map.remove(box.id)),
		);
	}
	menu.showAtMouseEvent(event);
}
