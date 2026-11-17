# Master Boilerplate Technical Report (Developer Checklist)

## Deliverable
One Arabic+English technical report saved to Files as `docs/master-boilerplate-report.md` (plus a PDF copy), written as a tick-box checklist. No app code changes.

## Section 1 — Per-store (dynamic) items
For each item: file path, what to change, and whether it should move to the database or a central config file.
- Brand text and SEO: `src/routes/__root.tsx`, `src/routes/index.tsx` (titles, JSON-LD, canonical URL), `src/routes/sitemap[.]xml.ts`, `public/robots.txt`, `src/routes/orders.tsx`, `src/routes/admin.tsx`.
- Storefront copy, warning bar, footer support link: `src/components/StoreApp.tsx`, `src/components/FirstVisitGuide.tsx`.
- Logo, favicon, receipt-guide images: `src/assets/*.asset.json`, `public/favicon.png`.
- Colors and fonts: `src/styles.css` tokens.
- Invoice prefix (HLM-), order RPC name (`place_halima_order`), temp table names: database functions + `src/lib/store.functions.ts`.
- Payment destination (Haseb point, holder, bank account), currency (YER), recipient matching: `store_settings` rows + `src/lib/receipt-rules.ts`, `src/lib/payment.ts`.
- Commission rates, delivery text, opening hours, Google verification: `store_settings`.
- WhatsApp templates / gateway link, support bot number: `src/lib/whatsapp.server.ts`, connector.
- Products, categories, price options, photo bucket: database data.
- Tests that hard-code store values: `src/test/*`.
- Recommendation: a single `src/config/store.ts` (name, domain, prefix, colors-ref, support number) for build-time values, and `store_settings` for anything the owner edits at runtime; rename `halima`-specific database objects to neutral names.

## Section 2 — Core (static) logic
Cart and fractional quantities, price-options pricing, atomic order RPC with stock reservation + expiry cron, receipt anti-fraud pipeline (SHA-256, duplicate reference index, manual review), commission engine and immutable financials, credit ledger (append-only, locked balance), RBAC (`user_roles`, server checks, RLS), phone privacy, customer/invoice sequences, admin panels (orders, products, users, credit, reports/PDF), 5-second silent refresh, auth persistence, first-visit guide, sitemap/SEO plumbing, design-token system.

## Section 3 — Export and setup guide
- GitHub sync (recommended) vs. ZIP download; excluding `node_modules`, build output, `.env`.
- Database: exporting schema (migrations) and seed of `store_settings`; data is not included in code export.
- Secrets and connectors to recreate per client (WhatsApp, AI, cron).
- New-client steps in order: remix/clone, enable Cloud, run migrations, create owner account and grant role, fill settings, swap branding, run tests, publish, Search Console.

## Verification
Re-check every listed path exists, render the PDF and inspect each page before delivering.
