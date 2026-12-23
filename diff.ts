const hunk = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@(?: |$)/;
const gitHeader =
	/^(?:diff --git |index |new file mode |deleted file mode |old mode |new mode |similarity index |rename (?:from|to) |copy (?:from|to) |Binary files )/;

type Kind = "add" | "remove" | "context" | "file" | "hunk";
export type Row = { kind: Kind; old?: number; next?: number };

/** The transcript DOM doesn't expose the fence language. Require patch structure or a replacement pair. */
export function parseDiff(text: string): Row[] | undefined {
	if (text.length > 256_000) return;
	const lines = text.split(/\r?\n/);
	if (lines.length > 4000) return;
	const rows: Row[] = [];
	let old = 0,
		next = 0,
		left = 0,
		right = 0;
	let added = false,
		removed = false,
		hasHeader = false;
	for (const [i, line] of lines.entries()) {
		const match = hunk.exec(line);
		if (match) {
			old = Number(match[1]);
			left = Number(match[2] ?? 1);
			next = Number(match[3]);
			right = Number(match[4] ?? 1);
			if (![old, next, left, right].every(Number.isSafeInteger)) return;
			hasHeader = true;
			rows.push({ kind: "hunk" });
			continue;
		}
		const numbered = left > 0 || right > 0;
		if (line === "\\ No newline at end of file") {
			rows.push({ kind: "context" });
		} else if (
			!numbered &&
			(gitHeader.test(line) ||
				(line.startsWith("--- ") && lines[i + 1]?.startsWith("+++ ")) ||
				(line.startsWith("+++ ") && lines[i - 1]?.startsWith("--- ")))
		) {
			hasHeader ||= line.startsWith("diff --git ") || line.startsWith("--- ");
			rows.push({ kind: "file" });
		} else if (line.startsWith("+")) {
			added = true;
			rows.push(right > 0 ? { kind: "add", next: next++ } : { kind: "add" });
			if (right > 0) right--;
		} else if (line.startsWith("-")) {
			removed = true;
			rows.push(left > 0 ? { kind: "remove", old: old++ } : { kind: "remove" });
			if (left > 0) left--;
		} else if (line.startsWith(" ") || line === "") {
			if (left > 0 && right > 0) {
				rows.push({ kind: "context", old: old++, next: next++ });
				left--;
				right--;
			} else rows.push({ kind: "context" });
		} else return;
	}
	if (added && removed) return rows;
	return hasHeader && (added || removed) ? rows : undefined;
}
