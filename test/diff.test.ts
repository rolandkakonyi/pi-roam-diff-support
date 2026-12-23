import assert from "node:assert/strict";
import { it } from "node:test";
import { parseDiff } from "../diff.ts";

it("handles a short snippet without inventing line numbers", () => {
	assert.deepEqual(parseDiff("- before\r\n+ intermediate\r\n+ after"), [
		{ kind: "remove" },
		{ kind: "add" },
		{ kind: "add" },
	]);
});

it("tracks both sides, including file-like content, new files, and missing newlines", () => {
	const diff = [
		"diff --git a/a b/a",
		"index 123..456 100644",
		"--- a/a",
		"+++ b/a",
		"@@ -8,2 +10,2 @@ fn",
		" keep",
		"--- old",
		"+++ new",
		"\\ No newline at end of file",
		"@@ -18 +20,0 @@",
		"-gone",
		"--- /dev/null",
		"+++ b/b",
		"@@ -0,0 +1 @@",
		"+first",
	];
	assert.deepEqual(parseDiff(diff.join("\n")), [
		{ kind: "file" },
		{ kind: "file" },
		{ kind: "file" },
		{ kind: "file" },
		{ kind: "hunk" },
		{ kind: "context", old: 8, next: 10 },
		{ kind: "remove", old: 9 },
		{ kind: "add", next: 11 },
		{ kind: "context" },
		{ kind: "hunk" },
		{ kind: "remove", old: 18 },
		{ kind: "file" },
		{ kind: "file" },
		{ kind: "hunk" },
		{ kind: "add", next: 1 },
	]);
});

it("skips other code, lists, incomplete patches and oversized blocks", () => {
	for (const text of ["- one\n- two", "let a = 0;\n-a\n+b", "--- a/a\n+++ b/a", "-a\n+b\n".repeat(2001)]) {
		assert.equal(parseDiff(text), undefined);
	}
});
