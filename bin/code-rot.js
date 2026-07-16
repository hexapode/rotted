#!/usr/bin/env node
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { rotDirectory } from "../src/files.js";
import { writeBeforeAfterReport } from "../src/report.js";

function usage() {
  console.log("Usage: code-rot --input <source-dir> --output <rotten-copy> [--seed <seed>] [--level 1-12] [--report-dir <organizer-dir>]");
}

const args = process.argv.slice(2);
const value = (flag, fallback) => {
  const index = args.indexOf(flag);
  return index === -1 ? fallback : args[index + 1];
};
if (args.includes("--help") || !value("--input") || !value("--output")) {
  usage();
  process.exit(args.includes("--help") ? 0 : 1);
}
const input = resolve(value("--input"));
const output = resolve(value("--output"));
const reportDir = resolve(value("--report-dir", output));
if (input === output) throw new Error("Input and output must be different directories.");
const level = Number(value("--level", "1"));
if (!Number.isInteger(level) || level < 1 || level > 12) throw new Error("--level must be an integer from 1 to 12.");

await mkdir(output, { recursive: true });
await mkdir(reportDir, { recursive: true });
const report = await rotDirectory({ input, output, seed: value("--seed", "unhelpful"), level });
await writeFile(resolve(reportDir, "code-rot-report.json"), JSON.stringify(report, null, 2) + "\n");
await writeBeforeAfterReport({ input, output, report, reportDir });
console.log(`Rot complete: ${report.totals.files} files, ${report.totals.insertions} rituals, +${report.totals.addedCharacters} chars.`);
