import { pgTable, serial, varchar, integer, doublePrecision, timestamp } from "drizzle-orm/pg-core";

export const materials = pgTable("materials", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 50 }).notNull().unique(),
  rpm: integer("rpm").notNull(),
  feedRate: integer("feed_rate").notNull(),
  tool: varchar("tool", { length: 100 }).notNull(),
  coolantType: varchar("coolant_type", { length: 100 }).notNull(),
  materialConstant: doublePrecision("material_constant").notNull(),
  colorCode: varchar("color_code", { length: 20 }).notNull(),
  description: varchar("description", { length: 255 }).notNull(),
});

export const selectionHistory = pgTable("selection_history", {
  id: serial("id").primaryKey(),
  materialName: varchar("material_name", { length: 50 }).notNull(),
  rpm: integer("rpm").notNull(),
  feedRate: integer("feed_rate").notNull(),
  temperature: doublePrecision("temperature").notNull(),
  coolantStatus: varchar("coolant_status", { length: 20 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
