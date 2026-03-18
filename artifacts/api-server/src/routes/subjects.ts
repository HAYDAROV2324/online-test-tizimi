import { Router, type IRouter, Request, Response } from "express";
import { db, subjectsTable, topicsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { requireAuth, requireAdmin } from "./auth";

const router: IRouter = Router();

router.get("/", requireAuth, async (req: Request, res: Response) => {
  try {
    const subjects = await db.select().from(subjectsTable).orderBy(subjectsTable.createdAt);
    const result = await Promise.all(
      subjects.map(async (s) => {
        const [{ count }] = await db.select({ count: sql<number>`count(*)::int` })
          .from(topicsTable).where(eq(topicsTable.subjectId, s.id));
        return {
          id: s.id,
          name: s.name,
          description: s.description,
          topicCount: count,
          createdAt: s.createdAt,
        };
      })
    );
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", requireAdmin, async (req: Request, res: Response) => {
  try {
    const { name, description } = req.body;
    if (!name) {
      res.status(400).json({ error: "Name is required" });
      return;
    }
    const [subject] = await db.insert(subjectsTable).values({ name, description }).returning();
    res.status(201).json({
      id: subject.id,
      name: subject.name,
      description: subject.description,
      topicCount: 0,
      createdAt: subject.createdAt,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:subjectId", requireAuth, async (req: Request, res: Response) => {
  try {
    const subjectId = parseInt(req.params.subjectId);
    const [subject] = await db.select().from(subjectsTable)
      .where(eq(subjectsTable.id, subjectId)).limit(1);
    if (!subject) {
      res.status(404).json({ error: "Subject not found" });
      return;
    }
    const topics = await db.select().from(topicsTable)
      .where(eq(topicsTable.subjectId, subjectId)).orderBy(topicsTable.createdAt);

    const { questionsTable } = await import("@workspace/db");
    const topicsWithCount = await Promise.all(
      topics.map(async (t) => {
        const [{ count }] = await db.select({ count: sql<number>`count(*)::int` })
          .from(questionsTable).where(eq(questionsTable.topicId, t.id));
        return {
          id: t.id,
          name: t.name,
          subjectId: t.subjectId,
          questionCount: count,
          createdAt: t.createdAt,
        };
      })
    );

    res.json({
      id: subject.id,
      name: subject.name,
      description: subject.description,
      topics: topicsWithCount,
      createdAt: subject.createdAt,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:subjectId/topics", requireAdmin, async (req: Request, res: Response) => {
  try {
    const subjectId = parseInt(req.params.subjectId);
    const { name } = req.body;
    if (!name) {
      res.status(400).json({ error: "Name is required" });
      return;
    }
    const [subject] = await db.select().from(subjectsTable)
      .where(eq(subjectsTable.id, subjectId)).limit(1);
    if (!subject) {
      res.status(404).json({ error: "Subject not found" });
      return;
    }
    const [topic] = await db.insert(topicsTable).values({ name, subjectId }).returning();
    res.status(201).json({
      id: topic.id,
      name: topic.name,
      subjectId: topic.subjectId,
      questionCount: 0,
      createdAt: topic.createdAt,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
