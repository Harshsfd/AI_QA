// src/App.jsx
import React, { useState, useEffect, useRef, useMemo } from "react";
import axios from "axios";

const STORAGE_KEY = "mcp_chat_v1";
const MAX_SAVED_MESSAGES = 200; // keep last 200 messages

export default function App() {
  const [question, setQuestion] = useState("");
  const [chat, setChat] = useState([]); // { type: 'user'|'bot', text, time }
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  // --- Load from localStorage on mount ---
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setChat(parsed);
      }
    } catch (err) {
      console.warn("Failed to load chat from storage", err);
    }
  }, []);

  // --- Save to localStorage whenever chat changes ---
  useEffect(() => {
    try {
      const toSave = chat.slice(-MAX_SAVED_MESSAGES);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (err) {
      console.warn("Failed to save chat to storage", err);
    }
  }, [chat]);

  // --- Auto-scroll ---
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat, loading]);

  // --- Derive Recent Questions (unique, newest first) ---
  const recentQuestions = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (let i = chat.length - 1; i >= 0 && list.length < 10; i--) {
      const m = chat[i];
      if (m.type === "user") {
        const t = m.text.trim();
        if (t && !seen.has(t)) {
          seen.add(t);
          list.push(t);
        }
      }
    }
    return list; // newest-first
  }, [chat]);

  // --- Helpers to add messages ---
  const addUserMessage = (text) => {
    setChat((p) => [...p, { type: "user", text, time: Date.now() }]);
  };
  const addBotMessage = (text) => {
    setChat((p) => [...p, { type: "bot", text, time: Date.now() }]);
  };

  // --- Core function to send question to backend ---
  const sendQuestion = async (text) => {
    if (!text || !text.trim()) return;
    setLoading(true);
    try {
      // add user message (only once)
      addUserMessage(text);

      const res = await axios.post("http://localhost:5000/ask", { question: text }, { timeout: 15000 });
      const answer = res?.data?.answer ?? "No answer from server.";
      addBotMessage(answer);
    } catch (err) {
      console.error(err);
      addBotMessage("❌ Error connecting to MCP server.");
    } finally {
      setLoading(false);
    }
  };

  // --- Handler for input Ask button / Enter key ---
  const handleAsk = () => {
    if (!question.trim() || loading) return;
    const q = question.trim();
    setQuestion("");
    sendQuestion(q);
  };

  // --- Re-run a past question (from sidebar) ---
  const askAgain = (q) => {
    if (!q || loading) return;
    sendQuestion(q);
  };

  // --- Clear chat (with confirm) ---
  const clearChat = () => {
    if (!confirm("Clear chat history? This cannot be undone.")) return;
    setChat([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      console.warn("Failed to remove storage", err);
    }
  };

  // --- Export chat as JSON file ---
  const exportChat = () => {
    try {
      const blob = new Blob([JSON.stringify(chat, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `mcp_chat_${new Date().toISOString().slice(0,10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.warn("Export failed", err);
    }
  };

  return (
    <div className="min-h-screen p-4 bg-gray-100">
      <div className="grid max-w-6xl grid-cols-1 gap-4 mx-auto md:grid-cols-4">
        {/* Sidebar */}
        <aside className="md:col-span-1 bg-white rounded-lg shadow p-4 h-[600px] overflow-y-auto">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Recent Questions</h2>
            <div className="flex gap-2">
              <button
                onClick={exportChat}
                className="px-2 py-1 text-sm border rounded hover:bg-gray-50"
              >
                Export
              </button>
              <button
                onClick={clearChat}
                className="px-2 py-1 text-sm text-white bg-red-500 rounded hover:bg-red-600"
              >
                Clear
              </button>
            </div>
          </div>

          {recentQuestions.length === 0 ? (
            <p className="text-sm text-gray-500">No recent questions yet.</p>
          ) : (
            <ul className="space-y-2">
              {recentQuestions.map((q, idx) => (
                <li key={idx}>
                  <button
                    onClick={() => askAgain(q)}
                    className="w-full p-2 text-left border rounded hover:bg-gray-50"
                    title="Click to ask again"
                  >
                    {q}
                  </button>
                </li>
              ))}
            </ul>
          )}

          <hr className="my-3" />
          <p className="text-xs text-gray-500">
            Saved locally. To persist on server use Phase 3 (DB/admin).
          </p>
        </aside>

        {/* Chat area */}
        <main className="md:col-span-3 bg-white rounded-lg shadow p-4 flex flex-col h-[600px]">
          <header className="flex items-center justify-between mb-3">
            <h1 className="text-xl font-bold">AI Q&A (Static Dataset)</h1>
            <div className="text-sm text-gray-600">{loading ? "Thinking..." : "Ready"}</div>
          </header>

          {/* Chat window */}
          <div className="flex-1 pr-2 mb-3 overflow-y-auto">
            {chat.length === 0 ? (
              <div className="mt-12 text-center text-gray-500">
                Try asking: <br />
                <span className="inline-block px-3 py-1 mt-2 bg-gray-100 rounded">What is React?</span>
              </div>
            ) : (
              chat.map((m, i) => (
                <div
                  key={i}
                  className={`mb-3 flex ${m.type === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`px-4 py-2 rounded-lg max-w-[75%] ${
                      m.type === "user" ? "bg-blue-500 text-white" : "bg-gray-100 text-black"
                    }`}
                  >
                    <div className="whitespace-pre-wrap">{m.text}</div>
                    <div className="text-[10px] text-gray-500 mt-1 text-right">
                      {new Date(m.time).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              ))
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input area */}
          <div className="mt-auto">
            <div className="flex gap-2">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAsk()}
                placeholder="Ask a question..."
                className="flex-1 px-4 py-2 border rounded-l focus:outline-blue-500"
                disabled={loading}
              />
              <button
                onClick={handleAsk}
                disabled={loading}
                className={`px-4 py-2 rounded-r text-white font-semibold ${
                  loading ? "bg-gray-400 cursor-not-allowed" : "bg-blue-500 hover:bg-blue-600"
                }`}
              >
                {loading ? "..." : "Ask"}
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
