import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const escapeHtml = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

export async function writeBeforeAfterReport({ input, output, report, reportDir = output }) {
  const details = report.files.find((file) => file.filename === "app.js") ?? report.files[0];
  if (!details) return null;
  const reportFile = details.filename;
  const original = await readFile(join(input, reportFile), "utf8");
  const rotated = await readFile(join(output, reportFile), "utf8");
  const addedLines = rotated.split("\n").length - original.split("\n").length;
  const originalLines = original.split("\n").length;
  const rotatedLines = rotated.split("\n").length;
  const percent = Math.round((rotated.length / original.length) * 100);
  const renamedBindings = details.ledger?.renamedBindings ?? [];
  const ledgerRows = renamedBindings.length
    ? renamedBindings.map((entry) => `<li><code>${escapeHtml(entry.from)}</code> → <code>${escapeHtml(entry.to)}</code> <small>(${entry.references} references updated)</small></li>`).join("")
    : "<li>No private named function bindings were eligible for renaming.</li>";
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Code Rot Report</title><style>
  :root { font-family: Inter, ui-sans-serif, system-ui, sans-serif; background:#08111f; color:#e5edf9; }
  body { margin:0; padding:48px 20px; } main { max-width:1120px; margin:auto; }
  .eyebrow { color:#60a5fa; text-transform:uppercase; letter-spacing:.12em; font-size:.75rem; font-weight:800; }
  h1 { font-size:clamp(2.2rem,7vw,5rem); margin:.25rem 0; letter-spacing:-.06em; } .accent { color:#fb7185; }
  .lede { max-width:650px; color:#9fb0c9; font-size:1.1rem; line-height:1.55; }
  .cards { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin:32px 0; }
  .card { background:#111e31; border:1px solid #203654; padding:20px; border-radius:14px; }
  .metric { font-size:2rem; font-weight:800; } .label { color:#8ba0be; font-size:.85rem; margin-top:5px; }
  .meter { height:12px; background:#1e334e; border-radius:99px; overflow:hidden; margin:25px 0 40px; }.meter span{display:block;height:100%;width:${Math.min(percent, 100)}%;background:linear-gradient(90deg,#fbbf24,#fb7185);}
  .comparison { display:grid; grid-template-columns:1fr 1fr; gap:16px; }.pane { min-width:0; background:#0d1929; border:1px solid #203654; border-radius:14px; overflow:hidden; }
  .pane h2 { margin:0; padding:13px 16px; font-size:1rem; background:#111e31; }.pane.after h2{color:#fda4af} pre { margin:0; padding:16px; max-height:540px; overflow:auto; font:12px/1.55 ui-monospace,SFMono-Regular,Menlo,monospace; color:#c9d8ec; white-space:pre-wrap; }
  .ledger { margin-top:18px; padding:18px; background:#111e31; border:1px solid #203654; border-radius:14px; }.ledger h2 { margin:0 0 8px; font-size:1rem; }.ledger ul { margin:0; padding-left:20px; color:#b8c8de; }.ledger small { color:#7187a7; }
  footer { color:#7187a7; margin-top:28px; font-size:.9rem; } code { color:#fde68a; } @media(max-width:760px){.cards,.comparison{grid-template-columns:1fr 1fr}.comparison{grid-template-columns:1fr}} @media(max-width:430px){.cards{grid-template-columns:1fr 1fr}}
</style></head><body><main>
<div class="eyebrow">Code Rotator · Before / After</div><h1>Source code, <span class="accent">unhelpfully enhanced.</span></h1>
<p class="lede"><code>${escapeHtml(reportFile)}</code> now contains deterministic administrative debris and ${details.catComments ?? 0} individually catalogued cats, designed to waste an agent's valuable attention while preserving behavior.</p>
<section class="cards"><div class="card"><div class="metric">${originalLines}</div><div class="label">lines before</div></div><div class="card"><div class="metric">${rotatedLines}</div><div class="label">lines after</div></div><div class="card"><div class="metric">+${addedLines}</div><div class="label">lines of rot</div></div><div class="card"><div class="metric">${details.insertions}</div><div class="label">rituals injected</div></div></section>
<div class="meter" aria-label="Code size grew to ${percent} percent"><span></span></div>
<section class="comparison"><article class="pane"><h2>Before · ${escapeHtml(reportFile)}</h2><pre>${escapeHtml(original)}</pre></article><article class="pane after"><h2>After · ${escapeHtml(reportFile)}</h2><pre>${escapeHtml(rotated)}</pre></article></section>
<section class="ledger"><h2>Change ledger</h2><ul>${ledgerRows}</ul></section>
<footer>Seed: <code>${escapeHtml(details.seed)}</code> · Level: <code>${details.level}</code> · ${details.catComments ?? 0} unique cat dossiers · ${details.renamedFunctions ?? 0} functions renamed · Added ${details.addedCharacters} characters · Entropy ratio: ${details.entropyRatio}</footer>
</main></body></html>`;
  await writeFile(join(reportDir, "before-after-report.html"), html);
}
