import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "enquiries" ADD COLUMN "reference" varchar;
  UPDATE "enquiries" SET "reference" = 'GF-' || lpad("id"::text, 5, '0') WHERE "reference" IS NULL;
  CREATE UNIQUE INDEX "enquiries_reference_idx" ON "enquiries" USING btree ("reference");
  CREATE INDEX "enquiries_status_idx" ON "enquiries" USING btree ("status");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "enquiries_reference_idx";
  DROP INDEX "enquiries_status_idx";
  ALTER TABLE "enquiries" DROP COLUMN "reference";`)
}
