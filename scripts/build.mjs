// Build data/*.csv from the archived World Bank WDI files in archive/.
//   node scripts/build.mjs        (no dependencies; Node 18+)
// Fails (and writes nothing) if the archives do not look like what we expect.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MIN_LAST_YEAR = 2023; // latest year of trade data we expect
const must = (c, m) => { if (!c) throw new Error("build check failed: " + m); };
const load = (f) => JSON.parse(readFileSync(join(ROOT, "archive", f), "utf8"));
const wdi = (id) => {
  const j = load(`wdi-${id}.json`);
  must(j.indicator === id && j.columns.join() === "iso3,year,value", `unexpected shape for ${id}`);
  const m = new Map();
  for (const [iso3, year, value] of j.data) {
    must(typeof value === "number" && Number.isFinite(value), `bad value ${id} ${iso3} ${year}`);
    must(!m.has(`${iso3}|${year}`), `duplicate ${id} ${iso3} ${year}`);
    m.set(`${iso3}|${year}`, value);
  }
  return m;
};
const IND = [
  ["trade_pct_gdp", "NE.TRD.GNFS.ZS"], ["exports_pct_gdp", "NE.EXP.GNFS.ZS"], ["imports_pct_gdp", "NE.IMP.GNFS.ZS"],
  ["remittances_received_pct_gdp", "BX.TRF.PWKR.DT.GD.ZS"], ["remittances_received_usd", "BX.TRF.PWKR.CD.DT"], ["remittances_paid_usd", "BM.TRF.PWKR.CD.DT"],
];
const S = Object.fromEntries(IND.map(([k, id]) => [k, wdi(id)]));
const ents = load("wdi-countries.json").data.map((e) => ({ ...e, name: e.name.trim(), region_name: e.region_name.trim(), income_name: e.income_name.trim() })); // the API pads some names with spaces
const isAgg = (e) => e.region === "NA"; // aggregates have region id "NA"
const countries = ents.filter((e) => !isAgg(e));
must(countries.length > 200 && countries.length < 230, `${countries.length} countries`);
const byId = new Map(ents.map((e) => [e.id, e]));
for (const [k, m] of Object.entries(S)) for (const key of m.keys()) must(byId.has(key.split("|")[0]), `${k}: unknown code ${key}`);

const q = (s) => (/[",\n]/.test(s) ? `"${String(s).replace(/"/g, '""')}"` : String(s));
const r4 = (v) => (v === undefined ? "" : String(Math.round(v * 1e4) / 1e4));
const rows = [];
for (const e of ents) {
  for (let year = 1960; year <= 2100; year++) {
    const k = `${e.id}|${year}`;
    const v = IND.map(([key]) => S[key].get(k));
    if (v.every((x) => x === undefined)) continue;
    must(v[3] === undefined || v[3] >= 0, `negative remittance share ${k}`);
    must(v[4] === undefined || v[4] >= 0, `negative remittances ${k}`);
    must(v[5] === undefined || v[5] >= 0, `negative remittances paid ${k}`);
    rows.push({ e, year, v });
  }
}
const lastTrade = Math.max(...rows.filter((x) => x.v[0] !== undefined).map((x) => x.year));
must(lastTrade >= MIN_LAST_YEAR, `latest trade year ${lastTrade} < ${MIN_LAST_YEAR}`);
// trade share = exports + imports for countries (WDI aggregates are computed separately and can differ by a few points)
let cmp = 0;
for (const x of rows) if (!isAgg(x.e) && x.v[0] !== undefined && x.v[1] !== undefined && x.v[2] !== undefined) { cmp++; must(Math.abs(x.v[1] + x.v[2] - x.v[0]) < 0.01, `trade != exports + imports ${x.e.id} ${x.year}`); }
must(cmp > 8000, `only ${cmp} trade checks`);
rows.sort((a, b) => (isAgg(a.e) - isAgg(b.e)) || a.e.id.localeCompare(b.e.id) || a.year - b.year);
const HEAD = ["iso3", "name", "entity_type", "region", "income_group", "year", ...IND.map(([k]) => k)];
const fmt = (x) => [x.e.id, q(x.e.name), isAgg(x.e) ? "aggregate" : "country", isAgg(x.e) ? "" : q(x.e.region_name), isAgg(x.e) ? "" : q(x.e.income_name), x.year,
  r4(x.v[0]), r4(x.v[1]), r4(x.v[2]), r4(x.v[3]), x.v[4] === undefined ? "" : Math.round(x.v[4]), x.v[5] === undefined ? "" : Math.round(x.v[5])].join(",");
mkdirSync(join(ROOT, "data"), { recursive: true });
writeFileSync(join(ROOT, "data/trade-and-remittances.csv"), [HEAD.join(","), ...rows.map(fmt)].join("\n") + "\n");

// Latest value of trade and of remittances for each country
const latest = [];
for (const e of countries) {
  const last = (i) => { let best; for (const x of rows) if (x.e.id === e.id && x.v[i] !== undefined) best = x; return best; };
  const t = last(0), r = last(3), u = last(4);
  if (!t && !r) continue;
  latest.push([e.id, q(e.name), q(e.region_name), q(e.income_name), t?.year ?? "", t ? r4(t.v[0]) : "", r?.year ?? "", r ? r4(r.v[3]) : "", u?.year ?? "", u ? Math.round(u.v[4]) : ""].join(","));
}
writeFileSync(join(ROOT, "data/latest.csv"), ["iso3,name,region,income_group,trade_year,trade_pct_gdp,remittances_year,remittances_received_pct_gdp,remittances_usd_year,remittances_received_usd", ...latest].join("\n") + "\n");
// World: WDI's World aggregate by year, remittances in billions of US dollars
const bn = (v) => (v === undefined ? "" : (Math.round(v / 1e8) / 10).toFixed(1));
const world = rows.filter((x) => x.e.id === "WLD" && x.year >= 1970).map((x) => [x.year, r4(x.v[0]), r4(x.v[1]), r4(x.v[2]), r4(x.v[3]), bn(x.v[4]), bn(x.v[5])].join(","));
must(world.length > 50, "world rows");
writeFileSync(join(ROOT, "data/world.csv"), ["year,trade_pct_gdp,exports_pct_gdp,imports_pct_gdp,remittances_received_pct_gdp,remittances_received_usd_bn,remittances_paid_usd_bn", ...world].join("\n") + "\n");
console.log(`trade-and-remittances.csv: ${rows.length} rows, ${new Set(rows.map((x) => x.e.id)).size} entities (${new Set(rows.filter((x) => !isAgg(x.e)).map((x) => x.e.id)).size} countries), 1960-${lastTrade}; latest.csv ${latest.length} countries; trade identity checks ${cmp}`);
