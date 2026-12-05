// Recompute every number quoted in README.md, FACT.md and datapackage.json from data/*.csv.
//   node scripts/recompute.mjs
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const csv = (f) => {
  const [h, ...ls] = readFileSync(join(ROOT, "data", f), "utf8").trim().split("\n");
  const head = h.split(",");
  return ls.map((l) => { const r = []; let c = "", q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === "," && !q) { r.push(c); c = ""; } else c += ch; } r.push(c); return Object.fromEntries(head.map((k, i) => [k, r[i] === "" ? undefined : isNaN(r[i]) || k === "iso3" ? r[i] : Number(r[i])])); });
};
const main = csv("trade-and-remittances.csv"), world = csv("world.csv");
const C = main.filter((r) => r.entity_type === "country");
const w = (y) => world.find((r) => r.year === y);
const p = (...a) => console.log(...a);
p("World trade % GDP 1970, 1980, 2008, 2009, 2024:", [1970, 1980, 2008, 2009, 2024].map((y) => y + ": " + w(y).trade_pct_gdp.toFixed(1)).join("; "));
p("World exports/imports 2024:", w(2024).exports_pct_gdp.toFixed(1), w(2024).imports_pct_gdp.toFixed(1), " 2025 trade (anomalous):", w(2025).trade_pct_gdp.toFixed(1), "exp+imp", (w(2025).exports_pct_gdp + w(2025).imports_pct_gdp).toFixed(1));
p("World remittances received $bn 1990, 2000, 2010, 2020, 2024:", [1990, 2000, 2010, 2020, 2024].map((y) => y + ": " + w(y).remittances_received_usd_bn).join("; "));
p("World remittances % GDP 1990, 2024:", w(1990).remittances_received_pct_gdp, w(2024).remittances_received_pct_gdp, " paid 2024 $bn:", w(2024).remittances_paid_usd_bn);
for (const y of [2023, 2024]) {
  const rs = C.filter((r) => r.year === y && r.remittances_received_pct_gdp !== undefined);
  p(`\n${y}: countries with remittance share ${rs.length}; >=20%: ${rs.filter((r) => r.remittances_received_pct_gdp >= 20).length}; >=10%: ${rs.filter((r) => r.remittances_received_pct_gdp >= 10).length}`);
  p(" top share:", rs.sort((a, b) => b.remittances_received_pct_gdp - a.remittances_received_pct_gdp).slice(0, 14).map((r) => `${r.name} ${r.remittances_received_pct_gdp.toFixed(1)}`).join("; "));
  const us = C.filter((r) => r.year === y && r.remittances_received_usd !== undefined).sort((a, b) => b.remittances_received_usd - a.remittances_received_usd);
  p(" top $bn received:", us.slice(0, 8).map((r) => `${r.name} ${(r.remittances_received_usd / 1e9).toFixed(1)}`).join("; "), "| countries with $:", us.length, "sum $bn", (us.reduce((s, r) => s + r.remittances_received_usd, 0) / 1e9).toFixed(0));
  const ps = C.filter((r) => r.year === y && r.remittances_paid_usd !== undefined).sort((a, b) => b.remittances_paid_usd - a.remittances_paid_usd);
  p(" top $bn paid:", ps.slice(0, 8).map((r) => `${r.name} ${(r.remittances_paid_usd / 1e9).toFixed(1)}`).join("; "));
}
const t = C.filter((r) => r.year === 2024 && r.trade_pct_gdp !== undefined).sort((a, b) => b.trade_pct_gdp - a.trade_pct_gdp);
p("\n2024 trade: countries", t.length, "top", t.slice(0, 6).map((r) => `${r.name} ${r.trade_pct_gdp.toFixed(0)}`).join("; "), "| bottom", t.slice(-5).map((r) => `${r.name} ${r.trade_pct_gdp.toFixed(0)}`).join("; "));
p("over 100% of GDP:", t.filter((r) => r.trade_pct_gdp > 100).length, " USA/CHN/IND/DEU/JPN/BRA:", ["USA", "CHN", "IND", "DEU", "JPN", "BRA"].map((i) => i + " " + t.find((r) => r.iso3 === i)?.trade_pct_gdp.toFixed(0)).join("; "));
p("\nCountries", new Set(C.map((r) => r.iso3)).size, "aggregates", new Set(main.filter((r) => r.entity_type === "aggregate").map((r) => r.iso3)).size, "rows", main.length, "years", Math.min(...main.map((r) => r.year)), Math.max(...main.map((r) => r.year)));
for (const k of ["trade_pct_gdp", "exports_pct_gdp", "imports_pct_gdp", "remittances_received_pct_gdp", "remittances_received_usd", "remittances_paid_usd"]) { const v = main.filter((r) => r[k] !== undefined); p(k, v.length, Math.min(...v.map((r) => r.year)), Math.max(...v.map((r) => r.year))); }
const inc = (g) => main.filter((r) => r.iso3 === g && r.year === 2023).map((r) => r.name + " rem " + r.remittances_received_pct_gdp).join();
p("\n2023 aggregates:", ["LIC", "LMC", "HIC", "WLD"].map(inc).join("; "));
// remittances larger than... : low and middle income received vs world
const lm = main.find((r) => r.iso3 === "LMY" && r.year === 2024);
p("LMY 2024 remittances $bn", lm && (lm.remittances_received_usd / 1e9).toFixed(0), "% GDP", lm?.remittances_received_pct_gdp);
p("\nCountries with a trade value in 1970, 1990, 2000, 2010, 2024:", [1970, 1990, 2000, 2010, 2024].map((y) => y + ": " + C.filter((r) => r.year === y && r.trade_pct_gdp !== undefined).length).join("; "));
p("Countries with a remittance share 1970, 1977, 1990, 2023, 2024, 2025:", [1970, 1977, 1990, 2023, 2024, 2025].map((y) => y + ": " + C.filter((r) => r.year === y && r.remittances_received_pct_gdp !== undefined).length).join("; "));
p("Lebanon 2024 remittance share:", C.find((r) => r.iso3 === "LBN" && r.year === 2024)?.remittances_received_pct_gdp);
p("World trade range 2009-2024 (min, max):", Math.min(...world.filter((r) => r.year >= 2009 && r.year <= 2024).map((r) => r.trade_pct_gdp)).toFixed(1), Math.max(...world.filter((r) => r.year >= 2009 && r.year <= 2024).map((r) => r.trade_pct_gdp)).toFixed(1), "| 1990:", w(1990).trade_pct_gdp.toFixed(1));
p("2023 Tonga, Tajikistan, Lebanon, Nepal, Nicaragua, Honduras, Samoa, El Salvador, Philippines, India GDP share:", ["TON", "TJK", "LBN", "NPL", "NIC", "HND", "WSM", "SLV", "PHL", "IND", "MEX"].map((i) => i + " " + C.find((r) => r.iso3 === i && r.year === 2023)?.remittances_received_pct_gdp?.toFixed(1)).join("; "));
