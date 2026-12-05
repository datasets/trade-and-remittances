# Provenance

Retrieved 2026-12-05 by `scripts/fetch.mjs`. No key or login. Every request sends `User-Agent: datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`. The terms pages were read before the bulk download (see Licence).

## What was fetched

| File here | Source URL | Notes |
|---|---|---|
| `wdi-NE.TRD.GNFS.ZS.json`, `wdi-NE.EXP.GNFS.ZS.json`, `wdi-NE.IMP.GNFS.ZS.json` | https://api.worldbank.org/v2/country/all/indicator/<code>?format=json&per_page=20000&date=1960:2100 | World Bank Indicators API: trade, exports and imports of goods and services, % of GDP. The World Bank compiles these from national accounts (country official statistics, OECD national accounts files, World Bank staff estimates), so the API is the original for the compiled series. |
| `wdi-BX.TRF.PWKR.DT.GD.ZS.json`, `wdi-BX.TRF.PWKR.CD.DT.json`, `wdi-BM.TRF.PWKR.CD.DT.json` | same | Personal remittances received (% of GDP; current US$) and paid (current US$). Source organisations per the WDI metadata: IMF balance of payments data, World Bank staff estimates (and World Bank and OECD GDP estimates for the share). The IMF's own database was not used; the World Bank is the publisher of these WDI series and offers them under CC BY 4.0. |
| `wdi-countries.json` | https://api.worldbank.org/v2/country?format=json&per_page=500 | The WDI list of economies and aggregates (id, name, region, income group). Aggregates have region id `NA`. |
| `worldbank-public-licenses.html`, `worldbank-wdi-catalog.html` | https://datacatalog.worldbank.org/public-licenses and the WDI catalog page | World Bank data licence page and the WDI catalog entry ("License : Creative Commons Attribution 4.0"). |

Each indicator file stores every non-null value compactly as `[iso3, year, value]`, plus the indicator's name, source note, source organisation and WDI's `lastupdated` (2026-11-11). Values exactly as the API returns them. Rows with no ISO3 code dropped. `sources.json` records each URL, size, sha256 and retrieval date. The HTML pages have their `<script>` blocks emptied; no keys or tokens were found. Only the data files are required in a refresh job; if a terms page refuses the request the archived copy is kept.

## What the build does

`scripts/build.mjs` joins the six indicators by ISO3 code and year, adds region and income group from the country list, and flags entities with region id `NA` as `aggregate`. Rounding: shares to 4 decimals, dollar values to whole dollars. `world.csv` is the `WLD` aggregate from 1970, remittances in billions of dollars, one decimal. `latest.csv` takes each country's latest year with a value per indicator.

Checks (the build stops if any fails): every value a finite number, no duplicates, every code known to the country list, 200-230 countries, no negative remittances, trade equals exports plus imports to 0.01 on every country row where all three exist (9,029 rows; aggregates are not held to this, as the World Bank computes them separately), latest trade year at least 2023 (`MIN_LAST_YEAR`).

## Licence

World Bank Group default for its datasets, Creative Commons Attribution 4.0 International (https://datacatalog.worldbank.org/public-licenses, archived; the WDI catalog page says "License : Creative Commons Attribution 4.0"). Quoted in the README. Rufus OKed semi-closed sources on 2026-12-04 (Factory `raw/2026-12-04-closed-sources-ok.md`); here the terms are open. The remittance series rest on IMF balance of payments data, which the World Bank redistributes within WDI under its own licence.
