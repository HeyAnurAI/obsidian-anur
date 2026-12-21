import { execFile, spawn } from 'child_process';
import { join } from 'path';

/** Anur's Mac bundle ID: `open -b` finds the app wherever it is installed. */
const MAC_BUNDLE_ID = 'ai.heyanur.anur-desktop';

/** Where Anur's Windows installer puts it: per user, without an administrator. */
function windowsExe(): string | null {
	const local = process.env.LOCALAPPDATA;
	return local ? join(local, 'Programs', 'Anur', 'Anur.exe') : null;
}

export type Outcome = 'opened' | 'not-installed' | 'unsupported';

/** Hands `path` (a folder or a note) to Anur, which opens it. */
export function openInAnur(path: string, platform: NodeJS.Platform = process.platform): Promise<Outcome> {
	if (platform === 'darwin') {
		return new Promise((resolve) => {
			// `open -b` fails when no app has the bundle ID: Anur isn't installed.
			execFile('open', ['-b', MAC_BUNDLE_ID, path], (err) => {
				resolve(err ? 'not-installed' : 'opened');
			});
		});
	}
	if (platform === 'win32') {
		const exe = windowsExe();
		if (!exe) return Promise.resolve('not-installed');
		return new Promise((resolve) => {
			// Starting fails with ENOENT when Anur isn't installed there.
			const child = spawn(exe, [path], { detached: true, stdio: 'ignore' });
			child.once('error', () => resolve('not-installed'));
			child.once('spawn', () => {
				child.unref();
				resolve('opened');
			});
		});
	}
	return Promise.resolve('unsupported');
}
