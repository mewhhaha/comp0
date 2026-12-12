# Contributing to comp0

Install the workspace and Chromium used by the browser tests:

```sh
pnpm install
pnpm exec playwright install chromium
pnpm dev
```

Before submitting a change, run the checks that cover it. `pnpm verify` runs the complete local set (the same jobs CI runs):

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test:all          # unit (jsdom) and browser (Chromium) projects
pnpm test:package
pnpm test:compiler-smoke   # builds every package and the docs app first
pnpm test:e2e          # Playwright Test against `vite preview` of the docs build
```

`pnpm test:e2e` serves `apps/docs/build` on port 4318; run it after a build. It runs in Chromium, Firefox and WebKit (`pnpm exec playwright install chromium firefox webkit` once); add `--project chromium` for a quick run in one engine. Set `DOCS_URL` to test an already-running server instead. CI also runs a scheduled weekly `pnpm audit --prod`; run it locally when changing dependencies.

Run `pnpm test:a11y` for the [interactive accessibility regressions](./ACCESSIBILITY.md#interactive-regression-fixtures) together with docs behavior scenarios and axe scans. They also run as part of `pnpm test:browser` in CI and do not need the docs build.

Guards that read the docs and sources: `apps/docs/src/content/props.test.ts` typechecks every prop table against the real component types (`DOCS_PROPS_SLUGS=select,menu` limits it to some pages), and `apps/docs/src/content/data-attributes.test.ts` checks emitted `data-*` attributes against `packages/react/data-attributes.json` and each page's `stateHooks` (`DATA_ATTR_FAMILIES=select,menu` limits it to some families).

`test:package` runs each library's prepack build, inspects both tarballs, installs them in a temporary consumer, typechecks current composition and polymorphic-link examples, executes both library root exports, and verifies that undeclared subpaths are rejected.

## Accessibility checks

| Command                       | Scope                                                                                                                                                          |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm test:apg`               | Chromium scenarios for the [WAI-ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/patterns/) patterns.                                           |
| `pnpm test:a11y`              | Separate [WCAG 2.2](https://www.w3.org/TR/WCAG22/) behavior scenarios, plus axe scans of canonical compositions and every registered docs example and variant. |
| `pnpm check:apg`              | Runs the APG scenarios and checks their coverage against the live W3C index. Requires network access.                                                          |
| `pnpm test:e2e audio-review`  | After a docs build, play the three clips on `/components/slider`, seek, add a note, switch tracks, return to its timestamp and scan the styled player.         |
| `pnpm test:e2e docs-contrast` | After a docs build, check text contrast in every rendered example and variant in both light and dark mode.                                                     |

The browser suites use the real examples from [cases](apps/docs/src/examples/cases). Add a `scenario` in [apg.browser.test.tsx](apps/docs/src/examples/apg.browser.test.tsx) with the APG URL slug, or in [accessibility.browser.test.tsx](apps/docs/src/examples/accessibility.browser.test.tsx) with the WCAG criterion. Use the example registry key as the second argument. Start before the example, enter with Tab, and assert the resulting focus, accessible name, state and relationships. Call `audit()` before dismissing a transient state. The harness also runs axe on the final state and cleans up portals.

The online check compares the text of each pattern’s keyboard and ARIA sections with [reviewed fingerprints](scripts/apg-guidance.json). Read any changed sections, adjust the examples and scenarios as needed, then run `pnpm check:apg --update` and review the diff. Regular CI runs the scenarios offline.

Each scenario exercises a specific path. Passing results do not establish full APG or WCAG conformance. The isolated axe scans omit color contrast, target size and page landmarks. Check the styled pages with zoom, forced colors and a screen reader. For audio review, verify that the track name and playback position are understandable, note confirmation is announced once, and playback never starts on track selection. Record the browser, assistive technology and what was announced when reporting a discrepancy.

## Releases

Keep `@comp0/core` and `@comp0/react` on the same version. A package manifest change on `main` publishes a new prerelease version under `next`. To publish a stable version, push a matching version tag such as `v0.2.0` on a commit already on `main`. Stable versions only publish from tags. npm versions are immutable, so the workflow skips versions already in the registry.

The release workflow verifies both public tarballs with `pnpm test:package`, then publishes those same tarballs with provenance from a separate job. The publish job uses npm trusted publishing without a stored npm token. Configure both npm packages to trust `release.yml` in the GitHub `npm` environment.

### Maintainer settings

- Protect `main` with pull requests and require the GitHub Actions check named `CI passed`. Review dependency updates manually, including changes to the lockfiles and workflow files.
- Under Settings → Actions → General, keep the default token read-only and require approval for all external contributors' fork workflows.
- Restrict who can create, move, or delete `v*` tags. Configure the `npm` environment to allow deployments only from `main` and `v*` tags. Require a release reviewer if another maintainer is available.

## React Compiler

The package build uses `oxc-transform-react@0.148.0`, targeting React 19. The docs app and both Vitest projects use the native `compiler: true` option in `@vitejs/plugin-react`. The plugin compiles client environments, preserves Fast Refresh, and leaves RSC/SSR environments uncompiled. Vitest compiles package source; server-only docs helpers stay outside its client transform.

`pnpm test:compiler-conformance` also fails when a component module under `packages/react/src` is not compiled by the native compiler, printing the Babel bailout reason; a file may be listed with a reason in `packages/react/react-compiler-exceptions.json`, and stale entries fail too. After reviewing an intended change in compiled files, run `pnpm compiler:baseline` (it builds, then rewrites `react-compiler-files.json`).

Before changing the compiler pin, run `pnpm test:compiler-conformance`. It compares every package source file against Babel, checks that native compilation covers every file Babel compiles, and verifies recoverable bailout output and fatal diagnostics. `pnpm test:compiler-smoke` also verifies the exact compiled-file baseline in `packages/react/react-compiler-files.json` and imports the production package. Review any baseline changes before updating that file. Babel is a development-only conformance dependency; package and Vite builds use the native compiler.

Ordinary values and callbacks should be left to the compiler. Explicit memoization is reserved for semantic identity, effect-dependency safety across compiler bailouts, context fanout, or measured hot paths. The package-specific constraints and known hot paths are documented in [`packages/react/PERFORMANCE.md`](./packages/react/PERFORMANCE.md).

## Documentation app

The deployed documentation is a React Router RSC Framework Mode application on Cloudflare Workers. Its architecture, maintenance commands, and pinned preview stack are documented in [`apps/docs/README.md`](./apps/docs/README.md).
