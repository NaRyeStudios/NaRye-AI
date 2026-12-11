export async function generateResponse({ message }) {
  if (!process.env.AI_API_KEY) {
    return {
      text: "NaRye AI is configured for a server-side model provider, but AI_API_KEY is not set yet.",
      configured: false
    };
  }
  // Provider-specific implementation will live here.
  // Keeping this behind a router allows multiple model providers later.
  return {
    text: `Received: ${message}`,
    configured: true
  };
}
