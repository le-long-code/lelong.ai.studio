# Build, Typecheck & Lint Performance Guide (Avoiding Blocking Verification Runs)

This guide documents the root causes behind verification stalls on `npm run typecheck && npm run lint && npm run build`, the fixes implemented in this repository, and engineering guardrails to prevent blocking builds or verification timeouts in the future.

---

## 1. Incident Summary

When running the chained verification command in the container environment:

```bash
timeout 120 npm run typecheck && timeout 120 npm run lint && timeout 120 npm run build
```

Execution could block or stall during the initial `tsc --noEmit` (`npm run typecheck`) stage or exceed tight turn/command wait budgets (~40–65s+ warm, >120s cold or under CPU/RAM contention).

### Container Resource Constraints

- **RAM**: `4096 MB` total, **`0 MB` swap** (`Swap: 0`).
- **Concurrent background load**: `next dev` (`next-server` + Turbopack workers) runs continuously on port `3000`, consuming ~470 MB to 1.5+ GB RSS while compiling pages.
- **Process isolation**: Without swap, heavy concurrent Node/TypeScript/ESLint/Next.js processes contend directly for physical memory and CPU, turning moderate cold-start latencies into multi-minute stalls or GC thrashing.

---

## 2. Root Cause Analysis

Profiling with `tsc --noEmit --extendedDiagnostics --generateTrace`, `TIMING=1 npx eslint .`, and `next build` uncovered three compounding bottlenecks:

### Cause 1 — Broad `tsconfig.json` Scope & Dual `distDir` Type Trees

- `tsconfig.json` included unused `src/**/*.ts` and `src/**/*.tsx` globs (even though `src/` only holds static image assets under `src/assets/images/`).
- `tsconfig.json` `exclude` omitted `.next/standalone`, `.next-dev/standalone`, `public`, `content`, and `docs`.
- Because `next.config.ts` separates dev and production outputs (`distDir: isDev ? '.next-dev' : '.next'`), both `.next/types/**/*.ts` and `.next-dev/dev/types/**/*.ts` exist concurrently, causing `tsc` to process duplicate generated validator/route declaration trees (~946 total files including `node_modules` types, ~459 MB peak memory, ~13s cold / ~4s warm).

### Cause 2 — Uncached ESLint Scanning Minified Vendor Bundles & Static Folders

- `eslint.config.mjs` only ignored `.next-dev/**`, `.next/**`, and `.playwright-cli/**`.
- As a result, `eslint .` traversed `public/`, `content/`, `docs/`, and `src/assets/`, parsing and applying React/Next AST rules to **`public/ffmpeg/ffmpeg-core.js`** (a 110 KB minified Emscripten/WebAssembly loader).
- Running `eslint .` without `--cache` re-analyzed all 200+ TypeScript/TSX files every run (~19–28s per run, with `react-hooks/static-components` accounting for ~86.5% of rule execution time).
- A legacy ESLint v8 `.eslintrc.json` file was also left in the root alongside ESLint v9 flat config `eslint.config.mjs`.

### Cause 3 — Turbopack Whole-Project Output Tracing in `lib/content-loader.ts`

- `loadCmsDocumentsFromDir(contentRoot)` passed a dynamic parameter `contentRoot` to `fs.existsSync(contentRoot)`, `fs.readdirSync(...)`, `path.join(contentRoot, ...)`, and `fs.readFileSync(...)`.
- Turbopack's static analyzer could not statically scope those filesystem paths and emitted two build warnings:
  `Warning: Dynamic filesystem access causes tracing of the whole project`
- Consequently, `next build` (`output: 'standalone'`) traced and copied **over 100 MB** of the entire repository—including `public/ffmpeg/ffmpeg-core.wasm` (31 MB), `src/assets/` (11 MB), `docs/`, and project metadata—into `.next/standalone/` on every build, on top of running `tsc` a second time internally during `next build`.

---

## 3. Implemented Fixes & Measured Impact

