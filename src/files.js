import { copyFile, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, extname, join, relative } from "node:path";
import { rotSource } from "./index.js";

const SOURCE_EXTENSIONS = new Set([".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".mts", ".cts"]);
const IGNORED = new Set(["node_modules", ".git", "dist", "build", "coverage", ".next"]);

async function projectFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return IGNORED.has(entry.name) ? [] : projectFiles(path);
    return [path];
  }));
  return nested.flat(Infinity);
}

export async function rotDirectory({ input, output, seed, level }) {
  const files = await projectFiles(input);
  const reports = [];
  for (const file of files) {
    const rel = relative(input, file);
    const destination = join(output, rel);
    await mkdir(dirname(destination), { recursive: true });
    if (!SOURCE_EXTENSIONS.has(extname(file))) {
      await copyFile(file, destination);
      continue;
    }
    const source = await readFile(file, "utf8");
    const result = rotSource(source, { filename: rel, seed, level });
    await writeFile(destination, result.code);
    reports.push(result.report);
  }
  return { files: reports, totals: {
    files: reports.length,
    functionsSeen: reports.reduce((sum, item) => sum + item.functionsSeen, 0),
    catComments: reports.reduce((sum, item) => sum + item.catComments, 0),
    renamedFunctions: reports.reduce((sum, item) => sum + item.renamedFunctions, 0),
    insertions: reports.reduce((sum, item) => sum + item.insertions, 0),
    addedCharacters: reports.reduce((sum, item) => sum + item.addedCharacters, 0),
  }};
}
