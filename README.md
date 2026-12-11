# NaRye AI

NaRye AI is an intelligent creative assistant developed by NaRye Studios to help creators write, develop, research, brainstorm, code, and bring ideas to life across storytelling, music, film, and digital media.

## Project status

This repository contains the initial architecture for the NaRye AI platform. The frontend is designed to connect to a secure backend API. AI provider credentials belong on the server, never in browser code.

## Planned architecture

- Frontend chat interface
- Secure backend API
- Streaming responses
- Conversation context
- Model routing
- File and tool integrations
- Vercel-ready deployment
- Expandable creative tools for writing, music, film, research, coding, and media

## Development

Install dependencies with `npm install`, then copy `.env.example` to `.env.local` and configure your server-side AI provider credentials.

Run locally with `npm run dev`.

## Security

Never commit API keys, tokens, or other secrets. Use environment variables on the server.
