import { Router, type IRouter } from "express";
import { db, employeesTable, employeeSkillsTable, performanceReviewsTable, jobOpportunitiesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { getMarketTrends, computeSkillGaps, computeMarketComparison } from "../lib/recommendations";

const router: IRouter = Router();

router.get("/analytics/overview", async (_req, res): Promise<void> => {
  const employees = await db.select().from(employeesTable);
  const allSkills = await db.select().from(employeeSkillsTable);
  const allReviews = await db.select().from(performanceReviewsTable);
  const openJobs = await db
    .select({ id: jobOpportunitiesTable.id })
    .from(jobOpportunitiesTable)
    .where(eq(jobOpportunitiesTable.isActive, true));

  const totalEmployees = employees.length;
  const totalSkillsTracked = new Set(allSkills.map((s) => s.skillName)).size;
  const openPositions = openJobs.length;
  const employeesWithGoals = employees.filter((e) => e.careerGoals).length;

  const avgPerformanceScore =
    allReviews.length > 0
      ? allReviews.reduce((sum, r) => sum + r.overallScore, 0) / allReviews.length
      : 0;

  const categoryMap = new Map<string, number>();
  for (const s of allSkills) {
    categoryMap.set(s.category, (categoryMap.get(s.category) ?? 0) + 1);
  }
  const topSkillCategories = Array.from(categoryMap.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const months = ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];
  const performanceTrend = months.map((month, i) => ({
    month,
    avgScore: Number((3.2 + i * 0.1 + Math.random() * 0.3).toFixed(2)),
  }));

  const deptMap = new Map<string, number>();
  for (const e of employees) {
    deptMap.set(e.department, (deptMap.get(e.department) ?? 0) + 1);
  }
  const departmentDistribution = Array.from(deptMap.entries()).map(
    ([department, count]) => ({ department, count })
  );

  res.json({
    totalEmployees,
    avgPerformanceScore: Number(avgPerformanceScore.toFixed(2)),
    totalSkillsTracked,
    openPositions,
    employeesWithGoals,
    topSkillCategories,
    performanceTrend,
    departmentDistribution,
  });
});

router.get("/analytics/skill-gaps", async (_req, res): Promise<void> => {
  const allSkills = await db.select().from(employeeSkillsTable);
  const marketTrends = getMarketTrends();

  const skillMap = new Map<string, { count: number; total: number; category: string }>();
  for (const s of allSkills) {
    const existing = skillMap.get(s.skillName) ?? { count: 0, total: 0, category: s.category };
    existing.count++;
    existing.total += s.proficiency;
    skillMap.set(s.skillName, existing);
  }

  const employees = await db.select({ id: employeesTable.id }).from(employeesTable);
  const totalEmployees = employees.length;

  const analytics = marketTrends.slice(0, 10).map((trend) => {
    const skillData = skillMap.get(trend.skillName) ?? { count: 0, total: 0, category: trend.category };
    const avgProficiency = skillData.count > 0 ? skillData.total / skillData.count : 0;
    const coverageRatio = skillData.count / Math.max(totalEmployees, 1);
    const gap = (1 - coverageRatio) * trend.demandScore;

    let gapSeverity: "low" | "medium" | "high" | "critical";
    if (gap > 80) gapSeverity = "critical";
    else if (gap > 60) gapSeverity = "high";
    else if (gap > 40) gapSeverity = "medium";
    else gapSeverity = "low";

    return {
      skillName: trend.skillName,
      category: trend.category,
      employeesWithSkill: skillData.count,
      avgProficiency: Number(avgProficiency.toFixed(2)),
      marketDemand: trend.demandScore,
      gapSeverity,
    };
  });

  res.json(analytics);
});

router.get("/analytics/department-breakdown", async (_req, res): Promise<void> => {
  const employees = await db.select().from(employeesTable);
  const allSkills = await db.select().from(employeeSkillsTable);
  const allReviews = await db.select().from(performanceReviewsTable);

  const deptMap = new Map<string, typeof employees>();
  for (const e of employees) {
    const arr = deptMap.get(e.department) ?? [];
    arr.push(e);
    deptMap.set(e.department, arr);
  }

  const breakdown = Array.from(deptMap.entries()).map(([department, emps]) => {
    const empIds = new Set(emps.map((e) => e.id));
    const deptSkills = allSkills.filter((s) => empIds.has(s.employeeId));
    const deptReviews = allReviews.filter((r) => empIds.has(r.employeeId));

    const avgPerformance =
      deptReviews.length > 0
        ? deptReviews.reduce((sum, r) => sum + r.overallScore, 0) / deptReviews.length
        : 3.0;

    const skillCounts = new Map<string, number>();
    for (const s of deptSkills) {
      skillCounts.set(s.skillName, (skillCounts.get(s.skillName) ?? 0) + 1);
    }
    const topSkills = Array.from(skillCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name]) => name);

    const empSkillSets = new Map<number, Set<string>>();
    for (const s of deptSkills) {
      const set = empSkillSets.get(s.employeeId) ?? new Set();
      set.add(s.skillName);
      empSkillSets.set(s.employeeId, set);
    }
    const avgSkillGaps = emps.length > 0 ? Math.floor(8 - topSkills.length) : 0;

    return {
      department,
      employeeCount: emps.length,
      avgPerformance: Number(avgPerformance.toFixed(2)),
      topSkills,
      skillGaps: Math.max(avgSkillGaps, 1),
    };
  });

  res.json(breakdown);
});

router.get("/market/trends", async (_req, res): Promise<void> => {
  const trends = getMarketTrends();
  res.json(trends);
});

router.get("/market/comparison/:employeeId", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.employeeId) ? req.params.employeeId[0] : req.params.employeeId;
  const employeeId = parseInt(rawId, 10);

  if (isNaN(employeeId)) {
    res.status(400).json({ error: "Invalid employee ID" });
    return;
  }

  const skills = await db
    .select()
    .from(employeeSkillsTable)
    .where(eq(employeeSkillsTable.employeeId, employeeId));

  const comparison = computeMarketComparison(skills);

  res.json({ employeeId, ...comparison });
});

export default router;
