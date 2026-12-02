import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";
import { readFile } from "node:fs/promises";
if (!process.env.DATABASE_URL)
  throw Error("Set DATABASE_URL to the migration database.");
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await drizzle(client).transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(340981)`);
    await tx.execute(
      sql`create table if not exists grove_migrations(version int primary key)`,
    );
    for (const [index, filename] of [
      "001-foundation.sql",
      "002-menu-orders.sql",
    ].entries()) {
      const version = index + 1;
      const done = await tx.execute(
        sql`select version from grove_migrations where version=${version}`,
      );
      if (done.rows.length) continue;
      const source = await readFile(new URL(filename, import.meta.url), "utf8");
      await tx.execute(sql.raw(source));
      await tx.execute(sql`insert into grove_migrations values(${version})`);
    }
  });
} finally {
  await client.end();
}
