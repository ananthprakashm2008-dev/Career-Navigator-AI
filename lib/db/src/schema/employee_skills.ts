import { pgTable, text, serial, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { employeesTable } from "./employees";

export const employeeSkillsTable = pgTable("employee_skills", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull().references(() => employeesTable.id),
  skillName: text("skill_name").notNull(),
  category: text("category").notNull(),
  proficiency: integer("proficiency").notNull().default(3),
  yearsUsed: real("years_used").default(1),
});

export const insertEmployeeSkillSchema = createInsertSchema(employeeSkillsTable).omit({ id: true });
export type InsertEmployeeSkill = z.infer<typeof insertEmployeeSkillSchema>;
export type EmployeeSkill = typeof employeeSkillsTable.$inferSelect;
