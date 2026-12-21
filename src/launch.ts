import { execFile, spawn } from 'child_process';
import { existsSync } from 'fs';
import { join } from 'path';

/** Anur's Mac bundle ID: `open -b` finds the app wherever it is installed. */
const MAC_BUNDLE_ID = 'ai.heyanur.anur-desktop';

/** Where Anur's Windows installer puts it: per user, without an administrator. */
function windowsExe(): string | null {
	const local = process.env.LOCALAPPDATA;
	if (!local) return null;
	const exe = join(local, 'Programs', 'Anur', 'Anur.exe');
	return existsSync(exe) ? exe : null;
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
		spawn(exe, [path], { detached: true, stdio: 'ignore' }).unref();
		return Promise.resolve('opened');
	}
	return Promise.resolve('unsupported');
}
