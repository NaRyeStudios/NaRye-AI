import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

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

const server = http.createServer(async (req, res) => {
  if (req.method === "POST" && req.url === "/api/chat") {
    let body = "";
    for await (const chunk of req) body += chunk;
    try {
      const input = JSON.parse(body || "{}");
      const message = typeof input.message === "string" ? input.message.trim() : "";
      if (!message) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Message is required." }));
        return;
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({
        reply: "NaRye AI backend is connected. Add your server-side model provider in backend/ai/model-router.js to enable real AI responses."
      }));
    } catch {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Invalid JSON." }));
    }
    return;
  }
  serveStatic(req.url || "/", res);
});

const port = Number(process.env.PORT || 3000);
server.listen(port, () => console.log(`NaRye AI running on port ${port}`));
