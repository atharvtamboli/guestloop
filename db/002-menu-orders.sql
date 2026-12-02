CREATE TABLE grove.menu_items (
 restaurant_id uuid NOT NULL REFERENCES grove.restaurants,
 id text NOT NULL,
 name text NOT NULL,
 category text NOT NULL,
 description text NOT NULL,
 price_cents integer NOT NULL CHECK (price_cents >= 0),
 ingredients text[] NOT NULL DEFAULT '{}',
 allergens text[],
 gluten boolean,
 dietary_tags text[] NOT NULL DEFAULT '{}',
 spice_level smallint CHECK (spice_level BETWEEN 0 AND 5),
 photo_url text,
 available boolean NOT NULL DEFAULT true,
 PRIMARY KEY (restaurant_id,id)
);
CREATE TABLE grove.orders (
 restaurant_id uuid NOT NULL,
 id uuid NOT NULL,
 table_id uuid NOT NULL,
 lines jsonb NOT NULL,
 total_cents integer NOT NULL CHECK (total_cents >= 0),
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (restaurant_id,id),
 FOREIGN KEY (restaurant_id,table_id) REFERENCES grove.tables(restaurant_id,id)
);
ALTER TABLE grove.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE grove.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_menu ON grove.menu_items TO grove_reader USING (restaurant_id IN (SELECT restaurant_id FROM grove.restaurants));
CREATE POLICY tenant_orders ON grove.orders TO grove_reader USING (restaurant_id IN (SELECT restaurant_id FROM grove.restaurants));
GRANT SELECT ON grove.menu_items, grove.orders TO grove_reader;
CREATE ROLE grove_order_writer NOLOGIN;
GRANT grove_reader TO grove_order_writer;
GRANT INSERT ON grove.orders TO grove_order_writer;
CREATE POLICY tenant_order_insert ON grove.orders FOR INSERT TO grove_order_writer
 WITH CHECK (restaurant_id IN (SELECT restaurant_id FROM grove.restaurants));
