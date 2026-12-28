# @cutticat/md-url-map structure

> File and directory organization of the `@cutticat/md-url-map` library.

## Contents

- [Overview](#overview)
- [Root directory](#root-directory)
- [Configuration](#configuration)

## Overview

ESM TypeScript library built with [tsdown](https://tsdown.dev/). Source in
`lib/` and `bin/`, tests in `tests/lib/` and `tests/bin/` (mirroring those
trees), output in `dist/`. The library bundle is platform-neutral (no Node
builtins). The CLI bundle is Node-only.

## Root directory

- `md-url-map/`
  - `lib/` — library source and public API
    - `functions/`
      - `mappers/`
        - `transformers/`
          - `internal/` — `repo-href.ts` joins a relative destination to the
            Markdown file and `encodeRepoPath` percent-encodes path segments
          - `to-base.ts` / `to-gitflic.ts` / `to-github.ts` / `to-gitlab.ts`
        - `when.ts` — `when(predicate, mapper)`
        - `index.ts`
      - `predicates/` — `isAbsolute`, `isHash`, `isProtocolRelative`,
        `isRelative`, `isRootRelative`
      - `map.ts` — `map`
      - `index.ts`
    - `types.ts` — `HrefType`, `HrefMapper`, `HrefPredicate`
    - `index.ts` — public exports
  - `bin/` — CLI scripts; not part of the library export
    - `md-url-map/` — `md-url-map map` / `pack` / `restore`
      - `index.ts` — `commander` entry
      - `mapping.ts` — `mapBase`, `mapGit`, `createGitMapper`
      - `readme.ts` — README path in a package and its `.README.md.orig` backup path
      - `commands/` — one file per subcommand
        - `map.ts` — `md-url-map map`
        - `pack.ts` — `md-url-map pack`
        - `restore.ts` — `md-url-map restore`
      - `git/` — `.git` root, `package.json` `repository`, host identity
        - `errors/` — `InvalidRepositoryUrlError`, `MalformedRepositoryUrlError`,
          `UnknownGitHostError`
        - `constants.ts` / `package.ts` / `parsing.ts` / `root.ts` / `types.ts`
  - `tests/` — mirrors source: `tests/lib/` ↔ `lib/`, `tests/bin/` ↔ `bin/`
    - `lib/`
      - `functions/`
        - `mappers/`
        - `predicates/`
        - `map.test.ts`
      - `index.test.ts`
    - `bin/`
      - `md-url-map/`
        - `commands/` — `map`, `pack`, `restore`
        - `git/` — `errors/`, `package`, `parsing`, `root`
        - `mapping.test.ts`
        - `readme.test.ts`
  - `documents/` — documentation
  - `dist/` — build artifacts (generated, not committed)
  - `package.json`
  - `tsconfig.json`
  - `tsconfig.build.json`
  - `tsconfig.bin.json`
  - `tsdown.config.ts`
  - `biome.json`
  - `gitflic-ci.yaml`
  - `pnpm-workspace.yaml`
  - `.markdownlint.json`
  - `.editorconfig`
  - `.gitignore`
  - `.gitattributes`
  - `.husky/` — git hooks (`pre-commit`, `pre-push`), installed by `pnpm install`
  - `.vscode/`
    - `settings.json` — shared editor settings
    - `extensions.json` — recommended VS Code extensions
  - `LICENSE.txt`
  - `README.md`

## Configuration

- **package.json** `imports` — subpath imports `#/*` → `./lib/*` and `#bin/*` → `./bin/*`;
  the CLI imports the library and tests import the code under test through them
- **tsconfig.json** — TypeScript 7 for `lib/`, `bin/`, and `tests/`; `.ts` import extensions and
  erasable syntax only, so Node.js runs the sources as is; `lib` matches the `engines.node` floor
- **tsconfig.build.json** — extends tsconfig, `lib/` only for production build, with
  `isolatedDeclarations`
- **tsconfig.bin.json** — `bin/` + `lib/` for CLI typecheck
- **tsdown.config.ts** — `lib/index.ts` → `dist/` (neutral, `.d.ts`),
  `bin/md-url-map/index.ts` → `dist/bin/md-url-map.mjs` (`platform: "node"`)
- **package.json `bin`** — `md-url-map` → `./dist/bin/md-url-map.mjs`
- **biome.json** — lint, format and import order (Markdown formatter off); the rules it
  enforces are listed in [STYLE_GUIDE.md](STYLE_GUIDE.md#checked-by-tools)
- **pnpm-workspace.yaml** — pnpm dependency permissions; tsdown agent skills are denied
- **.markdownlint.json** — Markdown line length **100** (MD013); see
  [STYLE_GUIDE.md](STYLE_GUIDE.md#markdown)
- **.vscode/settings.json** — shared editor settings
- **.vscode/extensions.json** — Biome, markdownlint and TypeScript 7 recommendations
- **gitflic-ci.yaml** — lint → test/build → publish on git tag
