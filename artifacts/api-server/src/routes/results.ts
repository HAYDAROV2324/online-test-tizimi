import { Router, type IRouter, Request, Response } from "express";
import { db, testResultsTable, topicsTable, subjectsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireAdmin } from "./auth";

const router: IRouter = Router();

router.get("/", requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const results = await db.select().from(testResultsTable)
      .where(eq(testResultsTable.userId, userId))
      .orderBy(testResultsTable.createdAt);

    const enriched = await Promise.all(
      results.map(async (r) => {
        const [topic] = await db.select().from(topicsTable)
          .where(eq(topicsTable.id, r.topicId)).limit(1);
        const [subject] = topic
          ? await db.select().from(subjectsTable).where(eq(subjectsTable.id, topic.subjectId)).limit(1)
          : [null];
        const [user] = await db.select().from(usersTable)
          .where(eq(usersTable.id, r.userId)).limit(1);
        return {
          id: r.id,
          userId: r.userId,
          username: user?.username || "",
          topicId: r.topicId,
          topicName: topic?.name || "",
          subjectName: subject?.name || "",
          totalQuestions: r.totalQuestions,
          correctAnswers: r.correctAnswers,
          score: parseFloat(r.score),
          createdAt: r.createdAt,
        };
      })
    );

    res.json(enriched);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
