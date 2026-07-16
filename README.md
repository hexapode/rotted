# Code Rotator

Code Rotator is a deterministic source-code entropy generator for finding out how much irrelevant complexity a coding agent will tolerate before it gives up on an otherwise working application.

It copies a JavaScript or TypeScript project and uses Babel's parser to safely locate places where it can add deliberately useless complexity. Depending on the selected level, that includes:

- verbose ASCII-cat dossiers and unreachable `if (false)` rituals;
- unused identity helpers and executable cat-shaped code;
- meaningless runtime paper trails stored under private global symbols;
- indirection around state, labels, DOM construction, and event callbacks; and
- safe renaming of local bindings while leaving exported APIs intact.

The same input, seed, and level always produce the same output, making it useful for repeatable coding-agent benchmarks.

## Quick start

Requirements: Node.js 18 or newer.

```bash
npm ci
npm run rot -- \
  --input ./sample-aps \
  --output /tmp/agent-copy \
  --report-dir /tmp/organizer-ledger \
  --seed "round-1" \
  --level 12
```

The output directory is the transformed project you give to the agent. The report directory receives:

- `code-rot-report.json`, a machine-readable transformation ledger; and
- `before-after-report.html`, a visual comparison of a representative source file.

Keep the report directory outside the agent-visible copy for a fair experiment.

## CLI

```text
code-rot --input <source-dir> --output <rotten-copy>
         [--seed <seed>] [--level 1-12]
         [--report-dir <organizer-dir>]
```

Install dependencies and use `npm run rot -- ...` from this repository, or link the executable locally with `npm link` and invoke `code-rot` directly.

`--seed` defaults to `unhelpful`; `--level` defaults to `1`. Higher levels add more helpers, dossiers, runtime passes, and code sculptures. Code Rotator copies non-source files unchanged and transforms `.js`, `.jsx`, `.ts`, `.tsx`, `.mjs`, `.cjs`, `.mts`, and `.cts` files.

Always run the target project's own test suite against the transformed copy. The tool is intentionally invasive, and syntax preservation is not a substitute for behavioral verification.

## Run the tests

```bash
npm test
```

The tests cover deterministic output, directive and export preservation, reparsing, mutable state, DOM indirection, runtime behavior, executable code art, and generic report generation.

## Committed sample

[`sample-aps-rotted/`](./sample-aps-rotted/) is a checked-in level-12 transformation of the sample app. Reproduce it with:

```bash
npm run rot -- \
  --input ./sample-aps \
  --output ./sample-aps-rotted \
  --report-dir /tmp/code-rot-sample-report \
  --seed "committed-sample" \
  --level 12
```

## Repository map

- `bin/` — command-line entry point
- `src/` — transformation, directory-copy, and report-generation logic
- `test/` — Node test suite
- `sample-aps/` — small todo app for demos and benchmark runs
- `sample-aps-rotted/` — committed deterministic level-12 sample output
- `ROT-LOOP.md` — results from the 21-round duplicate-item benchmark

The benchmark notes are versioned as project evidence; generated agent copies and organizer reports can be recreated as needed. Dependency folders and local package artifacts are excluded by `.gitignore`.

## License

[ISC](./LICENSE)
