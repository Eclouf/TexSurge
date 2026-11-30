#!/usr/bin/env node
// tex2texsurge — converts a GregorioTeX .tex file into an exsurge config module.
//
// A GregorioTeX score is a .tex preamble (settings) plus a sibling .gabc file
// (notation, already in exsurge's input format).  This tool translates the
// preamble commands it understands into JavaScript statements applied to a
// ChantContext, copies the .gabc, and writes a coverage report listing every
// command it could not translate.
//
// Usage:
//   node tools/tex2texsurge/convert.mjs score.tex [--out dir] [--score n]
//
// Output (in --out, default "<tex dir>/tex2texsurge-out"):
//   config.js    export const fonts/colors/…, export function apply(ctxt, score)
//   *.gabc       the notation file(s) referenced by \gregorioscore
//   report.md    commands translated / approximated / not supported
//
// The conversion logic lives in site/tex2texsurge-core.js (pure ESM, no Node
// APIs) so the same code powers the browser page site/convert.html.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { convertTexToExsurge } from "../../site/tex2texsurge-core.js";

const io = {
  exists: (p) => existsSync(p),
  readFile: (p) => readFileSync(p, "utf8"),
  writeFile: (p, content) => {
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, content);
  },
  mkdir: (p) => mkdirSync(p, { recursive: true })
};

function main() {
  const args = process.argv.slice(2);
  const positional = [];
  let outDir, scoreIndex = 0;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--out") outDir = args[++i];
    else if (args[i] === "--score") scoreIndex = parseInt(args[++i], 10) || 0;
    else positional.push(args[i]);
  }
  if (!positional.length || positional[0] === "--help" || positional[0] === "-h") {
    console.log("usage: node tools/tex2texsurge/convert.mjs <score.tex> [--out dir] [--score n]");
    process.exit(positional.length ? 0 : 1);
  }
  const texPath = resolve(positional[0]);
  const texDir = dirname(texPath);
  const result = convertTexToExsurge(texPath, readFileSync(texPath, "utf8"), io, {
    scoreIndex,
    texDir,
    out: outDir ? resolve(outDir) : join(texDir, "tex2texsurge-out")
  });
  console.log(`config    : ${join(result.out, "config.js")}`);
  console.log(`gabc      : ${result.gabcFiles.map((g) => g.name).join(", ") || "—"}`);
  console.log(`statements: ${result.stmts.length}   avertissements: ${result.warnings.length}`);
  console.log(`rapport   : ${join(result.out, "report.md")}`);
  if (result.warnings.length) {
    const counts = {};
    for (const w of result.warnings) counts[w.cmd] = (counts[w.cmd] || 0) + 1;
    console.log("non couvert:", Object.entries(counts).map(([k, v]) => `${k}×${v}`).join(", "));
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
