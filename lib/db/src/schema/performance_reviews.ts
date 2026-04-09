import { pgTable, text, serial, integer, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { employeesTable } from "./employees";

export const performanceReviewsTable = pgTable("performance_reviews", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull().references(() => employeesTable.id),
  reviewDate: timestamp("review_date", { withTimezone: true }).notNull().defaultNow(),
  overallScore: real("overall_score").notNull().default(3),
  technicalScore: real("technical_score").notNull().default(3),
  communicationScore: real("communication_score").notNull().default(3),
  leadershipScore: real("leadership_score").notNull().default(3),
  comments: text("comments"),
  reviewer: text("reviewer").notNull(),
});

export const insertPerformanceReviewSchema = createInsertSchema(performanceReviewsTable).omit({ id: true });
export type InsertPerformanceReview = z.infer<typeof insertPerformanceReviewSchema>;
export type PerformanceReview = typeof performanceReviewsTable.$inferSelect;
