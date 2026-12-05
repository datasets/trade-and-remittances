// Download the source data into archive/ and record each file in archive/sources.json.
//   node scripts/fetch.mjs        (no dependencies; Node 18+)
//
// Data (required): six World Bank WDI indicators and the WDI country list from the World Bank
// Indicators API (keyless). Rows with no ISO3 code are dropped. Files are stored compactly (only the
// fields the build uses; values exactly as the API returns them). Terms pages are archived for
// provenance and may fail (e.g. on a GitHub runner): the archived copy is then kept. Archived pages
// have their <script> blocks emptied.
import { writeFileSync, readFileSync, existsSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARCHIVE = join(ROOT, "archive");
const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const WB = "https://api.worldbank.org/v2";
const INDICATORS = ["NE.TRD.GNFS.ZS", "NE.EXP.GNFS.ZS", "NE.IMP.GNFS.ZS", "BX.TRF.PWKR.DT.GD.ZS", "BX.TRF.PWKR.CD.DT", "BM.TRF.PWKR.CD.DT"];
const PAGES = [
  ["https://datacatalog.worldbank.org/public-licenses", "worldbank-public-licenses.html"],
  ["https://datacatalog.worldbank.org/search/dataset/0037712/world-development-indicators", "worldbank-wdi-catalog.html"],
];
const sha = (b) => createHash("sha256").update(b).digest("hex");
const retrieved = new Date().toISOString().slice(0, 10);
mkdirSync(ARCHIVE, { recursive: true });
const srcPath = join(ARCHIVE, "sources.json");
const previous = existsSync(srcPath) ? JSON.parse(readFileSync(srcPath, "utf8")) : [];
const get = async (url, tries = 3) => {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA }, redirect: "follow", signal: AbortSignal.timeout(120000) });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return Buffer.from(await res.arrayBuffer());
    } catch (e) {
      if (i >= tries) throw e;
      await new Promise((r) => setTimeout(r, 3000 * i));
    }
  }
};
const out = [];
const pending = [];
const keep = (name, url, buf, note) => {
  const old = previous.find((p) => p.file === name);
  const same = old && old.sha256 === sha(buf);
  pending.push([join(ARCHIVE, name), buf]);
  out.push({ url, file: name, retrieved: same ? old.retrieved : retrieved, bytes: buf.length, sha256: sha(buf), note });
  console.log(`${name}: ${buf.length} bytes${same ? " (unchanged)" : ""}`);
};

for (const id of INDICATORS) {
  const url = `${WB}/country/all/indicator/${id}?format=json&per_page=20000&date=1960:2100`;
  const [meta, rows] = JSON.parse((await get(url)).toString("utf8"));
  if (meta.pages !== 1 || rows.length !== meta.total) throw new Error(`${id}: paging changed (${rows.length} of ${meta.total}, ${meta.pages} pages)`);
  const data = rows.filter((r) => r.value !== null && r.countryiso3code).map((r) => [r.countryiso3code, Number(r.date), r.value]);
  if (data.length < 5000) throw new Error(`${id}: only ${data.length} values`);
  const ind = JSON.parse((await get(`${WB}/indicator/${id}?format=json`)).toString("utf8"))[1][0];
  const body = Buffer.from(JSON.stringify({ indicator: id, name: ind.name, sourceNote: ind.sourceNote, sourceOrganization: ind.sourceOrganization, lastupdated: meta.lastupdated, columns: ["iso3", "year", "value"], data }) + "\n");
  keep(`wdi-${id}.json`, url, body, `${data.length} non-null values; WDI last updated ${meta.lastupdated}`);
}
{
  const url = `${WB}/country?format=json&per_page=500`;
  const [meta, rows] = JSON.parse((await get(url)).toString("utf8"));
  if (rows.length !== meta.total || meta.pages !== 1) throw new Error("country list paging changed");
  const data = rows.map((r) => ({ id: r.id, name: r.name, region: r.region.id, region_name: r.region.value.trim(), income: r.incomeLevel.id, income_name: r.incomeLevel.value.trim() }));
  keep("wdi-countries.json", url, Buffer.from(JSON.stringify({ data }) + "\n"), `${data.length} economies and aggregates`);
}
for (const [u, name] of PAGES) {
  try {
    const text = (await get(u)).toString("utf8").replace(/(<script\b[^>]*>)[\s\S]*?(<\/script>)/gi, "$1$2");
    if (text.length < 5000) throw new Error(`only ${text.length} characters`);
    keep(name, u, Buffer.from(text, "utf8"), "script blocks emptied");
  } catch (e) {
    console.warn(`${name}: not refreshed (${e.message}); keeping the archived copy`);
    const old = previous.find((p) => p.file === name);
    if (old) out.push(old);
  }
}
for (const [p, b] of pending) writeFileSync(p, b);
writeFileSync(srcPath, JSON.stringify(out, null, 2) + "\n");
