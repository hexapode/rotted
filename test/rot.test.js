import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { rotSource } from "../src/index.js";
import { rotDirectory } from "../src/files.js";
import { writeBeforeAfterReport } from "../src/report.js";

const source = `"use client";\nexport function add(a, b) { return a + b; }\nconst square = (n) => { return n * n; };\n`;

test("preserves directives, exports, and returns parseable code", () => {
  const result = rotSource(source, { filename: "todo.tsx", seed: "demo", level: 4 });
  assert.ok(result.code.startsWith('"use client";'));
  assert.match(result.code, /export function add/);
  assert.equal(result.report.functionsSeen, 2);
  assert.equal(result.report.renamedFunctions, 1);
  assert.ok(result.report.ledger.renamedBindings.some((item) => item.from === "square"));
  assert.doesNotMatch(result.code, /const square/);
  assert.equal(result.report.catComments, 6);
  assert.match(result.code, /FELINE REVIEW UNIT/);
  assert.equal(new Set([...result.code.matchAll(/FELINE REVIEW UNIT ([a-z0-9-]+)/g)].map((match) => match[1])).size, 6);
  assert.ok(result.report.addedCharacters > 0);
  assert.doesNotThrow(() => rotSource(result.code, { filename: "todo.tsx", seed: "second" }));
});

test("the same seed produces the same rot", () => {
  const one = rotSource(source, { filename: "todo.js", seed: "repeat", level: 3 }).code;
  const two = rotSource(source, { filename: "todo.js", seed: "repeat", level: 3 }).code;
  assert.equal(one, two);
});

test("runtime paper trail preserves a function result while writing opaque global state", () => {
  const input = `function increment(value) { return value + 1; }\nresult = increment(4);\nglobalSymbolCount = Object.getOwnPropertySymbols(globalThis).length;`;
  const result = rotSource(input, { filename: "runtime.js", seed: "trail", level: 12 });
  const context = {};
  vm.runInNewContext(result.code, context);
  assert.equal(context.result, 5);
  assert.equal(result.report.ledger.runtimeNoise.callsPerFunction, 3);
  assert.ok(context.globalSymbolCount > 0);
});

test("scope renaming preserves mutable local state", () => {
  const input = `let counter = 0; function increase() { counter += 1; return counter; } result = increase();`;
  const result = rotSource(input, { filename: "mutable.js", seed: "state", level: 4 });
  const context = {};
  vm.runInNewContext(result.code, context);
  assert.equal(context.result, 1);
});

test("DOM construction is routed through an opaque element factory", () => {
  const input = `const item = document.createElement("li"); result = item.tag;`;
  const result = rotSource(input, { filename: "dom.js", seed: "factory", level: 12 });
  const context = { document: { createElement: (tag) => ({ tag }) } };
  vm.runInNewContext(result.code, context);
  assert.equal(context.result, "li");
  assert.equal(result.report.ledger.elementIndirections.length, 1);
  assert.doesNotMatch(result.code, /document\.createElement\("li"\)/);
});

test("high rot levels include executable cat-shaped token sculptures", () => {
  const result = rotSource(`result = 1;`, { filename: "sculpture.js", seed: "ascii", level: 12 });
  const context = {};
  vm.runInNewContext(result.code, context);
  assert.equal(context.result, 1);
  assert.equal(result.report.ledger.injectionCounts["code-sculpture"], 3);
  assert.equal(result.code.match(/EXECUTABLE FELINE/g)?.length, 3);
  assert.equal(result.report.ledger.injectionCounts["function-sculpture"], 3);
  assert.equal(result.code.match(/FUNCTION-SHAPED FELINE/g)?.length, 3);
  const functionName = result.code.match(/FUNCTION-SHAPED FELINE[^]*?function\s+([\w$]+)/)?.[1];
  assert.ok(functionName);
  vm.runInNewContext(`sculptureResult = ${functionName}();`, context);
  assert.equal(context.sculptureResult, 0);
});

test("the visual report supports projects without an app.js file", async (context) => {
  const root = await mkdtemp(join(tmpdir(), "code-rot-report-"));
  context.after(() => rm(root, { recursive: true, force: true }));
  const input = join(root, "input");
  const output = join(root, "output");
  const reportDir = join(root, "report");
  await Promise.all([mkdir(input), mkdir(output), mkdir(reportDir)]);
  await writeFile(join(input, "main.ts"), "export function answer() { return 42; }\n");

  const report = await rotDirectory({ input, output, seed: "generic", level: 1 });
  await writeBeforeAfterReport({ input, output, report, reportDir });

  const html = await readFile(join(reportDir, "before-after-report.html"), "utf8");
  assert.match(html, /Before · main\.ts/);
  assert.match(html, /After · main\.ts/);
});
