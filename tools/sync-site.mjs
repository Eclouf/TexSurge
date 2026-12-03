// Copies the built bundles the static site needs from dist/ to site/.
// Run after `npm run build` (or `npm run build:umd`).  Usage:
//   node tools/sync-site.mjs
//
// The site keeps window.exsurge / window.exsurgeNabc* as its globals (the
// UMD names are unchanged); only the file names carry the texsurge brand.
import { copyFileSync, existsSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const site = join(root, "site");

// the NABC font bundles the site loads (site/distances.html previews)
const SITE_NABC_FONTS = ["gresgmodern"];

const files = [
  ["texsurge.min.js", "texsurge.min.js"],
  ["texsurge.min.js.map", "texsurge.min.js.map"],
  ...SITE_NABC_FONTS.map((f) => [`nabc-${f}.min.js`, `nabc-${f}.min.js`])
];

for (const [from, to] of files) {
  const src = join(dist, from);
  if (!existsSync(src)) {
    console.error(`missing build output: dist/${from} — run npm run build first`);
    process.exit(1);
  }
  copyFileSync(src, join(site, to));
  console.log(`site/${to}  <-  dist/${from}`);
}

// drop the previous exsurge-named bundle if it's still there
for (const stale of ["exsurge.min.js", "exsurge.min.js.map"]) {
  const p = join(site, stale);
  if (existsSync(p)) {
    rmSync(p);
    console.log(`removed stale site/${stale}`);
  }
}
