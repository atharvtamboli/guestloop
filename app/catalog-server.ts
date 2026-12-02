import { PGlite } from "@electric-sql/pglite";
import pg from "pg";
import { readFile } from "node:fs/promises";
import { dishes, type Dish } from "./menu";

const demoId = "00000000-0000-4000-8000-000000000001";
type Database = Pick<PGlite, "query">;
let connection: Promise<Database> | undefined;
async function connect(): Promise<Database> {
  if (process.env.GROVE_RUNTIME_DATABASE_URL) {
    const pool = new pg.Pool({
      connectionString: process.env.GROVE_RUNTIME_DATABASE_URL,
    });
    return {
      query: async <T>(query: string, args?: unknown[]) => ({
        rows: (await pool.query(query, args)).rows as T[],
      }),
    } as Database;
  }
  const db = new PGlite(process.env.GROVE_DEMO_DB || "memory://");
  await db.waitReady;
  if (
    !(
      await db.query("select to_regclass('grove.menu_items') as name")
    ).rows.some((row) => (row as { name: string | null }).name)
  ) {
    await db.transaction(async (tx) => {
      for (const file of [
        "001-foundation.sql",
        "002-menu-orders.sql",
        "seed.sql",
      ]) {
        const source = await readFile("db/" + file, "utf8");
        await tx.exec(source.replace(/^BEGIN;\s*|\s*COMMIT;\s*$/g, ""));
      }
      for (const dish of dishes) {
        await tx.query(
          "insert into grove.menu_items(restaurant_id,id,name,category,description,price_cents,allergens,gluten,dietary_tags) values($1,$2,$3,$4,$5,$6,$7,$8,$9)",
          [
            demoId,
            dish.id,
            dish.name,
            dish.category,
            dish.description,
            dish.price * 100,
            dish.allergens,
            dish.gluten,
            dish.tags,
          ],
        );
      }
      await tx.exec(
        "CREATE ROLE grove_demo; GRANT grove_order_writer TO grove_demo",
      );
    });
  }
  await db.exec("SET ROLE grove_demo");
  return db;
}
export function database() {
  connection ??= connect().catch((error) => {
    connection = undefined;
    throw error;
  });
  return connection;
}
export async function catalog() {
  const db = await database();
  return (
    await db.query<Dish>(
      "select id,name,category,description,price_cents::float / 100 as price,allergens,gluten,dietary_tags as tags, photo_url as photo from grove.menu_items where restaurant_id=$1 and available order by id",
      [demoId],
    )
  ).rows;
}
export async function checkout(
  table: string,
  id: string,
  cart: Record<string, number>,
) {
  const db = await database();
  const rows = (
    await db.query<{
      id: string;
      lines: { name: string; quantity: number; price: number }[];
      total: number;
    }>(
      `
    WITH wanted AS (SELECT key, value::integer AS quantity FROM jsonb_each_text($3::jsonb)),
    priced AS (
      SELECT m.name, w.quantity, m.price_cents
      FROM wanted w JOIN grove.menu_items m ON m.id=w.key AND m.restaurant_id=$1 AND m.available
    ), quote AS (
      SELECT jsonb_agg(jsonb_build_object('name',name,'quantity',quantity,'price',price_cents::numeric/100)) AS lines,
             sum(price_cents*quantity)::int AS total_cents
      FROM priced HAVING count(*)=(SELECT count(*) FROM wanted)
    )
    INSERT INTO grove.orders (restaurant_id,id,table_id,lines,total_cents)
      SELECT $1,$4,t.id,q.lines,q.total_cents FROM quote q JOIN grove.tables t ON t.restaurant_id=$1 AND t.label=$2
    ON CONFLICT DO NOTHING
    RETURNING id,lines,total_cents::float/100 as total
  `,
      [demoId, table, JSON.stringify(cart), id],
    )
  ).rows;
  if (rows[0]) return { ...rows[0], table, served: false };
  const existing = await db.query<(typeof rows)[number]>(
    `
    SELECT o.id,o.lines,o.total_cents::float/100 AS total
    FROM grove.orders o JOIN grove.tables t ON t.restaurant_id=o.restaurant_id AND t.id=o.table_id
    WHERE o.restaurant_id=$1 AND t.label=$2 AND o.id=$3
  `,
    [demoId, table, id],
  );
  return existing.rows[0]
    ? { ...existing.rows[0], table, served: false }
    : null;
}
