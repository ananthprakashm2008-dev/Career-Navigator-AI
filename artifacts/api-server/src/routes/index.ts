import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import employeesRouter from "./employees";
import recommendationsRouter from "./recommendations";
import coursesRouter from "./courses";
import jobsRouter from "./jobs";
import analyticsRouter from "./analytics";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(employeesRouter);
router.use(recommendationsRouter);
router.use(coursesRouter);
router.use(jobsRouter);
router.use(analyticsRouter);

export default router;
