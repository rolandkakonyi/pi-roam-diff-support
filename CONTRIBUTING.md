# Contributing to Pi Roam Diff Support

Small fixes and documentation improvements can go straight to a pull request.
For new features, public APIs or changes to how the plugin hooks into chat,
start with a [GitHub issue](https://github.com/rolandkakonyi/pi-roam-diff-support/issues).
For vulnerabilities, use the [private reporting process](SECURITY.md) instead.

## Run locally

From the repository root, use Node.js 26.15.1 (see `.nvmrc`), npm and Chrome
or Chromium. If you use nvm, run `nvm install` first. The plugin ships as
source; there is no separate build or lint step.

```sh
npm ci --ignore-scripts
node --test test/diff.test.ts  # fast parser feedback only
```

Run the full CI checks before submitting. Set `CHROMIUM_BIN` to your browser
executable. The chat test starts an isolated Pi Roam server with a scripted
model. You don't need API keys, a live installation or publishing access.

```sh
npm run check
CHROMIUM_BIN=/path/to/chromium npm test
npm pack --dry-run
```

`check` runs TypeScript and the Pi Roam plugin checker. For changes to
`diff.ts`, include representative inputs in `test/diff.test.ts`. For rendering
changes in `web.tsx` or `diff.css`, check `test/chat.test.ts` and preserve
native selection and horizontal scrolling. When adding runtime files, update
both the test fixture's copy list and `package.json`'s `files` list.

## Submit a focused change

- Use imperative commit messages and one logical change per PR. Follow the
  existing style, avoid unrelated refactors and justify new dependencies.
- Add regression coverage when practical and update the docs for changed
  behavior. Use synthetic patches, not secrets or private conversations.
  Keep any new permissions to the minimum needed.
- AI assistance is welcome. Follow applicable repository instructions and
  review, understand and test all contributions yourself. Do not submit
  unreviewed output or speculative edits.
- Describe the problem, result, tests and gaps. Include light and dark
  screenshots for visual changes. Resolve relevant feedback and pass CI.

Contributions use the project's [MIT license](LICENSE). Keep third-party
licenses and attribution intact.

## Maintainer release checklist

Keep `package.json`, `plugin.json` and `CHANGELOG.md` in sync. Review the
packed files and run CI on the intended `main` commit. A GitHub release
uses the corresponding `v<version>` tag. Neither a tag nor a GitHub release
publishes to npm.

The first npm release needs a separately approved maintainer publish with
2FA. Once the package exists, configure [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/)
for `rolandkakonyi/pi-roam-diff-support`, workflow `publish.yml`, no environment,
with direct publish permission. For subsequent approved versions, run
**Publish to npm** manually on `main` and verify the resulting version on npm.
Never add an npm token to the workflow.
