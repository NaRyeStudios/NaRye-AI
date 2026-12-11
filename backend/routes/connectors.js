import { listConnectors } from "../connectors/registry.js";
export function handleConnectors(req,res){ if(req.method==="GET" && new URL(req.url,"http://localhost").pathname==="/api/connectors"){ res.writeHead(200,{"Content-Type":"application/json"}); res.end(JSON.stringify({connectors:listConnectors()})); return true;} return false; }
