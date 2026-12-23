import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "site_settings_contacts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"phone" varchar NOT NULL
  );
  
  ALTER TABLE "site_settings" ADD COLUMN "latitude" numeric;
  ALTER TABLE "site_settings" ADD COLUMN "longitude" numeric;
  ALTER TABLE "site_settings_contacts" ADD CONSTRAINT "site_settings_contacts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_settings_contacts_order_idx" ON "site_settings_contacts" USING btree ("_order");
  CREATE INDEX "site_settings_contacts_parent_id_idx" ON "site_settings_contacts" USING btree ("_parent_id");

  -- Preserve data: carry the single legacy phone number over as the first contact person
  -- (named after the company; editors can rename it) before the old column is removed.
  INSERT INTO "site_settings_contacts" ("_order", "_parent_id", "id", "name", "phone")
  SELECT 1, "id", substr(md5(random()::text || clock_timestamp()::text), 1, 24), "company_name", btrim("phone")
  FROM "site_settings"
  WHERE "phone" IS NOT NULL AND btrim("phone") <> '';

  ALTER TABLE "site_settings" DROP COLUMN "phone";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "site_settings" ADD COLUMN "phone" varchar;
  UPDATE "site_settings" s SET "phone" = c."phone"
  FROM (
    SELECT DISTINCT ON ("_parent_id") "_parent_id", "phone"
    FROM "site_settings_contacts" ORDER BY "_parent_id", "_order"
  ) c
  WHERE c."_parent_id" = s."id";
  DROP TABLE "site_settings_contacts" CASCADE;
  ALTER TABLE "site_settings" DROP COLUMN "latitude";
  ALTER TABLE "site_settings" DROP COLUMN "longitude";`)
}
