// Dynamic comparison of every GREGORIO_SPACES distance against
// GregorioTeX's tex/gregoriotex-gsp-default.tex.
//
//   node tools/check-gregorio-distances.mjs [path/to/gregoriotex-gsp-default.tex]
//
// Checks, for each of the registry's distances:
//   1. name parity between the registry and gsp-default.tex (both ways)
//   2. TeX default string equality (whitespace-normalized; TeX's symbolic
//      \the\emergencystretch is compared to its resolved value "0pt")
//   3. scalable flag equality (TeX 'scalable'/'fixed' vs registry)
//   4. live DistanceStore: distanceSi() equals the TeX default converted
//      to staff intervals (or the registry's own `value` when exsurge's
//      default intentionally differs)
//   5. changeDim() round-trip: setting a distance to "1cm" then back to
//      its TeX default restores the initial distanceSi()
//   6. bound distances: boundFieldGet() actually moves when the distance
//      changes (proof the distance reaches a layout field)
//
// Exit code 1 on any mismatch in sections 1-4; sections 5-6 are reported
// as warnings (layout-dependent distances may legitimately not move a
// bound field, e.g. a zero default).

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const texPath =
  process.argv[2] ||
  join(root, "..", "gregorio-develop", "tex", "gregoriotex-gsp-default.tex");

const esm = join(root, "dist", "esm");
const { ChantContext, GREGORIO_SPACES, distanceSi, distanceSpecOf, boundFieldGet } =
  await import(join(esm, "index.js").replaceAll("\\", "/").replace(/^/, "file:///"));
const { texLengthToStaffIntervals } = await import(
  join(esm, "texLengths.js").replaceAll("\\", "/").replace(/^/, "file:///")
);

// ------------------------------------------------------------ TeX side
const texSrc = readFileSync(texPath, "utf8");
const createdimRe = /\\gre@createdim\{(skip|dimen)\}\{([^}]+)\}\{([^}]+)\}\{(scalable|fixed)\}/g;
const texDims = new Map();
for (const m of texSrc.matchAll(createdimRe)) {
  texDims.set(m[2], { value: m[3].trim().replace(/\s+/g, " "), scalable: m[4] === "scalable" });
}

// TeX's symbolic defaults resolved to the literal the registry stores
const TEX_VALUE_ALIASES = { "\\the\\emergencystretch": "0pt" };
const normTex = (v) => TEX_VALUE_ALIASES[v] ?? v;

// -------------------------------------------------------- registry side
const problems = [];
const warnings = [];
const rows = [];

const font = {
  unitsPerEm: 1000,
  layout: (t) => ({ advanceWidth: 500 * t.length, bbox: { minX: 0, maxY: 700, height: 900 } })
};
const newCtxt = () => {
  const ctxt = new ChantContext();
  ctxt.setFont("serif", 16, {}, { Regular: font });
  return ctxt;
};

// section 1: name parity, both ways
const regNames = new Set(GREGORIO_SPACES.map((d) => d.name));
for (const name of texDims.keys())
  if (!regNames.has(name)) problems.push(`TeX-only distance: ${name}`);
for (const name of regNames)
  if (!texDims.has(name)) problems.push(`registry-only distance: ${name}`);

for (const def of GREGORIO_SPACES) {
  const name = def.name;
  const tex = texDims.get(name);
  const row = { name, ok: true };

  // section 2: tex default string
  if (!tex) {
    row.ok = false;
    problems.push(`${name}: missing from gsp-default.tex`);
  } else {
    const want = normTex(tex.value);
    const got = def.tex === undefined ? undefined : def.tex.trim().replace(/\s+/g, " ");
    if (got !== want) {
      row.ok = false;
      problems.push(`${name}: tex "${got}" != gsp-default "${want}"`);
    }
    // section 3: scalable flag
    const wantScalable = tex.scalable;
    const gotScalable = def.scalable !== false;
    if (gotScalable !== wantScalable) {
      row.ok = false;
      problems.push(`${name}: scalable ${gotScalable} != TeX ${wantScalable}`);
    }
  }

  // sections 4-6: live store checks
  const ctxt = newCtxt();
  const spec = distanceSpecOf(ctxt, name);
  if (!spec) {
    row.ok = false;
    problems.push(`${name}: no DistanceStore spec`);
    rows.push(row);
    continue;
  }
  const si0 = distanceSi(ctxt, name);
  const expected =
    def.value !== undefined ? def.value : def.tex !== undefined ? texLengthToStaffIntervals(def.tex) : undefined;
  if (si0 === undefined || expected === undefined || Math.abs(si0 - expected) > 1e-9) {
    row.ok = false;
    problems.push(`${name}: distanceSi ${si0} != expected ${expected}`);
  }
  if (spec.scalable !== (def.scalable !== false)) {
    row.ok = false;
    problems.push(`${name}: spec.scalable ${spec.scalable} != registry`);
  }

  // section 5: changeDim round-trip via "1cm" and back to the initial
  // value (a plain number is staff intervals, so bound distances return
  // to their JS default rather than TeX's, which may differ on purpose)
  try {
    ctxt.gregorio.changeDim(name, "1cm");
    const si1 = distanceSi(ctxt, name);
    ctxt.gregorio.changeDim(name, si0);
    const si2 = distanceSi(ctxt, name);
    if (si1 === undefined || si2 === undefined || Math.abs(si2 - si0) > 1e-6)
      warnings.push(`${name}: changeDim round-trip si0=${si0} si1=${si1} si2=${si2}`);
    else if (def.scalable !== false) {
      const want1 = texLengthToStaffIntervals("1cm");
      if (want1 !== undefined && Math.abs(si1 - want1) > 1e-6)
        warnings.push(`${name}: changeDim("1cm") si=${si1} != ${want1}`);
    }
  } catch (e) {
    warnings.push(`${name}: changeDim threw: ${e.message}`);
  }

  // section 6: bound field actually moves
  if (def.field) {
    try {
      const before = boundFieldGet(ctxt, name);
      ctxt.gregorio.changeDim(name, "2cm");
      const after = boundFieldGet(ctxt, name);
      if (before === after)
        warnings.push(`${name}: bound field ${def.field.name} did not move (${before} -> ${after})`);
    } catch (e) {
      warnings.push(`${name}: boundFieldGet threw: ${e.message}`);
    }
  }

  rows.push(row);
}

// ---------------------------------------------------------------- report
const okCount = rows.filter((r) => r.ok).length;
console.log(`gsp-default.tex: ${texDims.size} distances — ${texPath}`);
console.log(`registry:       ${GREGORIO_SPACES.length} distances`);
console.log(`parity+values:  ${okCount}/${rows.length} OK`);
if (problems.length) {
  console.log(`\nPROBLEMS (${problems.length}):`);
  for (const p of problems) console.log("  " + p);
}
if (warnings.length) {
  console.log(`\nWARNINGS (${warnings.length}):`);
  for (const w of warnings) console.log("  " + w);
}
if (!problems.length) console.log("\nAll distances match gsp-default.tex 6.2.0.");
process.exit(problems.length ? 1 : 0);
