import { Router, type IRouter, Request, Response } from "express";
import { db, questionsTable, topicsTable, subjectsTable, testResultsTable, usersTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { requireAuth } from "./auth";

const router: IRouter = Router();

router.post("/start", requireAuth, async (req: Request, res: Response) => {
  try {
    const { topicId } = req.body;
    if (!topicId) {
      res.status(400).json({ error: "topicId is required" });
      return;
    }

    const [topic] = await db.select().from(topicsTable)
      .where(eq(topicsTable.id, topicId)).limit(1);
    if (!topic) {
      res.status(404).json({ error: "Topic not found" });
      return;
    }

    const questions = await db.select().from(questionsTable)
      .where(eq(questionsTable.topicId, topicId)).orderBy(questionsTable.createdAt);

    if (questions.length === 0) {
      res.status(400).json({ error: "No questions available for this topic" });
      return;
    }

    const testQuestions = questions.map((q) => ({
      id: q.id,
      text: q.text,
      imageUrl: q.imageUrl,
      option1: q.option1,
      option2: q.option2,
      option3: q.option3,
      option4: q.option4,
    }));

    res.json({
      topicId: topic.id,
      topicName: topic.name,
      questions: testQuestions,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/submit", requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { topicId, answers } = req.body;

    if (!topicId || !answers || !Array.isArray(answers)) {
      res.status(400).json({ error: "topicId and answers are required" });
      return;
    }

    const [topic] = await db.select().from(topicsTable)
      .where(eq(topicsTable.id, topicId)).limit(1);
    if (!topic) {
      res.status(404).json({ error: "Topic not found" });
      return;
    }

    const [subject] = await db.select().from(subjectsTable)
      .where(eq(subjectsTable.id, topic.subjectId)).limit(1);

    const questions = await db.select().from(questionsTable)
      .where(eq(questionsTable.topicId, topicId));

    let correct = 0;
    for (const answer of answers) {
      const question = questions.find((q) => q.id === answer.questionId);
      if (question && question.correctOption === answer.selectedOption) {
        correct++;
      }
    }

    const total = questions.length;
    const score = total > 0 ? ((correct / total) * 100).toFixed(2) : "0.00";

    const [result] = await db.insert(testResultsTable).values({
      userId,
      topicId,
      totalQuestions: total,
      correctAnswers: correct,
      score,
    }).returning();

    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);

    res.json({
      id: result.id,
      userId: result.userId,
      username: user?.username || "",
      topicId: result.topicId,
      topicName: topic.name,
      subjectName: subject?.name || "",
      totalQuestions: result.totalQuestions,
      correctAnswers: result.correctAnswers,
      score: parseFloat(result.score),
      createdAt: result.createdAt,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
