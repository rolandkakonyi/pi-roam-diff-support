import assert from "node:assert/strict";
import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { it } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import {
	DESKTOP,
	openPage,
	owner,
	TEST_MODEL_PROVIDER,
	testModelProvider,
	thingsStore,
} from "@earendil-works/pi-roam/v1/testing";

it("styles only matching replies and preserves the original selected patch", async (t) => {
	const root = await mkdtemp(join(tmpdir(), "roam-diffs-"));
	t.after(() => rm(root, { force: true, recursive: true }));
	for (const file of ["plugin.json", "plugin.ts", "web.tsx", "diff.ts", "diff.css"]) await cp(file, join(root, file));
	const page = await openPage({ plugins: [root, TEST_MODEL_PROVIDER], as: owner, viewport: DESKTOP }, ctx);
	t.after(() => page.close(ctx));
	const store = await thingsStore(page.server.host, ctx);
	const patch = [
		"--- a/src/theme.ts",
		"+++ b/src/theme.ts",
		"@@ -12,3 +12,4 @@",
		" export const theme = {",
		'-  mode: "light",',
		'+  mode: "system",',
		"+  contrast: true,",
		" };",
	].join("\n");
	const snippet = '- const mode = "plain";\n+ const mode = "unified";';
	const answer = ["```diff", patch, "```", "", "```", snippet, "```", "", "```ts", "const a = 3;", "```"].join("\n");
	const provider = await testModelProvider(page.server, { workspace: store.pi, by: page.as, script: [answer] }, ctx);
	const session = await store.makeWorkspace(
		{
			workspace: store.pi,
			name: "Diffs",
			kind: SessionWorkspace.name,
			by: { kind: "person", person: page.as.person },
			input: { model: { provider, model: "faux-1", thinking: "off" }, location: null },
		},
		ctx,
	);
	await page.browser.call("Emulation.setEmulatedMedia", {
		features: [{ name: "prefers-color-scheme", value: "dark" }],
	});
	await page.open(`/w/${store.pi}/${session}?view=pi.transcript.session`);
	const { browser } = page;
	await browser.type("[data-message]", "Show the changes");
	await browser.enter();
	await browser.wait('document.querySelector("[data-transcript-quote]")');
	await browser.settled("code[data-roam-diff]");
	const result =
		await browser.evaluate(`Array.from(document.querySelectorAll('[data-transcript-markdown] pre > code'), block => {
		const selection = getSelection();
		selection.selectAllChildren(block);
		const text = selection.toString();
		selection.removeAllRanges();
		return { text, numbers: block.getAttribute('data-roam-diff'), painted: getComputedStyle(block).backgroundImage.includes('linear-gradient') };
	})`);
	assert.deepEqual(result, [
		{ text: patch, numbers: "      \n      \n      \n12  12\n13    \n    13\n    14\n14  15", painted: true },
		{ text: snippet, numbers: "", painted: true },
		{ text: "const a = 3;", numbers: null, painted: false },
	]);
	// Narrow the code viewport. Scrolling must stay inside the snippet.
	assert.equal(
		await browser.evaluate(`(() => {
		const code = document.querySelector('code[data-roam-diff]');
		const viewport = code.closest('pre').parentElement;
		viewport.style.maxWidth = '160px';
		viewport.scrollLeft = 100;
		return viewport.scrollLeft > 0;
	})()`),
		true,
	);
});
