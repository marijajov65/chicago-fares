# Chicago Fares

A personal flight dashboard in plain JavaScript. Node 24 generates the public data file. No dependencies.

Run `node scan.mjs` and open `site/index.html`. Without a key the links still work. Run again to refresh the dates.

## Deploy
Push to main including .github/workflows/pages.yml. In Settings → Pages choose GitHub Actions as the source. Add SERPAPI_KEY in Settings → Secrets and variables → Actions as a repository secret. Never add a key to site files. Run Chicago fares from Actions to deploy immediately. The workflow also runs at 12:17 UTC daily and on main pushes. Every keyed run uses up to eight searches. Extra runs can exceed a free quota. Only site/ is deployed. Routes, dates and estimates are public.

## Scope
Adjust routes in scan.mjs. Each tuple specifies group, city, airport, days until departure, nights. Sun uses nonstop outbound searches and Europe allows one stop. The scanner ranks the cheapest candidate per route relative to a $300 or $550 reference, then checks up to two return trips. Only matching airport pairs with both legs get a price. This samples specific dates and does not search every date. The display filter does not change queries. Prices are Google Flights estimates via SerpApi, without airline checkout verification. Links rerun route searches. Times are local. No account data, history or alerts.
