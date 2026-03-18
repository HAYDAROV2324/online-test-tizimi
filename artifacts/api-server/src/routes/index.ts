import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import subjectsRouter from "./subjects";
import questionsRouter from "./questions";
import testsRouter from "./tests";
import resultsRouter from "./results";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/subjects", subjectsRouter);
router.use("/topics", questionsRouter);
router.use("/tests", testsRouter);
router.use("/results", resultsRouter);
router.use("/admin", adminRouter);

export default router;
