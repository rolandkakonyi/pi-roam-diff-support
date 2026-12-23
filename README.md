# Pi Roam Diff Support

Read GitHub-style unified diffs directly in Pi Roam chat replies. Added lines
have a green background, removed lines have a red one, and blue hunk headers
reset the old and new line numbers. File headers are gray. Scroll sideways to
read long lines. The gutter is visual only: copying keeps the original patch.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="screenshots/dark.png">
  <img src="screenshots/light.png" alt="A unified patch with two line-number columns and a short replacement without numbers">
</picture>

## Install

In **Plugins**, add `git:github.com/rolandkakonyi/pi-roam-diff-support`, or run:

```sh
pi-roam plugin install git:github.com/rolandkakonyi/pi-roam-diff-support
```

Ask for a fenced unified diff, or just a short replacement like this:

```diff
- const mode = "plain";
+ const mode = "unified";
```

## Scope

The page-only plugin (`rolandk.diffs`) uses the transcript composer slot to
find its chat. It styles the existing Markdown code blocks, without replacing
the answer footer, modifying stored messages, or accessing the repository.
Pi Roam doesn't expose the fence language in the rendered snippet, so detection
uses the text. Short snippets need both `-` and `+` lines; no line numbers
are invented. A code block resembling a diff can also match. Blocks larger
than 4,000 lines or 256,000 characters are left alone. No tool output or
Changes view is modified.

## Development

Use Node.js 26.15.1 or later. The browser test uses an isolated Pi Roam
server, Chromium and a scripted model.

```sh
npm ci --ignore-scripts
npm run check
CHROMIUM_BIN=/path/to/chromium npm test
```
