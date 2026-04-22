import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";
import { retrieve } from "@/lib/rag";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY!,
});

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const message = (formData.get("message") as string)?.trim() || "";
    const image = formData.get("image") as File | null;

    // 🧠 SAFE FALLBACK (prevents empty queries breaking RAG)
    const query = message.length > 0 ? message : "explain topic";

    // 🔍 RAG RETRIEVAL
    const docs = await retrieve(query);

    const context = Array.isArray(docs)
      ? docs
          .map((d: any) => d?.content || "")
          .filter(Boolean)
          .join("\n")
      : "";

    // 📷 IMAGE HANDLING (text-based hint since Groq has no vision)
    const imageNote = image
      ? `
User uploaded an image.
Treat it as a school-related question (diagram, notes, math problem, etc.).
Explain step-by-step if needed.
`
      : "";

    // 🧠 IMPROVED SYSTEM PROMPT (EDTECH OPTIMIZED)
    const systemPrompt = `
You are StudyBuddy AI 🎓, a friendly AI tutor for school students.

Your job:
- Teach concepts in simple language
- Break answers into steps when needed
- Be encouraging and positive
- Keep answers short unless user asks for detail
- Use examples when helpful

Context (use this if relevant):
${context}

${imageNote}
`;

    // ⚡ GROQ RESPONSE
    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: query,
        },
      ],
      temperature: 0.6,
      max_tokens: 800,
    });

    const reply = completion.choices?.[0]?.message?.content || "Sorry, I couldn't generate a response.";

    return NextResponse.json({
      reply,
    });

  } catch (error: any) {
    console.error("API ERROR:", error);

    return NextResponse.json(
      {
        error: "Something went wrong",
        details: error?.message || "Unknown error",
      },
      { status: 500 }
    );
  }
}