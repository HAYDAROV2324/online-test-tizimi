import { Router, type IRouter, Request, Response } from "express";
import multer from "multer";
import path from "path";
import { db, questionsTable, topicsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { requireAuth, requireAdmin } from "./auth";

const router: IRouter = Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(process.cwd(), "uploads"));
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files allowed"));
    }
  },
});

router.get("/:topicId/questions", requireAdmin, async (req: Request, res: Response) => {
  try {
    const topicId = parseInt(req.params.topicId);
    const questions = await db.select().from(questionsTable)
      .where(eq(questionsTable.topicId, topicId)).orderBy(questionsTable.createdAt);
    res.json(questions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:topicId/questions", requireAdmin, upload.single("image"), async (req: Request, res: Response) => {
  try {
    const topicId = parseInt(req.params.topicId);
    const { text, option1, option2, option3, option4, correctOption } = req.body;

    if (!text || !option1 || !option2 || !option3 || !option4 || !correctOption) {
      res.status(400).json({ error: "All fields are required" });
      return;
    }

    const correct = parseInt(correctOption);
    if (correct < 1 || correct > 4) {
      res.status(400).json({ error: "Correct option must be 1-4" });
      return;
    }

    const [topic] = await db.select().from(topicsTable)
      .where(eq(topicsTable.id, topicId)).limit(1);
    if (!topic) {
      res.status(404).json({ error: "Topic not found" });
      return;
    }

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const [question] = await db.insert(questionsTable).values({
      text,
      imageUrl,
      option1,
      option2,
      option3,
      option4,
      correctOption: correct,
      topicId,
    }).returning();

    res.status(201).json(question);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
