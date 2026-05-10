import { pgTable, text, timestamp, integer, uuid } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  firstVisit: timestamp("first_visit").defaultNow().notNull(),
  lastVisit: timestamp("last_visit").defaultNow().notNull(),
  visitCount: integer("visit_count").default(1).notNull(),
  referrer: text("referrer"),
});

export const bannerLogs = pgTable("banner_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").references(() => users.id),
  displayName: text("display_name").notNull(),
  category: text("category").notNull(),
  schedule: text("schedule").notNull(),
  introText: text("intro_text"),
  templateChoice: text("template_choice").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const editLogs = pgTable("edit_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").references(() => users.id),
  toolType: text("tool_type").notNull(), // banner | editor | mosaic
  filtersUsed: text("filters_used"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
