import { streamResponse, provider, model } from "../backend/ai/model-router.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { message, matureMode = false } = req.body || {};
  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "Message is required." });
  }

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");

  try {
    const upstream = await streamResponse({
      message: message.trim(),
      matureMode: matureMode === true
    });
    if (!upstream.body) throw new Error("The AI provider returned no response stream.");

    const reader = upstream.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split("\n\n");
      buffer = events.pop() || "";

      for (const event of events) {
        const line = event.split("\n").find(x => x.startsWith("data:"));
        if (!line) continue;
        const raw = line.replace(/^data:\s*/, "").trim();
        if (!raw || raw === "[DONE]") continue;

        try {
          const json = JSON.parse(raw);
          const text = provider === "gemini"
            ? (json.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("") || "")
            : (json.choices?.[0]?.delta?.content || "");
          if (text) res.write(`data: ${JSON.stringify({ type: "delta", text })}\n\n`);
        } catch {}
      }
    }

    res.write(`data: ${JSON.stringify({ type: "done" })}\n\n`);
  } catch (error) {
    res.write(`data: ${JSON.stringify({ type: "error", error: error.message || "AI provider error." })}\n\n`);
  } finally {
    res.end();
  }
}
