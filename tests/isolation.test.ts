import { test, expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";
import { readFile } from "node:fs/promises";
test("each restricted restaurant role sees only its own rows in every base table", async () => {
  const real = process.env.TEST_DATABASE_URL
    ? new pg.Client({ connectionString: process.env.TEST_DATABASE_URL })
    : null;
  await real?.connect();
  const db = real ?? new PGlite();
  try {
    const exec = async (s: string) => {
      if (real) await real.query(s);
      else await (db as PGlite).exec(s);
    };
    await exec(await readFile("db/001-foundation.sql", "utf8"));
    for (const [i, role] of ["tenant_a", "tenant_b"].entries()) {
      const id = "00000000-0000-0000-0000-00000000000" + (i + 1);
      await exec(`create role ${role}; grant grove_reader to ${role};
 insert into grove.restaurants values('${id}','Demo','${role}');
 insert into grove.locations values('${id}','${id}','Dining room');
 insert into grove.tables values('${id}','${id}','${id}','01');
 insert into grove.staff values('${id}','${id}','Demo staff','staff');`);
    }
    for (const [i, role] of ["tenant_a", "tenant_b"].entries()) {
      await exec("set role " + role);
      for (const t of ["restaurants", "locations", "tables", "staff"]) {
        const query = "select restaurant_id from grove." + t;
        const result = real
          ? await real.query(query)
          : await (db as PGlite).query(query);
        expect(result.rows).toEqual([
          { restaurant_id: "00000000-0000-0000-0000-00000000000" + (i + 1) },
        ]);
      }
      await exec("reset role");
    }
  } finally {
    if (real) await real.end();
    else await (db as PGlite).close();
  }
}, 30000);
