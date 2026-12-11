export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  const { message } = req.body || {};
  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "Message is required." });
  }
  return res.status(200).json({
    reply: "NaRye AI API endpoint is live. Configure the server-side model provider to enable real model responses."
  });
}
