// Obsidian's review checks the plugin without Node's types, so the few Node
// APIs it uses are declared here (tsconfig's "types": [] does the same locally).

declare module 'child_process' {
	interface Child {
		once(event: 'error' | 'spawn', listener: () => void): void;
		unref(): void;
	}
	export function execFile(file: string, args: string[], callback: (error: Error | null) => void): void;
	export function spawn(command: string, args: string[], options: { detached: boolean; stdio: 'ignore' }): Child;
}

declare const process: { env: Record<string, string | undefined> };
