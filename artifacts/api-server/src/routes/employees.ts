import { Router, type IRouter } from "express";
import { eq, ilike, and, type SQL } from "drizzle-orm";
import { db, employeesTable, employeeSkillsTable, performanceReviewsTable, usersTable } from "@workspace/db";
import {
  ListEmployeesQueryParams,
  GetEmployeeParams,
  UpdateEmployeeParams,
  UpdateEmployeeBody,
  AddEmployeeSkillParams,
  AddEmployeeSkillBody,
  GetEmployeeSkillsParams,
  GetEmployeePerformanceParams,
  CreateEmployeeBody,
} from "@workspace/api-zod";
import { hashPassword } from "../lib/auth";

const router: IRouter = Router();

router.get("/employees", async (req, res): Promise<void> => {
  const params = ListEmployeesQueryParams.safeParse(req.query);
  const conditions: SQL[] = [];
  if (params.success && params.data.department) {
    conditions.push(ilike(employeesTable.department, `%${params.data.department}%`));
  }
  if (params.success && params.data.search) {
    conditions.push(ilike(employeesTable.name, `%${params.data.search}%`));
  }

  const employees = await db
    .select()
    .from(employeesTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  const result = await Promise.all(
    employees.map(async (emp) => {
      const skills = await db
        .select()
        .from(employeeSkillsTable)
        .where(eq(employeeSkillsTable.employeeId, emp.id));

      const reviews = await db
        .select({ overallScore: performanceReviewsTable.overallScore })
        .from(performanceReviewsTable)
        .where(eq(performanceReviewsTable.employeeId, emp.id));

      const performanceScore =
        reviews.length > 0
          ? reviews.reduce((sum, r) => sum + r.overallScore, 0) / reviews.length
          : null;

      return { ...emp, skills, performanceScore };
    })
  );

  res.json(result);
});

router.post("/employees", async (req, res): Promise<void> => {
  const parsed = CreateEmployeeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request", message: parsed.error.message });
    return;
  }

  const { password, role, ...empData } = parsed.data;

  const [existing] = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.email, empData.email.toLowerCase()));

  if (existing) {
    res.status(409).json({ error: "Email already exists" });
    return;
  }

  const [user] = await db
    .insert(usersTable)
    .values({
      email: empData.email.toLowerCase(),
      passwordHash: hashPassword(password),
      name: empData.name,
      role,
    })
    .returning();

  const [employee] = await db
    .insert(employeesTable)
    .values({ ...empData, userId: user.id })
    .returning();

  res.status(201).json({ ...employee, skills: [], performanceScore: null });
});

router.get("/employees/:id", async (req, res): Promise<void> => {
  const params = GetEmployeeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const [employee] = await db
    .select()
    .from(employeesTable)
    .where(eq(employeesTable.id, params.data.id));

  if (!employee) {
    res.status(404).json({ error: "Employee not found" });
    return;
  }

  const skills = await db
    .select()
    .from(employeeSkillsTable)
    .where(eq(employeeSkillsTable.employeeId, employee.id));

  const reviews = await db
    .select({ overallScore: performanceReviewsTable.overallScore })
    .from(performanceReviewsTable)
    .where(eq(performanceReviewsTable.employeeId, employee.id));

  const performanceScore =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.overallScore, 0) / reviews.length
      : null;

  res.json({ ...employee, skills, performanceScore });
});

router.put("/employees/:id", async (req, res): Promise<void> => {
  const params = UpdateEmployeeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const parsed = UpdateEmployeeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request", message: parsed.error.message });
    return;
  }

  const [employee] = await db
    .update(employeesTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(employeesTable.id, params.data.id))
    .returning();

  if (!employee) {
    res.status(404).json({ error: "Employee not found" });
    return;
  }

  const skills = await db
    .select()
    .from(employeeSkillsTable)
    .where(eq(employeeSkillsTable.employeeId, employee.id));

  const reviews = await db
    .select({ overallScore: performanceReviewsTable.overallScore })
    .from(performanceReviewsTable)
    .where(eq(performanceReviewsTable.employeeId, employee.id));

  const performanceScore =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.overallScore, 0) / reviews.length
      : null;

  res.json({ ...employee, skills, performanceScore });
});

router.get("/employees/:id/skills", async (req, res): Promise<void> => {
  const params = GetEmployeeSkillsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const skills = await db
    .select()
    .from(employeeSkillsTable)
    .where(eq(employeeSkillsTable.employeeId, params.data.id));

  res.json(skills);
});

router.post("/employees/:id/skills", async (req, res): Promise<void> => {
  const params = AddEmployeeSkillParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const parsed = AddEmployeeSkillBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request", message: parsed.error.message });
    return;
  }

  const [skill] = await db
    .insert(employeeSkillsTable)
    .values({ ...parsed.data, employeeId: params.data.id })
    .returning();

  res.status(201).json(skill);
});

router.get("/employees/:id/performance", async (req, res): Promise<void> => {
  const params = GetEmployeePerformanceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const reviews = await db
    .select()
    .from(performanceReviewsTable)
    .where(eq(performanceReviewsTable.employeeId, params.data.id));

  res.json(reviews);
});

export default router;
