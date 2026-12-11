import { getPermissionState, authorize } from "../permissions/policy.js";
export function handlePermissions(req, res) {
  const url = new URL(req.url, "http://localhost");
  if (req.method === "GET" && url.pathname === "/api/permissions") { res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify(getPermissionState())); return true; }
  if (req.method === "POST" && url.pathname === "/api/permissions/check") { let body = ""; req.on("data", c => body += c); req.on("end", () => { try { const result = authorize(JSON.parse(body || "{}")); res.writeHead(result.requiresConfirmation ? 409 : (result.allowed ? 200 : 403), { "Content-Type": "application/json" }); res.end(JSON.stringify(result)); } catch { res.writeHead(400, { "Content-Type": "application/json" }); res.end(JSON.stringify({ error: "Invalid JSON." })); } }); return true; }
  return false;
}
