# Phase 2
Move the catalog, chat and checkout to server endpoints. Verify menu grounding and allergen answers, request limits, and authoritative checkout prices. Test the guest flow at 360, 390 and 430 px. Keep staff UI out of the guest experience.

The Node-based Next.js build exposes catalog, streamed chat and checkout endpoints. In local development the endpoints use embedded Postgres. Set GROVE_DEMO_DB to a local data directory for persistence across restarts. On a Node host use GROVE_RUNTIME_DATABASE_URL with the restricted grove_demo role inheriting grove_order_writer. Apply migrations with the separate DATABASE_URL owner connection, load db/seed.sql and populate grove.menu_items before using the external database. The demo implementation resolves only the Grove tenant and four seeded tables.

Set OPENAI_API_KEY to enable the read-only tool selection path. The server builds all text and item cards from the catalog. Guests add items explicitly, and checkout prices each order from database records. The optional model is skipped for the most common prompts and allergen questions. Runtime verification uses the deterministic path because credentials are unavailable. Rate limiting is per process and assumes a trusted proxy sets the forwarded client address.

The current hosted preview serves static files. Publishing these endpoints requires Node hosting and an external PostgreSQL database. The static preview remains the last deployed guest demo.

Verified locally with a production build, ESLint, 63 unit and database tests, and six browser/API checks. Screenshots for all three widths are in docs/screens/phase-2. The test set includes 30 gluten checks and 30 dish lookups. The checkout test sends altered client price fields and confirms the server total is $38 for two $19 dishes.
