"use client";

import { useState } from "react";

export default function Home() {
  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);

  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // 🎮 XP SYSTEM
  function addXP() {
    const newXP = xp + 10;
    setXp(newXP);

    if (newXP >= level * 50) {
      setLevel(level + 1);
    }
  }

  async function sendMessage() {
    if (!input && !image) return;

    const formData = new FormData();
    formData.append("message", input);
    if (image) formData.append("image", image);

    const userMsg = {
      role: "user",
      content: input,
      image: preview,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setImage(null);
    setPreview(null);
    setLoading(true);

    const res = await fetch("/api/chat", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();

    setMessages((prev) => [
      ...prev,
      { role: "assistant", content: data.reply },
    ]);

    // 🎯 GIVE XP AFTER ANSWER
    addXP();

    setLoading(false);
  }

  function handleImage(e: any) {
    const file = e.target.files?.[0];
    if (!file) return;

    setImage(file);
    setPreview(URL.createObjectURL(file));
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-200 via-purple-200 to-pink-200 flex flex-col items-center p-4">

      {/* HEADER */}
      <div className="text-3xl font-bold mb-3 text-purple-800">
        🧠 StudyBuddy AI
      </div>

      {/* 🎮 XP + LEVEL UI */}
      <div className="flex gap-4 mb-3 bg-white p-2 rounded-xl shadow">
        <span>⭐ Level: {level}</span>
        <span>🔥 XP: {xp}</span>
      </div>

      {/* CHAT BOX */}
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-xl p-4 h-[70vh] overflow-y-auto">

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`mb-3 flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`p-3 rounded-2xl max-w-[70%] ${
                msg.role === "user"
                  ? "bg-blue-500 text-white"
                  : "bg-gray-200"
              }`}
            >
              {msg.image && (
                <img src={msg.image} className="w-40 rounded mb-2" />
              )}

              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <p className="text-gray-500">🤖 Thinking...</p>
        )}
      </div>

      {/* IMAGE PREVIEW */}
      {preview && (
        <div className="mt-2">
          <img src={preview} className="w-32 rounded-xl shadow" />
        </div>
      )}

      {/* QUICK ACTION BUTTONS */}
      <div className="flex gap-2 mt-3 flex-wrap justify-center">
        {["Explain", "Solve", "Quiz Me", "Summarize"].map((b) => (
          <button
            key={b}
            onClick={() => setInput(b)}
            className="px-3 py-1 bg-white rounded-full shadow hover:bg-gray-100 text-sm"
          >
            {b}
          </button>
        ))}
      </div>

      {/* INPUT AREA */}
      <div className="w-full max-w-2xl flex gap-2 mt-3">

        <input
          className="flex-1 p-3 rounded-xl border"
          placeholder="Ask me anything..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />

        <input type="file" onChange={handleImage} />

        <button
          onClick={sendMessage}
          className="bg-purple-600 text-white px-4 rounded-xl"
        >
          Send
        </button>
      </div>
    </div>
  );
}