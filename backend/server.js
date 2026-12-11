import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { streamResponse, provider, model } from "./ai/model-router.js";

const root = fileURLToPath(new URL("../", import.meta.url));
const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

async function serveStatic(pathname, res) {
  const relative = pathname === "/" ? "index.html" : pathname.replace(/^\//, "");
  const safePath = normalize(join(root, relative));
  if (!safePath.startsWith(root)) {
    res.writeHead(403); res.end("Forbidden"); return;
  }
  try {
    const data = await readFile(safePath);
    res.writeHead(200, { "Content-Type": mime[extname(safePath)] || "application/octet-stream" });
    res.end(data);
  } catch {
    res.writeHead(404); res.end("Not found");
  }
}

function sendEvent(res, payload) {
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
}

async function handleChat(req, res) {
  let body = "";
  for await (const chunk of req) body += chunk;

  let input;
  try { input = JSON.parse(body || "{}"); }
  catch {
    res.writeHead(400, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Invalid JSON." }));
    return;
  }

  const message = typeof input.message === "string" ? input.message.trim() : "";
  if (!message) {
    res.writeHead(400, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Message is required." }));
    return;
  }

  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    "Connection": "keep-alive",
    "X-Accel-Buffering": "no"
  });

  try {
    const upstream = await streamResponse({ message });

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
          let text = "";

          if (provider === "gemini") {
            text = json.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("") || "";
          } else if (provider === "groq") {
            text = json.choices?.[0]?.delta?.content || "";
          }

          if (text) sendEvent(res, { type: "delta", text });
        } catch {
          // Ignore non-JSON SSE lines.
        }
      }
    }

    sendEvent(res, { type: "done" });
  } catch (error) {
    console.error(error);
    sendEvent(res, { type: "error", error: error.message || "AI provider error." });
  } finally {
    res.end();
  }
}

const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/api/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true, provider, model }));
    return;
  }

  if (req.method === "POST" && req.url === "/api/chat") {
    await handleChat(req, res);
    return;
  }

  serveStatic(req.url || "/", res);
});

const port = Number(process.env.PORT || 3000);
server.listen(port, () => console.log(`NaRye AI running on port ${port}`));
