// backend/adminRoutes.js
import express from "express";
import Question from "./models/Question.js";
import { loadQuestions } from "./mcpServer.js";

const router = express.Router();

// GET all questions
router.get("/questions", async (req, res) => {
  try {
    const questions = await Question.find({});
    res.json(questions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST add new question
router.post("/add-question", async (req, res) => {
  const { question, answer } = req.body;
  if (!question || !answer) return res.status(400).json({ error: "Question & answer required" });

  try {
    const newQA = new Question({ question, answer });
    await newQA.save();
    await loadQuestions(); // refresh Fuse.js
    res.json({ message: "Q&A added", data: newQA });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update question
router.put("/update/:id", async (req, res) => {
  const { id } = req.params;
  const { question, answer } = req.body;

  try {
    const updated = await Question.findByIdAndUpdate(id, { question, answer }, { new: true });
    await loadQuestions(); // refresh Fuse.js
    res.json({ message: "Q&A updated", data: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE question
router.delete("/delete/:id", async (req, res) => {
  const { id } = req.params;

  try {
    await Question.findByIdAndDelete(id);
    await loadQuestions(); // refresh Fuse.js
    res.json({ message: "Q&A deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
