# Grove table studio

Demo: https://grove-table-studio.saltyclef5.chatgpt.site/?table=02

Use Node 24 and npm ci. Run npm run dev for development or npm run build then npm start for the server-backed preview. Run npm test for the embedded Postgres isolation test. CI uses a disposable Postgres 17 service. TEST_DATABASE_URL must point to a fresh isolated test database.
Set DATABASE_URL to an empty development database with permission to create roles, run npm run migrate and load db/seed.sql with psql. Provision grove_demo as a restricted role inheriting grove_reader to read demo rows. The demo contains one restaurant, one location, four tables and two staff profiles. Auth and menu data belong to later phases.
Supply a separate database per environment. Use .env.example locally, preview-specific variables for preview builds and separate production credentials for production. Browser telemetry requires public project keys at build time.

Phase 2 setup and hosting requirements are in docs/phase-2.md. The local server starts with a seeded embedded database without external credentials.
