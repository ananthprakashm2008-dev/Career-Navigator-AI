import { pgTable, text, serial, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const jobOpportunitiesTable = pgTable("job_opportunities", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  department: text("department").notNull(),
  level: text("level", { enum: ["junior", "mid", "senior", "lead", "director"] }).notNull().default("mid"),
  description: text("description").notNull(),
  requiredSkills: text("required_skills").array().notNull().default([]),
  preferredSkills: text("preferred_skills").array().notNull().default([]),
  postedDate: timestamp("posted_date", { withTimezone: true }).notNull().defaultNow(),
  closingDate: timestamp("closing_date", { withTimezone: true }),
  isActive: boolean("is_active").notNull().default(true),
});

export const insertJobOpportunitySchema = createInsertSchema(jobOpportunitiesTable).omit({ id: true });
export type InsertJobOpportunity = z.infer<typeof insertJobOpportunitySchema>;
export type JobOpportunity = typeof jobOpportunitiesTable.$inferSelect;
