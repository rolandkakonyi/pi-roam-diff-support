import { defineFacet } from "@earendil-works/pi-roam/v1";
import { plugin } from "@earendil-works/pi-roam/v1/web";
import { composerPart } from "@earendil-works/pi-roam/v1/web/transcript";
import { parseDiff } from "./diff.ts";
import "./diff.css";

const web = plugin("rolandk.diffs");
export default defineFacet((_host, self) => {
	composerPart(self, { slot: "footer", part: web.id("diffs"), component: DiffSupport });
});

// Keep the built-in code, syntax spans, selection offsets, copy action and scroller intact.
const selector = "[data-transcript-markdown] [data-code-snippet] pre > code";
function clear(code: HTMLElement) {
	code.removeAttribute("data-roam-diff");
	code.style.removeProperty("--rd-lines");
	code.style.removeProperty("--rd-width");
}

function paint(code: HTMLElement) {
	const rows = parseDiff(code.textContent);
	if (!rows) {
		if (code.hasAttribute("data-roam-diff")) clear(code);
		return;
	}
	const width = rows.reduce((w, r) => Math.max(w, String(r.old ?? "").length, String(r.next ?? "").length), 0);
	const number = (n?: number) => String(n ?? "").padStart(width);
	const gutter = width ? rows.map((r) => `${number(r.old)}  ${number(r.next)}`).join("\n") : "";
	code.setAttribute("data-roam-diff", gutter);
	code.style.setProperty("--rd-width", width ? `${2 * width + 5}ch` : "1ch");
	// Use one background stop per run. Only internal color names and line counts enter CSS.
	const stops: string[] = [];
	let start = 0;
	for (const [i, row] of rows.entries()) {
		if (rows[i + 1]?.kind !== row.kind) {
			stops.push(`var(--rd-${row.kind}) ${start}lh ${i + 1}lh`);
			start = i + 1;
		}
	}
	code.style.setProperty("--rd-lines", `linear-gradient(to bottom, ${stops.join(", ")})`);
}

function watch(anchor: HTMLSpanElement | null) {
	const scope = anchor?.closest("[data-attach-drop]");
	if (!scope) return;
	scope.querySelectorAll<HTMLElement>(selector).forEach(paint);
	const observer = new MutationObserver((records) => {
		const changed = new Set<HTMLElement>();
		for (const record of records) {
			const parent = record.target instanceof Element ? record.target : record.target.parentElement;
			const code = parent?.closest<HTMLElement>(selector);
			if (code) changed.add(code);
			else
				for (const node of record.addedNodes) {
					if (!(node instanceof HTMLElement)) continue;
					if (node.matches(selector)) changed.add(node);
					node.querySelectorAll<HTMLElement>(selector).forEach((block) => changed.add(block));
				}
		}
		for (const code of changed) if (scope.contains(code)) paint(code);
	});
	observer.observe(scope, { childList: true, subtree: true, characterData: true });
	return () => {
		observer.disconnect();
		scope.querySelectorAll<HTMLElement>("code[data-roam-diff]").forEach(clear);
	};
}

function DiffSupport() {
	return <span hidden ref={watch} />;
}
