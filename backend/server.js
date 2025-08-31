// backend/server.js
import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import { queryMCP, loadQuestions } from "./mcpServer.js";
import adminRoutes from "./adminRoutes.js";
import { connectDB } from "./db.js";

const app = express();
const PORT = 5000;

// Middlewares
app.use(cors());
app.use(bodyParser.json());

// Connect to MongoDB and load questions
await connectDB();
await loadQuestions();

// Normal user route
app.post("/ask", (req, res) => {
  const { question } = req.body;
  if (!question) return res.status(400).json({ error: "Question is required" });

  const answer = queryMCP(question);
  res.json({ answer });
});

// Admin routes
app.use("/admin", adminRoutes);

app.listen(PORT, () => {
  console.log(`✅ Backend running at http://localhost:${PORT}`);
});
