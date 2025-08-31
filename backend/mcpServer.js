// backend/mcpServer.js
import Fuse from "fuse.js";
import Question from "./models/Question.js";

let fuse = null;

// Load questions from DB into Fuse.js
export async function loadQuestions() {
  const data = await Question.find({});
  fuse = new Fuse(data, { keys: ["question"], threshold: 0.4 });
}

// Query MCP with fuzzy search
export function queryMCP(question) {
  if (!fuse) return "Database not loaded yet. Please try again later.";

  const result = fuse.search(question);
  if (result.length > 0) return result[0].item.answer;

  return "Sorry, I don't know the answer.";
}
