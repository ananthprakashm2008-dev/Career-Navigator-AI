import { Router, type IRouter } from "express";
import { ilike, and, type SQL } from "drizzle-orm";
import { db, coursesTable } from "@workspace/db";
import { ListCoursesQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/courses", async (req, res): Promise<void> => {
  const params = ListCoursesQueryParams.safeParse(req.query);
  const conditions: SQL[] = [];

  if (params.success && params.data.category) {
    conditions.push(ilike(coursesTable.category, `%${params.data.category}%`));
  }
  if (params.success && params.data.search) {
    conditions.push(ilike(coursesTable.title, `%${params.data.search}%`));
  }

  const courses = await db
    .select()
    .from(coursesTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  res.json(courses);
});

export default router;
