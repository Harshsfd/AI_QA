import { useState, useEffect } from "react";
import axios from "axios";

export default function AdminPanel() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [questions, setQuestions] = useState([]);

  const fetchQuestions = async () => {
    const res = await axios.get("http://localhost:5000/questions");
    setQuestions(res.data);
  };

  const addQuestion = async () => {
    await axios.post("http://localhost:5000/add-question", { question, answer });
    setQuestion("");
    setAnswer("");
    fetchQuestions();
  };

  const deleteQuestion = async (id) => {
    await axios.delete(`http://localhost:5000/delete/${id}`);
    fetchQuestions();
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  return (
    <div className="p-4">
      <h1 className="mb-4 text-2xl font-bold">Admin Panel</h1>
      <input
        type="text"
        placeholder="Question"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        className="w-full p-2 mb-2 border"
      />
      <textarea
        placeholder="Answer"
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        className="w-full p-2 mb-2 border"
      />
      <button onClick={addQuestion} className="px-4 py-2 text-white bg-blue-500">
        Add Q&A
      </button>

      <h2 className="mt-4 text-xl">Existing Questions</h2>
      <ul>
        {questions.map((q) => (
          <li key={q._id} className="flex justify-between p-2 my-1 border">
            {q.question}
            <button
              onClick={() => deleteQuestion(q._id)}
              className="px-2 text-white bg-red-500"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
