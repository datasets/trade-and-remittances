# Fact check: trade-and-remittances

Claims to check: the README lede and "What stands out", the coverage counts, the `description`, the three `views` (titles, descriptions, chart labels, the 2023 filter and 20% threshold) and the quoted terms against the archived pages.

Recompute every number from the CSVs (Node 18+, no dependencies):

```sh
node scripts/recompute.mjs
```

and rebuild from the archive: `node scripts/build.mjs` (must leave `data/` unchanged: `git diff --stat data/`).

Independent cross-checks from the archive (not via our reader): in `archive/wdi-NE.TRD.GNFS.ZS.json` the World (`WLD`) 2024 value is about 56.72; `archive/wdi-BX.TRF.PWKR.CD.DT.json` World 2024 is about 870.3 billion. The live APIs should agree unless revised: https://api.worldbank.org/v2/country/WLD/indicator/NE.TRD.GNFS.ZS?format=json and https://api.worldbank.org/v2/country/WLD/indicator/BX.TRF.PWKR.CD.DT?format=json.

Claims not in the data: the quoted terms (https://datacatalog.worldbank.org/public-licenses; archived in `archive/`); the source organisations per indicator (`sourceOrganization` in each `archive/wdi-*.json`); the definition of personal remittances (its `sourceNote`).
