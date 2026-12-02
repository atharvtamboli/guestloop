CREATE SCHEMA grove;
CREATE ROLE grove_reader NOLOGIN;
CREATE TABLE grove.restaurants (
 restaurant_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 name text NOT NULL,
 tenant_role name UNIQUE NOT NULL
);
CREATE TABLE grove.locations (
 restaurant_id uuid NOT NULL REFERENCES grove.restaurants,
 id uuid NOT NULL DEFAULT gen_random_uuid(),
 name text NOT NULL,
 PRIMARY KEY(restaurant_id,id)
);
CREATE TABLE grove.tables (
 restaurant_id uuid NOT NULL,
 id uuid NOT NULL DEFAULT gen_random_uuid(),
 location_id uuid NOT NULL,
 label text NOT NULL,
 PRIMARY KEY(restaurant_id,id),
 FOREIGN KEY(restaurant_id,location_id) REFERENCES grove.locations(restaurant_id,id),
 UNIQUE(restaurant_id,location_id,label)
);
CREATE TABLE grove.staff (
 restaurant_id uuid NOT NULL REFERENCES grove.restaurants,
 id uuid NOT NULL DEFAULT gen_random_uuid(),
 display_name text NOT NULL,
 role text NOT NULL CHECK(role IN ('owner','staff')),
 PRIMARY KEY(restaurant_id,id)
);
ALTER TABLE grove.restaurants ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_restaurant ON grove.restaurants TO grove_reader USING(tenant_role=current_user);
DO $$
DECLARE tab text;
BEGIN
 FOREACH tab IN ARRAY ARRAY['locations','tables','staff'] LOOP
 EXECUTE format('ALTER TABLE grove.%I ENABLE ROW LEVEL SECURITY',tab);
 EXECUTE format('CREATE POLICY own_restaurant ON grove.%I TO grove_reader USING (restaurant_id IN (SELECT restaurant_id FROM grove.restaurants))',tab);
 END LOOP;
END $$;
GRANT USAGE ON SCHEMA grove TO grove_reader;
GRANT SELECT ON ALL TABLES IN SCHEMA grove TO grove_reader;
