import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, employeeSkillsTable, employeesTable, coursesTable, jobOpportunitiesTable } from "@workspace/db";
import { GetRecommendationsParams, GetSkillGapAnalysisParams } from "@workspace/api-zod";
import {
  computeCareerPathRecommendations,
  computeSkillGaps,
  computeMarketComparison,
  getMarketTrends,
} from "../lib/recommendations";

const router: IRouter = Router();

router.get("/recommendations/:employeeId", async (req, res): Promise<void> => {
  const params = GetRecommendationsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const { employeeId } = params.data;

  const skills = await db
    .select()
    .from(employeeSkillsTable)
    .where(eq(employeeSkillsTable.employeeId, employeeId));

  const [employee] = await db
    .select()
    .from(employeesTable)
    .where(eq(employeesTable.id, employeeId));

  if (!employee) {
    res.status(404).json({ error: "Employee not found" });
    return;
  }

  const careerPaths = computeCareerPathRecommendations(skills);
  const skillGaps = computeSkillGaps(skills, employee.careerGoals ?? undefined);

  const allCourses = await db.select().from(coursesTable);
  const skillGapNames = new Set(skillGaps.map((g) => g.skillName.toLowerCase()));
  const courses = allCourses
    .map((c) => {
      const relevantSkills = c.skills.filter((s) => skillGapNames.has(s.toLowerCase()));
      const relevanceScore = relevantSkills.length / Math.max(skillGapNames.size, 1);
      const reason =
        relevantSkills.length > 0
          ? `Covers ${relevantSkills.slice(0, 2).join(", ")} — skills in your growth plan`
          : "Recommended for career progression";
      return {
        courseId: c.id,
        title: c.title,
        provider: c.provider,
        reason,
        relevanceScore: Math.round(relevanceScore * 100),
        duration: c.duration,
        url: c.url,
      };
    })
    .sort((a, b) => b.relevanceScore - a.relevanceScore)
    .slice(0, 5);

  const allJobs = await db
    .select()
    .from(jobOpportunitiesTable)
    .where(eq(jobOpportunitiesTable.isActive, true));

  const employeeSkillNames = new Set(skills.map((s) => s.skillName.toLowerCase()));
  const jobs = allJobs
    .map((j) => {
      const matched = j.requiredSkills.filter((s) => employeeSkillNames.has(s.toLowerCase()));
      const matchScore = Math.round((matched.length / Math.max(j.requiredSkills.length, 1)) * 100);
      const missingSkills = j.requiredSkills.filter((s) => !employeeSkillNames.has(s.toLowerCase()));
      return {
        jobId: j.id,
        title: j.title,
        department: j.department,
        matchScore,
        missingSkills,
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 5);

  res.json({ employeeId, careerPaths, courses, jobs, skillGaps });
});

router.get("/recommendations/:employeeId/skill-gap", async (req, res): Promise<void> => {
  const params = GetSkillGapAnalysisParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const skills = await db
    .select()
    .from(employeeSkillsTable)
    .where(eq(employeeSkillsTable.employeeId, params.data.employeeId));

  const gaps = computeSkillGaps(skills);
  res.json(gaps);
});

export default router;
