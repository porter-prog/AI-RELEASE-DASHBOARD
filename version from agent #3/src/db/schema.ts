import { pgTable, serial, timestamp, jsonb } from "drizzle-orm/pg-core";
export const updates = pgTable("radar_updates", {
  id: serial().primaryKey(),
  created: timestamp({ withTimezone: true }).defaultNow().notNull(),
  patch: jsonb().$type<Record<string, unknown>[]>().notNull(),
});
