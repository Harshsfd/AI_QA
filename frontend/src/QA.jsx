import { useState } from "react";

export default function QA() {
  const [question, setQuestion] = useState("");
  const [chat, setChat] = useState([]);

  const ask = async () => {
    if (!question.trim()) return;

    // Add user message
    setChat((prev) => [...prev, { type: "user", text: question }]);

    // Send to backend
    const res = await fetch("http://localhost:5000/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question })
    });
    const data = await res.json();

    // Add bot response
    setChat((prev) => [...prev, { type: "user", text: question }, { type: "bot", text: data.answer }]);
    setQuestion("");
  };

  return (
    <div className="max-w-lg p-4 mx-auto">
      <h1 className="mb-4 text-2xl font-bold text-center">AI Q&A</h1>

      <div className="p-4 mb-4 overflow-y-auto bg-gray-100 rounded-lg h-80">
        {chat.map((msg, i) => (
          <div
            key={i}
            className={`mb-2 p-2 rounded-lg max-w-[75%] ${
              msg.type === "user" ? "bg-blue-500 text-white ml-auto" : "bg-gray-300 text-black"
            }`}
          >
            {msg.text}
          </div>
        ))}
      </div>

      <div className="flex">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question..."
          className="flex-1 p-2 border rounded"
        />
        <button
          onClick={ask}
          className="px-4 py-2 ml-2 text-white bg-blue-600 rounded"
        >
          Ask
        </button>
      </div>
    </div>
  );
}
