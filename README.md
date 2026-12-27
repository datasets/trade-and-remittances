In 2024 world trade, exports plus imports of goods and services, was equal to 57% of world GDP, more than double the 26% of 1970, and migrants' remittances to their home countries reached about $870 billion, up from $68 billion in 1990. This dataset has trade, exports, imports and personal remittances for about 210 countries from 1960 and for the World Bank's groups (World, income groups, regions), taken from the World Bank's World Development Indicators.

## What stands out

- **The world trades twice as much, relative to its output, as in 1970.** Trade rose from 26% of world GDP in 1970 to 38% in 1990 and 60% in 2008, fell to 52% in 2009 after the financial crisis, and has stayed between 52% and 62% since. In 2024 it was 57%: exports 29% and imports 28%.
- **Small open economies trade more than they produce.** In 2024, 59 of 172 countries with data had trade above 100% of GDP, since much of what they trade is passed through or re-exported. Hong Kong (359%), Luxembourg (351%) and Singapore (313%) lead, then Ireland (246%), Djibouti (241%) and Malta (218%). Big economies trade less for their size: the United States 25%, China 38%, India 46%, against 80% in the middle country. The lowest are Sudan (2%), Ethiopia (17%) and Haiti (19%).
- **Remittances are now a $870 billion flow.** Migrants' transfers received by countries were $68 billion in 1990, $122 billion in 2000, $414 billion in 2010 and $870 billion in 2024, from 0.4% to 0.8% of world GDP. In low and middle income countries the 2024 total is about $665 billion, 1.8% of their GDP.
- **For 14 countries remittances are more than a fifth of the economy (2023).** Tonga leads at 43%, then Tajikistan (38%), Lebanon (33%), Nepal and Nicaragua (26%), Honduras (26%), Samoa (25%) and El Salvador (25%). In 2024 Tajikistan reached 47%.
- **In dollars the biggest receivers are large countries where the share is modest.** In 2023 India received $120 billion (3.4% of GDP), Mexico $66 billion, the Philippines $39 billion (8.9%), France $38 billion and Pakistan $27 billion. By 2024 India was at $138 billion.
- **The biggest senders are rich and Gulf economies.** In 2024 the United States paid out $105 billion, the United Arab Emirates $58 billion, Saudi Arabia $47 billion, Switzerland $40 billion and Germany $25 billion.

## Data

- `data/trade-and-remittances.csv`: one row per country or aggregate and year, 1960-2025 (12,816 rows; 209 countries and 44 aggregates). Columns: `iso3`, `name`, `entity_type` (`country` or `aggregate`), `region`, `income_group` (blank for aggregates), `year`, `trade_pct_gdp`, `exports_pct_gdp`, `imports_pct_gdp`, `remittances_received_pct_gdp`, `remittances_received_usd`, `remittances_paid_usd`. Blank means the World Bank has no value. Aggregates (World, income groups, regions and other groupings such as the euro area) overlap, so filter `entity_type = country` before summing or ranking.
- `data/latest.csv`: for each country the latest year with a value, and the value, for trade, remittances as a share of GDP and remittances in dollars. Latest years differ by country (remittance values can run two or more years behind).
- `data/world.csv`: the World aggregate by year, 1970-2025, with remittances in billions of dollars.

Coverage grows over time: trade has values for 96 countries in 1970, 141 in 1990 and 172 in 2024; remittance shares for 12 countries in 1970, 76 in 1977 and 109 in 1990. Recent years can be thin: 173 countries have a remittance share for 2023, 162 for 2024 and 131 for 2025 (Lebanon, for example, has no 2024 value).

## Caveats

