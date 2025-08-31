// backend/models/Question.js
import mongoose from "mongoose";

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true, unique: true },
  answer: { type: String, required: true },
});

export default mongoose.model("Question", questionSchema);
