const provider = (process.env.AI_PROVIDER || "gemini").toLowerCase();
const model = process.env.AI_MODEL || "gemini-2.5-flash";

function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not configured on the server.`);
  return value;
}

async function geminiStream(message) {
  const key = requireEnv("GEMINI_API_KEY");
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(key)}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{
          text: "You are NaRye AI, an original creative assistant for NaRye Studios. Be helpful, clear, creative, and technically precise. Help with writing, storytelling, music, film, research, brainstorming, coding, and digital media."
        }]
      },
      contents: [{ role: "user", parts: [{ text: message }] }],
      generationConfig: { temperature: 0.8 }
    })
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Gemini API ${response.status}: ${detail.slice(0, 500)}`);
  }
  return response;
}

async function groqStream(message) {
  const key = requireEnv("GROQ_API_KEY");
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${key}`
    },
    body: JSON.stringify({
      model: process.env.AI_MODEL || "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: "You are NaRye AI, an original creative assistant for NaRye Studios. Be helpful, clear, creative, and technically precise." },
        { role: "user", content: message }
      ],
      temperature: 0.8,
      stream: true
    })
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Groq API ${response.status}: ${detail.slice(0, 500)}`);
  }
  return response;
}

export async function streamResponse({ message }) {
  if (provider === "gemini") return geminiStream(message);
  if (provider === "groq") return groqStream(message);
  throw new Error(`Unsupported AI_PROVIDER: ${provider}. Use gemini or groq.`);
}

export { provider, model };
