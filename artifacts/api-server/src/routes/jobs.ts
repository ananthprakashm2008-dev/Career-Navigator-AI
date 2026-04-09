import { Router, type IRouter } from "express";
import { eq, ilike, and, type SQL } from "drizzle-orm";
import { db, jobOpportunitiesTable } from "@workspace/db";
import { ListJobsQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/jobs", async (req, res): Promise<void> => {
  const params = ListJobsQueryParams.safeParse(req.query);
  const conditions: SQL[] = [eq(jobOpportunitiesTable.isActive, true)];

  if (params.success && params.data.department) {
    conditions.push(ilike(jobOpportunitiesTable.department, `%${params.data.department}%`));
  }
  if (params.success && params.data.search) {
    conditions.push(ilike(jobOpportunitiesTable.title, `%${params.data.search}%`));
  }

  const jobs = await db
    .select()
    .from(jobOpportunitiesTable)
    .where(and(...conditions));

  res.json(jobs);
});

export default router;
