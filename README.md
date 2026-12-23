# Pi Roam Diff Support

[![CI](https://github.com/rolandkakonyi/pi-roam-diff-support/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/rolandkakonyi/pi-roam-diff-support/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/pi-roam-diff-support.svg)](https://www.npmjs.com/package/pi-roam-diff-support)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/rolandkakonyi/pi-roam-diff-support/blob/main/LICENSE)

Read GitHub-style unified diffs directly in Pi Roam chat replies. Added lines
have a green background, removed lines have a red one, and blue hunk headers
reset the old and new line numbers. File headers are gray. Scroll sideways to
read long lines. The gutter is visual only: copying keeps the original patch.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/rolandkakonyi/pi-roam-diff-support/main/screenshots/dark.png">
  <img src="https://raw.githubusercontent.com/rolandkakonyi/pi-roam-diff-support/main/screenshots/light.png" alt="A unified patch with two line-number columns and a short replacement without numbers">
</picture>

## Install

Requires Pi Roam 1.10 or later in the 1.x series with the transcript enabled.

In **Plugins → Add plugin**, paste `npm:pi-roam-diff-support` to install the
[latest release from npm](https://www.npmjs.com/package/pi-roam-diff-support).
Or run:

```sh
pi-roam plugin install npm:pi-roam-diff-support
```

To follow the development branch instead, use
`git:github.com/rolandkakonyi/pi-roam-diff-support@main`. Use only one source
at a time. Turn the plugin off to restore plain code blocks.

## Try it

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

See [Contributing](https://github.com/rolandkakonyi/pi-roam-diff-support/blob/main/CONTRIBUTING.md)
for local setup and tests. [Report vulnerabilities privately](https://github.com/rolandkakonyi/pi-roam-diff-support/security/advisories/new).

[Changelog](https://github.com/rolandkakonyi/pi-roam-diff-support/blob/main/CHANGELOG.md) · [MIT license](https://github.com/rolandkakonyi/pi-roam-diff-support/blob/main/LICENSE)