| Area | Change Made | Effect |
| :--- | :--- | :--- |
| **`tsconfig.json`** | Removed unused `src/**/*.ts(x)` globs; added `.next/standalone`, `.next-dev/standalone`, `public`, `content`, and `docs` to `exclude`. | Tightens TypeScript program scope and prevents standalone output scanning. |
| **`eslint.config.mjs` & `.eslintrc.json`** | Removed obsolete `.eslintrc.json` and unused `path`/`url` imports; added `public/**`, `content/**`, `docs/**`, `src/assets/**`, and `.eslintcache` to `ignores`. | Stops ESLint from parsing `public/ffmpeg/ffmpeg-core.js` and traversing non-code directories. |
| **`package.json`, `.gitignore`, `.dockerignore`** | Updated `"lint"` to `"eslint --cache ."` and ignored `.eslintcache` in Git and Docker builds. | Drops repeat `npm run lint` runs from ~19–28s down to ~2–4s. |
| **`lib/content-loader.ts`** | Added `/*turbopackIgnore: true*/` to dynamic `fs` and `path.join` calls inside `loadCmsDocumentsFromDir`. | Eliminates both Turbopack whole-project tracing warnings. |
| **`next.config.ts`** | Added explicit `outputFileTracingIncludes: { '/*': ['./content/**/*.md'] }` and `outputFileTracingExcludes: { '/*': ['./src/**/*', './.next-dev/**/*', './.playwright-cli/**/*'] }`. | Keeps runtime Markdown CMS files in `.next/standalone` while shrinking standalone output from **>100 MB to 53 MB**. |

### Benchmark After Fixes

- **Full chain (`npm run typecheck && npm run lint && npm run build`)**: **~19.7s** (down from ~38.7s+ warm), zero ESLint warnings, zero Turbopack warnings.
- **Unit & invariant suite (`npm test`)**: **130/130 tests passing** (~10.4s).

---

## 4. How to Avoid Blocking Situations in the Future

### 1. Never Trace Dynamic Paths Unintentionally in Server Code

Whenever adding server-side `fs.*` or `path.join(...)` helpers (in `lib/` or `app/api/*`):

- Prefer static subpath prefixes such as `path.join(process.cwd(), 'content', slug)` when possible.
- When a helper accepts a configurable root directory (e.g., for unit tests using `os.tmpdir()`), annotate dynamic `fs` and `path.join` calls with `/*turbopackIgnore: true*/` and declare required runtime assets explicitly via `outputFileTracingIncludes` in `next.config.ts`.
- Treat any `Dynamic filesystem access causes tracing of the whole project` warning in `next build` as a build defect and fix it immediately before standalone bundle bloat slows down builds and Docker copies.

### 2. Exclude Generated Outputs & Vendor Assets from Both `tsc` and ESLint

- Whenever adding static binaries, WASM loaders, generated scripts, or media bundles under `public/`, `src/`, `docs/`, or `content/`, ensure they remain covered by `eslint.config.mjs` `ignores` and `tsconfig.json` `exclude`.
- Keep ESLint v9 flat config (`eslint.config.mjs`) as the single source of truth; do not reintroduce legacy `.eslintrc*` files.
- Keep `.eslintcache` and `tsconfig.tsbuildinfo` ignored in `.dockerignore` and `.gitignore` so local incremental caches speed up checks without polluting Docker contexts or Git diffs.

### 3. Manage Memory & Contention in 4 GB / 0-Swap Environments

- **Close headless browsers before full builds**: Never leave `playwright-cli` / Chromium sessions open while running `npm run build` or `npm run verify`.
- **Avoid parallel heavy Node commands**: Run `typecheck`, `lint`, and `build` sequentially (`&&`), never concurrently in parallel shells alongside `npm test`.
- **Do not strip Next.js `tsconfig.json` type globs**: Keep `.next/types/**/*.ts` and `.next-dev/dev/types/**/*.ts` in `tsconfig.json` `include`; Next.js `writeConfigurationDefaults` checks and rewrites `tsconfig.json` on `next dev` startup if its `distDir` type globs are missing.

### 4. Use Fast-Feedback Checks During Iteration, Full Gate at Exit

During active development, avoid running the full 4-stage pipeline after every minor edit:

1. **Logic edits (`lib/*`)**: Run the targeted test file first (`npx tsx --test lib/<module>.test.ts`, < 1s) and `npm run typecheck` (~4s warm).
2. **UI / route edits (`app/*`, `components/*`)**: Run `npm run typecheck && npm run lint` (~8s warm).
3. **Final exit gate**: Run the full `npm run verify` (`npm run test && npm run typecheck && npm run lint && npm run build`) once after all planned edits are complete.

### 5. Diagnose Slowdowns with Built-in Profilers Instead of Increasing Timeouts

If any verification stage approaches 30+ seconds, diagnose the root cause immediately rather than raising `timeout`:

```bash
# Profile TypeScript check time & top slow files
npx tsc --noEmit --incremental false --extendedDiagnostics --generateTrace /tmp/tsc-trace

# Profile ESLint rule timings
TIMING=1 npx eslint . --quiet

# Inspect standalone bundle footprint after next build
du -sh .next/standalone .next/standalone/*
```
