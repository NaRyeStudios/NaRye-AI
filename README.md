# NaRye AI

NaRye AI is an intelligent creative assistant developed by NaRye Studios to help creators write, develop, research, brainstorm, code, and bring ideas to life across storytelling, music, film, and digital media.

## Current features

- Browser chat interface
- Streaming AI responses
- Server-side model routing
- Gemini and Groq provider support
- **18+ Mature Creative Mode** for mature themes in the user's private creative workflow
- Vercel-ready API endpoint
- Browser voice input with microphone button (when supported)
- Browser voice output with optional spoken responses
- Server-side API-key handling

## 18+ Mature Creative Mode

The interface includes an optional **18+ Mature Creative Mode** toggle. When enabled, the request is explicitly identified to the model as mature creative work. This is a workflow setting, not a safety-policy bypass: the underlying AI provider still controls what its model will accept or generate.

The setting is sent per request and is not stored by this feature.

## Live voice

NaRye AI now includes a browser voice layer. When the browser supports the Web Speech API, the microphone button converts speech into text for the existing AI chat endpoint. The optional **Speak NaRye responses** control uses the browser's speech synthesis to read completed AI responses aloud.

This keeps voice separate from the model provider, so the AI provider can be changed without rebuilding the chat interface. Browser support and voice availability vary by device/browser.

## Development

Install dependencies with `npm install`, then copy `.env.example` to `.env.local` and configure your server-side AI provider credentials.

Run locally with `npm run dev`.

## Security

Never commit API keys, tokens, or other secrets. Use environment variables on the server.