- **Trade over 100% of GDP is not an error.** Trade is exports plus imports compared with value added (GDP), and re-exports and goods in transit count in trade but add little to GDP. It is a measure of openness, not of size. For countries the trade share equals exports plus imports to rounding in every row where all three exist (checked by the build). The World Bank's aggregates are computed separately and can differ from exports plus imports by a few points.
- **The 2025 world trade figure (68%) is not usable.** It comes from a thin set of countries and does not match the world exports (29%) plus imports (28%) of the same year, so the chart leaves 2025 out. The 2025 remittances rows are likewise provisional and cover about 130 countries; the latest complete year for remittances is 2023 and for trade 2024.
- **Remittances are as the IMF's balance of payments records them, plus World Bank estimates.** The World Bank's source note defines personal remittances as personal transfers plus compensation of employees (income of border, seasonal and other short-term workers), so the figure is wider than money sent by emigrants. Informal flows are largely missed, and outflows reported by senders are lower than inflows reported by receivers, so the two world totals do not match ($870 billion received, $625 billion paid in 2024).
- **Dollar values are current US dollars**, not adjusted for inflation: the rise since 1990 overstates real growth. The shares of GDP are the better comparison across time.
- **Aggregates** use the World Bank's own groups, which are updated as countries move between income groups and regions. `income_group` and `region` on country rows are the current classification, not the one in force in a given year.
- **Revisions.** The World Bank revises recent years, so values change between refreshes.

## Source and licence

World Bank, World Development Indicators (WDI), served by the World Bank Indicators API (WDI last updated 11 November 2026), retrieved 5 December 2026 and archived in `archive/`. Indicators and the sources the World Bank gives for each:

| Indicator | Code | Source (World Bank's source organisation field) |
|---|---|---|
| Trade (% of GDP) | `NE.TRD.GNFS.ZS` | Country official statistics, National Statistical Organizations and/or Central Banks; OECD National Accounts data files; World Bank staff estimates |
| Exports of goods and services (% of GDP) | `NE.EXP.GNFS.ZS` | Country official statistics, National Statistical Offices; National Accounts data files, Central Banks; World Bank staff estimates |
| Imports of goods and services (% of GDP) | `NE.IMP.GNFS.ZS` | same as exports |
| Personal remittances, received (% of GDP) | `BX.TRF.PWKR.DT.GD.ZS` | World Bank staff estimates; IMF balance of payments data; World Bank and OECD GDP estimates |
| Personal remittances, received (current US$) | `BX.TRF.PWKR.CD.DT` | IMF balance of payments data; World Bank staff estimates |
| Personal remittances, paid (current US$) | `BM.TRF.PWKR.CD.DT` | IMF balance of payments data; World Bank staff estimates |

The exact definitions are in the `sourceNote` of each `archive/wdi-*.json` file.

Terms, recorded as published (retrieved 5 December 2026). World Bank, [Data Access and Licensing](https://datacatalog.worldbank.org/public-licenses):

> The World Bank Group makes data publicly available according to open data standards and licenses datasets under the Creative Commons Attribution 4.0 International license (CC-BY 4.0). [...] The Creative Commons Attribution 4.0 International license allows users to copy, modify and distribute data in any format for any purpose, including commercial use. Users are only obligated to give appropriate credit (attribution) and indicate if they have made any changes, including translations.

The WDI catalog page states "License : Creative Commons Attribution 4.0". The World Bank page adds mandatory terms on dispute resolution. The remittance series are built on IMF balance of payments data; the World Bank distributes them within WDI under this licence, and this dataset takes the World Bank's terms as they are published for WDI. Values are reproduced unchanged except that shares are rounded to four decimals and `world.csv` shows remittances in billions of dollars (one decimal).

Cite as: World Bank, World Development Indicators (NE.TRD.GNFS.ZS, NE.EXP.GNFS.ZS, NE.IMP.GNFS.ZS, BX.TRF.PWKR.DT.GD.ZS, BX.TRF.PWKR.CD.DT, BM.TRF.PWKR.CD.DT), accessed 5 December 2026.

## Upkeep

Living, updated annually. A monthly GitHub Action (`.github/workflows/update.yml`) re-fetches the six indicators and rebuilds the CSVs; when the data changed it commits the rebuilt files to `main` and opens an issue asking for the dated figures quoted in this README and the chart labels to be updated and checked. `scripts/fetch.mjs` and `scripts/build.mjs` rebuild everything from the source; `scripts/recompute.mjs` prints every number quoted here.
